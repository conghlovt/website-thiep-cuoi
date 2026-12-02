# Báo cáo kiểm tra bìa thiệp tham khảo Trao Thiệp

## Trạng thái

Đã thiết kế lại và tích hợp cục bộ năm bìa CL39, CL02, CL01, CL16, CL23. Chưa triển khai lên môi trường dùng chung. Nội dung bên trong, backend và các mẫu khác được giữ nguyên.

## Xem thử

| Mẫu | Bìa và hiệu ứng mở | Đường dẫn |
| --- | --- | --- |
| CL39 | Giấy ngà và phong thư đỏ rượu; nắp tam giác mở, phần ảnh/tên rút lên, thân phong thư hạ xuống | [Xem CL39](http://localhost:5173/template/thiep-cuoi-39/preview) |
| CL02 | Hai cánh giấy xanh với tên đôi sáng; hai cánh mang bản in trượt sang hai bên | [Xem CL02](http://localhost:5173/template/thiep-cuoi-2/preview) |
| CL01 | Ảnh biển tràn khung và phần chân lam đậm; ảnh dịch/phóng nhẹ đồng đều, phần chữ rời đi rồi vào nội dung | [Xem CL01](http://localhost:5173/template/thiep-cuoi-1/preview) |
| CL16 | Ảnh vòm, giấy taupe và lớp giấy can bán trong; giấy can vén lên trước khi chuyển vào nội dung | [Xem CL16](http://localhost:5173/template/thiep-cuoi-16/preview) |
| CL23 | Ảnh polaroid, đai giấy hồng và hai cánh bìa; đai trượt đi rồi cánh bìa mở nối tiếp | [Xem CL23](http://localhost:5173/template/thiep-cuoi-23/preview) |

## Tham khảo và tài nguyên

Đã xem thực tế bìa đóng và thao tác mở ở các demo [TC06](https://traothiep.vn/i/demo/tc06-an-lanh), [TC02](https://traothiep.vn/i/demo/tc02-xanh-tuoi-mat), [TC03](https://traothiep.vn/i/demo/tc03-trang-thanh-lich), [TC12](https://traothiep.vn/i/demo/tc12-nhe-nhang-tinh-te), [TC14](https://traothiep.vn/i/demo/tc14-binh-yen-ben-nhau) và [TC13](https://traothiep.vn/i/demo/tc13-hanh-phuc-trang-day), từ [danh mục người dùng cung cấp](https://traothiep.vn/mau-thiep/thiep-cuoi).

Kế thừa cách dựng phong thư/cánh giấy thành lớp, bố cục tên đôi và nhịp chuyển tiếp; không sử dụng ảnh, tên đôi hoặc hình trang trí của Trao Thiệp trong sản phẩm. Ảnh dùng nguồn hiện có của đúng từng mẫu; không tạo ảnh đôi mới bằng AI. Dòng ghi tên studio trên ảnh CL16 được giữ nguyên.

Tên cô dâu, chú rể, ngày và ảnh giữ các nguồn node đã ghi trong [báo cáo đợt trước](../057-five-editorial-covers/report.md). Tên khách lấy từ tham số URL hoặc `v5:data`. Tách dấu & thành phần tử riêng, giữ đúng vai trò tên. Font Noto Serif Display được lưu cục bộ với tập ký tự tiếng Việt và giấy phép SIL OFL.

## Kết quả kiểm tra

| Phạm vi | Kết quả và bằng chứng |
| --- | --- |
| Responsive | 20 trường hợp: năm mẫu × 360×800, 390×844, 1440×900, 844×390; vùng mở trong viewport, vùng nhấn ≥44px, không tràn ngang, ảnh tải được. [verification.json](verification.json) |
| Dữ liệu động | Tên đôi dài, tên khách dài và ngày thay đổi qua `v5:data`; nội dung cập nhật đúng và nằm trong vùng chữ. [verification.json](verification.json) |
| Luồng mở | Cả năm trang xem mẫu mở bằng một thao tác, nội dung hiện và vùng cuộn thực tế dịch chuyển được. [website-report.json](website-report.json) |
| Bàn phím và focus | Enter trong lượt responsive; Space trong kiểm tra trạng thái. Đã sửa lỗi mất focus của cánh giấy CL02/CL23; cả năm trả focus về nội dung sau khi mở. [states-report.json](states-report.json) |
| Nhấn lặp | Nhấn thêm khi đang mở chỉ phát một sự kiện mở; không tạo lớp mở thứ hai. [states-report.json](states-report.json) |
| Phát lại | Cả năm mở lại bìa và vào nội dung lần nữa; các cánh/bản in tạm được dọn. [verification.json](verification.json) |
| Ảnh lỗi | Ảnh tùy chỉnh tải lỗi quay về ảnh nguồn; chặn ảnh mặc định bằng trình duyệt dẫn đến vùng dự phòng, chữ và nút vẫn hoạt động. [states-report.json](states-report.json) |
| Viewport đầu | Impeccable first-viewport kiểm tra đủ năm mẫu ở desktop/mobile; bìa và nút hiện trọn, nút phản hồi click. Ảnh tại `.impeccable/review/traothiep-{cl39,cl02,cl01,cl16,cl23}/{mobile.png,desktop.png}` |
| Chuyển động | Đã chụp chuỗi 9 khung cho từng mẫu ở chế độ thường và reduced motion; giảm chuyển động dùng mờ dần nhanh, không mở cánh trong không gian. Bằng chứng tại `.impeccable/review/traothiep-motion/` |
| Build | `npm run build` thành công. Vẫn có cảnh báo hiện hữu về gói mã lớn. |

Đánh giá độc lập phần thị giác: **ship trong phạm vi bìa đóng**, xem [finish-review.md](finish-review.md). Không suy rộng kết quả ảnh tĩnh thành xác nhận chuyển động hoặc toàn bộ luồng xuất bản.

## Cách đo chuyển động và giới hạn

Đo trực tiếp toàn trang bị nhiễu bởi animation nội dung gốc bắt đầu sau sự kiện mở. Vì vậy, chuỗi ảnh Impeccable cuối dùng proxy kiểm tra cục bộ tại cổng 5190: giữ nguyên HTML thiệp, runtime bìa, font và ảnh; chỉ đóng băng animation bên ngoài bìa. Luồng tích hợp đầy đủ vẫn được kiểm tra riêng qua website tại cổng 5173.

Công cụ đo dùng viewport cố định 1000×760; đây là bằng chứng theo các khung lấy mẫu, không phải đo FPS trên thiết bị thật. Các cảnh báo tự động về phần tử đổi trạng thái được đánh giá qua chuỗi ảnh; không xem số cảnh báo là kết luận đạt/trượt tự động.

Chưa kiểm tra trọn vòng chỉnh sửa → lưu → xuất bản trên một thiệp thực tế, chưa kiểm tra trên thiết bị iOS/Android thật. CL01/CL02 vẫn giữ sự không thống nhất ngày vốn có giữa hero và phần lịch; bìa lấy ngày từ hero. Ảnh thu nhỏ danh mục chưa đổi.

Graphify đã được cập nhật và xuất HTML. Công cụ vẫn cảnh báo `.gitignore` ở frontend dùng bảng mã cp1252; không tự sửa tệp ngoài phạm vi.

## Tài liệu và chạy lại

Quy tắc riêng của năm bìa được ghi tại [DESIGN.md](DESIGN.md), [surface.md](surface.md) và `.impeccable/design.json` trong thư mục tính năng này; không thay tài liệu thiết kế toàn workspace.

Chạy từ thư mục gốc workspace, khi dev server ở cổng 5173 đang chạy:

```powershell
node specs/058-traothiep-cover-redesign/verify.cjs
node specs/058-traothiep-cover-redesign/verify-website.cjs
node specs/058-traothiep-cover-redesign/verify-states.cjs
```

Các kiểm tra tương tác trình duyệt nên chạy tuần tự để tránh tab đo chuyển động làm mất trạng thái foreground của tab kiểm tra.
