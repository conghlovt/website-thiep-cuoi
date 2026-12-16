package vn.thiepcuoi.template;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.sql.Connection;
import java.sql.DriverManager;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.*;

/** Opt-in, unique schema only. Never updates the working database schema. */
@EnabledIfEnvironmentVariable(named = "LOVEA_DB_QA", matches = "true")
class LoveaBrandDatabaseTest {
    private static List<String> rows(Connection connection, String query) throws Exception {
        var values = new ArrayList<String>();
        try (var statement = connection.createStatement(); var results = statement.executeQuery(query)) {
            while (results.next()) values.add(results.getString(1));
        }
        return values;
    }

    private static void insertTemplate(Connection connection, UUID id, String slug, String source) throws Exception {
        String sql = "INSERT INTO wedding_templates(id,slug,name,description,style_category,color_code,color_label,thumbnail_url,preview_url"
                + (source == null ? "" : ",source") + ") VALUES (?,?,?,'Brand QA','ROMANTIC','#800020','Wine','/qa.jpg','/legacy/cinelove/qa.html'"
                + (source == null ? "" : ",?") + ")";
        try (var statement = connection.prepareStatement(sql)) {
            statement.setObject(1, id); statement.setString(2, slug); statement.setString(3, "Lovea QA " + slug);
            if (source != null) statement.setString(4, source);
            assertEquals(1, statement.executeUpdate());
        }
    }

    @Test void v17UnifiesSourceAndApiAliasesWithoutRewritingSavedDocuments() throws Exception {
        String schema = "lovea_brand_qa_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        String origin = System.getenv().getOrDefault("DB_URL", "jdbc:postgresql://127.0.0.1:15433/wedding_invitation");
        String[] parts = origin.split("\\?", 2);
        String options = parts.length == 2 ? Arrays.stream(parts[1].split("&"))
                .filter(value -> !value.startsWith("currentSchema=")).collect(Collectors.joining("&")) : "";
        String url = parts[0] + "?" + (options.isBlank() ? "" : options + "&") + "currentSchema=" + schema;
        String user = System.getenv().getOrDefault("DB_USER", "postgres");
        String password = System.getenv().getOrDefault("DB_PASSWORD", "postgres");
        Flyway.configure().dataSource(url, user, password).defaultSchema(schema).schemas(schema).target("16").load().migrate();
        try {
            UUID owner = UUID.randomUUID(), template = UUID.randomUUID(), invitation = UUID.randomUUID();
            try (var connection = DriverManager.getConnection(url, user, password)) {
                insertTemplate(connection, template, "brand-catalog-one", "CINELOVE");
                insertTemplate(connection, UUID.randomUUID(), "brand-catalog-two", "CHUNGDOI");
                insertTemplate(connection, UUID.randomUUID(), "brand-custom", "CUSTOM");
                try (var statement = connection.prepareStatement("INSERT INTO users(id,email,password_hash,full_name) VALUES (?,'brand-qa@example.invalid','qa-only','Lovea QA')")) {
                    statement.setObject(1, owner); statement.executeUpdate();
                }
                String editor = "{\"engine\":\"CINELOVE_CANVAS_V1\",\"custom\":{\"text\":\"original content\",\"imageUrl\":\"/legacy/cinelove/old.jpg\"}}";
                try (var statement = connection.prepareStatement("INSERT INTO wedding_invitations(id,user_id,template_id,slug,groom_name,bride_name,wedding_date,venue_name,venue_address,invitation_message,editor_data,published_snapshot,draft_revision,published_revision) VALUES (?,?,?,'brand-saved-qa','QA Groom','QA Bride','2030-06-08T03:00:00Z','QA Venue','QA Address','Original message',?::jsonb,?::jsonb,7,6)")) {
                    statement.setObject(1, invitation); statement.setObject(2, owner); statement.setObject(3, template);
                    statement.setString(4, editor); statement.setString(5, "{\"editorData\":\"unchanged published evidence\",\"groomName\":\"QA Groom\"}");
                    statement.executeUpdate();
                }
                try (var statement = connection.prepareStatement("INSERT INTO invitation_revisions(id,invitation_id,owner_id,draft_revision,reason,snapshot,size_bytes,created_at) VALUES (?,?,?,7,'saved',?,123,CURRENT_TIMESTAMP)")) {
                    statement.setObject(1, UUID.randomUUID()); statement.setObject(2, invitation); statement.setObject(3, owner);
                    statement.setString(4, "  {\"original\":\"revision evidence\",\"engine\":\"CINELOVE_CANVAS_V1\"}  ");
                    statement.executeUpdate();
                }
                // V25 intentionally retires template classification; all artwork and identity fields remain unchanged.
                String templateProjection = "SELECT (to_jsonb(t)-ARRAY['tier','source','admin_status','admin_config','admin_version','admin_published_version','admin_generated'])::text FROM wedding_templates t ORDER BY id";
                String invitationProjection = "SELECT (to_jsonb(t)-ARRAY['admin_archived','admin_publish_error','entitlement_grant_id'])::text FROM wedding_invitations t ORDER BY id";
                var beforeTemplates = rows(connection, templateProjection);
                var beforeInvitations = rows(connection, invitationProjection);
                var beforeRevisions = rows(connection, "SELECT row_to_json(t)::text FROM invitation_revisions t ORDER BY id");
                // Compare the migrations predating V17; later additive migrations are valid.
                String priorMigrationHistory = "SELECT version || ':' || checksum FROM flyway_schema_history WHERE success "
                        + "AND version IN ('1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16') ORDER BY installed_rank";
                var history = rows(connection, priorMigrationHistory);

                Flyway.configure().dataSource(url, user, password).defaultSchema(schema).schemas(schema).load().migrate();
                assertEquals(beforeTemplates, rows(connection, templateProjection));
                assertEquals(beforeInvitations, rows(connection, invitationProjection));
                assertEquals(beforeRevisions, rows(connection, "SELECT row_to_json(t)::text FROM invitation_revisions t ORDER BY id"));
                assertEquals(history, rows(connection, priorMigrationHistory));
                assertEquals(List.of("2"), rows(connection, "SELECT count(*)::text FROM wedding_templates WHERE source='LOVEA'"));
                assertEquals(List.of("CUSTOM"), rows(connection, "SELECT source FROM wedding_templates WHERE slug='brand-custom'"));
                insertTemplate(connection, UUID.randomUUID(), "brand-new-default", null);
                assertEquals(List.of("LOVEA"), rows(connection, "SELECT source FROM wedding_templates WHERE slug='brand-new-default'"));
            }

            try (var context = new SpringApplicationBuilder(Class.forName("vn.thiepcuoi.WeddingInvitationApplication")).run(
                    "--server.port=0", "--spring.datasource.url=" + url, "--spring.datasource.username=" + user,
                    "--spring.datasource.password=" + password, "--spring.flyway.schemas=" + schema,
                    "--spring.flyway.default-schema=" + schema, "--spring.jpa.properties.hibernate.default_schema=" + schema,
                    "--app.jwt.secret=isolated-lovea-brand-test-key-not-for-real-accounts-2026",
                    "--app.oauth.google.client-id=", "--app.oauth.google.client-secret=", "--logging.level.root=WARN", "--debug=false")) {
                String base = "http://127.0.0.1:" + ((WebServerApplicationContext) context).getWebServer().getPort();
                var http = HttpClient.newHttpClient(); var json = new ObjectMapper();
                for (String source : List.of("LOVEA", "CINELOVE", "CHUNGDOI")) {
                    var response = http.send(HttpRequest.newBuilder(URI.create(base + "/api/v1/templates?source=" + source)).GET().build(), HttpResponse.BodyHandlers.ofString());
                    assertEquals(200, response.statusCode());
                    var data = json.readTree(response.body()).path("data");
                    assertEquals(3, data.path("totalElements").asLong(), response.body());
                    for (var item : data.path("items")) assertEquals("LOVEA", item.path("source").asString());
                }
            }
        } finally {
            assertTrue(schema.matches("lovea_brand_qa_[a-f0-9]{12}"));
            try (var connection = DriverManager.getConnection(origin, user, password); var statement = connection.createStatement()) {
                statement.execute("DROP SCHEMA " + schema + " CASCADE");
            }
        }
    }
}
