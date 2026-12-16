package vn.thiepcuoi.admin.core;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ObjectNode;
import vn.thiepcuoi.auth.admin.AdminAuthFailure;
import vn.thiepcuoi.invitation.service.WeddingInvitationService;
import vn.thiepcuoi.invitation.service.InvitationRevisionStore;
import vn.thiepcuoi.invitation.repository.WeddingInvitationRepository;
import vn.thiepcuoi.admin.AdminOperationsSupport;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import java.util.concurrent.*;
import java.sql.*;
import java.util.*;
import java.io.*;
import java.awt.image.BufferedImage;
import javax.imageio.ImageIO;
import static org.junit.jupiter.api.Assertions.*;

/** Real migration, structured-template, media, customer and invitation persistence checks. */
@EnabledIfEnvironmentVariable(named="LOVEA_DB_QA",matches="true")
class AdminCoreDatabaseTest {
    private static final String DB="jdbc:postgresql://127.0.0.1:15433/wedding_invitation";
    private static void concurrentSupport(ConfigurableApplicationContext context,UUID actor,UUID invitation,long revision)throws Exception {
        var barrier=new CyclicBarrier(2);var actual=context.getBean(WeddingInvitationRepository.class);
        var wrapper=(WeddingInvitationRepository)java.lang.reflect.Proxy.newProxyInstance(WeddingInvitationRepository.class.getClassLoader(),new Class<?>[]{WeddingInvitationRepository.class},(proxy,method,args)->{
            try{Object result=method.invoke(actual,args);if(method.getName().equals("findById"))barrier.await(5,TimeUnit.SECONDS);return result;}
            catch(java.lang.reflect.InvocationTargetException error){throw error.getCause();}
        });
        var json=context.getBean(ObjectMapper.class);
        var core=new AdminCoreService(context.getBean(JdbcTemplate.class),json,context.getBean(AdminOperationsSupport.class),context.getBean(WeddingInvitationService.class),wrapper,context.getBean(InvitationRevisionStore.class));
        var transaction=new TransactionTemplate(context.getBean(PlatformTransactionManager.class));transaction.setTimeout(10);
        try(var executor=Executors.newFixedThreadPool(2)){
            List<Future<Boolean>> operations=new ArrayList<>();
            for(String status:List.of("PUBLISHED","DRAFT"))operations.add(executor.submit(()->{
                SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(actor,null,List.of(new SimpleGrantedAuthority("OWNER_MFA"))));
                try{transaction.executeWithoutResult(tx->core.changeInvitation(invitation,json.createObjectNode().put("status",status).put("expectedRevision",revision).put("reason","Concurrent support QA"),false));return true;}
                catch(org.springframework.dao.OptimisticLockingFailureException expected){return false;}
                finally{SecurityContextHolder.clearContext();}
            }));
            try{int successes=0;for(var operation:operations)if(operation.get(15,TimeUnit.SECONDS))successes++;assertEquals(1,successes,"Exactly one simultaneous lifecycle edit must win");}
            finally{executor.shutdownNow();}
        }
    }
    @Test void persistedCoreOperationsPreserveSourceAndCustomerPublication() throws Exception {
        String schema="admin_core_qa_"+UUID.randomUUID().toString().replace("-","");
        String url=DB+"?currentSchema="+schema;
        UUID actor=UUID.randomUUID(),customer=UUID.randomUUID(),invitation=UUID.randomUUID();
        ObjectMapper json=new ObjectMapper();
        try {
            Flyway.configure().dataSource(url,"postgres","postgres").schemas(schema).defaultSchema(schema).load().migrate();
            try(var context=new SpringApplicationBuilder(Class.forName("vn.thiepcuoi.WeddingInvitationApplication")).run(
                "--server.port=0","--spring.datasource.url="+url,"--spring.datasource.username=postgres","--spring.datasource.password=postgres",
                "--spring.flyway.schemas="+schema,"--spring.flyway.default-schema="+schema,"--spring.jpa.properties.hibernate.default_schema="+schema,
                "--app.jwt.secret=isolated-core-jwt-key-not-production-2026-adequate-length",
                "--app.admin.mfa.key=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=","--app.oauth.google.client-id=","--app.oauth.google.client-secret=","--logging.level.root=WARN")) {
                JdbcTemplate jdbc=context.getBean(JdbcTemplate.class);
                jdbc.update("INSERT INTO users(id,email,password_hash,full_name,role,plan_tier) VALUES (?,'core-owner@example.invalid','unused-test-only','Core Owner','OWNER','FREE'),(?,'core-customer@example.invalid','unused-test-only','Core Customer','USER','PREMIUM')",actor,customer);
                SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(actor,null,List.of(new SimpleGrantedAuthority("OWNER_MFA"))));
                var core=context.getBean(AdminCoreService.class);var publicTemplates=context.getBean(AdminTemplatePublicController.class);
                var bytes=new ByteArrayOutputStream();ImageIO.write(new BufferedImage(30,40,BufferedImage.TYPE_INT_RGB),"png",bytes);
                var upload=core.upload(new MockMultipartFile("file","core.png","image/png",bytes.toByteArray()));
                assertTrue(upload.get("url").toString().startsWith("/api/v1/templates/media/"));
                assertThrows(RuntimeException.class,()->core.upload(new MockMultipartFile("file","evil.png","image/png","<svg onload='alert(1)'/>".getBytes())));
                ObjectNode config=AdminTemplateConfig.defaults(json,Map.of("color_code","#8b5e5e"));
                config.put("name","Core generated QA");config.put("slug","core-generated-qa");config.put("code","");config.put("tier","FREE");config.put("status","DRAFT");config.put("styleLabel","Thanh lịch");
                var cover=(ObjectNode)config.path("cover");cover.put("sampleGroom","QA Groom");cover.put("sampleBride","QA Bride");cover.put("sampleDate","01.01.2030");cover.put("sampleVenue","QA Venue");
                var image=config.withArray("demoImages").addObject();image.put("id","qa-photo");image.put("label","Ảnh QA");image.put("url",upload.get("url").toString());image.put("aspect","portrait");image.putArray("palette").add("#8b5e5e").add("#d8b7a6");
                var created=core.saveTemplate(null,config);UUID template=UUID.fromString(created.get("id").toString());assertNotEquals("",created.get("code"));
                assertEquals(409,assertThrows(AdminAuthFailure.class,()->core.templateStatus(template,json.createObjectNode().put("status","PUBLISHED").put("reason","Missing version"))).status());
                ObjectNode publish=json.createObjectNode().put("status","PUBLISHED").put("reason","Publish QA template").put("expectedVersion",1);
                var published=core.templateStatus(template,publish);assertEquals("PUBLISHED",published.get("status"));assertEquals(2L,((Number)published.get("version")).longValue());
                String originalDocument=publicTemplates.document(template,2L).getBody();assertNotNull(originalDocument);assertTrue(originalDocument.contains("core-photo-qa-photo"));
                assertEquals(409,assertThrows(AdminAuthFailure.class,()->core.templateStatus(template,publish)).status());
                var edited=json.valueToTree(published);((ObjectNode)edited).put("reason","Edit QA metadata");((ObjectNode)edited.path("cover")).put("sampleBride","Updated Bride");core.saveTemplate(template,edited);
                assertEquals(originalDocument,publicTemplates.document(template,2L).getBody());assertTrue(publicTemplates.document(template,3L).getBody().contains("Updated Bride"));
                var duplicate=core.duplicateTemplate(template,json.createObjectNode());assertEquals("DRAFT",duplicate.get("status"));assertNotEquals(template.toString(),duplicate.get("id").toString());
                var notes=json.createObjectNode().put("notes","Customer support note").put("reason","Record requested support");assertEquals("Customer support note",core.customerNotes(customer,notes).get("notes"));
                UUID paidOrder=UUID.randomUUID();
                jdbc.update("INSERT INTO pricing_orders(id,user_id,plan_code,amount_vnd,payment_status) VALUES (?,?,'PREMIUM',299000,'PAID')",paidOrder,customer);
                jdbc.update("INSERT INTO entitlement_grants(id,order_id,user_id,plan_code,benefits) VALUES (?,?,?,'PREMIUM','{\"code\":\"PREMIUM\"}'::jsonb)",UUID.randomUUID(),paidOrder,customer);
                assertEquals(409,assertThrows(AdminAuthFailure.class,()->core.customerPlan(customer,json.createObjectNode().put("planCode","FREE").put("reason","Must preserve purchased benefits"))).status());
                assertEquals("PREMIUM",jdbc.queryForObject("SELECT plan_tier FROM users WHERE id=?",String.class,customer));
                assertEquals("LOCKED",core.customerStatus(customer,json.createObjectNode().put("accountStatus","LOCKED").put("reason","Security fixture")).get("accountStatus"));
                assertThrows(AdminAuthFailure.class,()->core.customerStatus(actor,json.createObjectNode().put("accountStatus","LOCKED").put("reason","Must not lock Owner via customer API")));
                jdbc.update("INSERT INTO wedding_invitations(id,user_id,template_id,slug,groom_name,bride_name,wedding_date,venue_name,venue_address,invitation_message) VALUES (?,?,?,'core-invitation-qa','QA Groom','QA Bride','2030-01-01','QA Venue','QA Address','Welcome')",invitation,customer,template);
                core.customerStatus(customer,json.createObjectNode().put("accountStatus","ACTIVE").put("reason","Restore fixture"));
                var action=json.createObjectNode().put("status","PUBLISHED").put("reason","Customer requested publication").put("expectedRevision",0);
                assertEquals(409,assertThrows(AdminAuthFailure.class,()->core.changeInvitation(invitation,json.createObjectNode().put("status","PUBLISHED").put("reason","Missing revision"),false)).status());
                assertEquals("PUBLISHED",core.changeInvitation(invitation,action,false).get("status"));
                assertEquals(customer,jdbc.queryForObject("SELECT user_id FROM wedding_invitations WHERE id=?",UUID.class,invitation));
                assertNotNull(jdbc.queryForObject("SELECT published_snapshot::text FROM wedding_invitations WHERE id=?",String.class,invitation));
                action.put("slug","do-not-break-sent-link");assertThrows(RuntimeException.class,()->core.changeInvitation(invitation,action,false));
                assertEquals("core-invitation-qa",jdbc.queryForObject("SELECT slug FROM wedding_invitations WHERE id=?",String.class,invitation));
                action.put("slug","core-invitation-qa").put("status","ARCHIVED");assertEquals("ARCHIVED",core.changeInvitation(invitation,action,false).get("status"));
                assertFalse(jdbc.queryForObject("SELECT is_published FROM wedding_invitations WHERE id=?",Boolean.class,invitation));
                concurrentSupport(context,actor,invitation,0);
                assertEquals(0L,jdbc.queryForObject("SELECT count(*) FROM wedding_invitations WHERE id=? AND admin_archived=true AND is_published=true",Long.class,invitation));
                ObjectNode draft=json.valueToTree(core.template(template));
                draft.put("status","DRAFT").put("name","PRIVATE_DRAFT_METADATA").put("reason","Private changes must stay private");
                ((ObjectNode)draft.path("cover")).put("sampleBride","PRIVATE_DRAFT_BRIDE");
                core.saveTemplate(template,draft);
                JsonNode catalog=json.valueToTree(((org.springframework.http.ResponseEntity<?>)publicTemplates.catalog()).getBody()).path("data");
                assertFalse(catalog.toString().contains("PRIVATE_DRAFT"));
                JsonNode publicRow=null;for(JsonNode item:catalog)if(item.path("id").asString().equals(template.toString()))publicRow=item;
                assertNotNull(publicRow);assertEquals("Core generated QA",publicRow.path("name").asString());
                assertEquals("Updated Bride",publicRow.path("config").path("cover").path("sampleBride").asString());
                assertTrue(publicRow.path("preview_url").asString().endsWith("version=3"));
                var originals=(List<?>)core.snapshot().get("templates");
                UUID originalId=UUID.fromString(originals.stream().map(row -> (Map<?,?>) row).filter(item->Boolean.TRUE.equals(item.get("sourceProtected"))).findFirst().orElseThrow().get("id").toString());
                var original=core.template(originalId);ObjectNode originalDraft=json.valueToTree(original);
                originalDraft.put("status","DRAFT").put("name","PRIVATE_SOURCE_METADATA").put("reason","Keep original public metadata pinned");
                core.saveTemplate(originalId,originalDraft);
                var sourceClone=core.duplicateTemplate(originalId,json.createObjectNode().put("reason","Private source clone"));
                UUID cloneId=UUID.fromString(sourceClone.get("id").toString());
                catalog=json.valueToTree(((org.springframework.http.ResponseEntity<?>)publicTemplates.catalog()).getBody()).path("data");
                assertFalse(catalog.toString().contains("PRIVATE_SOURCE_METADATA"));
                assertFalse(catalog.toString().contains(cloneId.toString()));
                assertThrows(AdminAuthFailure.class,()->publicTemplates.manifest(cloneId,null));
                var hide=json.createObjectNode().put("status","HIDDEN").put("reason","Hide QA template").put("expectedVersion",4);core.templateStatus(template,hide);
                assertEquals(originalDocument,publicTemplates.document(template,2L).getBody());
                var customerService=context.getBean(WeddingInvitationService.class);
                assertFalse(core.snapshot().toString().contains("password_hash"));assertFalse(core.snapshot().toString().contains("unused-test-only"));
                assertTrue(jdbc.queryForObject("SELECT count(*) FROM admin_business_audit",Long.class)>=10);
                assertEquals(1,((List<?>)core.list("templates","Core generated",0,1).get("items")).size());
            }
        } finally {
            SecurityContextHolder.clearContext();
            assertTrue(schema.matches("admin_core_qa_[a-f0-9]{32}"));
            try(var connection=DriverManager.getConnection(DB,"postgres","postgres");var sql=connection.createStatement()){sql.execute("DROP SCHEMA IF EXISTS "+schema+" CASCADE");}
        }
    }
}
