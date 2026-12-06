# Thay đổi V2 đang thực hiện

- Invitation: security/principal, revision/lock, public snapshot, publish/unpublish validation, immutable public slug và adapter dữ liệu cũ.
- Frontend: lưu nháp mới nhất, cloud restore giữ snapshot riêng, public server-only, account-scoped storage/recovery/adoption, review trước publish.
- Core editor: full transaction history, undo/redo/shortcut; semantic form/Canvas, detach/relink; đổi mẫu không dùng lại node IDs; backup đủ reference.
- Media: owner library, upload/thumbnail/format validation, signed private reads, public reference authorization, safe retirement, Base64 migration và nhạc riêng.
- Calendar: sự kiện độc lập, Google/ICS cùng event/UTC+7, xử lý00:00/ngày nhuận, lịch âm Việt Nam qua dependency ISC2.0.1 đã ghim.
- Template:157 manifest nguồn chung cho FE/BE, backend kiểm tra schema/version/node trước xuất bản V2.
- Bootstrap: JWT riêng và private media không vào Git/FS frontend; Google credential file vẫn không commit.

Các sửa112/113 có sẵn vẫn giữ. Đây là nhánh cục bộ `feat/lovea-editor-v2-20261205`; chưa push/deploy.

- Guided7 bước/resume và advanced dùng chung Canvas/document/history; preview mobile/tablet/desktop/guest/motion và trạng thái lỗi/thử lại.
- V15 cloud history50 mốc/40MiB; V16 RSVP/WISH và moderation. Token khách, chủ sở hữu quản lý thật và sandbox preview.
- Loại/mô tả/giờ kết thúc/thứ tự/ẩn sự kiện; DST/qua đêm và RSVP theo visibility của public snapshot.
- Sửa race nhiều tab, offline/401, upload QR/đổi tài khoản/xóa tài khoản và clipboard ACK.
- Sửa stable pagination catalog, strict legacy/DTO public viewer, map rỗng, giới hạn tên120, overflow có điều hướng.
- Sửa ảnh bìa reset khi chỉ đổi tên khách; không đổi opening choreography. Đối chiếu942 trạng thái và kiểm tra lại Preview toàn kho.

Nhóm file thay đổi: fe/web/src/features/cinelove-editor, features/invitation, pages/InvitationViewPage.tsx và API services liên quan; be/.../{invitation,media,guest,rsvp,template,common/security}, migrations V12–V16; shared/editor-manifests; specs114. Không dùng toàn bộ git diff làm changelog V2 vì còn sửa112/113 có sẵn. Source gốc157 mẫu không bị viết lại để đổi thiết kế hàng loạt.
