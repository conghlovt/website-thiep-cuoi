package vn.thiepcuoi.guest;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.common.security.JwtService;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.DriverManager;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

/** Real HTTP/JPA/Flyway integration, opt-in and hard bounded to disposable local data. */
@EnabledIfEnvironmentVariable(named = "LOVEA_DB_QA", matches = "true")
class QuickPhotosGuestDatabaseTest {
    private static final String LOCAL = "jdbc:postgresql://127.0.0.1:15433/wedding_invitation";
    private final ObjectMapper json = new ObjectMapper();
    private final HttpClient http = HttpClient.newHttpClient();
    private String base;

    private JsonNode call(int expected, String method, String route, String token, Object body) throws Exception {
        var builder = HttpRequest.newBuilder(URI.create(base + route)).header("Content-Type", "application/json");
        if (token != null) builder.header("Authorization", "Bearer " + token);
        builder.method(method, body == null ? HttpRequest.BodyPublishers.noBody()
                : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body)));
        var response = http.send(builder.build(), HttpResponse.BodyHandlers.ofString());
        assertEquals(expected, response.statusCode(), method + " " + route + " " + response.body());
        return json.readTree(response.body()).path("data");
    }

    private JsonNode upload(String token, int color) throws Exception {
        var image = new BufferedImage(48, 64, BufferedImage.TYPE_INT_RGB);
        for (int y = 0; y < 64; y++) for (int x = 0; x < 48; x++) image.setRGB(x, y, color);
        var png = new ByteArrayOutputStream(); ImageIO.write(image, "png", png);
        String boundary = "LoveaQaBoundary" + UUID.randomUUID().toString().replace("-", "");
        var body = new ByteArrayOutputStream();
        body.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"file\"; filename=\"qa.png\"\r\nContent-Type: image/png\r\n\r\n").getBytes(StandardCharsets.UTF_8));
        body.write(png.toByteArray()); body.write(("\r\n--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));
        var response = http.send(HttpRequest.newBuilder(URI.create(base + "/media/upload"))
                .header("Authorization", "Bearer " + token).header("Content-Type", "multipart/form-data; boundary=" + boundary)
                .POST(HttpRequest.BodyPublishers.ofByteArray(body.toByteArray())).build(), HttpResponse.BodyHandlers.ofString());
        assertEquals(200, response.statusCode(), response.body()); return json.readTree(response.body()).path("data");
    }

    @Test void photosAndGuestLinksPersistWithOwnedAtomicImportAndRevocation() throws Exception {
        String schema = "quick_guest_qa_" + UUID.randomUUID().toString().replace("-", "");
        String url = LOCAL + "?currentSchema=" + schema;
        Path storage = Files.createTempDirectory("lovea-quick-guest-qa-").toAbsolutePath().normalize();
        UUID owner = UUID.randomUUID(), other = UUID.randomUUID(), template = UUID.randomUUID();
        UUID oldInvitation = UUID.randomUUID(), oldGuest = UUID.randomUUID(), oldResponse = UUID.randomUUID();
        String oldToken = "existing_qa_guest_token_before_v19";
        boolean browserQa = "true".equals(System.getenv("LOVEA_BROWSER_QA"));
        Path browserFixture = Path.of("..", "..", ".tmp-control-center-qa", "guest-fixture.json").toAbsolutePath().normalize();
        Path browserDone = browserFixture.resolveSibling("guest-browser.done");
        try {
            Flyway.configure().dataSource(url, "postgres", "postgres").defaultSchema(schema).schemas(schema).target("18").load().migrate();
            String manifest;
            try (var stream = getClass().getResourceAsStream("/editor-manifests/cl-thiep-cuoi-42.json")) {
                assertNotNull(stream); manifest = new String(stream.readAllBytes(), StandardCharsets.UTF_8);
            }
            var manifestDoc = json.readTree(manifest);
            try (var connection = DriverManager.getConnection(url, "postgres", "postgres"); var sql = connection.createStatement()) {
                sql.execute("INSERT INTO users(id,email,password_hash,full_name,plan_tier) VALUES ('" + owner + "','quick-owner@example.invalid','test-only','Photo QA','PREMIUM'),('" + other + "','quick-other@example.invalid','test-only','Other QA','FREE')");
                try (var insert = connection.prepareStatement("INSERT INTO wedding_templates(id,slug,name,description,style_category,color_code,color_label,thumbnail_url,preview_url,editor_manifest,editor_manifest_version) VALUES (?,'cl-thiep-cuoi-42','Photo QA','QA','ROMANTIC','#800020','Wine','/qa.png','/legacy/cinelove/thiep-cuoi-42/index.html',?::jsonb,?)")) {
                    insert.setObject(1, template); insert.setString(2, manifest); insert.setString(3, manifestDoc.path("version").asString()); insert.executeUpdate();
                }
                sql.execute("INSERT INTO wedding_invitations(id,user_id,template_id,slug,groom_name,bride_name,wedding_date,venue_name,venue_address,invitation_message) VALUES ('" + oldInvitation + "','" + owner + "','" + template + "','old-guest-qa','Groom','Bride','2027-12-28T03:00:00Z','Venue','Address','Welcome')");
                sql.execute("INSERT INTO guests(id,invitation_id,guest_name,salutation,invite_token) VALUES ('" + oldGuest + "','" + oldInvitation + "','Existing Guest','Ban','" + oldToken + "')");
                sql.execute("INSERT INTO guest_responses(id,invitation_id,guest_id,respondent_name,attendance_status) VALUES ('" + oldResponse + "','" + oldInvitation + "','" + oldGuest + "','Existing Guest','ATTENDING')");
            }
            try (var context = new SpringApplicationBuilder(Class.forName("vn.thiepcuoi.WeddingInvitationApplication")).run(
                    "--server.port=" + (browserQa ? "18093" : "0"), "--spring.datasource.url=" + url,
                    "--spring.datasource.username=postgres", "--spring.datasource.password=postgres",
                    "--spring.flyway.schemas=" + schema, "--spring.flyway.default-schema=" + schema,
                    "--spring.jpa.properties.hibernate.default_schema=" + schema,
                    "--app.upload.dir=" + storage.resolve("uploads"),
                    "--app.jwt.secret=isolated-quick-photo-guest-database-test-key-not-production-2026",
                    "--app.cors.allowed-origins=http://127.0.0.1:5283",
                    "--app.oauth.google.client-id=", "--app.oauth.google.client-secret=",
                    "--logging.level.root=WARN", "--debug=false")) {
                base = "http://127.0.0.1:" + ((WebServerApplicationContext) context).getWebServer().getPort() + "/api/v1";
                var jwt = context.getBean(JwtService.class);
            // This fixture represents verified historical Premium terms, not a paid label alone.
            var qaJdbc=context.getBean(org.springframework.jdbc.core.JdbcTemplate.class);UUID verifiedGrant=UUID.randomUUID();
            qaJdbc.update("INSERT INTO entitlement_grants(id,user_id,plan_code,benefits,status,activated_at,expires_at,legacy_terms) SELECT ?,?,'PREMIUM',configuration,'ACTIVE',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP+INTERVAL '60 months',true FROM pricing_plan_versions WHERE plan_code='PREMIUM' ORDER BY version LIMIT 1",verifiedGrant,owner);
            qaJdbc.update("UPDATE users SET current_entitlement_id=? WHERE id=?",verifiedGrant,owner);
                String token = jwt.generateToken(owner, "quick-owner@example.invalid", "USER");
                String foreign = jwt.generateToken(other, "quick-other@example.invalid", "USER");
                // Migration preserves existing token, response identity and nullable new columns.
                try (var connection = DriverManager.getConnection(url, "postgres", "postgres"); var sql = connection.createStatement();
                     var rows = sql.executeQuery("SELECT g.invite_token,g.link_revoked_at,g.last_opened_at,r.id FROM guests g JOIN guest_responses r ON r.guest_id=g.id WHERE g.id='" + oldGuest + "'")) {
                    assertTrue(rows.next()); assertEquals(oldToken, rows.getString(1)); assertNull(rows.getObject(2)); assertNull(rows.getObject(3)); assertEquals(oldResponse, rows.getObject(4));
                }
                var first = upload(token, 0xAA1122); var second = upload(token, 0x2299AA);
                var photo = new LinkedHashMap<String, Object>(); photo.put("nodeId", "jJi9lL6Inm"); photo.put("type", "photo");
                photo.put("imageUrl", first.path("url").asString()); photo.put("crop", Map.of("x", .2, "y", .3, "width", .5, "height", .6));
                photo.put("left", 2); photo.put("top", 720); photo.put("width", 495); photo.put("height", 697);
                photo.put("motion", Map.of("preset", "rise", "durationMs", 1300, "delayMs", 200)); photo.put("bgPosition", "30% 40%");
                var shared = Map.of("personalizedFields", List.of("groomName", "brideName", "weddingDate"), "groomName", "Owner Groom", "brideName", "Owner Bride", "weddingDate", "2027-12-28");
                var settings = Map.of("giftEnabled", false, "qrBankAccounts", List.of(), "rsvpEnabled", true, "wishesEnabled", true, "wishModeration", true, "sharedData", shared, "customSlug", "quick-guest-flow");
                var document = new LinkedHashMap<String, Object>(); document.put("engine", "LOVEA_CANVAS_V1"); document.put("schemaVersion", 2);
                document.put("manifestVersion", manifestDoc.path("version").asString()); document.put("sourceTemplateId", "cl-thiep-cuoi-42"); document.put("templateCode", "C42");
                document.put("pageId", "quick-guest-page"); document.put("revision", 1); document.put("settings", settings); document.put("designState", Map.of("jJi9lL6Inm", photo));
                var create = Map.of("templateId", template.toString(), "slug", "quick-guest-flow", "groomName", "Owner Groom", "brideName", "Owner Bride", "weddingDate", "2027-12-28T03:00:00Z", "editorData", json.writeValueAsString(document));
                String id = call(201, "POST", "/invitations/drafts", token, create).path("id").asString();
                photo.put("imageUrl", second.path("url").asString()); document.put("revision", 2);
                call(200, "PUT", "/invitations/" + id, token, Map.of("expectedRevision", 1, "editorData", json.writeValueAsString(document)));
                var saved = json.readTree(call(200, "GET", "/invitations/" + id, token, null).path("editorData").asString()).path("designState").path("jJi9lL6Inm");
                assertEquals(json.readTree(json.writeValueAsString(photo)), saved); // exact crop/motion/geometry survive JSONB round-trip
                call(404, "DELETE", "/media/" + second.path("id").asString(), foreign, null);
                call(400, "DELETE", "/media/" + second.path("id").asString(), token, null);
                var foreignAsset = upload(foreign, 0x112233);
                photo.put("imageUrl", foreignAsset.path("url").asString());
                call(403, "PUT", "/invitations/" + id, token, Map.of("expectedRevision", 2, "editorData", json.writeValueAsString(document)));
                photo.put("imageUrl", second.path("url").asString());
                call(200, "POST", "/invitations/" + id + "/publish", token, Map.of("expectedRevision", 2, "confirmWarnings", true));
                var published = call(200, "GET", "/invitations/public/quick-guest-flow", null, null);
                assertEquals(saved, json.readTree(published.path("editorData").asString()).path("designState").path("jJi9lL6Inm"));
                long viewsBefore=qaJdbc.queryForObject("SELECT view_count FROM wedding_invitations WHERE id=?",Long.class,UUID.fromString(id));
                var metadata=call(200,"GET","/invitations/public/quick-guest-flow/share-metadata",null,null);
                assertEquals("Owner Groom - Owner Bride",metadata.path("title").asString());assertEquals(second.path("url").asString(),metadata.path("image").asString());
                var sharedImage=http.send(HttpRequest.newBuilder(URI.create(base.substring(0,base.indexOf("/api/v1"))+metadata.path("image").asString())).GET().build(),HttpResponse.BodyHandlers.ofByteArray());
                assertEquals(200,sharedImage.statusCode());assertTrue(sharedImage.headers().firstValue("Content-Type").orElse("").startsWith("image/"));
                assertEquals(viewsBefore,qaJdbc.queryForObject("SELECT view_count FROM wedding_invitations WHERE id=?",Long.class,UUID.fromString(id)));
                String path = "/invitations/" + id + "/guests";
                call(401, "GET", path, null, null); call(404, "GET", path, foreign, null);
                var alice = Map.of("guestName", "Nguyễn An", "salutation", "Anh", "groupName", "");
                var manual = call(201, "POST", path, token, alice); String guestId = manual.path("id").asString(); String guestToken = manual.path("inviteToken").asString();
                // Real invitation-scoped endpoints used by the new inline guestbook and RSVP UI.
                var attendance = call(201,"POST","/invitations/"+id+"/rsvp",null,Map.of("invitationId",id,"respondentName","RSVP Guest","guestToken",guestToken,"attendanceStatus","ATTENDING","attendeeCount",2));
                assertEquals(2,attendance.path("attendeeCount").asInt());assertEquals(guestId,attendance.path("guestId").asString());
                var wish = call(201,"POST","/invitations/"+id+"/rsvp",null,Map.of("invitationId",id,"respondentName","Wish Guest","guestToken",guestToken,"attendanceStatus","NONE","attendeeCount",0,"wishOnly",true,"wishMessage","Chúc hai bạn hạnh phúc!"));
                assertEquals("PENDING",wish.path("wishStatus").asString());
                assertEquals(0,call(200,"GET","/invitations/"+id+"/rsvp/public",null,null).size());
                call(200,"PATCH","/invitations/"+id+"/rsvp/"+wish.path("id").asString()+"/wish",token,Map.of("status","VISIBLE"));
                assertEquals(1,call(200,"GET","/invitations/"+id+"/rsvp/public",null,null).size());
                call(200,"PATCH","/invitations/"+id+"/rsvp/"+wish.path("id").asString()+"/wish",token,Map.of("status","HIDDEN"));
                assertEquals(0,call(200,"GET","/invitations/"+id+"/rsvp/public",null,null).size());
                assertEquals(2,call(200,"GET","/invitations/"+id+"/rsvp",token,null).size());
                var bob = Map.of("guestName", "Trần Bình", "salutation", "Chị", "groupName", "");
                var input = Map.of("rows", List.of(alice, bob, bob));
                var preview = call(200, "POST", path + "/imports/preview", token, input);
                assertEquals(2, preview.path("duplicateCount").asInt());
                var imported = call(201, "POST", path + "/imports", token, input);
                assertEquals(1, imported.path("created").size()); assertEquals(2, imported.path("skippedCount").asInt());
                assertEquals(0, call(201, "POST", path + "/imports", token, input).path("created").size());
                call(400, "POST", path + "/imports", token, Map.of("rows", List.of(bob, Map.of("guestName", ""))));
                assertEquals(2, call(200, "GET", path, token, null).size());
                call(404, "POST", path + "/imports", foreign, input);
                var simultaneous = Map.of("rows", List.of(Map.of("guestName", "Concurrent guest", "salutation", "Ban", "groupName", "")));
                try (var executor = java.util.concurrent.Executors.newFixedThreadPool(2)) {
                    var a = executor.submit(() -> call(201, "POST", path + "/imports", token, simultaneous));
                    var b = executor.submit(() -> call(201, "POST", path + "/imports", token, simultaneous));
                    assertEquals(1, a.get().path("created").size() + b.get().path("created").size());
                }
                var greeting = call(200, "GET", "/invitations/public/quick-guest-flow/guest/" + guestToken, null, null);
                assertEquals("Anh Nguyễn An", greeting.path("greeting").asString()); assertEquals(3, greeting.size());
                assertTrue(call(200, "PATCH", path + "/" + guestId + "/sent", token, Map.of("sent", true)).path("isSent").asBoolean());
                call(200, "PUT", path + "/" + guestId, token, Map.of("guestName", "Nguyễn An mới", "salutation", "Anh", "groupName", ""));
                call(200, "POST", path + "/" + guestId + "/revoke", token, Map.of());
                call(404, "GET", "/invitations/public/quick-guest-flow/guest/" + guestToken, null, null);
                var rsvp = Map.of("invitationId", id, "guestToken", guestToken, "respondentName", "Guest", "attendanceStatus", "ATTENDING", "attendeeCount", 1, "needsShuttle", false);
                call(404, "POST", "/guest-responses", null, rsvp);
                var rotated = call(200, "POST", path + "/" + guestId + "/regenerate", token, Map.of());
                assertNotEquals(guestToken, rotated.path("inviteToken").asString());
                call(404, "GET", "/invitations/public/quick-guest-flow/guest/" + guestToken, null, null);
                String activeToken = rotated.path("inviteToken").asString();
                assertEquals("Anh Nguyễn An mới", call(200, "GET", "/invitations/public/quick-guest-flow/guest/" + activeToken, null, null).path("greeting").asString());
                call(201, "POST", "/guest-responses", null, Map.of("invitationId", id, "guestToken", activeToken, "respondentName", "Guest", "attendanceStatus", "ATTENDING", "attendeeCount", 1, "needsShuttle", false));
                assertFalse(rotated.path("isSent").asBoolean()); // a new token has not been sent yet
                if (browserQa) {
                    Files.createDirectories(browserFixture.getParent()); Files.deleteIfExists(browserDone);
                    Files.writeString(browserFixture, json.writeValueAsString(Map.of("api", base, "token", token, "ownerId", owner, "templateId", "cl-thiep-cuoi-42", "invitationId", id, "guestToken", activeToken)), StandardCharsets.UTF_8);
                    System.out.println("QUICK_GUEST_BROWSER_READY");
                    long deadline = System.nanoTime() + java.time.Duration.ofMinutes(8).toNanos();
                    while (!Files.exists(browserDone) && System.nanoTime() < deadline) Thread.sleep(500);
                    assertTrue(Files.exists(browserDone), "Browser QA completion marker missing");
                    Files.deleteIfExists(browserFixture); Files.deleteIfExists(browserDone);
                }
            }
        } finally {
            if (browserQa) { Files.deleteIfExists(browserFixture); Files.deleteIfExists(browserDone); }
            try (var connection = DriverManager.getConnection(LOCAL, "postgres", "postgres"); var sql = connection.createStatement()) {
                assertTrue(schema.matches("quick_guest_qa_[a-f0-9]{32}")); sql.execute("DROP SCHEMA IF EXISTS " + schema + " CASCADE");
            }
            try (var files = Files.walk(storage)) {
                for (Path file : files.sorted(Comparator.reverseOrder()).toList()) {
                    assertTrue(file.normalize().startsWith(storage)); Files.deleteIfExists(file);
                }
            }
        }
    }
}
