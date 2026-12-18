# DevMatch

Nền tảng kết nối ứng viên và doanh nghiệp dựa trên kỹ năng (`pnpm` monorepo với NestJS API, Next.js Web, Prisma & PostgreSQL).

## Yêu cầu hệ thống

- Node.js `>= 20`
- pnpm `>= 9`
- PostgreSQL (hoặc Docker)

## Hướng dẫn cài đặt & chạy

1. **Cài đặt dependencies:**
   ```bash
   pnpm install
   ```

2. **Khởi tạo PostgreSQL:**
   - **Cách 1 (Docker):**
     ```bash
     docker compose up -d
     ```
   - **Cách 2 (PostgreSQL cài sẵn):** Tạo database `skill_match_db` và cập nhật `DATABASE_URL` trong các file `.env`.

3. **Cấu hình biến môi trường:**
   - Copy `.env.example` thành `.env` tại `apps/api/.env` và `packages/database/.env`.
   - Copy `apps/web/.env.example` thành `apps/web/.env.local`.

4. **Generate Prisma Client, Migrate & Seed dữ liệu:**
   ```bash
   pnpm db:generate
   pnpm db:migrate
   pnpm db:seed
   ```

5. **Chạy cả API và Web:**
   ```bash
   pnpm dev
   ```
   - Web: http://localhost:3000
   - API: http://localhost:4000/api (Swagger: http://localhost:4000/docs)

## Các lệnh hữu ích khác

- `pnpm build` — Build toàn bộ workspace
- `pnpm typecheck` — Kiểm tra TypeScript toàn bộ workspace
- `pnpm lint` — Chạy lint (nếu package có cấu hình)
- `pnpm test` — Chạy test (nếu package có cấu hình)
