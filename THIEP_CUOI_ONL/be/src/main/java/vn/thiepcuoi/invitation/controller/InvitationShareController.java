package vn.thiepcuoi.invitation.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.common.response.ApiResponse;
import vn.thiepcuoi.invitation.service.WeddingInvitationService;
import java.util.*;

/** Public snapshot only; previews never increment invitation views. */
@RestController
@RequestMapping("/api/v1/invitations/public")
public class InvitationShareController {
    private final WeddingInvitationService invitations;
    private final ObjectMapper json;
    private final vn.thiepcuoi.template.repository.WeddingTemplateRepository templates;
    public InvitationShareController(WeddingInvitationService invitations, ObjectMapper json, vn.thiepcuoi.template.repository.WeddingTemplateRepository templates) {
        this.invitations = invitations; this.json = json; this.templates = templates;
    }
    @GetMapping("/{slug}/share-metadata")
    public ResponseEntity<ApiResponse<Map<String,String>>> metadata(@PathVariable String slug) {
        var invitation = invitations.getPublicInvitationForShare(slug);
        var result = new LinkedHashMap<String,String>();
        result.put("title", Objects.toString(invitation.groomName(), "") + " - " + Objects.toString(invitation.brideName(), ""));
        result.put("description", invitation.invitationMessage() == null || invitation.invitationMessage().isBlank()
                ? "Sự hiện diện của bạn là niềm vinh hạnh của gia đình chúng tôi. Xin chân thành cảm ơn!" : invitation.invitationMessage());
        result.put("path", "/thiep/" + invitation.slug());
        String image = "";
        if (invitation.editorData() != null) {
            var document = json.readTree(invitation.editorData());
            String sharedMessage = document.path("settings").path("sharedData").path("invitationText").asString("").strip();
            String pageName = document.path("settings").path("pageName").asString("").strip();
            if (!sharedMessage.isBlank()) result.put("description", sharedMessage);
            else if (!pageName.isBlank() && pageName.equals(Objects.toString(invitation.invitationMessage(), "").strip())) {
                // Older editor snapshots copied the page name into invitationMessage.
                result.put("description", "Sự hiện diện của bạn là niềm vinh hạnh của gia đình chúng tôi. Xin chân thành cảm ơn!");
            }
            var qrImages = new HashSet<String>();
            for (var bank : document.path("settings").path("qrBankAccounts")) qrImages.add(bank.path("qrImageUrl").asString());
            for (var node : document.path("designState")) {
                String url = node.path("imageUrl").asString("");
                if ("photo".equals(node.path("type").asString()) && url.matches("^/api/v1/media/[a-fA-F0-9-]{36}/content$") && !qrImages.contains(url)) { image = url; break; }
            }
            if (image.isEmpty()) {
                String source = document.path("sourceTemplateId").asString("").replaceFirst("^cl-", "");
                if (source.matches("[a-z0-9]+(?:-[a-z0-9]+)*")) image = "/images/template-interiors/" + source + ".webp";
            }
        }
        if ((image.isEmpty() || image.startsWith("/images/template-interiors/")) && invitation.templateId() != null) {
            String source = templates.findById(invitation.templateId()).map(template -> Objects.toString(template.getOriginalSlug(), "").replaceFirst("^cl-", "")).orElse("");
            if (source.matches("[a-z0-9]+(?:-[a-z0-9]+)*")) image = "/images/template-interiors/" + source + ".webp";
        }
        result.put("image", image);
        return ResponseEntity.ok().header("Cache-Control", "no-store").body(ApiResponse.ok(result,"Thông tin chia sẻ thiệp"));
    }
}
