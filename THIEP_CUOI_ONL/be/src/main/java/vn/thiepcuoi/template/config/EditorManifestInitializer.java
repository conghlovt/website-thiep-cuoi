package vn.thiepcuoi.template.config;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/** Catalog metadata only. Never rewrites source assets, template content, or invitation documents. */
@Component
public class EditorManifestInitializer {
    private static final Logger log=LoggerFactory.getLogger(EditorManifestInitializer.class);
    private final WeddingTemplateRepository templates;
    private final ObjectMapper json;
    public EditorManifestInitializer(WeddingTemplateRepository templates,ObjectMapper json){this.templates=templates;this.json=json;}
    @EventListener(ApplicationReadyEvent.class) @Transactional
    public void load() throws java.io.IOException {
        int loaded=0;
        for(var resource:new PathMatchingResourcePatternResolver().getResources("classpath*:editor-manifests/*.json")) {
            try(var input=resource.getInputStream()){
                var manifest=json.readTree(input);
                if(manifest.path("schemaVersion").asInt()!=2 || !manifest.path("nodes").isArray())continue;
                var found=templates.findByOriginalSlug(manifest.path("originalSlug").asString());
                if(found.isEmpty())continue;
                var template=found.get();String version=manifest.path("version").asString();
                if(!version.equals(template.getEditorManifestVersion())) {
                    template.setEditorManifest(json.writeValueAsString(manifest));template.setEditorManifestVersion(version);templates.save(template);
                }
                loaded++;
            }
        }
        log.info("Loaded editor manifests for {} source templates",loaded);
    }
}
