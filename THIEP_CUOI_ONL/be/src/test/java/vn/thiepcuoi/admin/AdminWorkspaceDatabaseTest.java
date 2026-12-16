package vn.thiepcuoi.admin;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.auth.admin.AdminCrypto;
import vn.thiepcuoi.common.security.JwtService;
import java.net.URI;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.sql.*;
import java.time.*;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

/** Real security/API/database integration. Only disposable loopback schemas are touched. */
@EnabledIfEnvironmentVariable(named="LOVEA_DB_QA",matches="true")
class AdminWorkspaceDatabaseTest {
    private static final String DB="jdbc:postgresql://127.0.0.1:15433/wedding_invitation";
    private static final String ORIGIN="http://127.0.0.1:5284", PASSWORD="WorkspaceOnlyQa@2026!";
    private final ObjectMapper json=new ObjectMapper();
    private final HttpClient http=HttpClient.newHttpClient();
    private String base;
    private final class Client {
        String cookie,csrf;
        JsonNode call(int status,String method,String path,Object input) throws Exception {return call(status,method,path,input,ORIGIN,true,null);}
        JsonNode call(int status,String method,String path,Object input,String origin,boolean sendCsrf,String bearer) throws Exception {
            var request=HttpRequest.newBuilder(URI.create(base+path)).header("Accept","application/json");
            if(origin!=null)request.header("Origin",origin);if(cookie!=null)request.header("Cookie",cookie);
            if(sendCsrf && csrf!=null)request.header("X-Admin-CSRF",csrf);if(bearer!=null)request.header("Authorization","Bearer "+bearer);
            if(!method.equals("GET"))request.header("Content-Type","application/json");
            request.method(method,input==null?HttpRequest.BodyPublishers.noBody():HttpRequest.BodyPublishers.ofString(json.writeValueAsString(input),StandardCharsets.UTF_8));
            var response=http.send(request.build(),HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            assertEquals(status,response.statusCode(),method+" "+path+" => "+response.body());
            for(String value:response.headers().allValues("Set-Cookie"))if(value.startsWith("lovea_owner_session="))cookie=value.split(";",2)[0];
            var data=response.body().isBlank()?json.createObjectNode():json.readTree(response.body()).path("data");
            if(data.hasNonNull("csrfToken"))csrf=data.path("csrfToken").asString();
            if(data.path("session").hasNonNull("csrfToken"))csrf=data.path("session").path("csrfToken").asString();return data;
        }
    }
    private static Connection connect(String url)throws Exception {return DriverManager.getConnection(url,"postgres","postgres");}
    private static void user(Connection connection,UUID id,String email,String role,String hash)throws Exception {
        try(var sql=connection.prepareStatement("INSERT INTO users(id,email,password_hash,full_name,role,account_status,plan_tier) VALUES (?,?,?,'Isolated workspace QA',?,'ACTIVE','FREE')")) {
            sql.setObject(1,id);sql.setString(2,email);sql.setString(3,hash);sql.setString(4,role);sql.executeUpdate();
        }
    }
    private static void resetStep(String url,UUID owner)throws Exception {
        try(var connection=connect(url);var sql=connection.prepareStatement("UPDATE admin_mfa_credentials SET last_accepted_step=-1 WHERE user_id=?")){sql.setObject(1,owner);sql.executeUpdate();}
    }
    @Test void completeWorkspaceSecurityAndBrowserFixture()throws Exception {
        String schema="admin_workspace_qa_"+UUID.randomUUID().toString().replace("-","");String url=DB+"?currentSchema="+schema;
        UUID owner=UUID.randomUUID(),uiOwner=UUID.randomUUID(),customer=UUID.randomUUID(),invitation=UUID.randomUUID();
        String ownerEmail="ops-owner@example.invalid",uiEmail="workspace-ui@example.invalid",secret=AdminCrypto.secret();
        byte[] keyBytes=new byte[32];Arrays.fill(keyBytes,(byte)43);String key=Base64.getEncoder().encodeToString(keyBytes);
        boolean browser="true".equals(System.getenv("LOVEA_ADMIN_BROWSER_QA"));
        boolean publicBrowser=browser && "true".equals(System.getenv("LOVEA_PUBLIC_BROWSER_QA"));
        Path fixture=Path.of("..","..",".tmp-control-center-qa","admin-workspace-fixture.json").toAbsolutePath().normalize(),done=fixture.resolveSibling("admin-workspace-browser.done");
        Path publicDone=fixture.resolveSibling("admin-public-browser.done");
        try {
            Flyway.configure().dataSource(url,"postgres","postgres").schemas(schema).defaultSchema(schema).target("20").load().migrate();
            try(var connection=connect(url)){String hash=new BCryptPasswordEncoder(12).encode(PASSWORD);user(connection,owner,ownerEmail,"OWNER",hash);user(connection,uiOwner,uiEmail,"OWNER",hash);user(connection,customer,"workspace-customer@example.invalid","USER",hash);}
            try(var context=new SpringApplicationBuilder(Class.forName("vn.thiepcuoi.WeddingInvitationApplication")).run(
                "--server.port="+(browser?"18094":"0"),"--spring.datasource.url="+url,"--spring.datasource.username=postgres","--spring.datasource.password=postgres",
                "--spring.flyway.schemas="+schema,"--spring.flyway.default-schema="+schema,"--spring.jpa.properties.hibernate.default_schema="+schema,
                "--app.jwt.secret=isolated-workspace-jwt-key-for-test-not-production-2026","--app.payments.sepay-webhook-key=isolated-workspace-payment-key-never-production","--app.admin.mfa.key="+key,"--app.admin.cookie-secure=false","--app.admin.allowed-origins="+ORIGIN,"--app.cors.allowed-origins="+ORIGIN,
                "--app.oauth.google.client-id=","--app.oauth.google.client-secret=","--logging.level.root=WARN")) {
                base="http://127.0.0.1:"+((WebServerApplicationContext)context).getWebServer().getPort()+"/api/v1";
                UUID template;
                try(var connection=connect(url);var sql=connection.createStatement();var row=sql.executeQuery("SELECT id FROM wedding_templates ORDER BY code LIMIT 1")){assertTrue(row.next());template=row.getObject(1,UUID.class);}
                try(var connection=connect(url)) {
                    try(var sql=connection.prepareStatement("INSERT INTO admin_mfa_credentials(user_id,encrypted_secret,enabled) VALUES (?,?,true)")){sql.setObject(1,owner);sql.setString(2,new AdminCrypto(key).encrypt(owner,secret));sql.executeUpdate();}
                    try(var sql=connection.prepareStatement("INSERT INTO wedding_invitations(id,user_id,template_id,slug,groom_name,bride_name,wedding_date,venue_name,venue_address,invitation_message) VALUES (?,?,?,'workspace-qa-invitation','QA Groom','QA Bride','2030-01-01T00:00:00Z','QA Venue','QA Address','QA Invitation')")){sql.setObject(1,invitation);sql.setObject(2,customer);sql.setObject(3,template);sql.executeUpdate();}
                }
                Client admin=new Client(),anonymous=new Client();
                anonymous.call(401,"GET","/admin/workspace",null);
                var jwt=context.getBean(JwtService.class).generateToken(customer,"workspace-customer@example.invalid","USER");
                anonymous.call(401,"GET","/admin/workspace",null,ORIGIN,true,jwt);
                assertEquals("MFA_REQUIRED",admin.call(200,"POST","/admin-auth/login",Map.of("email",ownerEmail,"password",PASSWORD)).path("state").asString());
                admin.call(401,"GET","/admin/workspace",null);
                String code=AdminCrypto.totp(secret,Instant.now().getEpochSecond()/30);
                admin.call(200,"POST","/admin-auth/mfa/verify",Map.of("code",code));
                var workspace=admin.call(200,"GET","/admin/workspace",null);
                for(String field:List.of("templates","invitations","customers","orders","plans","ledgerEntries","expenses","fundings"))assertTrue(workspace.path(field).isArray(),field);
                assertTrue(workspace.path("templates").size()>=1);assertEquals(3,workspace.path("plans").size());
                assertFalse(workspace.toString().contains("password_hash"));assertFalse(workspace.toString().contains("encrypted_secret"));
                admin.call(403,"PATCH","/admin/profile",Map.of("fullName","QA","email",ownerEmail),ORIGIN,false,null);
                admin.call(403,"PATCH","/admin/profile",Map.of("fullName","QA","email",ownerEmail),"https://foreign.example.invalid",true,null);
                admin.call(200,"PATCH","/admin/profile",Map.of("fullName","Updated isolated Owner","email",ownerEmail));
                var general=json.convertValue(workspace.path("settings").path("general"), new tools.jackson.core.type.TypeReference<LinkedHashMap<String,Object>>() {});
                general.putAll(Map.of("reason","Verify public contacts","supportPhone","0380000456",
                    "supportEmail","contact@example.invalid","zaloOaUrl","0880000444"));
                admin.call(200,"PUT","/admin/settings/general",general);
                var contacts=anonymous.call(200,"GET","/platform/config",null);
                assertEquals("0380000456",contacts.path("supportPhone").asString());
                assertEquals("contact@example.invalid",contacts.path("supportEmail").asString());
                assertEquals("https://zalo.me/0880000444",contacts.path("zaloOaUrl").asString());
                general.put("zaloOaUrl","https://example.invalid/contact");
                admin.call(400,"PUT","/admin/settings/general",general);
                assertEquals(contacts,anonymous.call(200,"GET","/platform/config",null));
                general.put("zaloOaUrl","https://zalo.me/0880000444");
                general.putAll(Map.of("maintenanceMode",true,"reason","Verify isolated maintenance boundary"));
                admin.call(200,"PUT","/admin/settings/general",general);
                anonymous.call(503,"POST","/invitations",Map.of(),ORIGIN,true,jwt);
                anonymous.call(503,"POST","/invitations/drafts",Map.of(),ORIGIN,true,jwt);
                anonymous.call(200,"GET","/invitations/"+invitation,null,ORIGIN,true,jwt);
                general.put("maintenanceMode",false);admin.call(200,"PUT","/admin/settings/general",general);
                anonymous.call(404,"GET","/invitations/public/workspace-qa-invitation/branding",null);
                try(var connection=connect(url);var sql=connection.prepareStatement("UPDATE wedding_invitations SET is_published=true WHERE id=?")){sql.setObject(1,invitation);sql.executeUpdate();}
                assertEquals(general.get("freeWatermarkText"),anonymous.call(200,"GET","/invitations/public/workspace-qa-invitation/branding",null).path("watermarkText").asString());
                var settings=json.convertValue(workspace.path("settings").path("payments"), new tools.jackson.core.type.TypeReference<LinkedHashMap<String,Object>>() {});
                settings.putAll(Map.of("sepayEnabled",true,"webhookUrl","https://workspace-qa.example.invalid/sepay","bankName","Fixture bank","bankBin","970422","accountNumber","1234500011","accountHolder","WORKSPACE QA","reason","Configure isolated test receiver"));
                settings.put("gatewayFeePercent",1.25);
                settings.put("refundWindowDays",14);
                admin.call(200,"PUT","/admin/settings/payments",settings);
                var publicConfig=anonymous.call(200,"GET","/platform/config",null);
                assertEquals(14,publicConfig.path("refundWindowDays").asInt());
                for (var keyName:List.of("gatewayFeePercent","bankBin","accountNumber","accountHolder","webhookUrl"))
                    assertFalse(publicConfig.has(keyName));
                anonymous.call(400,"POST","/orders/checkout",Map.of("planCode","UNKNOWN","invitationId",invitation),ORIGIN,true,jwt);
                anonymous.call(404,"POST","/orders/checkout",Map.of("planCode","VIP","invitationId",UUID.randomUUID()),ORIGIN,true,jwt);
                var order=anonymous.call(201,"POST","/orders/checkout",Map.of("planCode","VIP","invitationId",invitation),ORIGIN,true,jwt);String orderId=order.path("id").asString();assertFalse(orderId.isBlank());
                assertEquals(14,order.path("refundWindowDays").asInt());
                assertEquals(259000,order.path("amountVnd").asInt());
                var savedOrder=admin.call(200,"GET","/admin/workspace",null).path("orders").get(0);
                assertEquals(3238,savedOrder.path("estimatedFeeVnd").asInt());
                assertEquals(0,savedOrder.path("paymentFeeVnd").asInt());
                var evidence=Map.of("transactionRef","HTTP-QA-RECEIPT","receivedAmountVnd",259000,"receiverAccount","1234500011","evidence","Isolated test proof","reason","Verify local fixture");
                try(var connection=connect(url);var sql=connection.prepareStatement("UPDATE admin_auth_sessions SET reauthenticated_at=CURRENT_TIMESTAMP-INTERVAL '16 minutes' WHERE user_id=?")){sql.setObject(1,owner);sql.executeUpdate();}
                admin.call(403,"POST","/admin/orders/"+orderId+"/confirm",evidence);
                resetStep(url,owner);String freshCode=AdminCrypto.totp(secret,Instant.now().getEpochSecond()/30);
                admin.call(200,"POST","/admin-auth/step-up",Map.of("code",freshCode));
                admin.call(401,"POST","/admin-auth/step-up",Map.of("code",freshCode));
                admin.call(200,"POST","/admin/orders/"+orderId+"/confirm",evidence);admin.call(200,"POST","/admin/orders/"+orderId+"/confirm",evidence);
                assertEquals("",anonymous.call(200,"GET","/invitations/public/workspace-qa-invitation/branding",null).path("watermarkText").asString());
                try(var connection=connect(url);var sql=connection.prepareStatement("UPDATE wedding_invitations SET is_published=false WHERE id=?")){sql.setObject(1,invitation);sql.executeUpdate();}
                try(var connection=connect(url);var sql=connection.createStatement();var row=sql.executeQuery("SELECT count(*) FROM order_payments WHERE order_id='"+orderId+"'")){assertTrue(row.next());assertEquals(1,row.getLong(1));}
                anonymous.call(409,"POST","/orders/checkout",Map.of("planCode","BASIC","invitationId",invitation),ORIGIN,true,jwt);
                UUID uiCustomer=UUID.randomUUID();try(var connection=connect(url)){user(connection,uiCustomer,"workspace-ui-customer@example.invalid","USER",new BCryptPasswordEncoder(12).encode(PASSWORD));}
                String uiJwt=context.getBean(JwtService.class).generateToken(uiCustomer,"workspace-ui-customer@example.invalid","USER");
                settings.put("sepayEnabled",false);
                settings.put("bankBin","");
                admin.call(200,"PUT","/admin/settings/payments",settings);
                anonymous.call(409,"POST","/orders/checkout",Map.of("planCode","BASIC"),ORIGIN,true,uiJwt);
                settings.put("bankBin","970422");
                admin.call(200,"PUT","/admin/settings/payments",settings);
                var uiOrder=anonymous.call(201,"POST","/orders/checkout",Map.of("planCode","BASIC"),ORIGIN,true,uiJwt);
                assertTrue(uiOrder.path("manualReview").asBoolean());
                assertEquals("PENDING",uiOrder.path("paymentStatus").asString());
                assertTrue(uiOrder.path("vietQrUrl").asString().contains("970422-1234500011"));
                resetStep(url,owner);var recovery=admin.call(200,"POST","/admin/recovery-codes",Map.of("currentPassword",PASSWORD,"code",AdminCrypto.totp(secret,Instant.now().getEpochSecond()/30)));assertEquals(10,recovery.path("recoveryCodes").size());
                assertTrue(admin.call(200,"GET","/admin/audit",null).path("total").asLong()>=3);
                admin.call(401,"POST","/admin/password",Map.of("currentPassword","IncorrectPassword@2026!","newPassword","AnotherPassword@2026!","code","000000"));
                assertTrue(admin.call(200,"GET","/admin/audit",null).path("items").toString().contains("OWNER_PASSWORD_FAILURE"));
                resetStep(url,owner);String newPassword=" NewWorkspacePassword@2026! ";
                admin.call(204,"POST","/admin/password",Map.of("currentPassword",PASSWORD,"newPassword",newPassword,"code",AdminCrypto.totp(secret,Instant.now().getEpochSecond()/30)));
                assertEquals("ANONYMOUS",admin.call(200,"GET","/admin-auth/session",null).path("state").asString());
                assertEquals("MFA_REQUIRED",admin.call(200,"POST","/admin-auth/login",Map.of("email",ownerEmail,"password",newPassword)).path("state").asString());
                admin.call(204,"POST","/admin-auth/logout",Map.of());
                if(browser) {
                    Files.createDirectories(fixture.getParent());Files.deleteIfExists(done);Files.deleteIfExists(publicDone);
                    Files.writeString(fixture,json.writeValueAsString(Map.of("origin",ORIGIN,"api",base,"schema",schema,"email",uiEmail,"password",PASSWORD,"customerId",customer.toString(),"invitationId",invitation.toString(),"pendingOrderId",uiOrder.path("id").asString(),"bankAccount","1234500011","bankBin","970422")),StandardCharsets.UTF_8);
                    System.out.println("ADMIN_WORKSPACE_BROWSER_READY");long deadline=System.nanoTime()+Duration.ofMinutes(20).toNanos();
                    while((!Files.exists(done)||(publicBrowser&&!Files.exists(publicDone)))&&System.nanoTime()<deadline)Thread.sleep(500);
                    assertTrue(Files.exists(done),"Workspace browser completion missing");
                    if(publicBrowser)assertTrue(Files.exists(publicDone),"Public browser completion missing");
                }
            }
        } finally {
            if(browser){Files.deleteIfExists(fixture);Files.deleteIfExists(done);Files.deleteIfExists(publicDone);}
            assertTrue(schema.matches("admin_workspace_qa_[a-f0-9]{32}"));
            try(var connection=connect(DB);var sql=connection.createStatement()){sql.execute("DROP SCHEMA IF EXISTS "+schema+" CASCADE");}
        }
    }
}
