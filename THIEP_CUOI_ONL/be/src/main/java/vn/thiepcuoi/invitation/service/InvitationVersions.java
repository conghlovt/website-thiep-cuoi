package vn.thiepcuoi.invitation.service;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ObjectNode;
import vn.thiepcuoi.common.exception.BusinessValidationException;
import vn.thiepcuoi.common.exception.RevisionConflictException;
import vn.thiepcuoi.invitation.dto.InvitationResponse;
import vn.thiepcuoi.invitation.entity.WeddingInvitationEntity;
import vn.thiepcuoi.template.repository.WeddingTemplateRepository;
import vn.thiepcuoi.user.repository.UserRepository;

import java.time.Instant;
import java.util.Locale;

/** Private draft and public snapshot boundaries; never mutates a template. */
@Component
public class InvitationVersions {
    private final ObjectMapper json;
    private final UserRepository users;
    private final WeddingTemplateRepository templates;
    private final vn.thiepcuoi.media.repository.EditorMediaRepository media;

    public InvitationVersions(ObjectMapper json, UserRepository users, WeddingTemplateRepository templates,
            vn.thiepcuoi.media.repository.EditorMediaRepository media) {
        this.json = json;
        this.users = users;
        this.templates = templates;
        this.media = media;
    }

    public void checkRevision(WeddingInvitationEntity entity, Long expected) {
        if (expected == null || expected != entity.getDraftRevision()) throw new RevisionConflictException();
    }

    public void validateDraft(String editorData) {
        if (editorData == null) return;
        if (editorData.length() > 16 * 1024 * 1024) throw new BusinessValidationException("Bản nháp quá lớn. Hãy tải ảnh vào thư viện trước khi lưu.");
        JsonNode document = parse(editorData);
        if (!document.isObject()) throw new BusinessValidationException("Dữ liệu chỉnh sửa phải là một tài liệu hợp lệ.");
        boolean canvas = CanvasDocumentEngine.isSupported(document.path("engine").asText());
        if (document.path("schemaVersion").asInt() >= 2 && !canvas) {
            throw new BusinessValidationException("Bản nháp cần cấu trúc Editor V2. Hãy mở lại trình chỉnh sửa.");
        }
        if (canvas &&
                (!document.path("settings").isObject() || !document.path("designState").isObject())) {
            throw new BusinessValidationException("Bản nháp thiếu cấu hình hoặc dữ liệu thiết kế.");
        }
        validateUrls(document);
    }

    public boolean requiresExternalMusic(String editorData) {
        if (editorData == null || editorData.isBlank()) return false;
        String url = parse(editorData).path("settings").path("audioUrl").asText("").strip();
        return !url.isEmpty() && !BUILT_IN_MUSIC.contains(url);
    }

    private static final java.util.Set<String> BUILT_IN_MUSIC = java.util.Set.of(
        "/audio/em-dong-y-i-do.mp3", "/audio/hon-ca-yeu-duc-phuc.mp3", "/audio/cau-hon-van-mai-huong.mp3",
        "/audio/ngay-minh-chung-doi.mp3", "/audio/mot-nha-da-lab.mp3", "/audio/50-nam-ve-sau.mp3",
        "/audio/mot-doi.mp3", "/audio/la-anh.mp3", "/audio/beautiful-in-white.mp3", "/audio/perfect-ed-sheeran.mp3",
        "/audio/you-are-the-reason.mp3", "/audio/cant-help-falling-in-love-kina-grannis.mp3", "/audio/my-love-westlife.mp3",
        "/audio/i-do-911.mp3", "/audio/nothings-going-to-change-my-love-for-you.mp3", "/audio/grow-old-with-you.mp3",
        "/audio/photograph.mp3", "/audio/thinking-out-loud.mp3", "/audio/ordinary-alex-warren.mp3",
        "/audio/i-think-they-call-this-love-cover.mp3", "/audio/cuoi-thoi-masew.mp3", "/audio/xung-doi-cuoi-thoi.mp3");

    public void validateUrl(String value) {
        if (value == null || value.isBlank()) return;
        String normalized = value.strip().toLowerCase(Locale.ROOT);
        if (normalized.chars().anyMatch(character -> character < 32 || character == 127) || normalized.startsWith("//") ||
                !(normalized.startsWith("/") || normalized.startsWith("https://") || normalized.startsWith("http://") ||
                        normalized.matches("^data:(image/(png|jpeg|webp|gif)|audio/mpeg);base64,[a-z0-9+/=\\s]+$"))) {
            throw new BusinessValidationException("Đường dẫn nội dung không an toàn.");
        }
    }

    public void validateMediaOwnership(String editorData, java.util.UUID owner) {
        if (editorData == null) return;
        var matcher = java.util.regex.Pattern.compile("/api/v1/media/([a-fA-F0-9-]{36})/content").matcher(editorData);
        var checked = new java.util.HashSet<java.util.UUID>();
        while (matcher.find()) {
            java.util.UUID id;
            try { id = java.util.UUID.fromString(matcher.group(1)); }
            catch (IllegalArgumentException invalid) { throw new BusinessValidationException("Mã tệp không hợp lệ."); }
            if (checked.add(id) && media.findByIdAndOwnerId(id, owner).isEmpty()) throw new AccessDeniedException("Tệp không thuộc thư viện của bạn.");
        }
    }

    private void validateUrls(JsonNode node) {
        if (node.isObject()) {
            for (var property : node.properties()) {
                if (property.getKey().toLowerCase(Locale.ROOT).matches(".*(url|href|src)$") && property.getValue().isString()) validateUrl(property.getValue().asText());
                validateUrls(property.getValue());
            }
        } else if (node.isArray()) for (JsonNode item : node) validateUrls(item);
    }

    public void validatePublish(WeddingInvitationEntity entity, boolean confirmWarnings) {
        if (blank(entity.getGroomName()) || blank(entity.getBrideName()) || entity.getWeddingDate() == null ||
                !entity.getWeddingDate().isAfter(Instant.parse("1900-01-01T00:00:00Z"))) {
            throw new BusinessValidationException("Vui lòng kiểm tra tên cặp đôi và ngày cưới trước khi xuất bản.");
        }
        var template = templates.findById(entity.getTemplateId())
                .orElseThrow(() -> new BusinessValidationException("Mẫu thiệp không còn tồn tại."));
        users.findById(entity.getUserId()).orElseThrow(() -> new AccessDeniedException("Không tìm thấy chủ sở hữu."));
        validateDraft(entity.getEditorData());
        validateMediaOwnership(entity.getEditorData(),entity.getUserId());
        if (entity.getEditorData() == null) return; // Legacy non-canvas invitations retain their existing data model.
        JsonNode doc = parse(entity.getEditorData());
        if(entity.getDocumentSchemaVersion()>=2) validateManifest(template, doc, entity, confirmWarnings);
        if (!CanvasDocumentEngine.isSupported(doc.path("engine").asText())) return;
        JsonNode settings = doc.path("settings");
        for(String flag:java.util.List.of("rsvpEnabled","wishesEnabled","wishModeration"))if(settings.hasNonNull(flag)&&!settings.path(flag).isBoolean())throw new BusinessValidationException("Tùy chọn phản hồi chưa hợp lệ.");
        if(settings.path("wishesTitle").asText("").length()>150)throw new BusinessValidationException("Tiêu đề lời chúc tối đa 150 ký tự.");
        if(!settings.path("rsvpDeadline").asText("").isBlank()) {
            try { java.time.LocalDate.parse(settings.path("rsvpDeadline").asText()); }
            catch(java.time.DateTimeException invalid){throw new BusinessValidationException("Thời hạn RSVP chưa hợp lệ.");}
        }
        var personalized = new java.util.HashSet<String>();
        for (var field : settings.path("sharedData").path("personalizedFields")) personalized.add(field.asText());
        boolean customPhoto = false;
        var hiddenEventIds = WeddingEventRules.hiddenIds(settings.path("sharedData").path("events"));
        for (var node : doc.path("designState")) {
            boolean eventHidden = WeddingEventRules.isHiddenBinding(node, hiddenEventIds);
            if (!node.path("hidden").asBoolean(false) && !eventHidden && !node.path("bindingError").asText("").isBlank()) throw new BusinessValidationException("Ngày hoặc giờ trên thiệp chưa hợp lệ. Hãy sửa nội dung đang liên kết trước khi xuất bản.");
            if (!node.path("imageUrl").asText("").isBlank()) customPhoto = true;
        }
        if (!confirmWarnings && (!personalized.containsAll(java.util.List.of("brideName", "groomName", "weddingDate")) || !customPhoto)) {
            throw new BusinessValidationException("Thiệp còn dữ liệu hoặc ảnh mẫu. Hãy kiểm tra và xác nhận giữ nguyên trước khi xuất bản.");
        }
    }

    public boolean isCanvas(String editorData) {
        return editorData!=null && CanvasDocumentEngine.isSupported(parse(editorData).path("engine").asText());
    }

    public boolean requiresAdvancedCustomization(String editorData) {
        if(editorData==null)return false;
        var settings=parse(editorData).path("settings");
        return settings.path("advancedCustomization").asBoolean(false)
            || settings.path("advancedPersonalization").asBoolean(false);
    }

    public boolean requiresAdvancedCustomization(String editorData, String previousData) {
        if(requiresAdvancedCustomization(editorData))return true;
        if(editorData==null)return false;
        var next=parse(editorData).path("designState");
        var previous=previousData==null?json.createObjectNode():parse(previousData).path("designState");
        for(var entry:next.properties()) {
            var old=previous.path(entry.getKey());
            // Geometry/layer controls belong to advanced editing. Existing saved geometry
            // remains editable for text/photo changes without retroactively removing it.
            for(String key:java.util.List.of("left","top","width","height","opacity","hidden"))
                if(entry.getValue().has(key)&&!entry.getValue().path(key).equals(old.path(key)))return true;
        }
        return false;
    }

    private void validateManifest(vn.thiepcuoi.template.entity.WeddingTemplateEntity template, JsonNode doc, WeddingInvitationEntity entity, boolean confirmWarnings) {
        if(doc.path("schemaVersion").asInt()!=2 || !CanvasDocumentEngine.isSupported(doc.path("engine").asText())) throw new BusinessValidationException("Bản nháp cần cấu trúc Editor V2. Hãy mở lại trình chỉnh sửa.");
        if(template.getEditorManifest()==null || template.getEditorManifestVersion()==null) throw new BusinessValidationException("Cấu trúc mẫu chưa sẵn sàng. Bản nháp được giữ nguyên.");
        var manifest=parse(template.getEditorManifest());
        String expectedVersion=template.getEditorManifestVersion();
        String requestedVersion=doc.path("manifestVersion").asText();
        if(template.isAdminGenerated() && requestedVersion.matches("admin-v1-[0-9]{1,12}")) {
            long revision=Long.parseLong(requestedVersion.substring("admin-v1-".length()));
            var config=templates.publishedAdminConfig(template.getId(),revision).orElseThrow(()->new BusinessValidationException("Phiên bản mẫu gốc không tồn tại. Bản nháp được giữ nguyên."));
            manifest=vn.thiepcuoi.admin.core.AdminTemplateConfig.manifest(json,parse(config),template.getId(),revision);
            expectedVersion=requestedVersion;
        }
        if(!expectedVersion.equals(requestedVersion) ||
                !manifest.path("templateId").asText().equals(doc.path("sourceTemplateId").asText())) throw new BusinessValidationException("Phiên bản mẫu đã đổi. Hãy tải cấu trúc mới trước khi xuất bản.");
        var declared=new java.util.HashMap<String,String>();
        for(var node:manifest.path("nodes"))declared.put(node.path("id").asText(),node.path("type").asText());
        var shared=doc.path("settings").path("sharedData");
        var covered=new java.util.HashSet<String>();for(var field:manifest.path("semanticFields"))covered.add(field.asText());
        for(var node:doc.path("designState"))if(node.hasNonNull("binding"))covered.add(node.path("binding").asText());
        if(!confirmWarnings)for(var field:shared.path("personalizedFields"))if(java.util.List.of("brideName","groomName","weddingDate").contains(field.asText())&&!covered.contains(field.asText()))throw new BusinessValidationException("Có ô tên hoặc ngày chưa được liên kết. Hãy kiểm tra bìa và thân thiệp, sửa thủ công hoặc liên kết dữ liệu rồi xác nhận trước khi xuất bản.");
        var eventIds = WeddingEventRules.eventIds(shared.path("events"));
        for(var entry:doc.path("designState").properties()) {
            if(!declared.containsKey(entry.getKey()) || !declared.get(entry.getKey()).equals(entry.getValue().path("type").asText())) throw new BusinessValidationException("Có mục thiết kế không thuộc mẫu đang chọn. Hãy kiểm tra bản nháp hoặc khôi phục bản sao lưu.");
            var node=entry.getValue();
            if(node.hasNonNull("eventId") && !node.path("eventId").asText().isBlank() && !node.path("binding").isNull() && !eventIds.contains(node.path("eventId").asText()))throw new BusinessValidationException("Có mục đang liên kết với sự kiện đã xóa. Hãy chọn lại nguồn trước khi xuất bản.");
            if (node.hasNonNull("motion")) {
                var motion=node.path("motion");
                if (!java.util.List.of("fade","rise","zoom","none").contains(motion.path("preset").asText())) throw new BusinessValidationException("Hiệu ứng riêng không hợp lệ.");
                if (motion.hasNonNull("durationMs") && (!motion.path("durationMs").isNumber() || motion.path("durationMs").asInt()<100 || motion.path("durationMs").asInt()>5000)) throw new BusinessValidationException("Thời lượng hiệu ứng phải từ 100 đến 5000 ms.");
                if (motion.hasNonNull("delayMs") && (!motion.path("delayMs").isNumber() || motion.path("delayMs").asInt()<0 || motion.path("delayMs").asInt()>5000)) throw new BusinessValidationException("Độ trễ hiệu ứng phải từ 0 đến 5000 ms.");
            }
            for(String property:java.util.List.of("left","top","width","height"))if(node.hasNonNull(property) && (!node.path(property).isNumber() || Math.abs(node.path(property).asDouble())>100000))throw new BusinessValidationException("Kích thước hoặc vị trí nội dung vượt giới hạn.");
            if(node.hasNonNull("opacity")&&(node.path("opacity").asDouble()<0 || node.path("opacity").asDouble()>1))throw new BusinessValidationException("Độ trong suốt phải nằm trong 0 đến 1.");
            if(node.path("crop").isObject()) {
                var crop=node.path("crop");
                if(crop.path("x").asDouble()<0||crop.path("x").asDouble()>1||crop.path("y").asDouble()<0||crop.path("y").asDouble()>1||crop.path("zoom").asDouble(1)<1||crop.path("zoom").asDouble(1)>2.5)throw new BusinessValidationException("Vùng cắt ảnh không hợp lệ.");
            }
        }
        if(!entity.getGroomName().equals(shared.path("groomName").asText())||!entity.getBrideName().equals(shared.path("brideName").asText()))throw new BusinessValidationException("Tên trong dữ liệu chung và bản nháp chưa khớp nhau.");
        try {
            var date=java.time.LocalDate.parse(shared.path("weddingDate").asText());
            var mainZone=java.time.ZoneId.of(shared.path("timezone").asText("Asia/Ho_Chi_Minh"));
            if(!date.equals(entity.getWeddingDate().atZone(mainZone).toLocalDate()))throw new BusinessValidationException("Ngày cưới trong bản nháp chưa khớp ngày xuất bản.");
            WeddingEventRules.validatePublication(shared.path("events"), mainZone);
        }catch(java.time.DateTimeException invalid){throw new BusinessValidationException("Ngày, giờ hoặc múi giờ sự kiện không hợp lệ.");}
    }

    public String freeze(InvitationResponse response) {
        ObjectNode value = json.valueToTree(response);
        value.remove("userId");
        value.remove("publishedSnapshot");
        if (response.editorData() != null) {
            JsonNode document = parse(response.editorData());
            disableRetiredFeatures(document);
            value.put("editorData", json.writeValueAsString(document));
        }
        return json.writeValueAsString(value);
    }

    public InvitationResponse readPublic(WeddingInvitationEntity entity) {
        if (entity.getPublishedSnapshot() == null) throw new vn.thiepcuoi.common.exception.ResourceNotFoundException("Thiệp chưa có phiên bản công khai được xác nhận.");
        ObjectNode value = (ObjectNode) parse(entity.getPublishedSnapshot());
        value.remove("userId");
        value.remove("publishedSnapshot");
        value.put("isPublished", true);
        value.put("viewCount", entity.getViewCount() + 1);
        value.put("draftRevision", entity.getPublishedRevision() == null ? 0 : entity.getPublishedRevision());
        if(value.path("editorData").isString()) {
            var document=parse(value.path("editorData").asText());
            disableRetiredFeatures(document);
            value.put("editorData",json.writeValueAsString(document));
        }
        return json.treeToValue(value, InvitationResponse.class);
    }

    private JsonNode parse(String text) {
        try {
            JsonNode value = json.readTree(text);
            if (value == null || value.isNull()) throw new BusinessValidationException("Tài liệu chỉnh sửa không được để trống.");
            return value;
        }
        catch (RuntimeException failure) { throw new BusinessValidationException("Dữ liệu chỉnh sửa không phải JSON hợp lệ."); }
    }
    private void disableRetiredFeatures(JsonNode document) {
        if(document.path("settings") instanceof ObjectNode settings) {
            settings.put("giftEnabled",false);
            settings.set("qrBankAccounts",json.createArrayNode());
            settings.remove("invitationPassword");
            settings.remove("invitationQrCode");
        }
    }
    private static boolean blank(String value) { return value == null || value.isBlank(); }
}
