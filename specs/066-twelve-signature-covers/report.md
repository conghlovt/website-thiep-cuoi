# Bàn giao 12 bìa thiệp

Đã thêm 12 profile bìa và hiệu ứng mở, đồng bộ thumbnail cho kho mẫu frontend/backend. Nội dung cấu hình thiệp gốc giữ nguyên; scope-verification.json xác nhận đúng 12 dòng danh mục thay đổi ở mỗi tệp, các dòng khác không đổi. Bản triển khai nằm trong dự án cục bộ, chưa xuất bản lên máy chủ.

| Mẫu / demo cục bộ | Thiết kế | Hiệu ứng | Tên trên bìa | Ngày lễ |
| --- | --- | --- | --- | --- |
| [CL46](http://localhost:5173/template/thiep-cuoi-46/preview?play=true) | Ảnh tròn hồng bụi, hai vòng viền mảnh | Mở rộng khẩu độ tròn | Nguyễn Phượng & Tuấn Linh | 06/12/2026 |
| [CL38](http://localhost:5173/template/thiep-cuoi-38/preview?play=true) | Chân dung đôi tách nền trên giấy đỏ | Vén hai cánh đỏ | Trịnh Phương Thúy & Nguyễn Thanh Huy | 16/11/2025 |
| [CL36](http://localhost:5173/template/thiep-cuoi-36/preview?play=true) | Bố cục đen trắng lệch, chữ xếp dọc cạnh ảnh | Vén chéo bản in | Mai Anh & Minh Quân | 12/10/2025 |
| [CL57](http://localhost:5173/template/thiep-cuoi-57/preview?play=true) | Ảnh hoàng hôn với vé thông tin màu mận | Vé hạ xuống, ảnh rời lên | Bùi Phượng & Nguyễn Minh | 22/03/2026 |
| [CL11](http://localhost:5173/template/thiep-cuoi-11/preview?play=true) | Ảnh cưới đỏ và dải giấy ngà ngang | Tháo dải giấy, xoay ảnh | Mai Anh & Văn Toàn | 27/05/2025 |
| [CL04](http://localhost:5173/template/thiep-cuoi-4/preview?play=true) | Ảnh nắng trên tờ giấy ngà, lời báo hỷ lớn | Gập mở hai phần thư | Không có tên trong nguồn | 20/05/2050 |
| [CL14](http://localhost:5173/template/thiep-cuoi-14/preview?play=true) | Chân dung oval và giấy màu đào | Mở rộng khung oval | Mai Anh & Tuấn Anh | 24/06/2025 |
| [CL31](http://localhost:5173/template/thiep-cuoi-31/preview?play=true) | Hai chân dung so le, nền hổ phách | Hai ảnh tách theo hai hướng | Minh Anh & Duy Nam | 25/10/2025 |
| [CL18](http://localhost:5173/template/thiep-cuoi-18/preview?play=true) | Hai ảnh giới thiệu ngang, đỏ phối trắng | Trao hai ảnh sang hai phía | Mai Anh & Duy Khanh | 20/08/2025 |
| [CL37](http://localhost:5173/template/thiep-cuoi-37/preview?play=true) | Tem ảnh vườn trên giấy xanh dịu | Nhấc tem ảnh lên | Nguyễn Trà My & Trần Minh Tiến | 25/12/2025 |
| [CL32](http://localhost:5173/template/thiep-cuoi-32/preview?play=true) | Khung kiến trúc và ảnh nhà thờ, nền đỏ đất | Mở hai cánh khung | Huỳnh Như & Tiến Đạt | 25/12/2025 |
| [CL33](http://localhost:5173/template/thiep-cuoi-33/preview?play=true) | Dấu hỷ vuông nguyên bản, giấy sáng và chữ đỏ | Dấu hỷ tách thành bốn phần | Thúy Kiều & Minh Kiên | 28/12/2025 |

## Đối chiếu dữ liệu

- **CL46:** Thiệp gốc có tiệc 05/12 và lễ 06/12; bìa ưu tiên lễ. Phần âm lịch ghi năm Ất Tỵ dù ngày dương lịch là 2026; không sửa nội dung gốc.
- **CL38:** Ngày khớp; bìa lấy tên đầy đủ từ phần thông tin, thay cho tên rút gọn ở đầu thiệp.
- **CL36:** Ngày khớp giữa phần đầu và thông tin buổi lễ.
- **CL57:** Đầu thiệp và tiệc nhà trai ghi 22/04/2026; lễ thành hôn ghi 22/tháng 03/năm 2026 nên bìa dùng 22/03. Ngày 22/04/2026 là thứ Tư, khác chữ chủ nhật trong đoạn tiệc; lễ 22/03/2026 đúng là Chủ nhật. Giữ nguyên các đoạn gốc.
- **CL11:** Ngày lấy từ phần ABOUT WEDDING; không có ngày dương lịch khác ở đầu thiệp.
- **CL04:** Nguồn không có tên cô dâu/chú rể; dùng câu có sẵn “Chúng mình kết hôn rồi”, không tự đặt tên. Giữ năm mẫu 2050. Nguồn ghi Thứ Bảy, nhưng 20/05/2050 là thứ Sáu.
- **CL14:** Ngày khớp; tên lấy từ hồ sơ cô dâu và chú rể.
- **CL31:** Đầu thiệp 28/10/2025; phần Time ghi thứ 2 ngày 25/10/2025. Dùng 25/10 theo phần Time; ngày này thực tế là thứ Bảy. Không sửa ngày hoặc thứ ở trong thiệp.
- **CL18:** Ngày dương lịch khớp. Phần đầu ghi thứ 7 và 15/07 âm, phần Wedding Information ghi thứ 4 và 17/07 âm. 20/08/2025 là thứ Tư. Bìa chỉ ghi ngày dương lịch.
- **CL37:** Ngày khớp. Đầu ghi 11:30, thông tin ghi 11h30 PM; chưa xác định được chủ ý sáng/tối từ dữ liệu, nên bìa không đưa giờ.
- **CL32:** Ngày khớp; bìa dùng tên hồ sơ từng người.
- **CL33:** Ngày khớp. Chuẩn hóa khoảng trắng trong ngày “28.12. 2025” khi hiển thị bìa, không sửa dữ liệu nguồn.

Các thứ nêu trên được kiểm tra bằng lịch dương Python datetime. Bìa không hiển thị thứ, âm lịch hoặc giờ khi dữ liệu mâu thuẫn. source-data-audit.json lưu các đoạn ngày gốc kèm node và vị trí để đối chiếu. Chưa xác minh chuyển đổi toàn bộ ngày âm sang ngày dương; không tự suy diễn hay thay thế dữ liệu âm lịch.

## Kiểm tra và bằng chứng

- Điện thoại Chrome 390×844: 12 mẫu, click/chạm, chữ không tràn, ngày và nút tối thiểu 16px, nút tối thiểu 44px. Bìa chờ thao tác, mở đúng một lần, không con trỏ mô phỏng và không cuộn sớm.
- Desktop Chrome 1440×900: kiểm tra cùng các điều kiện trên.
- Desktop giảm chuyển động: mở bằng Enter/Space luân phiên, chuyển cảnh 160ms và focus chuyển vào nội dung.
- Kiểm tra ngay sau mở ở 0/50/180/400ms: không chạy lại cl-opening-hero, các lớp đầu trang đã được chuẩn bị giữ opacity 1. Chỉ tắt lượt xuất hiện đầu trang cho profile signature; phần cuộn phía dưới giữ cơ chế hiện có.
- Kiểm tra kho mẫu ở 390px và 1280px: đủ 12 thumbnail tải được và bộ lọc có/không hiệu ứng phân loại đúng.
- Ảnh đại diện chụp từ bìa thật sau khi ảnh, font và lớp tải hoàn tất. Xem contact-sheet.jpg cùng ảnh mobile/desktop, đối chiếu gương mặt và vị trí chữ. Sửa khung tròn CL46, chữ CL36, nền CL18 và khoảng cách footer sau vòng render đầu.
- npm run build thành công; còn cảnh báo chunk chung lớn hơn 500kB. Không thay đổi cách đóng gói ngoài phạm vi.
- Graphify đã cập nhật và xuất lại HTML. CLI cảnh báo frontend/.gitignore đang dùng cp1252; không sửa tệp ngoài phạm vi.

Bằng chứng chạy: manual-open-verification.json, desktop-normal.json, desktop-reduced.json, catalog-verification.json và screenshots/. Báo cáo tổng hợp máy đọc: verification-summary.json.

Giới hạn: Chrome với kích thước mô phỏng, chưa thử thiết bị iPhone/Android thật hoặc Safari. Đã đồng bộ tệp danh mục backend, chưa ghi vào cơ sở dữ liệu của backend đang chạy. Demo yêu cầu frontend chạy tại localhost:5173.

## Tham khảo

Đã mở [Trao Thiệp](https://traothiep.vn/mau-thiep/thiep-tot-nghiep) để tham khảo cách chuyển động đi theo vật liệu và các tầng giấy; không dùng nội dung tốt nghiệp. [Invella](https://invella.vn/templates) không truy cập được qua công cụ tham chiếu; [HappyWeddingDay](https://happyweddingday.vn/) chỉ trả trạng thái đang tải. Không nhận là đã xem thiết kế hoàn chỉnh của hai trang này.

## Tệp triển khai

- frontend/src/features/invitation/signatureEntryProfiles.json: 12 bố cục và dữ liệu node gốc.
- frontend/src/features/invitation/weddingCoverV5.ts: renderer, 12 chuyển động, chuẩn bị phần đầu trang và chuẩn hóa ngày chỉ cho signature.
- heroOpeningMotion.ts và animations/animationEngine.ts: bỏ lượt mở đầu thứ hai khi gặp signature.
- frontend/public/images/covers/v5/CLxx/: lớp giấy và preview.jpg của 12 mã.
- Hai fullTemplateCatalog.json: chỉ cập nhật 12 mẫu trong phạm vi.
