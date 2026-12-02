---
name: Năm bìa thiệp giấy chuyển động
description: Hệ thiết kế cục bộ cho CL39, CL02, CL01, CL16 và CL23
colors:
  burgundy: "#77242D"
  ivory: "#F8F2E8"
  garden: "#183E32"
  garden-text: "#F5F0DA"
  sea: "#194459"
  sea-text: "#F7FAFC"
  taupe-ink: "#534739"
  taupe-paper: "#F2EDE3"
  rose-ink: "#71394B"
  rose-band: "#EAD4D6"
typography:
  display:
    fontFamily: "Cover Serif, Noto Serif Display, serif"
    fontWeight: 400
    lineHeight: 1.18
  body:
    fontFamily: "Segoe UI, sans-serif"
    letterSpacing: "0.035em"
rounded:
  button: "2px"
spacing:
  viewport-padding: "14px"
components:
  cover-button:
    rounded: "{rounded.button}"
    height: "44px"
---

## Overview

Tài liệu chỉ áp dụng cho năm bìa được yêu cầu, không thay hệ thống giao diện toàn sản phẩm. Màu và ảnh lấy từ nội dung từng thiệp; cách chia lớp và nhịp mở tham khảo demo Trao Thiệp.

## Colors

CL39 dùng giấy ngà và phong thư đỏ rượu. CL02 dùng nền xanh vườn, chữ ngà sáng. CL01 dùng ảnh biển và nền lam đậm; gradient tối phía trên ảnh bảo đảm tiêu đề trắng dễ đọc. CL16 dùng giấy taupe sáng và mực nâu. CL23 dùng giấy trắng, chữ hồng trầm và đai giấy hồng nhạt.

## Typography

Tên đôi và chữ trang trí dùng Noto Serif Display 400, thường hoặc nghiêng, được tự lưu cục bộ với đủ các tập ký tự Latin, Latin mở rộng và tiếng Việt. Tên font CSS là `Cover Serif`. Ngày và nút dùng Segoe UI. Kích thước chữ dựa trên chiều rộng bìa; tên dài được điều chỉnh để vừa vùng dành sẵn. Chờ font tải xong rồi đo lại chữ.

## Layout

Desktop và màn hình ngang: bìa tỉ lệ 3:4, rộng tối đa 560px, chiều cao giới hạn theo viewport. Mobile dọc: rộng theo màn hình, cao bằng `100svh - 28px`, tối đa 900px. Lề viewport 14px. Tọa độ các thành phần tính theo tỉ lệ trong profile 1200×1600, không kéo giãn ảnh người; ảnh luôn dùng `object-fit: cover`.

## Elevation & Depth

Bìa có bóng mềm `0 18px 48px rgba(35,38,30,.18)`. Ảnh polaroid CL23 dùng bóng `0 12px 28px rgba(87,55,62,.18)` và viền ảnh thật. Nắp, thân phong thư và đai giấy là các phần tử độc lập. Không nghiêng bìa theo chuột.

## Shapes

CL39 có nắp tam giác và các đường gấp trên thân phong thư. CL02 có nếp giữa và dấu góc mảnh. CL01 ưu tiên ảnh tràn khung. CL16 dùng ảnh vòm và giấy can bán trong. CL23 có polaroid xoay nhẹ, đai ngang và hai cánh bìa. SVG giấy dùng `preserveAspectRatio="none"` để nền phủ đúng bìa mobile; quy tắc này không áp dụng cho ảnh cưới.

## Components

Nút Mở thiệp là button thật, cao tối thiểu 44px, mũi tên SVG, có focus viền 3px và phản hồi sáng/tối khi nhấn. Tên đôi, ngày và khách mời là DOM nối với dữ liệu nguồn. Nút phát lại dùng luồng có sẵn.

CL39 mở nắp rồi rút giấy và hạ thân phong thư. CL02 trượt hai cánh. CL01 đẩy nhẹ ảnh và tách phần chữ trước khi vào nội dung. CL16 vén giấy can. CL23 kéo đai rồi mở cánh nối tiếp. Reduced motion chỉ mờ dần trong khoảng 160–200ms. Khi kết thúc, hủy animation và dọn các bản in tạm, khôi phục focus/cuộn.

## Do's and Don'ts

Giữ ảnh của chính mẫu, đúng vai trò cô dâu/chú rể và dữ liệu ngày hiện có. Luôn có nút mở trực tiếp; không thêm lớp mở thứ hai, không nhúng tên vào ảnh, không thêm dấu sáp hoặc nơ giả. Không dùng tài nguyên của trang tham khảo trong sản phẩm. Khi ảnh lỗi, giữ chữ và nút, hiển thị ô dự phòng có nhãn Ảnh cưới.
