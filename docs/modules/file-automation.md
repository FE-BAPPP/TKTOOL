# Module: File Automation

## Mục tiêu
Chuẩn hóa tên file và chuẩn bị dữ liệu file để dùng trong các flow khác.

## Problem this solves
Nhiều file có tên lộn xộn, khó đọc, khó map vào hệ thống.

## Input
- fileName
- fileType
- action

## Output
- normalizedFileName
- detectedFileType
- summary

## Tech concepts cần hiểu
### 1. Normalization
Normalization là chuẩn hóa dữ liệu về một format thống nhất.

Trong module này, tên file sẽ được đưa về lowercase, bỏ ký tự thừa, đổi sang dấu gạch ngang.

### 2. String processing
Đây là thao tác xử lý chuỗi ký tự.

Ví dụ:
- trim khoảng trắng
- tách extension
- replace ký tự đặc biệt

### 3. Pure function
Nên để phần normalize là hàm thuần: cùng input thì luôn ra cùng output.

Lợi ích:
- dễ test
- dễ debug
- dễ đọc

## Flow cụ thể
1. Nhận fileName.
2. Kiểm tra fileName có hợp lệ không.
3. Tách phần tên và phần đuôi file.
4. Normalize phần tên.
5. Ghép lại tên file mới.
6. Trả kết quả.

## Khi nào dùng n8n
Dùng n8n nếu flow này cần:
- nhận file từ webhook
- gửi file sang Google Drive hoặc email
- gọi thêm bước AI sau khi normalize

## Khi nào cần Prisma
Dùng Prisma nếu muốn lưu:
- lịch sử đã normalize file nào
- ai chạy module này
- trạng thái run

## QA cần kiểm tra
- fileName có dấu cách vẫn chạy
- fileName có extension vẫn giữ extension
- input thiếu field vẫn không crash
