package vn.thiepcuoi.admin.core;

import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ObjectNode;
import vn.thiepcuoi.auth.admin.AdminAuthFailure;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class AdminTemplateConfigTest {
    private final ObjectMapper json=new ObjectMapper();
    private ObjectNode valid(){var value=AdminTemplateConfig.defaults(json,Map.of("color_code","#8b5e5e"));value.put("name","A safe template").put("slug","safe-template").put("code","").put("styleLabel","Thanh lịch").put("tier","FREE").put("status","DRAFT");return value;}
    @Test void rejectsExecutableAndEmbeddedUrlsInsteadOfPersistingThem(){for(String url:List.of("javascript:alert(1)","data:image/png;base64,YQ==","//evil.invalid/photo.png")){var value=valid();var photo=value.withArray("demoImages").addObject();photo.put("id","photo").put("label","Photo").put("url",url).put("aspect","portrait");assertThrows(AdminAuthFailure.class,()->AdminTemplateConfig.validate(json,value,UUID.randomUUID()));}}
    @Test void rejectsInvalidMotionAndDuplicateNodeIdentity(){var value=valid();((ObjectNode)value.path("openingEffect")).put("durationMs",100_000);assertThrows(AdminAuthFailure.class,()->AdminTemplateConfig.validate(json,value,UUID.randomUUID()));var duplicate=valid();for(int i=0;i<2;i++)duplicate.withArray("layoutSections").addObject().put("key","duplicate").put("label","Section");assertThrows(AdminAuthFailure.class,()->AdminTemplateConfig.validate(json,duplicate,UUID.randomUUID()));}
    @Test void publicationNeedsUsableSourceAndGeneratedContent(){var value=valid();assertThrows(AdminAuthFailure.class,()->AdminTemplateConfig.validatePublication(value,true,null));assertThrows(AdminAuthFailure.class,()->AdminTemplateConfig.validatePublication(value,false,Map.of()));}
    @Test void rendererEscapesOwnerTextAndKeepsManifestNodeIdentity(){var value=valid();((ObjectNode)value.path("cover")).put("sampleBride","<script>alert('x')</script>");var normalized=AdminTemplateConfig.validate(json,value,UUID.randomUUID());String html=AdminTemplateDocument.render(json,normalized);assertTrue(html.contains("&lt;script&gt;"));assertFalse(html.contains("<script>alert('x')</script>"));var manifest=AdminTemplateConfig.manifest(json,normalized,UUID.randomUUID(),4);assertEquals("admin-v1-4",manifest.path("version").asString());for(var node:manifest.path("nodes"))assertTrue(html.contains("data-node-id='"+node.path("id").asString()+"'"));}
}
