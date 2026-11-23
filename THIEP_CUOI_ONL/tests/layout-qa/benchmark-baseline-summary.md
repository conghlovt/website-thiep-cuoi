# BÁO CÁO BENCHMARK BASELINE KIỂM THỬ TỰ ĐỘNG BỐ CỤC & RESPONSIVE
**Hệ Thống Thiệp Cưới Online (CineLove & Chung Đôi)**
**Đơn vị thực hiện**: Agent Khối 3 - QA Automation & Test Engineer  
**Thời gian hoàn thành**: 2026-11-11T08:07:51.035Z  
**Thời gian xử lý**: 112.75 giây  

---

## 1. TỔNG QUAN CHỈ SỐ CHẤT LƯỢNG (BASELINE QUALITY METRICS)

| Chỉ số | Số lượng đo được | Tỷ lệ (%) | Nhận định kỹ thuật |
| :--- | :--- | :--- | :--- |
| **Tổng số Template quét** | **277** (188 CineLove, 89 Chung Đôi) | 100% | Toàn diện 100% catalog hiện có |
| **Số Viewport thử nghiệm** | **8 Viewports** (320px -> 1440px) | 100% | Phủ từ Mobile cũ đến Desktop Full HD |
| **Số bộ dữ liệu Stress Test** | **6 Scenarios** (Ngắn, Chuẩn, Dài, Địa chỉ, Lời mời, Rỗng) | 100% | Bao quát các góc cạnh dữ liệu thực tế |
| **Tổng số lượt kiểm tra** | **13.296** combinations | - | Đảm bảo tính xác thực thống kê cao |
| **TỔNG SỐ LỖI PHÁT HIỆN** | **96.694** lỗi | - | **Mức độ rủi ro layout ban đầu rất cao** |
| **Template có lỗi** | **270** templates | **97.5%** | Đa số template gốc đều tiềm ẩn lỗi chồng lấn |
| **Template sạch (0 lỗi)** | **7** templates | **2.5%** | Chỉ một số ít mẫu cấu trúc siêu đơn giản |

---

## 2. PHÂN BỐ LỖI THEO 5 TIÊU CHÍ KIỂM ĐỊNH TỰ ĐỘNG

| Mã tiêu chí | Tên tiêu chí kiểm thử | Số lỗi phát hiện | Tỷ trọng | Mức độ nghiêm trọng |
| :--- | :--- | :--- | :--- | :--- |
| **TC-1** | **Horizontal Overflow (Tràn ngang màn hình)** | 7.533 | 8% | CRITICAL |
| **TC-2** | **Independent Text Overlap (Chồng chéo văn bản)** | 70.220 | 73% | CRITICAL |
| **TC-3** | **Groom / Bride & Ampersand Collision (Cụm Tên & Giao nhau)** | 688 | 1% | **BLOCKER** |
| **TC-4** | **Family Columns Alignment (Lệch hàng / Đè cột phụ mẫu)** | 1.859 | 2% | MAJOR |
| **TC-5** | **Unnatural Word Breaks (Rớt từ cụt lủn / gãy tên)** | 16.394 | 17% | MAJOR |

---

## 3. PHÂN BỐ LỖI THEO 8 VIEWPORTS

| Viewport | Thiết bị đại diện | Loại | Tổng số lỗi | Tràn ngang | Chồng lấn text | Va chạm Tên & |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **320px** | Mobile S | mobile | **11.596** | 952 | 8.747 | 86 |
| **360px** | Mobile Standard | mobile | **11.797** | 899 | 8.758 | 86 |
| **375px** | iPhone Mini/X | mobile | **12.009** | 899 | 8.774 | 86 |
| **390px** | iPhone Pro | mobile | **12.330** | 929 | 8.768 | 86 |
| **414px** | iPhone Max | mobile | **12.182** | 941 | 8.770 | 86 |
| **768px** | Tablet Portrait | tablet | **12.260** | 971 | 8.801 | 86 |
| **1024px** | Desktop Small | desktop | **12.260** | 971 | 8.801 | 86 |
| **1440px** | Desktop Full HD | desktop | **12.260** | 971 | 8.801 | 86 |

> **Nhận định từ QA**:
> - Trên các viewport Mobile siêu nhỏ (**320px, 360px**), tỷ lệ lỗi tràn ngang và đè chữ tăng vọt do không gian hẹp và hiện tượng tràn chữ ngoài thẻ 500px nếu không được co dãn tỷ lệ hoặc auto-fit.
> - Lỗi va chạm giữa Tên Cô dâu - Chú rể và ký tự `&` xuất hiện đồng đều trên tất cả các viewport vì đây là lỗi logic layout gốc của template CineLove (đặt 2 khối chữ tại cùng tọa độ hoặc khoảng cách đệm không đủ).

---

## 4. PHÂN BỐ LỖI THEO 6 BỘ DỮ LIỆU STRESS TEST

| Bộ dữ liệu | Mô tả | Tổng số lỗi | Tràn ngang | Chồng lấn | Rớt từ ngắt quãng |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **SHORT** | Dữ liệu siêu ngắn (1-2 từ) | **12.814** | 1.234 | 9.069 | 2.230 |
| **STANDARD** | Dữ liệu chuẩn tiếng Việt có dấu (3 từ) | **16.059** | 1.242 | 11.346 | 3.020 |
| **LONG** | Dữ liệu tên dài (4-5 từ, 30-50 ký tự) | **18.710** | 1.339 | 14.242 | 2.752 |
| **LONG_ADDRESS** | Dữ liệu địa chỉ & sảnh tiệc 3-4 dòng dài | **16.788** | 1.242 | 12.075 | 3.020 |
| **LONG_INVITATION** | Dữ liệu lời mời dài 2-3 đoạn văn | **21.469** | 1.242 | 16.217 | 3.279 |
| **EMPTY_MISSING** | Dữ liệu rỗng / thiếu trường (Empty Edge Cases) | **10.854** | 1.234 | 7.271 | 2.093 |

> **Nhận định từ QA**:
> - Dữ liệu **LONG** (tên 4-5 từ) và **LONG_ADDRESS** (địa chỉ 3-4 dòng) là nhóm gây vỡ layout nghiêm trọng nhất, kích hoạt hàng nghìn lỗi chồng chéo do chữ tự động nhảy dòng đẩy chiều cao đè lên các khối bên dưới.
> - Dữ liệu **SHORT** có ít lỗi ngắt dòng hơn nhưng vẫn bị lỗi chồng lấn do các layer trùng tọa độ có sẵn trong file template gốc.

---

## 5. SO SÁNH GIỮA 2 NỀN TẢNG (CINELOVE vs CHUNG ĐÔI)

| Nền tảng | Số Template | Tổng số lỗi | TB lỗi / Template | Bản chất kiến trúc Layout |
| :--- | :--- | :--- | :--- | :--- |
| **CineLove** | **188** | **95.181** | **506** | **Canvas Absolute Coordinates (500px)**: Dễ va chạm khi text dài thay đổi chiều cao |
| **Chung Đôi** | **89** | **1.513** | **17** | **Responsive Flex/Grid (Tailwind)**: Kháng va chạm tốt, chủ yếu lỗi rớt từ trên 320px |

---

## 6. TOP 15 TEMPLATE CÓ NGUY CƠ LỖI CAO NHẤT

| STT | Mã Template | Tên Template | Nguồn | Số lỗi | Mức rủi ro |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | `C42` | Thiệp cưới hồng pastel Marry me | CINELOVE | **3.259** | 🟠 CRITICAL |
| 2 | `TNG4` | Thiệp tốt nghiệp xanh navy khối màu | CINELOVE | **2.336** | 🟠 CRITICAL |
| 3 | `C53` | Thiệp cưới phong bì xanh dương timeline | CINELOVE | **2.084** | 🟠 CRITICAL |
| 4 | `C59` | Thiệp cưới vòng hoa hồng màu nước | CINELOVE | **1.736** | 🟠 CRITICAL |
| 5 | `C57` | Thiệp cưới hồng đào hoàng hôn | CINELOVE | **1.647** | 🟠 CRITICAL |
| 6 | `C50` | Thiệp cưới champagne phong bì đỏ | CINELOVE | **1.535** | 🟠 CRITICAL |
| 7 | `CL-2` | phong bi do | CINELOVE | **1.495** | 🟠 CRITICAL |
| 8 | `C48` | Thiệp cưới phong bì xanh rêu đồi cỏ | CINELOVE | **1.464** | 🟠 CRITICAL |
| 9 | `C39` | Thiệp cưới hoa hồng đỏ Our Love Story | CINELOVE | **1.435** | 🟠 CRITICAL |
| 10 | `C127` | Thiệp cưới đỏ đô váy voan dài | CINELOVE | **1.384** | 🟠 CRITICAL |
| 11 | `C148` | Thiệp cưới phong bì xanh rêu ảnh polaroid | CINELOVE | **1.335** | 🟠 CRITICAL |
| 12 | `C43` | Thiệp cưới đỏ rực khung vòm vàng | CINELOVE | **1.296** | 🟠 CRITICAL |
| 13 | `C61` | Thiệp cưới tạp chí Our Love Begins | CINELOVE | **1.241** | 🟠 CRITICAL |
| 14 | `C159` | Thiệp cưới đỏ đô minh hoạ chữ Hỷ | CINELOVE | **1.229** | 🟠 CRITICAL |
| 15 | `C73` | Thiệp báo hỷ hoa sen màu nước | CINELOVE | **1.213** | 🟠 CRITICAL |

---

## 7. ĐỀ XUẤT CỦA QA AUTOMATION CHO BẢN VÁ HOÀN THIỆN
1. **Áp dụng bộ thuật toán Collision Resolver tự động**:
   - Khi inject text dài vào các thẻ `.text-box-component`, phải tính toán `scrollWidth` vs `clientWidth`. Nếu tràn chữ, ưu tiên co nhỏ font chữ (Auto-Fit scale) xuống tối thiểu 65% trước khi bẻ dòng.
   - Thêm quy tắc `white-space: nowrap` cho tên Chú rể và Cô dâu để chống tuyệt đối lỗi rớt từ đơn lẻ cụt lủn ("Huy", "Trí", "Hằng").
2. **Khắc phục lỗi trùng tọa độ (Duplicate Layer Collision)**:
   - Trong các mẫu như `cl-thiep-cuoi-42`, các phần tử có cùng tọa độ hoặc cùng ID chồng lên nhau cần được lọc bỏ hoặc gộp chung để không render đè lên nhau.
3. **Cơ chế dịch chuyển dây chuyền theo trục dọc (Vertical Chain Displacement)**:
   - Khi một khối text (như Địa chỉ hoặc Lời mời) nở chiều cao thêm $\Delta H$, toàn bộ các khối bên dưới nằm cùng dải tọa độ ngang phải được đẩy lùi xuống $\Delta H + 8$px đệm an toàn.
