# Lovea — phân tích trang giới thiệu và hệ thiết kế

03/12/2026 · **Chỉ tài liệu/đề xuất, chưa triển khai UI hoặc xuất bản.** Người dùng đã chọn hoàn tất phân tích trước.

## Đọc nhanh

- [Phân tích hiện trạng và 13 vùng theo ảnh](research.md)
- [Ảnh/video cụ thể, storyboard và fallback](media-plan.md)
- [Bảng màu và bốn mẫu được chọn](media-board.jpg)
- [DESIGN.md của frontend](../../THIEP_CUOI_ONL/frontend/DESIGN.md)
- [Đặc tả nghiệm thu](spec.md), [kế hoạch](plan.md), [26 task triển khai](tasks.md)
- [Hợp đồng giao diện](contracts/marketing-ui.md), [mô hình nội dung](data-model.md), [cách kiểm tra](quickstart.md)

## Những quyết định chính

1. Logo Lovea về `/`; không tạo thêm route “giới thiệu công ty” khi người dùng đang yêu cầu landing sản phẩm. Hiện logo CineLove đã dẫn đúng route, nhưng cần đổi nhận diện công khai trong lần triển khai.
2. Giữ cấu trúc và phong cách kem–đỏ rượu vang của ảnh. Mục đánh giá/cẩm nang/FAQ cùng hàng ở desktop; mobile xếp dọc. Token được đánh dấu đề xuất, không giả là CSS đã áp dụng.
3. Dùng bốn mẫu CL122/CL66/CL74/CL149. Hero bỏ ảnh mockup cũ còn chữ CineLove và mở sai mẫu, thay bằng màn hình thật CL122.
4. Đề xuất quay V01 mở CL122 10–12s, V02 editor thật 24–30s. Chưa quay thì dùng ảnh và liên kết preview thật, không nút phát giả hoặc video cưới stock không liên quan.
5. Kho hiện có 157 mẫu; giá Free/Basic/Premium 0/199.000/299.000đ theo cấu hình. Không chép số 200+/50.000+/4,9 hoặc tier Đối tác từ ảnh tham chiếu.
6. Root PRODUCT/DESIGN phục vụ admin được giữ nguyên; Lovea public FE có tài liệu riêng trong `THIEP_CUOI_ONL/frontend/`.

## Bằng chứng và giới hạn kiểm tra

- Đã render trang hiện tại tại 1440×1000 và 390×844, chụp đầu/toàn trang, xác minh logo từ bảng giá về home. [Dữ liệu render](current-render.json).
- Sau cuộn/lazy-load mobile, 34/34 phần tử ảnh trong main decode được. Không dùng các ảnh chưa tải ở đầu trang để kết luận là URL hỏng.
- Đã xem trực quan bốn bìa và ảnh CL122 lựa chọn. Có 5 file media và các subset font Noto Serif Display đã xác minh tồn tại.
- `verify-docs.py` kiểm tra 17 yêu cầu/26 task/7 tiêu chí, tám phần DESIGN.md, tham chiếu token/link nội bộ và hash bốn tệp baseline. Các cặp màu chữ kiểm tra có tương phản từ 5,16:1 trở lên.
- Chưa dựng UI Lovea, quay video, chụp editor mới, kiểm tra quyền dùng ảnh quảng bá hoặc xác nhận các số liệu kinh doanh. Chưa chạy build UI mới, đo LCP/CLS hoặc nghiệm thu backend/editor/RSVP end-to-end.
- Graphify đã được dùng để tìm HomePage/router và đánh giá phạm vi. Không có sửa mã ứng dụng trong đợt tài liệu nên không cần re-extract bản đồ code.
- Preview hiện trạng tại `http://127.0.0.1:5173/` chỉ dùng trên máy chạy dự án, không phải bản Lovea mới. Thư mục tài liệu này không được xuất bản lên hosting.
