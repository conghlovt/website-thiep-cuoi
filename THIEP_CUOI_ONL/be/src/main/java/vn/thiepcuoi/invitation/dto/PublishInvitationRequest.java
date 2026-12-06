package vn.thiepcuoi.invitation.dto;

import jakarta.validation.constraints.Min;

public record PublishInvitationRequest(@Min(0) Long expectedRevision, Boolean confirmWarnings) {}
