# Đặc Tả Hội Tụ Batch 29 (`30, 12, 04, 55, 41, 21, 14, 109, 06, 43, 10, 31, 03, 18, 15, 20, 34, 50`)

- **Mã hiệu thư mục**: `029-batch-30-12-04-55-41-21-14-109-06-43-10-31-03-18-15-20-34-50-convergence`
- **Phạm vi**:
  - 18 mẫu CineLove: `CL-030` (`thiep-cuoi-30`), `CL-012` (`thiep-cuoi-12`), `CL-004` (`thiep-cuoi-4`), `CL-055` (`thiep-cuoi-55`), `CL-041` (`thiep-cuoi-41`), `CL-021` (`thiep-cuoi-21`), `CL-014` (`thiep-cuoi-14`), `CL-109` (`thiep-bw-1`), `CL-006` (`thiep-cuoi-6`), `CL-043` (`thiep-cuoi-43`), `CL-010` (`thiep-cuoi-10`), `CL-031` (`thiep-cuoi-31`), `CL-003` (`thiep-cuoi-3`), `CL-018` (`thiep-cuoi-18`), `CL-015` (`thiep-cuoi-15`), `CL-020` (`thiep-cuoi-20`), `CL-034` (`thiep-cuoi-34`), `CL-050` (`thiep-cuoi-50`).
  - 17 mẫu Chung Đôi tương ứng: `CD-30` (`cd-hoa-thuy-tinh-do`), `CD-12` (`cd-cam-thach-vang`), `CD-04` (`cd-bach-su-nau`), `CD-55` (`cd-minimalism-do-dam`), `CD-41` (`cd-lau-dai-lam`), `CD-21` (`cd-hoa-kho-cam`), `CD-14` (`cd-co-ba-do`), `CD-06` (`cd-bach-su-v2-hong`), `CD-43` (`cd-lien-hoa-hong`), `CD-10` (`cd-baroque-v2-lam-dam`), `CD-31` (`cd-hoa-thuy-tinh-lam`), `CD-03` (`cd-bach-su-lam`), `CD-18` (`cd-gam-hoa-do`), `CD-15` (`cd-du-muc-nau`), `CD-20` (`cd-hoa-huong-duong`), `CD-34` (`cd-hoang-gia-vang`), `CD-50` (`cd-long-phung-v4-do`). (Riêng `CL-109` không có thẻ Chung Đôi tương ứng).

## Yêu Cầu Bổ Sung Phát Hiện Khi Rà Soát
1. **Khử biến thể tên thương hiệu thiếu chữ `e` (`cinlove`) & cụm `Cinelove Palace`**:
   - Trên `CL-030`, `CL-031`, `CL-034`, dữ liệu gốc chứa `'Trung tâm tiệc cưới Cinlove'` / `'trung tâm tiệc cưới cinlove'` thiếu chữ `e`; trên `CL-003` chứa `'Cinelove Palace, Tay Ho, Hanoi'`.
   - `scrubBrand` trong `archivedTemplateRepairs.ts` phải chuẩn hóa cả `cin+e*love?` (dùng cho cả text node lẫn `inferMapAddress`) và thay `cin+e*love?(?:\.me)?\s+palace` thành `Grand Palace` (tránh lặp `'Grand Palace Palace'`).
2. **Phong bì dạng modal (`CL-041` `PluginAnimatedEnvelope` `DJpDZITzxk`)**:
   - Đảm bảo `img.letter-image` dùng bản crop SVG/ảnh sạch offline (`551013969aaee937f3624980.svg` / `b184e6ab15a2f78d45db37e7.webp`), chạm/click/bàn phím mở bìa ẩn gợi ý `"Chạm vào để mở"`, xóa `.words`, gỡ lớp phủ nền modal (`position: fixed`), và khôi phục sạch khi phát lại.
3. **Bảo toàn tọa độ GPS (`CL-043`) & hiệu ứng mở màn rèm (`openingEffect` `curtain-red`)**:
   - Hai `UnifiedMap` trên `CL-043` (`21.045335, 105.780867` và `10.856954, 106.700889`) giữ nguyên tọa độ hợp lệ; màn mở `curtain-red` biến mất sau tối đa `0.9s` và khôi phục khi phát lại.
4. **Phục hồi cục bộ 21 ảnh còn vệt watermark/LaMa**:
   - Sửa cục bộ (`outsideDiffPixels === 0` ngoài vùng mask) cho 21 ảnh thuộc `CL-031` (`46ffbd9e`), `CL-006` (`7159c801`), `CL-034` (`003a8a79`), `CL-015` (`a8a9c524`), `CL-043` (`de845f31`, `e9c76295`), `CL-004` (`2d2ee403`, `a4a07585`, `b1ac9a93`, `b91e88c5`, `bb13eefd`, `bcb40044`, `efc7d2bd`, `f81fc334`), `CL-003` (`48fa9a0d`, `49e01997`, `4d95aefb`), `CL-018` (`a64fb328`, `d5d9397e`), `CL-010` (`595c28ec`), `CL-050` (`1873185b`), xuất bản qua `reviewed-batch29-assets.json` và `templateImagePolicy.json`.
