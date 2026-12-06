package vn.thiepcuoi.media.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.UUID;

/** Scoped short-lived image-read capability; never exposes the login bearer token. */
@Component
public class MediaReadTokens {
    private final byte[] secret;
    public MediaReadTokens(@Value("${app.jwt.secret}") String secret) { this.secret=("lovea-media-read:"+secret).getBytes(StandardCharsets.UTF_8); }
    public String issue(UUID id) { String expires=Long.toString(Instant.now().getEpochSecond()+900); return expires+"."+sign(id,expires); }
    public boolean valid(UUID id, String token) {
        if(token==null || token.length()>180) return false;
        String[] parts=token.split("\\."); if(parts.length!=2) return false;
        try {
            long expiry=Long.parseLong(parts[0]), now=Instant.now().getEpochSecond();
            return expiry>=now && expiry<=now+900 && MessageDigest.isEqual(sign(id,parts[0]).getBytes(StandardCharsets.US_ASCII),parts[1].getBytes(StandardCharsets.US_ASCII));
        } catch (RuntimeException ignored) { return false; }
    }
    private String sign(UUID id,String expires) {
        try { Mac mac=Mac.getInstance("HmacSHA256");mac.init(new SecretKeySpec(secret,"HmacSHA256"));return Base64.getUrlEncoder().withoutPadding().encodeToString(mac.doFinal((id+":"+expires).getBytes(StandardCharsets.US_ASCII))); }
        catch(java.security.GeneralSecurityException failure){throw new IllegalStateException("Cannot sign media capability",failure);}
    }
}
