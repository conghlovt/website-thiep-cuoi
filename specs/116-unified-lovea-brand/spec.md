# Feature Specification: Thống nhất thương hiệu Lovea
**Created**: 2026-12-06
**Status**: Specified
**Input**: Người dùng yêu cầu gộp CineLove và ChungDoi thành Lovea, thương hiệu duy nhất của website.

## User Scenarios & Testing
### US1 — Một thương hiệu duy nhất (P1)
Khách và quản trị viên chỉ thấy Lovea trong nhận diện, tiêu đề, nội dung sản phẩm, thông báo và nhãn nguồn mẫu. Giữ thiết kế public và admin hiện có.
Acceptance: homepage/catalog/about/pricing/support/account/editor/admin và demo không hiển thị tên/logo thương hiệu cũ; không bịa domain hoặc liên hệ. Giữ nguyên nội dung cưới và các cụm văn xuôi như “ngày chung đôi”.
### US2 — Gộp kỹ thuật thành Lovea (P1)
Namespace, tên file/type/hàm editor và nguồn mẫu dùng Lovea thống nhất; các tên cũ chỉ còn tại adapter tương thích/tư liệu gốc và lịch sử.
Acceptance: imports/build hoạt động sau rename; catalog FE/BE có cùng157 ID; không xóa/nhân bản mẫu; demo URL Lovea và URL cũ cùng tải được từ tài nguyên thật.
### US3 — Thiệp và tài khoản cũ vẫn hoạt động (P1)
Người đã tạo thiệp vẫn đăng nhập, mở, sửa, lưu, xem trước, phát hành và khôi phục lịch sử.
Acceptance: đọc engine cũ/mới với cùng validation, ghi engine Lovea; giữ storage Lovea hiện hành và recovery ownership; IDs/nội dung/snapshot/revisions/media/tài khoản không đổi; migration thêm mới.

## Requirements
- FR001: Lovea là brand chuẩn public/admin/tài liệu/cấu hình; giữ giao diện, màu và chuyển động hiện tại.
- FR002: Rename code nhất quán; không replace mù vào nội dung cưới, identity hoặc URL/host tài nguyên nguồn.
- FR003: Catalog và API chuẩn hóa nguồn LOVEA; alias nguồn cũ tiếp tục tìm/lưu đúng mẫu.
- FR004: Ghi LOVEA_CANVAS_V1; đọc CINELOVE_CANVAS_V1 với validation tương đương; engine alias không được lách validation.
- FR005: Giữ template IDs/mã CL/node IDs. Gộp thương hiệu không gộp/xóa các mẫu riêng.
- FR006: Giữ nguyên ZIP gốc/provenance và migration đã áp dụng; ghi rõ legacy references giữ lại và lý do.
- FR007: Namespace URL Lovea map vào tài nguyên thật và giữ link cũ; không tự thay database/volume/package/credential/OAuth app không liên quan nhận diện.
- FR008: Snapshot source và backup DB trước migration; chỉ đổi source metadata, giữ byte JSON thiệp/public snapshot/revision.
- FR009: Kiểm tra build/lint/BE, dữ liệu cũ/mới, API source, admin persistence, render desktop/mobile và Graphify.

## Success Criteria
- SC001: Surface hiện hành chỉ hiện Lovea, không dùng domain/email mới chưa được sở hữu.
- SC002:157 mẫu giữ ID, số lượng, ảnh/nội dung/node binding và hành vi mở.
- SC003: Thiệp cũ/mới đều sửa/lưu/phát hành/khôi phục được qua API thật; không rò rỉ draft.
- SC004: FE/admin build+lint, BE tests/migration qua; workspace hiện hành0 lỗi.
- SC005: Có inventory rename, giới hạn legacy, báo cáo kiểm thử và trạng thái local/published.

## Edge Cases / Assumptions
Tên Lovea và phạm vi toàn website đã rõ. Không tự đăng ký domain/email hoặc sửa cấu hình Google bên ngoài. Admin storage có thể chứa cấu hình riêng: chỉ migrate giá trị mặc định cũ, giữ cấu hình người dùng. Dữ liệu lịch sử và nguồn gốc không bị viết lại để che thương hiệu cũ.