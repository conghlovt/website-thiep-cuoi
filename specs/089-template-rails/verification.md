# Kiểm tra hai hàng mẫu thiệp và kho mẫu

Ngày kiểm tra: 03/12/2026. Bản cục bộ tại `http://127.0.0.1:5173/`, chưa xuất bản.

## Phạm vi hoàn thành

- Home dùng đủ157 mẫu cưới hiện có, chia79/78 mẫu thành hai hàng chạy ngược chiều. Mỗi hàng có một bản lặp để nối vòng; đây là157 mẫu duy nhất, không phải314 mẫu khác nhau.
- Hover/focus giữ mục tiêu đứng yên và tải nội dung thật trong iframe trình bày riêng. Chỉ frame được xem mới chạy; không nạp157 iframe. Rời mẫu/ẩn tab/ra ngoài viewport thì dọn frame. Mẫu lỗi tải giữ ảnh tĩnh.
- Chỉ iframe trình bày loại bỏ bìa/phong bì đầu thiệp và tắt media. Demo thật vẫn bắt đầu bằng bìa và chỉ mở theo thao tác người xem. Không sửa HTML thiệp gốc, tên/ngày lễ hoặc dữ liệu catalog.
- Kho mẫu có18 mẫu/trang, lưới6/4/2cột, badge theo tier thật. Desktop hiện hành động khi hover/focus; mobile luôn hiện. Màn hình≤380px xếp nút dọc để tránh tràn.
- Mobile và giảm chuyển động dùng cuộn ngang thủ công, không hover autoscroll. Hướng dẫn và trạng thái nút tương ứng với chế độ thực tế.

## Ảnh đại diện

`artwork-manifest.json` lưu157 lựa chọn và SHA:39 tài nguyên ảnh đã được làm sạch trong dự án của đúng mẫu,118 ảnh chụp nội dung từ spec088 khi thumbnail nguồn là bìa v5. CL42/CL48 dùng focal point60%/20% để giữ hai gương mặt trong crop dọc. Không dùng ảnh của mẫu khác hoặc sinh ảnh thay thế. Ảnh lỗi tải fallback sang poster nội dung.

`record-artwork.py` ghi nguồn vào metadata của196 tài nguyên liên quan (157 poster và39 ảnh có sẵn). SHA pixel giải mã được kiểm tra trước/sau và giữ nguyên; chỉ metadata thay đổi. Manifest spec088 được cập nhật checksum/bytes tương ứng. `artwork-scan.log`:196 ảnh,0 thiếu metadata nguồn. Không chỉnh pixel hoặc thông tin bên trong thiệp.

## Bằng chứng tự động và render

Chạy: `node specs/089-template-rails/verify-rails.cjs`.

`evidence/checks.json` kiểm tra số lượng157, hai hướng chuyển động thật, hover cuộn nội dung thật, pause/cleanup, giảm chuyển động, bìa demo còn đóng khi vào demo và responsive. Có ảnh render thực tế home/catalog ở1440,390,320px. Màn hình nhỏ kiểm tra cả giới hạn từng nút và giao nhau giữa nút, không chỉ scrollWidth. Có ảnh desktop hover/focus riêng. Enter và Space được gửi như sự kiện bàn phím native, đều mở đúng demo và giữ bìa đóng; chưa có chuỗi ảnh riêng cho toàn bộ thao tác bàn phím.

`motion/report.json` và hai thư mục `motion/normal`, `motion/reduced` lưu chuỗi ảnh và giá trị transform/scrollTop. Normal: hai hàng đi ngược nhau, đứng yên khi hover trong lúc nội dung cuộn. Reduced: transform0, animation none, không có iframe hover.

Lệnh Impeccable motion-capture đã thử cho cả normal và reduced nhưng từ chối vì `Page did not reach rest before the interaction`. Bằng chứng thay thế là ảnh CDP và đo DOM; không suy ra FPS, độ mượt trên thiết bị thật hoặc thời gian entrance/exit từ các ảnh này.

## Build, review và giới hạn

- Build và lint đều exit0: xem `build.log`, `lint.log`; còn cảnh báo có sẵn ở editor/invitation và bundle lớn. Không sửa các phần ngoài phạm vi này.
- Graphify extract/export thành công:2039 nodes,4920 edges,119 communities. Bản đồ `graphify-out/graph.json` và HTML đã cập nhật.157 SHA nguồn HTML thiệp được đối chiếu lại và không đổi; checksum poster hợp lệ sau ghi metadata.
- Kiểm tra hình ảnh ở các viewport nêu trên, các ảnh ngang được xem nguồn và crop;157 đường dẫn/tệp nguồn được đối chiếu bằng manifest. Chưa thực hiện kiểm tra thủ công mọi đoạn dài của cả157 nội dung hoặc trên thiết bị vật lý/Safari.
- Review Impeccable vòng đầu yêu cầu sửa nút mobile320px và hướng dẫn giảm chuyển động; đã sửa cùng một đợt. Kết luận vòng sau ghi trong `review.md`.
- Workspace có các lỗi nền đã biết từ đợt trước: catalog FE/BE khác nhau, thiếu archive `reference-assets/archives/chungdoi.com.zip` và ba đường dẫn công cụ/tham chiếu/baseline. Đợt này không sửa các lỗi nền đó.
- Chỉ kiểm tra ở máy chạy dự án. Link127.0.0.1 không dùng từ thiết bị khác; chưa triển khai máy chủ hoặc tạo link công khai.

Ảnh tổng hợp157 lựa chọn: `evidence/all157-artwork.jpg`. Đây là contact sheet để rà soát tài nguyên, không phải ảnh chụp157 iframe chạy đồng thời. Ba URL cục bộ dưới đây đã trả HTTP200 và route home/catalog/demo được kiểm tra qua trình duyệt.

## Link cục bộ

- Home: <http://127.0.0.1:5173/#bo-suu-tap>
- Kho mẫu: <http://127.0.0.1:5173/mau-thiep>
- Demo đối chiếu: <http://127.0.0.1:5173/template/thiep-cuoi-122/preview>
