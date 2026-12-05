# Rà soát watermark — 75 mẫu đã làm bìa

Ngày kiểm tra: 02/12/2026. Trạng thái: kiểm tra trên dự án cục bộ; chưa sửa ảnh và chưa xuất bản.

Đã mở đủ 75/75 trang demo, thu thập 2669 lượt ảnh/ảnh nền sau khi mở thiệp; trích 1251 tài nguyên raster khác nhau để xem trực quan (gồm ảnh cưới, trang trí và ảnh nhúng SVG). Đã xem 75 ảnh đại diện bìa và ảnh nguồn bìa chính/phụ.

Kết quả: 18 mẫu có ít nhất một ảnh còn watermark Cinelove đọc được; 12 mẫu khác có dấu chữ hoặc vết xử lý nghi watermark. 45 mẫu chưa phát hiện qua lượt rà này. Các số là số mẫu, không phải số ảnh.

**Ảnh bìa cần ưu tiên:** CL149, CL151 còn chữ Cinelove đọc được; CL01, CL03, CL71, CL136 còn dấu chữ/vết xử lý. CL84 dùng ảnh có vết tương tự trong nội dung; bìa CL84 không dùng ảnh này.

**CL74:** chưa thấy Cinelove trong bìa và album sau lần sửa trước; vẫn có tên studio YUANHUA trên ảnh gốc.

## Cách kiểm tra và giới hạn

- Áp dụng Graphify để xác định các bộ cấu hình bìa và đường dẫn xử lý ảnh; áp dụng Impeccable audit cho phạm vi kiểm tra.
- Mở từng demo trong Chromium, mở bìa tức thì bằng sự kiện kiểm tra rồi duyệt nội dung. Thu thập cả thẻ img và ảnh nền từ computed style, không suy đoán độ sạch theo tên thư mục inpainted/repaired/restored.
- Đối chiếu ảnh raster và ảnh nhúng trong SVG; xem bảng ảnh tổng hợp và phóng lớn các trường hợp nghi ngờ. Các ảnh bằng chứng trích từ SVG thể hiện raster nguồn, có thể rộng hơn vùng cắt hiển thị.
- Chụp thêm bản render mobile 390px và desktop 1440px cho các lỗi đại diện: CL149, CL151, CL136, CL75, CL20, CL106, CL32. Đây không phải kiểm thử toàn bộ tương tác trên 75 mẫu.
- “Chưa phát hiện” không phải chứng nhận sạch từng pixel. Không phân tích watermark trong video, từng khung GIF, pseudo-element hoặc các ảnh chỉ xuất hiện khi tương tác đặc biệt.
- Tách riêng tên/logo studio và tài khoản nguồn: VITI IMAGE, 2H STUDIO, MISO, ROSÉ, MIGO, YUANHUA, MONA LISA, @miso.media... Một số tên này vẫn nằm trên ảnh. CL140 có thêm dấu nguồn tạo ảnh trên ảnh trẻ em (tài nguyên 788, 789). Chưa xóa bất kỳ dấu nguồn nào trong đợt kiểm tra này.
- Không thay đổi mã sản phẩm, cấu hình thiệp hoặc ảnh đại diện. Không chạy lại build/Graphify extract vì đây là đợt kiểm tra chỉ đọc; chỉ tạo báo cáo và bằng chứng.

## Kết quả từng mẫu

| Mẫu | Kết quả | Ảnh cần chú ý | Demo |
|---|---|---|---|
| CL01 | Còn dấu chữ/vết xử lý cần làm sạch | 53, 376 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-1/preview) |
| CL02 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-2/preview) |
| CL03 | Còn dấu chữ/vết xử lý cần làm sạch | 16 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-3/preview) |
| CL04 | Còn dấu chữ/vết xử lý cần làm sạch | 991, 998, 999 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-4/preview) |
| CL09 | Còn watermark đọc được | 521, 526 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-9/preview) |
| CL11 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-11/preview) |
| CL14 | Còn watermark đọc được | 1012 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-14/preview) |
| CL015 | Còn dấu chữ/vết xử lý cần làm sạch | 212 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-15/preview) |
| CL16 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-16/preview) |
| CL17 | Còn dấu chữ/vết xử lý cần làm sạch | 265 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-17/preview) |
| CL18 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-18/preview) |
| CL19 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-19/preview) |
| CL20 | Còn watermark đọc được | 471 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-20/preview) |
| CL23 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-23/preview) |
| CL24 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-24/preview) |
| CL28 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-28/preview) |
| CL30 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-30/preview) |
| CL31 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-31/preview) |
| CL32 | Còn watermark đọc được | 1045, 1044 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-32/preview) |
| CL33 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-33/preview) |
| CL34 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-34/preview) |
| CL35 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-35/preview) |
| CL36 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-36/preview) |
| CL37 | Còn watermark đọc được | 1029 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-37/preview) |
| CL38 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-38/preview) |
| CL39 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-39/preview) |
| CL46 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-46/preview) |
| CL49 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-49/preview) |
| CL51 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/phong-bi-do/preview) |
| CL52 | Còn dấu chữ/vết xử lý cần làm sạch | 311 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-52/preview) |
| CL54 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-54/preview) |
| CL55 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-55/preview) |
| CL57 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-57/preview) |
| CL59 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-59/preview) |
| CL60 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-60/preview) |
| CL65 | Còn watermark đọc được | 731 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-65/preview) |
| CL68 | Còn watermark đọc được | 533 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-68/preview) |
| CL71 | Còn watermark đọc được | 1151, 49 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-71/preview) |
| CL74 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-74/preview) |
| CL75 | Còn watermark đọc được | 222, 223 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-75/preview) |
| CL76 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-76/preview) |
| CL77 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-77/preview) |
| CL79 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-79/preview) |
| CL80 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-80/preview) |
| CL81 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-81/preview) |
| CL84 | Còn dấu chữ/vết xử lý cần làm sạch | 49 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-84/preview) |
| CL86 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-86/preview) |
| CL87 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-87/preview) |
| CL90 | Còn watermark đọc được | 1180 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-90/preview) |
| CL91 | Còn watermark đọc được | 707 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-91/preview) |
| CL92 | Còn watermark đọc được | 687 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-92/preview) |
| CL93 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-93/preview) |
| CL96 | Còn watermark đọc được | 237 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-96/preview) |
| CL101 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-101/preview) |
| CL103 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-103/preview) |
| CL105 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-105/preview) |
| CL106 | Còn watermark đọc được | 1127 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-106/preview) |
| CL108 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-108/preview) |
| CL128 | Còn dấu chữ/vết xử lý cần làm sạch | 833, 1239 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-128/preview) |
| CL130 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-130/preview) |
| CL131 | Còn dấu chữ/vết xử lý cần làm sạch | 832, 833, 834 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-131/preview) |
| CL132 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-132/preview) |
| CL136 | Còn dấu chữ/vết xử lý cần làm sạch | 151, 1243, 1245 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-136/preview) |
| CL137 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-137/preview) |
| CL139 | Còn watermark đọc được | 768, 773 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-139/preview) |
| CL140 | Còn watermark đọc được | 781 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-140/preview) |
| CL142 | Còn dấu chữ/vết xử lý cần làm sạch | 892 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-142/preview) |
| CL146 | Còn dấu chữ/vết xử lý cần làm sạch | 857 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-146/preview) |
| CL147 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-147/preview) |
| CL149 | Còn watermark đọc được | 102, 797, 804 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-149/preview) |
| CL151 | Còn watermark đọc được | 103 | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-151/preview) |
| CL152 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-152/preview) |
| CL160 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-160/preview) |
| CL164 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-164/preview) |
| CL165 | Chưa phát hiện Cinelove qua rà soát trực quan | — | [Mở thiệp](http://127.0.0.1:5173/template/thiep-cuoi-165/preview) |

## Tài nguyên cần sửa hoặc xem lại

Chi tiết URL và node nằm trong findings.json. Mỗi tài nguyên dưới đây có ảnh bằng chứng trong trang báo cáo.

- #102 CL149 — Watermark đọc được: `/legacy/cinelove/inpainted/3730817ce07b2b6f427d8c8e.webp`
- #103 CL151 — Watermark đọc được: `/legacy/cinelove/inpainted/b761e07e7b670d5fe21b47b3.webp`
- #222 CL75 — Watermark đọc được: `/legacy/cinelove/inpainted/65ec54470acbc71b9d4de408-crop-0_0_1080_1440.svg`
- #223 CL75 — Watermark đọc được: `/legacy/cinelove/restored/9b34e155-78fc-4123-88c7-9f03fa8c6928/814aea30-afc3-44d0-8fd4-462bd9fc4c57-crop-0_86_1080_720.svg`
- #237 CL96 — Watermark đọc được: `/legacy/cinelove/inpainted/96711f0b4aa6ec5963014e34.webp`
- #471 CL20 — Watermark đọc được: `/legacy/cinelove/inpainted/543737df46e30d054b3f9d5a.webp`
- #521 CL09 — Watermark đọc được: `/legacy/cinelove/inpainted/da2aac182cdff7d20ac9c992.webp`
- #526 CL09 — Watermark đọc được: `/legacy/cinelove/_external/assets.cinelove.me/uploads/0f767b27-a71b-47a7-9e12-f4992f0c79f7/1741206d-a5b1-4473-815d-63f9979f5fab.jpeg`
- #533 CL68 — Watermark đọc được: `/legacy/cinelove/restored/25a94f03-016f-4d1d-8f8c-a67a680eeee1/b870de7a-370c-495e-a889-0e7cb0ba05dc-crop-48_547_800_533.svg`
- #687 CL92 — Watermark đọc được: `/legacy/cinelove/inpainted/068fcf68f24e88b08ddca74f-crop-266_0_482_482.svg`
- #707 CL91 — Watermark đọc được: `/legacy/cinelove/restored/05fe6751-3194-4289-bfdd-cf7535aa3ed2/a12d482e-e3f7-4c24-af9b-9911a1ee40a7-crop-0_398_1080_720.svg`
- #731 CL65 — Watermark đọc được: `/legacy/cinelove/inpainted/58f9bde760e2ab3974233306-crop-179_271_685_457.svg`
- #768 CL139 — Watermark đọc được: `/legacy/cinelove/inpainted/43788562d4fd4ba4dcfbec15-crop-106_165_264_393.svg`
- #781 CL140 — Watermark đọc được: `/legacy/cinelove/inpainted/110ef11492b4946eacc03342.webp`
- #797 CL149 — Watermark đọc được: `/legacy/cinelove/inpainted/103f052b65d21a4522f44f67.webp`
- #804 CL149 — Watermark đọc được: `/legacy/cinelove/inpainted/a55b6ac50947682690a0dc9e-crop-332_97_364_533.svg`
- #1012 CL14 — Watermark đọc được: `/legacy/cinelove/repaired/78d1aa2b-c456-464d-b5e7-9434ac1a55e7-v2.webp`
- #1029 CL37 — Watermark đọc được: `/legacy/cinelove/inpainted/62654be1b537162f1e720f42.webp`
- #1045 CL32 — Watermark đọc được: `/legacy/cinelove/restored/fbacc9af-425f-4eff-8d9d-1bd3e5b31d7b/d8b2ef6e-e5b6-4ce2-8628-31591d49ef28-crop-0_0_325_440.svg`
- #1127 CL106 — Watermark đọc được: `/legacy/cinelove/restored/96a610c4-b111-4de5-b023-fded1fbd901e/609221c3-7f3d-4236-8326-22888fe64bbb-crop-95_63_893_595.svg`
- #1151 CL71 — Watermark đọc được: `/legacy/cinelove/restored/53ded3cd-46d2-4f3c-b0b2-ac74bf8ce2b3/5ed652d6-0507-4290-8333-857cc50d648e-crop-0_134_726_966.svg`
- #1180 CL90 — Watermark đọc được: `/legacy/cinelove/restored/15f5806d-5ad5-4b89-955f-063ba2aaa14f/2cac0a65-0088-4af4-8006-d108847f649c-crop-483_0_666_666.svg`
- #16 CL03 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/df60edd5cf53161dad5b3ec8.webp`
- #49 CL84, CL71 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/9c4e2726f7d7e558d874388b.webp`
- #53 CL01 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/cdbd668f1873be3c9d606b98.webp`
- #151 CL136 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/e2ca1b8dc14649dbb4d7b4cb.webp`
- #212 CL015 — Dấu chữ/vết xử lý: `/legacy/cinelove/config/crops/2316fd3e33d744e41870f0c5.svg`
- #265 CL17 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/c8a2d919192d194e42a0bd73.webp`
- #311 CL52 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/9469d8ccd7ec0021bceca409-crop-0_7_912_1281.svg`
- #376 CL01 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/9aded5520c88a6322055a051.webp`
- #773 CL139 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/446a6c2dfc119514af5fbd64.webp`
- #832 CL131 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/210ae273ed6c90aa30d7a836.webp`
- #833 CL131, CL128 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/757f7afb48e60a25d2248115.webp`
- #834 CL131 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/3377f0fff092398773e972a6.webp`
- #857 CL146 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/8cc78f709009234248291766-crop-95_185_865_1846.svg`
- #892 CL142 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/805a8af487277b1ec207ae0b.webp`
- #991 CL04 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/bfea976a05e87854ca7cc0ae.webp`
- #998 CL04 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/d2d70c772b1724b9c415e5f2.webp`
- #999 CL04 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/92bc55ca95a5afa772a8ce7a.webp`
- #1044 CL32 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/0b63e9f7a0c5e0457ff548c0.webp`
- #1239 CL128 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/5864499b34bb88548aef2705-crop-0_167_1080_720.svg`
- #1243 CL136 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/ed5b3766d2fbab58b5c9fcf7.webp`
- #1245 CL136 — Dấu chữ/vết xử lý: `/legacy/cinelove/inpainted/f05add5dbd3c7b802bf80364-crop-0_3_1080_1303.svg`