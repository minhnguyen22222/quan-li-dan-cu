# Xóm Số - Quản lý dân cư

Ứng dụng dùng React + Vite. Build được tách thành hai thư mục riêng.

## Địa chỉ

- Người xem / hộ dân: `/public/`
- Trưởng xóm: `/leader/`

Hai địa chỉ này cùng triển khai trên một tên miền. Ví dụ:

- `https://ten-mien.vn/public/`
- `https://ten-mien.vn/leader/`

## Chạy local

```powershell
npm install
npm run dev
```

## Build

```powershell
npm run build
```

Thư mục triển khai là `dist/`, gồm:

- `dist/public/`: ứng dụng người xem
- `dist/leader/`: ứng dụng Trưởng xóm

## Triển khai hai địa chỉ riêng trên Vercel

Tạo hai Vercel Project từ cùng repository:

1. Project người xem:
   - Build Command: `npm run build:public`
   - Output Directory: `dist/public`
   - Vercel sẽ cấp địa chỉ dạng `ten-project-public.vercel.app`

2. Project Trưởng xóm:
   - Build Command: `npm run build:leader`
   - Output Directory: `dist/leader`
   - Vercel sẽ cấp địa chỉ dạng `ten-project-leader.vercel.app`

Sau khi thay đổi cấu hình, vào **Deployments → Redeploy** và bật
**Redeploy without build cache** để Vercel dùng build mới.

Có thể đổi tên project để nhận địa chỉ riêng mong muốn hoặc gắn tên miền tùy chỉnh như:

- `xem.ten-mien.vn`
- `quanly.ten-mien.vn`