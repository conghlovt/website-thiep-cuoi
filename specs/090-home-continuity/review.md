# Review spec090

Reviewer được tạo độc lập, không kế thừa hội thoại, chỉ đọc source và bằng chứng.

## Layout trước triển khai

Vấn đề chính: sau gallery, sản phẩm bị thu nhỏ vào nhiều lưới lồng nhau; mobile đọc quá nhiều lợi ích trước khi thấy preview/editor. Đề nghị ưu tiên tấm thiệp, đưa input gần phản hồi, tăng kích thước ảnh editor, tách guide/FAQ và mở rộng tiêu đề quy trình. Đã thực hiện trong DOM và CSS riêng của home.

## Motion

**ship** trong phạm vi tám ảnh cuộn normal/reduced và số đo CDP. Tấm thiệp trở về vị trí thẳng từ offset nhẹ, chữ/input đứng yên; mobile/reduced không dịch chuyển. Không có yêu cầu sửa hiệu ứng này. Đây không phải kết quả đo FPS, frame timing, thiết bị thật hoặc chuỗi chuyển bước300ms.

## Finish

Vòng đầu **fix**: ảnh kết trang mobile bị mask cũ làm tối gương mặt và tạo đuôi tối; DESIGN.md chưa ghi spec090.

Sau sửa **ship**, hai điểm chấm lại đều **resolved**. Ảnh390/320 hiện rõ hai gương mặt, không đuôi tối; DESIGN ghi đúng bố cục/motion hiện hành. Reviewer xem lại ảnh toàn phần tiếp nối và điểm nối từ gallery, không thấy regression trong bằng chứng cung cấp. Phán quyết vòng sau giới hạn ở hai điểm đã chấm.
