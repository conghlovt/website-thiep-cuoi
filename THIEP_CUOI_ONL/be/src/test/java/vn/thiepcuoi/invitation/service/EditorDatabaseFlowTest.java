package vn.thiepcuoi.invitation.service;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.common.security.JwtService;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.sql.DriverManager;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

/** Explicit opt-in. Creates a unique PostgreSQL schema; never migrates the working schema. */
@EnabledIfEnvironmentVariable(named = "LOVEA_DB_QA", matches = "true")
class EditorDatabaseFlowTest {
    private final ObjectMapper json = new ObjectMapper();
    private final HttpClient http = HttpClient.newHttpClient();
    private String base;
    private int status;

    private JsonNode call(String method, String path, String token, Object data) throws Exception {
        var builder = HttpRequest.newBuilder(URI.create(base + path)).header("Content-Type", "application/json");
        if (token != null) builder.header("Authorization", "Bearer " + token);
        builder.method(method, data == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(data)));
        var response = http.send(builder.build(), HttpResponse.BodyHandlers.ofString());
        status = response.statusCode();
        return response.body().isBlank() ? json.createObjectNode() : json.readTree(response.body());
    }

    @Test void migratedLegacyAndTwoOwnerDraftPublicationRoundTrip() throws Exception {
        String schema = "editor_v2_qa_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        String origin = System.getenv().getOrDefault("DB_URL", "jdbc:postgresql://127.0.0.1:15433/wedding_invitation");
        String url = origin + (origin.contains("?") ? "&" : "?") + "currentSchema=" + schema;
        String user = System.getenv().getOrDefault("DB_USER", "postgres");
        String password = System.getenv().getOrDefault("DB_PASSWORD", "postgres");
        var migration = Flyway.configure().dataSource(url, user, password).defaultSchema(schema).schemas(schema).target("11").load();
        migration.migrate();
        UUID owner = UUID.randomUUID(), other = UUID.randomUUID(), template = UUID.randomUUID(), legacy = UUID.randomUUID();
        try (var connection = DriverManager.getConnection(url, user, password); var sql = connection.createStatement()) {
            sql.execute("INSERT INTO users(id,email,password_hash,full_name,plan_tier) VALUES ('" + owner + "','editor-owner@example.invalid','qa-only','Editor QA','PREMIUM'),('" + other + "','editor-other@example.invalid','qa-only','Other QA','FREE')");
            sql.execute("INSERT INTO wedding_templates(id,slug,name,description,style_category,color_code,color_label,thumbnail_url,preview_url) VALUES ('" + template + "','editor-qa-template','Editor QA','QA','ROMANTIC','#800020','Burgundy','/qa.jpg','/qa.html')");
            sql.execute("INSERT INTO wedding_invitations(id,user_id,template_id,slug,groom_name,bride_name,wedding_date,venue_name,venue_address,invitation_message,is_published,editor_data) VALUES ('" + legacy + "','" + owner + "','" + template + "','editor-legacy','Legacy Groom','Legacy Bride','2027-12-28T03:00:00Z','Venue','Address','Welcome',true,'{\"revision\":7,\"legacy\":\"preserve-me\"}'::jsonb)");
        }
        Class<?> application = Class.forName("vn.thiepcuoi.WeddingInvitationApplication");
        try (var context = new SpringApplicationBuilder(application).run(
                "--server.port=0", "--spring.datasource.url=" + url, "--spring.datasource.username=" + user,
                "--spring.datasource.password=" + password, "--spring.flyway.schemas=" + schema,
                "--spring.flyway.default-schema=" + schema, "--spring.jpa.properties.hibernate.default_schema=" + schema,
                "--app.jwt.secret=isolated-editor-database-test-key-not-for-real-accounts-2026",
                "--app.oauth.google.client-id=", "--app.oauth.google.client-secret=", "--logging.level.root=WARN", "--logging.level.org.springframework.web=INFO", "--debug=false")) {
            base = "http://127.0.0.1:" + ((WebServerApplicationContext) context).getWebServer().getPort() + "/api/v1";
            var jwt = context.getBean(JwtService.class);
            // This fixture represents verified historical Premium terms, not a paid label alone.
            var qaJdbc=context.getBean(org.springframework.jdbc.core.JdbcTemplate.class);UUID verifiedGrant=UUID.randomUUID();
            qaJdbc.update("INSERT INTO entitlement_grants(id,user_id,plan_code,benefits,status,activated_at,expires_at,legacy_terms) SELECT ?,?,'PREMIUM',configuration,'ACTIVE',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP+INTERVAL '60 months',true FROM pricing_plan_versions WHERE plan_code='PREMIUM' ORDER BY version LIMIT 1",verifiedGrant,owner);
            qaJdbc.update("UPDATE users SET current_entitlement_id=? WHERE id=?",verifiedGrant,owner);
            String ownerToken = jwt.generateToken(owner, "editor-owner@example.invalid", "USER");
            String otherToken = jwt.generateToken(other, "editor-other@example.invalid", "USER");
            var legacyPublic = call("GET", "/invitations/public/editor-legacy", null, null).path("data");
            assertEquals(200, status); assertEquals("Legacy Groom", legacyPublic.path("groomName").asString());
            assertTrue(legacyPublic.path("editorData").asString().contains("preserve-me"));
            assertEquals(7, legacyPublic.path("publishedRevision").asLong());
            assertTrue(legacyPublic.path("userId").isNull() || legacyPublic.path("userId").isMissingNode());
            call("GET", "/invitations/" + legacy, null, null); assertEquals(401, status);
            call("POST", "/media/upload", null, Map.of()); assertEquals(401, status);
            call("GET", "/invitations/" + legacy, otherToken, null); assertEquals(404, status);

            try (var connection = DriverManager.getConnection(url, user, password);
                 var update = connection.prepareStatement("UPDATE wedding_templates SET editor_manifest=?::jsonb,editor_manifest_version=? WHERE id=?")) {
                update.setString(1,json.writeValueAsString(Map.of("templateId","editor-qa-template","nodes",java.util.List.of(Map.of("id","photo","type","photo")))));
                update.setString(2,"qa-source-v2");update.setObject(3,template);assertEquals(1,update.executeUpdate());
            }
            var settings = Map.of("giftEnabled", false, "qrBankAccounts", java.util.List.of(), "sharedData", Map.of("personalizedFields", java.util.List.of("groomName", "brideName", "weddingDate"), "groomName", "Owner Groom", "brideName", "Owner Bride", "weddingDate", "2027-12-28"));
            String editorData = json.writeValueAsString(Map.of("engine", "CINELOVE_CANVAS_V1", "schemaVersion", 2, "manifestVersion", "qa-source-v2", "sourceTemplateId", "editor-qa-template", "revision", 1, "settings", settings, "designState", Map.of("photo", Map.of("type", "photo", "imageUrl", "/qa-image.jpg"))));
            var create = Map.of("templateId", template.toString(), "slug", "editor-flow-qa", "groomName", "Owner Groom", "brideName", "Owner Bride", "weddingDate", "2027-12-28T03:00:00Z", "editorData", editorData);
            JsonNode created = call("POST", "/invitations/drafts", ownerToken, create).path("data");
            assertEquals(201, status); String id = created.path("id").asString();
            assertEquals(1, created.path("draftRevision").asLong()); assertFalse(created.path("isPublished").asBoolean());
            call("GET", "/invitations/public/editor-flow-qa", null, null); assertEquals(404, status);
            call("PUT", "/invitations/" + UUID.randomUUID(), ownerToken, Map.of("expectedRevision", 0)); assertEquals(404, status);
            for (String method : java.util.List.of("GET", "PUT", "DELETE")) {
                call(method, "/invitations/" + id, otherToken, method.equals("PUT") ? Map.of("expectedRevision", 1) : null); assertEquals(404, status, method);
            }
            call("POST", "/invitations/" + id + "/publish", otherToken, Map.of("expectedRevision", 1, "confirmWarnings", true)); assertEquals(404, status);
            call("POST", "/invitations/" + id + "/publish", ownerToken, Map.of("expectedRevision", 0, "confirmWarnings", true)); assertEquals(409, status);
            call("POST", "/invitations/" + id + "/publish", ownerToken, Map.of("expectedRevision", 1, "confirmWarnings", true)); assertEquals(200, status);
            var before = call("GET", "/invitations/public/editor-flow-qa", null, null).path("data"); assertEquals("Owner Groom", before.path("groomName").asString());
            call("PUT", "/invitations/" + id, ownerToken, Map.of("expectedRevision", 1, "groomName", "Private New Groom", "editorData", editorData.replace("Owner Groom", "Private New Groom"))); assertEquals(200, status);
            call("PUT", "/invitations/" + id, ownerToken, Map.of("expectedRevision", 1, "groomName", "Stale Overwrite")); assertEquals(409, status);
            var current = call("GET", "/invitations/" + id, ownerToken, null).path("data"); assertEquals("Private New Groom", current.path("groomName").asString()); assertEquals(2, current.path("draftRevision").asLong());
            var frozen = call("GET", "/invitations/public/editor-flow-qa", null, null).path("data"); assertEquals("Owner Groom", frozen.path("groomName").asString()); assertEquals(1, frozen.path("draftRevision").asLong());
            call("PUT", "/invitations/" + id, ownerToken, Map.of("expectedRevision", 2, "slug", "new-public-link")); assertEquals(400, status);
            call("POST", "/invitations/" + id + "/publish", ownerToken, Map.of("expectedRevision", 2, "confirmWarnings", true)); assertEquals(200, status);
            var republished = call("GET", "/invitations/public/editor-flow-qa", null, null).path("data"); assertEquals("Private New Groom", republished.path("groomName").asString());
            call("POST", "/invitations/" + id + "/unpublish", ownerToken, Map.of("expectedRevision", 2)); assertEquals(200, status);
            call("GET", "/invitations/public/editor-flow-qa", null, null); assertEquals(404, status);
            var restored = call("GET", "/invitations/" + id, ownerToken, null).path("data"); assertNotNull(restored.get("publishedSnapshot")); assertEquals(2, restored.path("draftRevision").asLong());
            var history=call("GET","/invitations/"+id+"/revisions",ownerToken,null).path("data");assertEquals(200,status);assertEquals(2,history.size());
            String originalRevision=history.get(1).path("id").asString();
            call("GET","/invitations/"+id+"/revisions",null,null);assertEquals(401,status);
            call("GET","/invitations/"+id+"/revisions",otherToken,null);assertEquals(404,status);
            call("GET","/invitations/"+id+"/revisions/"+originalRevision,otherToken,null);assertEquals(404,status);
            call("GET","/invitations/"+legacy+"/revisions/"+originalRevision,ownerToken,null);assertEquals(404,status);
            var original=call("GET","/invitations/"+id+"/revisions/"+originalRevision,ownerToken,null).path("data");assertEquals(200,status);assertEquals("Owner Groom",original.path("groomName").asString());
            call("POST","/invitations/"+id+"/revisions/"+originalRevision+"/restore",ownerToken,Map.of("expectedRevision",1));assertEquals(409,status);
            var recovered=call("POST","/invitations/"+id+"/revisions/"+originalRevision+"/restore",ownerToken,Map.of("expectedRevision",2)).path("data");
            assertEquals(200,status);assertEquals(3,recovered.path("draftRevision").asLong());assertEquals("Owner Groom",recovered.path("groomName").asString());assertFalse(recovered.path("isPublished").asBoolean());
            assertEquals(restored.path("publishedSnapshot").asString(),recovered.path("publishedSnapshot").asString());
            call("GET","/invitations/public/editor-flow-qa",null,null);assertEquals(404,status);
            var noPhoto=(tools.jackson.databind.node.ObjectNode)json.readTree(editorData);noPhoto.set("designState",json.createObjectNode());
            call("PUT","/invitations/"+id,ownerToken,Map.of("expectedRevision",3,"editorData",json.writeValueAsString(noPhoto)));assertEquals(200,status);
            call("POST","/invitations/"+id+"/publish",ownerToken,Map.of("expectedRevision",4,"confirmWarnings",true));assertEquals(200,status);
            var repository=context.getBean(vn.thiepcuoi.invitation.repository.WeddingInvitationRepository.class);
            assertEquals(0,repository.countPublicMediaReferences("/qa-image.jpg"));assertEquals(1,repository.countOwnedMediaReferences(owner,"/qa-image.jpg"));assertEquals(0,repository.countOwnedMediaReferences(other,"/qa-image.jpg"));
            for(long revision=4;revision<56;revision++){call("PUT","/invitations/"+id,ownerToken,Map.of("expectedRevision",revision,"venueName","History limit QA "+revision));assertEquals(200,status);}
            var bounded=call("GET","/invitations/"+id+"/revisions",ownerToken,null).path("data");assertEquals(50,bounded.size());assertEquals(56,bounded.get(0).path("revision").asLong());
            assertEquals(0,repository.countOwnedMediaReferences(owner,"/qa-image.jpg"));
            System.out.println("EDITOR_V2_DATABASE_QA: migration11->16, legacy retained, two owners, anonymous401, wrong owner404, stale409, private/public isolation, republish, unpublish, full private cloud recovery, bounded50history, retained-media protection PASS; isolated schema=" + schema);
        }
    }
}
