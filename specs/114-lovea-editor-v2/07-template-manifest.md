# Manifest mẫu thật

Đã trích xuất **157/157** nguồn template bằng Chromium render ở chiều rộng500px; đọc font sau `document.fonts.ready`. Kết quả cuối: **9.762 node**, **2.035 mục chưa xác minh** (gồm component chưa nhận diện và gợi ý binding cần người dùng gán). Nguồn: `browser-checks/template-manifests.json`, manifest-final-corrected.log.

Manifest gồm identity/version/source, defaults/layout/font/ảnh/text, nhóm nội dung, binding đã kiểm chứng/cấu trúc, binding tên ghép, thông số chuyển động, thuộc tính được sửa/bảo vệ và capabilities. Không tự suy tên theo vị trí; không tự gán giờ lễ/giờ tiệc theo thứ tự xuất hiện.

Mục chưa xác minh giữ DOM gốc và dùng chỉnh sửa thủ công. Dropdown liên kết có lựa chọn chữ riêng/tách liên kết. Không sao chép node ID/layout của mẫu cũ khi đổi mẫu.

118 mẫu có đủ cặp tên đã kiểm chứng;39 mẫu cần liên kết hoặc sửa thủ công: C4,C5,C41,C42,C43,C44,C48,C53,C56,C61,C64,C69,C73,C83,C85,C88,C97,C98,C99,C100,C104,C114,C115,C116,C117,C118,C119,C123,C124,C127,C134,C138,C141,C143,C144,C145,C150,C159,C161. Không suy vai theo tên/giới tính/vị trí. UI cảnh báo trước khi dùng dữ liệu chưa xác định; publish yêu cầu đối chiếu các ô tên/ngày đã chỉnh nhưng chưa liên kết. Luồng gán thủ côngC42 và đọc vai rõ ràngC102 đạt7/7 trong compatibility-bindings-flow.json.

Scanner và WeakMap binding metadata dùng cùng module instance, tránh mất dữ liệu khi HMR. Không gọi157 manifest là bằng chứng942 trạng thái render.

Ngoài39 mẫu thiếu cặp tên,5 mẫu có cặp tên nhưng chưa xác định semantic ngày: C-XANH,C25,C102,C63,C128. Tổng44 mẫu cần ít nhất một core field thủ công; chi tiết theo dòng ở13. Các node nội dung khác chưa liên kết cũng giữ nguồn cho đến khi người dùng sửa, không suy “core fields có binding” thành mọi chữ đã được tự động hóa.

Lệnh tái tạo cục bộ: `node specs/114-lovea-editor-v2/browser-checks/template-manifests.cjs`; cần FE QA5185. Sau khi đổi classifier/source, tái tạo và build lại cả FE/BE. Trích xuất cấu trúc này **không phải** báo cáo942 trạng thái render nghiệm thu.
