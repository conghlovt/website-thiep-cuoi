package vn.thiepcuoi.admin.core;

import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.*;
import vn.thiepcuoi.auth.admin.AdminAuthFailure;
import vn.thiepcuoi.common.response.ApiResponse;
import java.util.*;

@RestController
@RequestMapping("/api/v1/templates")
public class AdminTemplatePublicController {
    private final JdbcTemplate jdbc;private final ObjectMapper json;
    public AdminTemplatePublicController(JdbcTemplate jdbc,ObjectMapper json){this.jdbc=jdbc;this.json=json;}
    @GetMapping("/admin-catalog")
    public Object catalog() {
        var items=jdbc.query("""
                SELECT t.*,t.editor_manifest->>'templateId' AS editor_source_id,p.config AS published_config
                FROM wedding_templates t
                LEFT JOIN admin_template_versions p ON p.template_id=t.id
                  AND p.version=t.admin_published_version AND p.published=true
                WHERE (t.admin_status='PUBLISHED' OR t.admin_published_version IS NOT NULL
                  OR (t.admin_generated=false AND t.admin_version=0))
                  AND (t.admin_generated=false OR p.config IS NOT NULL)
                ORDER BY t.created_at,t.id
                """,(result,index)->{
            var row=new LinkedHashMap<String,Object>();
            for(String name:List.of("id","slug","code","original_slug","name","description","style_category",
                    "color_code","color_label","thumbnail_url","preview_url","is_new","is_featured",
                    "is_bilingual","usage_count","admin_generated","admin_published_version","admin_status","editor_source_id"))
                row.put(name,result.getObject(name));
            // Public resolution may retain hidden designs for existing invitations.
            // It must only receive the last published configuration, never a newer draft.
            String snapshot=result.getString("published_config");
            if(snapshot!=null) {
                JsonNode config=json.readTree(snapshot);if(config instanceof tools.jackson.databind.node.ObjectNode object)object.remove("tier");row.put("config",config);
                for(String name:List.of("name","slug","code"))row.put(name,config.path(name).asString());
                row.put("style_category",config.path("styleLabel").asString());
                row.put("color_code",config.path("cover").path("primaryColor").asString(result.getString("color_code")));
                row.put("is_featured",config.path("isFeatured").asBoolean());
                if(!config.path("demoImages").isEmpty())
                    row.put("thumbnail_url",config.path("demoImages").get(0).path("url").asString(result.getString("thumbnail_url")));
                if(result.getBoolean("admin_generated"))
                    row.put("preview_url","/api/v1/templates/"+result.getObject("id")+"/document?version="+result.getLong("admin_published_version"));
            }
            return row;
        });
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(ApiResponse.ok(items,"Danh sách mẫu đang cung cấp"));
    }
    @GetMapping("/{id}/manifest") public Object manifest(@PathVariable UUID id,@RequestParam(required=false)String version){if(version!=null&&version.matches("admin-v1-[0-9]{1,12}")){long revision=Long.parseLong(version.substring(9));var configs=jdbc.query("SELECT v.config FROM admin_template_versions v JOIN wedding_templates t ON t.id=v.template_id WHERE t.id=? AND t.admin_generated=true AND v.version=? AND v.published=true",(r,n)->json.readTree(r.getString(1)),id,revision);if(configs.isEmpty())throw new AdminAuthFailure(404,"Phiên bản mẫu không tồn tại.");return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(AdminTemplateConfig.manifest(json,configs.getFirst(),id,revision));}var values=jdbc.query("SELECT editor_manifest FROM wedding_templates WHERE id=? AND editor_manifest IS NOT NULL AND (admin_status='PUBLISHED' OR admin_published_version IS NOT NULL OR (admin_generated=false AND admin_version=0))",(r,n)->json.readTree(r.getString(1)),id);if(values.isEmpty())throw new AdminAuthFailure(404,"Mẫu chưa được xuất bản.");return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(values.getFirst());}
    @GetMapping("/media/{id}") public ResponseEntity<byte[]> media(@PathVariable UUID id){return jdbc.query("SELECT content_type,content FROM admin_template_media WHERE id=?",(r,n)->ResponseEntity.ok().contentType(MediaType.parseMediaType(r.getString(1))).header("X-Content-Type-Options","nosniff").cacheControl(CacheControl.noCache()).body(r.getBytes(2)),id).stream().findFirst().orElseThrow(()->new AdminAuthFailure(404,"Ảnh không tồn tại."));}
    @GetMapping(value="/{id}/document",produces=MediaType.TEXT_HTML_VALUE) public ResponseEntity<String> document(@PathVariable UUID id,@RequestParam(required=false)Long version){var values=jdbc.query("SELECT v.config FROM admin_template_versions v JOIN wedding_templates t ON t.id=v.template_id WHERE t.id=? AND v.version=COALESCE(?,t.admin_published_version) AND v.published=true AND t.admin_generated=true",(r,n)->json.readTree(r.getString(1)),id,version);if(values.isEmpty())throw new AdminAuthFailure(404,"Phiên bản mẫu chưa được xuất bản.");return ResponseEntity.ok().contentType(MediaType.TEXT_HTML).header("X-Content-Type-Options","nosniff").cacheControl(CacheControl.noCache()).body(AdminTemplateDocument.render(json,values.getFirst()));}
}
