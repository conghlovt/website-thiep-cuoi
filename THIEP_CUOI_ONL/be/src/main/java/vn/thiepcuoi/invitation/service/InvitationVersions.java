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
        if ("CINELOVE_CANVAS_V1".equals(document.path("engine").asText()) &&
                (!document.path("settings").isObject() || !document.path("designState").isObject())) {
            throw new BusinessValidationException("Bản nháp thiếu cấu hình hoặc dữ liệu thiết kế.");
        }
        validateUrls(document);
    }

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
        {
            var owner = users.findById(entity.getUserId()).orElseThrow(() -> new AccessDeniedException("Không tìm thấy chủ sở hữu."));
            if (rank(owner.getPlanTier()) < rank(template.getTier())) throw new AccessDeniedException("Gói hiện tại chưa có quyền xuất bản mẫu này.");
        }
        validateDraft(entity.getEditorData());
        validateMediaOwnership(entity.getEditorData(),entity.getUserId());
        if (entity.getEditorData() == null) return; // Legacy non-canvas invitations retain their existing data model.
        JsonNode doc = parse(entity.getEditorData());
        if(entity.getDocumentSchemaVersion()>=2) validateManifest(template, doc, entity, confirmWarnings);
        if (!"CINELOVE_CANVAS_V1".equals(doc.path("engine").asText())) return;
        JsonNode settings = doc.path("settings");
        for(String flag:java.util.List.of("rsvpEnabled","wishesEnabled","wishModeration"))if(settings.hasNonNull(flag)&&!settings.path(flag).isBoolean())throw new BusinessValidationException("Tùy chọn phản hồi chưa hợp lệ.");
        if(settings.path("wishesTitle").asText("").length()>150)throw new BusinessValidationException("Tiêu đề lời chúc tối đa 150 ký tự.");
        if(!settings.path("rsvpDeadline").asText("").isBlank()) {
            try { java.time.LocalDate.parse(settings.path("rsvpDeadline").asText()); }
            catch(java.time.DateTimeException invalid){throw new BusinessValidationException("Thời hạn RSVP chưa hợp lệ.");}
        }
        if(settings.path("giftEnabled").asBoolean(false) && settings.path("qrBankAccounts").isEmpty())throw new BusinessValidationException("Thêm tài khoản của bạn hoặc tắt mừng cưới trước khi xuất bản.");
        if (!isDisabled(settings.path("giftEnabled")) && settings.path("qrBankAccounts").isArray() && !settings.path("qrBankAccounts").isEmpty()) {
            if (!settings.path("giftConfirmed").asBoolean(false)) throw new BusinessValidationException("Cần xác nhận tài khoản mừng cưới của bạn; không xuất bản tài khoản mẫu.");
            for (JsonNode account : settings.path("qrBankAccounts")) {
                String number = account.path("accountNumber").asText("");
                if(account.path("transferNote").asText("").length()>25)throw new BusinessValidationException("Nội dung chuyển khoản tối đa 25 ký tự.");
                if (blank(account.path("accountHolder").asText()) || blank(account.path("bankName").asText()) ||
                        !number.matches("[0-9]{4,30}") || number.equals("0123456789") || number.equals("9876543210")) {
                    throw new BusinessValidationException("Thông tin tài khoản mừng cưới chưa hợp lệ hoặc còn dữ liệu mẫu.");
                }
            }
        }
        var personalized = new java.util.HashSet<String>();
        for (var field : settings.path("sharedData").path("personalizedFields")) personalized.add(field.asText());
        boolean customPhoto = false;
        for (var node : doc.path("designState")) {
            boolean eventHidden=false;
            if(!node.path("binding").isNull() && !node.path("eventId").asText().isBlank())for(var event:settings.path("sharedData").path("events"))if(node.path("eventId").asText().equals(event.path("id").asText()) && event.path("isVisible").isBoolean() && !event.path("isVisible").asBoolean())eventHidden=true;
            if (!node.path("hidden").asBoolean(false) && !eventHidden && !node.path("bindingError").asText("").isBlank()) throw new BusinessValidationException("Ngày hoặc giờ trên thiệp chưa hợp lệ. Hãy sửa nội dung đang liên kết trước khi xuất bản.");
            if (!node.path("imageUrl").asText("").isBlank()) customPhoto = true;
        }
        if (!confirmWarnings && (!personalized.containsAll(java.util.List.of("brideName", "groomName", "weddingDate")) || !customPhoto)) {
            throw new BusinessValidationException("Thiệp còn dữ liệu hoặc ảnh mẫu. Hãy kiểm tra và xác nhận giữ nguyên trước khi xuất bản.");
        }
    }

    public boolean isCanvas(String editorData) {
        return editorData!=null && "CINELOVE_CANVAS_V1".equals(parse(editorData).path("engine").asText());
    }

    private void validateManifest(vn.thiepcuoi.template.entity.WeddingTemplateEntity template, JsonNode doc, WeddingInvitationEntity entity, boolean confirmWarnings) {
        if(doc.path("schemaVersion").asInt()!=2 || !"CINELOVE_CANVAS_V1".equals(doc.path("engine").asText())) throw new BusinessValidationException("Bản nháp cần cấu trúc Editor V2. Hãy mở lại trình chỉnh sửa.");
        if(template.getEditorManifest()==null || template.getEditorManifestVersion()==null) throw new BusinessValidationException("Cấu trúc mẫu chưa sẵn sàng. Bản nháp được giữ nguyên.");
        var manifest=parse(template.getEditorManifest());
        if(!template.getEditorManifestVersion().equals(doc.path("manifestVersion").asText()) ||
                !manifest.path("templateId").asText().equals(doc.path("sourceTemplateId").asText())) throw new BusinessValidationException("Phiên bản mẫu đã đổi. Hãy tải cấu trúc mới trước khi xuất bản.");
        var declared=new java.util.HashMap<String,String>();
        for(var node:manifest.path("nodes"))declared.put(node.path("id").asText(),node.path("type").asText());
        var shared=doc.path("settings").path("sharedData");
        var covered=new java.util.HashSet<String>();for(var field:manifest.path("semanticFields"))covered.add(field.asText());
        for(var node:doc.path("designState"))if(node.hasNonNull("binding"))covered.add(node.path("binding").asText());
        if(!confirmWarnings)for(var field:shared.path("personalizedFields"))if(java.util.List.of("brideName","groomName","weddingDate").contains(field.asText())&&!covered.contains(field.asText()))throw new BusinessValidationException("Có ô tên hoặc ngày chưa được liên kết. Hãy kiểm tra bìa và thân thiệp, sửa thủ công hoặc liên kết dữ liệu rồi xác nhận trước khi xuất bản.");
        var eventIds=new java.util.HashSet<String>();
        for(var event:shared.path("events"))if(event.path("id").asText().isBlank()||!eventIds.add(event.path("id").asText()))throw new BusinessValidationException("Mã sự kiện bị thiếu hoặc trùng nhau.");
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
            for(var event:shared.path("events")) {
                if(event.hasNonNull("isVisible") && !event.path("isVisible").isBoolean())throw new BusinessValidationException("Trạng thái hiển thị sự kiện chưa hợp lệ.");
                if(event.hasNonNull("displayOrder") && (!event.path("displayOrder").isIntegralNumber() || event.path("displayOrder").asLong()<0 || event.path("displayOrder").asLong()>100000))throw new BusinessValidationException("Thứ tự sự kiện chưa hợp lệ.");
                if(event.path("eventType").asText().length()>120 || event.path("description").asText().length()>2000)throw new BusinessValidationException("Loại hoặc mô tả sự kiện vượt giới hạn.");
                // Hidden events stay recoverable in the snapshot but cannot be selected by guests.
                if(event.path("isVisible").isBoolean() && !event.path("isVisible").asBoolean())continue;
                java.time.LocalDate.parse(event.path("date").asText());
                if(event.path("title").asText().isBlank()) throw new BusinessValidationException("Sự kiện cần có tên.");
                if(!event.path("time").asText().matches("([01][0-9]|2[0-3]):[0-5][0-9]"))throw new BusinessValidationException("Giờ sự kiện chưa hợp lệ.");
                var zone=java.time.ZoneId.of(event.path("timezone").asText(mainZone.getId()));
                var local=java.time.LocalDateTime.of(java.time.LocalDate.parse(event.path("date").asText()),java.time.LocalTime.parse(event.path("time").asText()));
                if(zone.getRules().getValidOffsets(local).size()!=1)throw new BusinessValidationException("Giờ sự kiện bị trùng hoặc khuyết khi đổi giờ mùa. Hãy chọn giờ khác.");
                var endText=event.path("endTime").asText();
                if(!endText.isBlank()) {
                    if(!endText.matches("([01][0-9]|2[0-3]):[0-5][0-9]"))throw new BusinessValidationException("Giờ kết thúc sự kiện chưa hợp lệ.");
                    var endTime=java.time.LocalTime.parse(endText);
                    if(endTime.equals(local.toLocalTime()))throw new BusinessValidationException("Giờ kết thúc không được trùng giờ bắt đầu.");
                    var end=java.time.LocalDateTime.of(endTime.isBefore(local.toLocalTime())?local.toLocalDate().plusDays(1):local.toLocalDate(),endTime);
                    if(zone.getRules().getValidOffsets(end).size()!=1)throw new BusinessValidationException("Giờ kết thúc bị trùng hoặc khuyết khi đổi giờ mùa. Hãy chọn giờ khác.");
                    if(!end.atZone(zone).toInstant().isAfter(local.atZone(zone).toInstant()))throw new BusinessValidationException("Giờ kết thúc phải sau giờ bắt đầu.");
                }
            }
        }catch(java.time.DateTimeException invalid){throw new BusinessValidationException("Ngày, giờ hoặc múi giờ sự kiện không hợp lệ.");}
    }

    public String freeze(InvitationResponse response) {
        ObjectNode value = json.valueToTree(response);
        value.remove("userId");
        value.remove("publishedSnapshot");
        if (response.editorData() != null) {
            JsonNode document = parse(response.editorData());
            if (isDisabled(document.path("settings").path("giftEnabled")) && document.path("settings") instanceof ObjectNode settings) {
                settings.set("qrBankAccounts", json.createArrayNode());
            }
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
    private static boolean isDisabled(JsonNode node) { return node.isBoolean() && !node.asBoolean(); }
    private static boolean blank(String value) { return value == null || value.isBlank(); }
    private static int rank(String tier) {
        return switch (tier == null ? "FREE" : tier.toUpperCase(Locale.ROOT)) {
            case "BASIC" -> 1;
            case "PREMIUM", "PARTNER", "PRO", "STUDIO" -> 2;
            default -> 0;
        };
    }
}
