package vn.thiepcuoi.auth.admin;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.*;

@Component
public class AdminCrypto {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    private final String configuredKey;
    public AdminCrypto(@Value("${app.admin.mfa.key:}") String configuredKey) { this.configuredKey = configuredKey; }
    public void requireConfigured() { key(); }
    private byte[] key() {
        try {
            byte[] bytes = Base64.getDecoder().decode(configuredKey.trim());
            if (bytes.length == 32) return bytes;
        } catch (IllegalArgumentException ignored) { }
        throw unavailable();
    }
    private static AdminAuthFailure unavailable() {
        return new AdminAuthFailure(503, "Cấu hình bảo mật Owner chưa sẵn sàng. Hãy cấu hình ADMIN_MFA_KEY hoặc chạy launcher local.");
    }
    public static String token() { byte[] value = new byte[32]; RANDOM.nextBytes(value); return Base64.getUrlEncoder().withoutPadding().encodeToString(value); }
    public static String hash(String value) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8))); }
        catch (java.security.NoSuchAlgorithmException impossible) { throw new IllegalStateException(impossible); }
    }
    public static String csrf(String token) { return hash(token + ":csrf"); }
    public static boolean same(String first, String second) {
        return first != null && second != null && MessageDigest.isEqual(first.getBytes(StandardCharsets.UTF_8), second.getBytes(StandardCharsets.UTF_8));
    }
    public static String secret() { byte[] value = new byte[20]; RANDOM.nextBytes(value); return base32(value); }
    public static String recoveryCode() { byte[] value = new byte[12]; RANDOM.nextBytes(value); String raw = base32(value); return String.join("-", raw.substring(0,5), raw.substring(5,10), raw.substring(10,15), raw.substring(15)); }
    public static String recoveryHash(UUID user, String code) {
        String normalized = code == null ? "" : code.replace("-", "").replace(" ", "").toUpperCase(Locale.ROOT);
        return hash("recovery:" + user + ":" + normalized);
    }
    static String base32(byte[] bytes) {
        StringBuilder result = new StringBuilder(); int buffer = 0, bits = 0;
        for (byte value : bytes) { buffer = (buffer << 8) | (value & 255); bits += 8; while (bits >= 5) { bits -= 5; result.append(ALPHABET.charAt((buffer >> bits) & 31)); } }
        if (bits > 0) result.append(ALPHABET.charAt((buffer << (5-bits)) & 31));
        return result.toString();
    }
    private static byte[] unbase32(String secret) {
        ByteBuffer output = ByteBuffer.allocate(secret.length()*5/8); int buffer = 0, bits = 0;
        for (char c : secret.toCharArray()) { int n = ALPHABET.indexOf(c); if (n < 0) throw new IllegalArgumentException("Invalid TOTP secret"); buffer = (buffer << 5) | n; bits += 5; if (bits >= 8) { bits -= 8; output.put((byte)(buffer >> bits)); } }
        return output.array();
    }
    public static String totp(String secret, long step) {
        try {
            Mac mac = Mac.getInstance("HmacSHA1"); mac.init(new SecretKeySpec(unbase32(secret), "HmacSHA1"));
            byte[] digest = mac.doFinal(ByteBuffer.allocate(8).putLong(step).array()); int offset = digest[digest.length-1] & 15;
            int value = ((digest[offset]&127)<<24)|((digest[offset+1]&255)<<16)|((digest[offset+2]&255)<<8)|(digest[offset+3]&255);
            return String.format(Locale.ROOT, "%06d", value % 1_000_000);
        } catch (java.security.GeneralSecurityException impossible) { throw new IllegalStateException(impossible); }
    }
    public static long matchingStep(String secret, String code, Instant now, long lastAccepted) {
        if (code == null || !code.matches("[0-9]{6}")) return -1;
        long current = now.getEpochSecond()/30;
        for (long step = current-1; step <= current+1; step++) if (step > lastAccepted && same(totp(secret,step),code)) return step;
        return -1;
    }
    public String encrypt(UUID user, String secret) {
        try {
            byte[] nonce = new byte[12]; RANDOM.nextBytes(nonce);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding"); cipher.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(key(),"AES"), new GCMParameterSpec(128,nonce));
            cipher.updateAAD(("owner-mfa:"+user).getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(nonce) + ":" + Base64.getEncoder().encodeToString(cipher.doFinal(secret.getBytes(StandardCharsets.UTF_8)));
        } catch (java.security.GeneralSecurityException impossible) { throw new IllegalStateException(impossible); }
    }
    public String decrypt(UUID user, String encrypted) {
        try {
            String[] parts = encrypted.split(":",-1); if (parts.length != 2) throw unavailable();
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding"); cipher.init(Cipher.DECRYPT_MODE, new SecretKeySpec(key(),"AES"), new GCMParameterSpec(128,Base64.getDecoder().decode(parts[0])));
            cipher.updateAAD(("owner-mfa:"+user).getBytes(StandardCharsets.UTF_8));
            return new String(cipher.doFinal(Base64.getDecoder().decode(parts[1])),StandardCharsets.UTF_8);
        } catch (java.security.GeneralSecurityException | IllegalArgumentException invalidKeyOrData) { throw unavailable(); }
    }
}
