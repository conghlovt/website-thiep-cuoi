# Báo cáo bìa thiệp cưới V5

[Thiết kế gốc từ ZIP](V5-reference.jpg) · [Đối chiếu ảnh nguồn, kiểu chữ và hiệu ứng nội dung](source-comparison.md)

| Mẫu | Phong cách và cơ chế mở | Bìa mobile | Bìa desktop | Đang mở | Sau khi mở |
|---|---|---|---|---|---|
| CL164 | Bìa kem lệch cột và ảnh mùa thu. Họa tiết dịch sang bên, ảnh tiến gần như khung phim. | [390 px](CL164-390-published.png) | [1280 px](CL164-1280-published.png) | [Ảnh](CL164-opening.png) | [Ảnh](CL164-content.png) |
| CL49 | Nền đỏ với viền đôi mảnh. Khung xoay từ mép trái, ảnh chuyển đến vị trí tương ứng trong phần đầu thiệp. | [390 px](CL49-390-published.png) | [1280 px](CL49-1280-published.png) | [Ảnh](CL49-opening.png) | [Ảnh](CL49-content.png) |
| CL03 | Khung giấy trắng gấp hai bên, chữ Hỷ đỏ và ảnh studio ngang. Hai mép mở theo nếp, giấy giữa nâng lên cùng ảnh. | [390 px](CL03-390-published.png) | [1280 px](CL03-1280-published.png) | [Ảnh](CL03-opening.png) | [Ảnh](CL03-content.png) |
| CL015 | Ảnh chân dung và lớp giấy lệch cột. Lớp giấy phủ nâng lên, hỗ trợ vuốt hoặc kéo lên. | [390 px](CL015-390-published.png) | [1280 px](CL015-1280-published.png) | [Ảnh](CL015-opening.png) | [Ảnh](CL015-content.png) |
| CL75 | Bố cục đỏ và kem, chữ Hỷ lớn nằm trong ảnh. Họa tiết giãn ngang, ảnh nghiêng và kéo lên. Có thể vuốt hoặc kéo lên. | [390 px](CL75-390-published.png) | [1280 px](CL75-1280-published.png) | [Ảnh](CL75-opening.png) | [Ảnh](CL75-content.png) |
| CL87 | Ảnh váy cưới toàn thân với thẻ Hỷ. Thẻ nâng trước, khung trắng và ảnh cùng trượt sang phải. | [390 px](CL87-390-published.png) | [1280 px](CL87-1280-published.png) | [Ảnh](CL87-opening.png) | [Ảnh](CL87-content.png) |
| CL96 | Cột đỏ đô trên nền hồng đào. Cột, chữ và họa tiết trượt phải, ảnh chuyển đến vị trí tương ứng trong phần đầu thiệp. Có thể vuốt ngang. | [390 px](CL96-390-published.png) | [1280 px](CL96-1280-published.png) | [Ảnh](CL96-opening.png) | [Ảnh](CL96-content.png) |

Đã đối chiếu 35 tài nguyên, 7 mã SHA-256 của ảnh cưới và tọa độ của từng lớp với ZIP. Ảnh lấy từ PhotoBox của đúng mẫu. Dữ liệu bìa dùng tên, ngày và ảnh của bản đã xuất bản, cùng tên khách từ đường dẫn. Watermark nhúng trong ảnh nguồn được giữ theo ghi chú trong ZIP. [Đối chiếu tài nguyên](verification-assets.json) · [Cấu hình nguồn](../../THIEP_CUOI_ONL/frontend/src/features/invitation/weddingCoverV5Profiles.json)

- Chrome ở 390 và 1280 px kiểm tra mở một lần, phục hồi ảnh lỗi, bỏ qua, phát lại, bàn phím và giảm chuyển động. [HTML thiệp trực tiếp](verification.json)
- Chrome ở 390 và 1280 px kiểm tra đường dẫn khách mời, với dữ liệu trả về từ API mô phỏng và bộ nhớ cục bộ trống. [Luồng khách mời](verification-remote.json)
- Chrome ở 320 × 568 kiểm tra tên dài, tràn chữ, chạm mở và bỏ qua. [Kết quả 320 px](verification-narrow.json)
- CL015, CL75, CL96 qua kiểm tra kéo bằng chuột và vuốt bằng cảm ứng mô phỏng. [Kết quả cử chỉ](verification-gesture.json)
- CL49 và CL96 qua kiểm tra tọa độ khung ảnh đích ở 390 và 1280 px. [Kết quả chuyển ảnh](verification-hero.json)
- API Spring Boot cục bộ qua kiểm tra lưu nháp rồi đọc lại bản xuất bản công khai. Thiệp QA được xóa sau kiểm tra. Tài khoản QA vẫn còn trong cơ sở dữ liệu cục bộ. [Kết quả API](verification-sync-api.json)

Khoảng cách khung hình ở phân vị 95 là 16,7–16,8 ms qua 14 lượt mở bìa trên Chromium của máy kiểm thử. Kiểm thử cảm ứng sử dụng mô phỏng trình duyệt. Chưa đo hiệu năng trên điện thoại thật hoặc kiểm thử bản triển khai production.
