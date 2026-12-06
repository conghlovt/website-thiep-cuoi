package vn.thiepcuoi.template.config;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.template.TemplateBrand;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import vn.thiepcuoi.template.entity.WeddingTemplateEntity;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;
import vn.thiepcuoi.user.entity.UserEntity;
import vn.thiepcuoi.user.repository.UserRepository;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Component
public class TemplateDataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(TemplateDataInitializer.class);

    private final WeddingTemplateRepository templateRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    public TemplateDataInitializer(
            WeddingTemplateRepository templateRepository,
            UserRepository userRepository,
            ObjectMapper objectMapper
    ) {
        this.templateRepository = templateRepository;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    public void run(String... args) {
        ensureDefaultGuestUser();

        long templateCount = templateRepository.count();
        if (templateCount > 0) {
            log.info("Templates already seeded, count={}", templateCount);
            return;
        }

        try {
            ClassPathResource resource = new ClassPathResource("data/fullTemplateCatalog.json");
            if (!resource.exists()) {
                log.warn("Template catalog file not found in classpath: data/fullTemplateCatalog.json");
                return;
            }

            try (InputStream is = resource.getInputStream()) {
                List<JsonNode> nodes = objectMapper.readValue(is, new TypeReference<>() {});
                List<WeddingTemplateEntity> entities = new ArrayList<>();

                for (JsonNode n : nodes) {
                    WeddingTemplateEntity e = new WeddingTemplateEntity();
                    e.setId(UUID.randomUUID());
                    e.setCode(n.path("code").asText(""));
                    e.setSlug(n.path("slug").asText(""));
                    e.setOriginalSlug(n.path("originalSlug").asText(""));
                    e.setName(n.path("name").asText(""));
                    e.setDescription(n.path("description").asText(""));
                    e.setSource(TemplateBrand.canonicalSource(n.path("source").asText()));
                    e.setEventType(n.path("eventType").asText("WEDDING"));
                    e.setStyleCategory(n.path("styleCategory").asText("MINIMALIST"));
                    e.setColorCode(n.path("colorCode").asText("#8b5e5e"));
                    e.setColorLabel(n.path("colorLabel").asText("Đỏ"));
                    e.setTier(n.path("tier").asText("FREE"));
                    e.setThumbnailUrl(n.path("thumbnailUrl").asText(""));
                    e.setPreviewUrl(n.path("demoUrl").asText(""));
                    e.setNew(n.path("isNew").asBoolean(false));
                    e.setFeatured(n.path("isFeatured").asBoolean(false));
                    e.setBilingual(n.path("isBilingual").asBoolean(true));
                    e.setUsageCount(n.path("usageCount").asInt(0));
                    entities.add(e);
                }

                templateRepository.saveAll(entities);
                log.info("Successfully seeded {} templates into database", entities.size());
            }
        } catch (Exception e) {
            log.error("Failed to seed template catalog", e);
        }
    }

    private void ensureDefaultGuestUser() {
        try {
            UUID guestId = UUID.fromString("00000000-0000-0000-0000-000000000001");
            if (!userRepository.existsById(guestId)) {
                UserEntity guest = new UserEntity();
                guest.setId(guestId);
                guest.setEmail("guest@thiepcuoi.vn");
                guest.setPasswordHash("$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5F0c4k/x3s0n1.8n2s9s1m2n3p4q5");
                guest.setFullName("Khách Vãng Lai");
                guest.setRole("USER");
                guest.setPlanTier("FREE");
                userRepository.save(guest);
                log.info("Successfully seeded default guest user (id={})", guestId);
            }
        } catch (Exception e) {
            log.warn("Could not seed default guest user", e);
        }
    }
}

