# Báo cáo kiểm tra năm mẫu bìa thiệp — tích hợp cục bộ

## Đường dẫn xem thử

- CL39: http://localhost:5173/template/thiep-cuoi-39/preview
- CL02: http://localhost:5173/template/thiep-cuoi-2/preview
- CL01: http://localhost:5173/template/thiep-cuoi-1/preview
- CL16: http://localhost:5173/template/thiep-cuoi-16/preview
- CL23: http://localhost:5173/template/thiep-cuoi-23/preview

## Thiết kế, hiệu ứng mở và nguồn dữ liệu

| Mẫu | Thiết kế và hiệu ứng mở thực tế | Nguồn dữ liệu động |
| --- | --- | --- |
| CL39 | Giấy trắng, viền mảnh đỏ rượu và ảnh studio; toàn bộ bìa tách thành hai cánh trượt sang hai bên | Tên: `PkcSU4zHst` / `6yzbZEBvXW`; ngày: `pnJuuV6lsM` + `4JjGAZWdPb` + `n5UeryTiVP`; ảnh: `gtx1PNzpRD` |
| CL02 | Xanh vườn, bố cục ảnh bất đối xứng; bìa lật quanh gáy như album | Tên: `8_Hm1R3U-7` / `EqAsle3Atj`; ngày ở phần mở đầu: `6tJI5g6w7X`; ảnh: `VOkwY8CwrX` |
| CL01 | Xanh biển, ảnh cắt ngang giữ rõ hai khuôn mặt; bìa ảnh phóng nhẹ và mờ dần | Tên: `Dq5MAPUzkG` / `HEcRyi0Nbg`; ngày ở phần mở đầu: `C1KVhYepXI`; ảnh: `CS1OvejgF9` |
| CL16 | Giấy màu nâu xám nhạt và ảnh studio trong khung vòm; bìa trượt lên trên | Tên: `kXWUGIfoln` / `R0vMEaQkTz`; ngày: `5JZHLqpWRG`; ảnh: `EPZyWcklmV` |
| CL23 | Nền trắng, khung ảnh và chữ hồng đậm; bìa lật quanh gáy như album | Tên: `nR__me_Dys` / `hWGCQ0LitJ`; ngày: `1pDEkZ1j0u`; ảnh: `QIXfEFshPU` |

Ảnh sử dụng ánh xạ có sẵn trong `cleanedTemplateAssets`. Không tạo ảnh đôi mới bằng AI hoặc sử dụng hình trang trí từ mẫu bên ngoài. Dòng ghi tên studio trên ảnh CL16 được giữ nguyên. Vai trò cô dâu và chú rể lấy theo từng mẫu. Tên khách mời sử dụng các tham số URL hiện có và sự kiện `v5:data`; dữ liệu từ trình chỉnh sửa và bản xuất bản tiếp tục đi qua cơ chế đồng bộ hiện có.

## Kết quả kiểm tra

Bằng chứng kiểm tra được lưu trong [verification.json](verification.json), [website-report.json](website-report.json) và thư mục [screenshots/](screenshots/).

- Đã kiểm tra 20 trường hợp hiển thị của năm mẫu tại các kích thước: 360×800, 390×844, 1440×900 và 844×390.
- Đã kiểm tra vùng nhấn nút mở, tải ảnh, tràn ngang và cập nhật dữ liệu tên dài qua sự kiện.
- Đã kiểm tra mở bằng phím Enter, nhấn nút, phát lại bìa và chế độ giảm chuyển động.
- Cả năm trang xem thử đều mở được thiệp và cuộn được vùng nội dung sau khi mở.
- Ảnh chụp bao gồm trạng thái bìa đóng, quá trình mở và nội dung thiệp sau mở.
- Lệnh `npm run build` chạy thành công; vẫn có cảnh báo hiện hữu về kích thước gói mã lớn.

## Giới hạn và phần chưa xác minh

- Đây là bản đã tích hợp cục bộ, chưa triển khai lên môi trường dùng chung.
- Chưa kiểm tra trên một thiệp thực tế đã lưu hoặc toàn bộ quy trình chỉnh sửa → lưu → xuất bản.
- Dữ liệu ngày của CL01 và CL02 vốn chưa thống nhất giữa phần mở đầu và phần lịch. Bìa lấy ngày từ phần mở đầu; nội dung gốc được giữ nguyên.
- Ảnh thu nhỏ trong danh mục chưa thay đổi.
- Đã cập nhật Graphify và xuất lại HTML. Graphify cảnh báo tệp `frontend/.gitignore` hiện có dùng bảng mã `cp1252` thay vì UTF-8.

## Chạy lại kiểm tra

Chạy các lệnh sau từ thư mục gốc workspace:

```powershell
node specs/057-five-editorial-covers/verify.cjs
node specs/057-five-editorial-covers/verify-website.cjs
```
