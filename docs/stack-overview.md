# Stack Overview

## 1. Next.js
Next.js dùng cho frontend. Nó là framework cho web app React, thường dùng để làm dashboard, form, trang xem trạng thái xử lý.

### Cần hiểu gì
- Page / layout: cấu trúc giao diện.
- Component: khối UI tái sử dụng.
- Route: đường dẫn của trang.
- Server/Client rendering: trang có thể render phía server hoặc phía trình duyệt.

### Dùng trong product
- Dashboard quản lý module.
- Form nhập dữ liệu chạy module.
- Trang xem kết quả automation.

## 2. Nest.js
Nest.js là backend framework dùng TypeScript. Nó tổ chức code theo controller, service, module.

### Cần hiểu gì
- Controller: nhận request HTTP.
- Service: chứa logic xử lý.
- Module: nhóm chức năng liên quan.
- Dependency injection: tự động cấp đối tượng cho class cần dùng.

### Dùng trong product
- API health.
- API module registry.
- API chạy từng module.

## 3. PostgreSQL
PostgreSQL là database quan hệ. Dùng để lưu dữ liệu có cấu trúc: workspace, module run, config, log.

### Cần hiểu gì
- Table: bảng dữ liệu.
- Row: 1 dòng dữ liệu.
- Relation: liên kết giữa bảng.
- Transaction: nhóm thao tác dữ liệu an toàn.

### Dùng trong product
- Lưu lịch sử run của module.
- Lưu cấu hình workspace.
- Lưu audit trail.

## 4. Prisma
Prisma là ORM để làm việc với database bằng TypeScript thay vì viết SQL thủ công nhiều.

### Cần hiểu gì
- Schema: file định nghĩa bảng và field.
- Client: object để query database.
- Migration: cập nhật cấu trúc DB.

### Dùng trong product
- Tạo schema cho workspace, module run, user.
- Query dữ liệu an toàn và dễ đọc hơn.

## 5. Auth.js hoặc simple auth
Auth dùng để đăng nhập và xác thực người dùng.

### Cần hiểu gì
- Session: trạng thái đăng nhập.
- Token: thông tin xác thực.
- Protected route: route chỉ user hợp lệ mới vào được.

### Dùng trong product
- Đăng nhập dashboard.
- Tách workspace của từng user.

## 6. n8n
n8n là automation workflow tool. Nó nối API, webhook, Google Sheets, email, AI, và các hệ thống khác.

### Cần hiểu gì
- Workflow: chuỗi bước tự động.
- Trigger: điểm bắt đầu.
- Node: một bước trong flow.
- Webhook: URL nhận dữ liệu từ bên ngoài.

### Dùng trong product
- Nhận dữ liệu từ form hoặc hệ thống ngoài.
- Chạy bước automation.
- Gửi kết quả sang hệ thống khác.

## 7. OpenRouter / DeepSeek wrapper
Đây là lớp gọi AI model. Wrapper nghĩa là lớp bọc giúp code của mình không phụ thuộc cứng vào một nhà cung cấp.

### Cần hiểu gì
- Model: AI engine dùng để suy luận.
- Prompt: câu lệnh gửi cho AI.
- Response normalization: chuẩn hóa output của AI.

### Dùng trong product
- Tóm tắt dữ liệu.
- Phân loại nội dung.
- Trích xuất thông tin từ file.
