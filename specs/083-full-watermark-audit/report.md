# Kết quả kiểm tra watermark/logo CineLove toàn kho

Ngày kiểm tra: 02/12/2026. **Chưa sạch hết.** Đây là lượt kiểm tra, chưa sửa ảnh, mã giao diện, danh mục hoặc dữ liệu thiệp. Trạng thái cục bộ.

Đã mở 157/157 trang preview đang có trong kho; 24 tài nguyên/vùng cắt thuộc 10 mẫu còn watermark đọc được. 1 mẫu khác có phần chữ sót (1 tài nguyên). Các con số tài nguyên bao gồm các vùng cắt của cùng ảnh, không phải số ảnh gốc độc lập.

| Mã mẫu | Vị trí và biểu hiện | Tài nguyên/vùng cắt | Preview |
|---|---|---|---|
| CL53 | Gallery ảnh số 4 còn phần đuôi chữ “me” trên váy; cần xem ở ảnh lớn. | 222 | [Xem thiệp](http://127.0.0.1:5173/template/thiep-cuoi-53/preview) |
| CL58 | Các ảnh album đôi, cầm tay và ngồi cạnh nhau còn chữ chéo. Bìa mới dùng tranh màu nước. | 1517, 1521, 1525, 1537 | [Xem thiệp](http://127.0.0.1:5173/template/thiep-cuoi-58/preview) |
| CL66 | Nhiều ảnh studio/ảnh cắt trong nội dung còn chữ chéo, gồm ảnh mặt và váy. | 1255, 1258, 1262, 1263, 1265, 1269, 1270, 1275 | [Xem thiệp](http://127.0.0.1:5173/template/thiep-cuoi-66/preview) |
| CL68 | Hai node ảnh album dùng cùng ảnh đôi ngoài trời còn chữ chéo. | 1483 | [Xem thiệp](http://127.0.0.1:5173/template/thiep-cuoi-68/preview) |
| CL71 | Ảnh chân dung cô dâu và ảnh đôi trong album còn watermark; một vùng cắt khác của cùng ảnh đã được làm sạch. | 1374, 1376 | [Xem thiệp](http://127.0.0.1:5173/template/thiep-cuoi-71/preview) |
| CL85 | Ảnh trang trí đôi mặc áo đỏ trong nội dung còn chữ chéo. | 1450 | [Xem thiệp](http://127.0.0.1:5173/template/thiep-cuoi-85/preview) |
| CL98 | Ảnh chân dung chú rể nền xanh còn chữ ngang mặt và góc ảnh. | 1699 | [Xem thiệp](http://127.0.0.1:5173/template/thiep-cuoi-98/preview) |
| CL122 | Ảnh album/vùng cắt đôi và cầm tay còn watermark dù có đường dẫn inpainted. | 2180, 2184, 2188, 2193 | [Xem thiệp](http://127.0.0.1:5173/template/thiep-cuoi-122/preview) |
| CL133 | Ảnh chân dung cô dâu váy trắng trong nội dung còn chữ giữa thân. Bìa chữ không dùng ảnh này. | 2478 | [Xem thiệp](http://127.0.0.1:5173/template/thiep-cuoi-133/preview) |
| CL153 | Một ảnh album trên ban công ngoài trời còn chữ chéo ở nền xanh và trên người. | 2733 | [Xem thiệp](http://127.0.0.1:5173/template/thiep-cuoi-153/preview) |
| CL158 | Một ảnh album cắt ngang của đôi cầm hoa còn chữ trên tóc và giữa ảnh. | 2306 | [Xem thiệp](http://127.0.0.1:5173/template/thiep-cuoi-158/preview) |

Ngoài ảnh, giao diện preview desktop hiện vẫn có logo chữ CineLove ở góc trên trái và © 2026 CineLove ở cuối cột trái. Nguồn: CineLoveFeedPreview.tsx:262 và :326. Đây là phần giao diện chung ngoài iframe thiệp, được ghi riêng với watermark nằm trong ảnh.

## Phạm vi và phương pháp

Đã mở 157/157 trang bằng Chrome mobile 390px, thu 5855 lượt tham chiếu ảnh/ảnh nền từ DOM sau khi mở và cuộn. Trích 2920 biến thể raster khác nhau, gồm ảnh thật, ảnh nhúng SVG và ảnh đại diện đã đi qua resolver hiện tại. 268 SVG vector không có ảnh nhúng được quét chữ thương hiệu; không thấy chuỗi CineLove/ZenLove. Có 4 raster dưới 70px được ghi riêng.

Đã OCR mới 1641/1641 biến thể ở ảnh thường và xoay -24 độ. 1279 biến thể còn lại đối chiếu pixel với hồ sơ trực quan cũ (hoặc vùng cắt từ ảnh gốc đã rà); kết quả này được ghi là chưa phát hiện. Đã xem 157 ảnh render đầu trang/bìa, các ảnh bị đánh dấu và các bằng chứng cụ thể trên mobile/desktop; gallery CL53 đã bấm chọn ảnh có phần chữ sót. Không chỉ tìm từ khóa trong tên file.

Trong iframe thiệp, 0 đoạn chữ CineLove/ZenLove đang lộ được phát hiện qua DOM. Việc ẩn chữ/logo DOM không xóa được chữ đã nằm trong pixel ảnh. Ảnh gallery có thể dùng URL khác với ảnh đã làm sạch ở bìa hoặc vùng cắt khác; ảnh gốc còn trong kho không được tính là lỗi hiển thị nếu preview không tải nó.

CL149: tệp cũ có watermark vẫn còn lưu, nhưng preview hiện trỏ tới ảnh làm sạch batch071. Tệp cũ này được loại khỏi danh sách lỗi đang hiển thị.

Đã lấy 9 khung mẫu từ 3 video nền (CL58, CL59, CL62) tại đầu, giữa và gần cuối; OCR và kiểm tra trực quan chưa thấy logo. Không chứng nhận mọi frame của video/GIF. SHA-256 cả 157 JSON thiệp giữ nguyên: True.

## Giới hạn cần lưu ý

Ba URL ảnh nguồn ở CL13 (1 ảnh) và CL17 (2 ảnh) trả HTTP 404, chưa thể kết luận nội dung của chúng. OCR có thể bỏ sót chữ rất mờ, nhỏ, biến dạng hoặc logo thuần hình. “Chưa phát hiện” không đồng nghĩa chứng nhận tuyệt đối sạch từng pixel. MIGO, BEIYU, MONA LISA và tên studio khác không được cộng vào số watermark CineLove; các tên này vẫn có trong ảnh nguồn.

Chỉ kiểm tra 157 mẫu đang trong danh mục, không cộng các mẫu đã xóa hoặc bản lưu đối chiếu vào số mẫu đang sử dụng. Không kiểm tra mọi thiệp khách đã lưu hay deployment khác với máy phát triển. Không thay ảnh hoặc tự xóa logo trong lượt này. Không cần build vì không chỉnh mã sản phẩm. Graphify đã được dùng để truy vết resolver và luồng render; không thay đổi mã để cần lập lại graph.

## Bằng chứng và trạng thái

[Ảnh tổng hợp các tài nguyên còn dấu](findings-overview.jpg) · [Khung video đã xem](video-samples.jpg). Bảng 157 mẫu và ảnh từng lỗi xem trong trang HTML đi kèm. Dữ liệu chi tiết lưu tại specs/083-full-watermark-audit.

Các link http://127.0.0.1:5173 chỉ dùng trên máy chạy dự án. Chưa xuất bản hosting hoặc push thay đổi của lượt kiểm tra này.
