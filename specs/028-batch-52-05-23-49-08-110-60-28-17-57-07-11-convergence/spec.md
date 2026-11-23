# Đặc Tả Quy Tụ Lô Mẫu Thiệp Cưới 52, 05, 23, 49, 08, 110, 60, 28, 17, 57, 07, 11 (`028-batch-52-05-23-49-08-110-60-28-17-57-07-11-convergence`)

## 1. Mục tiêu & Phạm vi

Kiểm tra, sửa tận gốc trên runtime dùng chung và làm sạch toàn bộ ảnh/cấu hình cho 12 mã (+ bổ sung `CL-010`) theo thứ tự yêu cầu:
1. **`52`**: CineLove `cl-thiep-cuoi-52` (`CL-052`, `thiep-cuoi-52`) & Chung Đôi `cd-mahal-vang` (`CD-52`).
2. **`05`**: CineLove `cl-thiep-cuoi-5` (`CL-005`, `thiep-cuoi-5`) & Chung Đôi `cd-bach-su-v2-do` (`CD-05`).
3. **`23`**: CineLove `cl-thiep-cuoi-23` (`CL-023`, `thiep-cuoi-23`) & Chung Đôi `cd-hoa-kho-v2-xanh` (`CD-23`).
4. **`49`**: CineLove `cl-thiep-cuoi-49` (`CL-049`, `thiep-cuoi-49`) & Chung Đôi `cd-long-phung-v3-do` (`CD-49`).
5. **`08`**: CineLove `cl-thiep-cuoi-8` (`CL-008`, `thiep-cuoi-8`) & Chung Đôi `cd-baroque-lam` (`CD-08`).
6. **`110`**: CineLove `cl-thiep-cuoi-tone-xanh` (`CL-110`, `thiep-cuoi-tone-xanh`) + `cl-thiep-cuoi-10` (`CL-010`, `thiep-cuoi-10`) & Chung Đôi `cd-baroque-v2-lam-dam` (`CD-10`).
7. **`60`**: CineLove `cl-thiep-cuoi-60` (`CL-060`, `thiep-cuoi-60`) & Chung Đôi `cd-minimalism-tim` (`CD-60`).
8. **`28`**: CineLove `cl-thiep-cuoi-28` (`CL-028`, `thiep-cuoi-28`) & Chung Đôi `cd-hoa-moc-xanh` (`CD-28`).
9. **`17`**: CineLove `cl-thiep-cuoi-17` (`CL-017`, `thiep-cuoi-17`) & Chung Đôi `cd-florence-nau` (`CD-17`).
10. **`57`**: CineLove `cl-thiep-cuoi-57` (`CL-057`, `thiep-cuoi-57`) & Chung Đôi `cd-minimalism-lam-dam` (`CD-57`).
11. **`07`**: CineLove `cl-thiep-cuoi-7` (`CL-007`, `thiep-cuoi-7`) & Chung Đôi `cd-bach-su-v2-xanh` (`CD-07`).
12. **`11`**: CineLove `cl-thiep-cuoi-11` (`CL-011`, `thiep-cuoi-11`) & Chung Đôi `cd-baroque-v2-xanh-dam` (`CD-11`).

## 2. Yêu cầu sửa chữa

1. **Thumbnail mặc định của `CL-052`**: Thay `cinelove-default-thumbnail.jpg` (chứa chữ `"CineLove Make your love story"`) trong `fullTemplateCatalog.json` (frontend & backend) bằng ảnh sạch `/legacy/cinelove/inpainted/95bc457d722836d971fbbdc1.webp`.
2. **Giữ nguyên tọa độ GPS trong `inferMapAddress` (`archivedTemplateRepairs.ts`)**: Không gắn thêm `, 48 Lê Văn Lương, Hà Nội` vào chuỗi tọa độ dạng `"20.697378, 106.238434"` (trên `CL-057` node `Y4PJ0DLLOp`).
3. **Phục hồi ảnh cục bộ (`outsideDiffPixels === 0`) cho 14 ảnh**:
   - `C52`: `8efd8844c59ac64312a44a86-v2.webp`, `9137b4ca4affc3a4467b7a86-v2.webp`, `9eca390953e8fd251876a9f6-v2.webp`, `bbb8f5e657df76cf4c40f4ba-v2.webp`.
   - `C05`: `5510c6143b666ec1007764f9-v2.webp`.
   - `C23`: `9f2ae5104ed5bf388dad6665-v2.webp`.
   - `C49`: `fc2556a0-055c-4096-876c-00f603fa2566-v2.webp`.
   - `C110`: `2990fa6b952ff6b2de1aa74c-v2.webp`.
   - `C28`: `d2d782a6140129f68118c79d-v2.webp`.
   - `C07`: `0d3ea4ff23add0002c2db1b9-v2.webp`, `0e936a0fb15c6bb22d9e978c-v2.webp`.
   - `C11`: `5ae1ecce8e410179f907b7e3-v2.webp`, `932d788a74a039a92e600378-v2.webp`.
   - `C10`: `5d748fea-967e-46bc-a96a-3c80fb84f5ce-v2.png`.
