# Core Concepts

Tài liệu này giải thích các khái niệm cốt lõi xuất hiện trong toàn bộ product.

## 1. Product core
Core là phần nền dùng chung cho tất cả module.

Core của TkTool gồm:
- auth
- workspace
- registry module
- run history
- logging
- audit trail
- AI wrapper
- workflow adapter

## 2. Module
Module là một flow chức năng cụ thể có input, processing, output.

Ví dụ:
- input: fileName
- processing: normalize file name
- output: normalizedFileName

## 3. Registry
Registry là danh sách module có sẵn trong sản phẩm.

Mục đích:
- UI biết có module nào
- API biết module nào được phép chạy
- QA biết module nào phải test

## 4. Runner
Runner là chỗ chứa logic chạy thật của từng module.

Mỗi module nên có runner riêng để:
- dễ đọc
- dễ test
- dễ tách flow

## 5. Contract
Contract là cam kết đầu vào và đầu ra của module.

Ví dụ:
- input: fileName, fileType, action
- output: normalizedFileName, summary

Nếu contract thay đổi thì phải cập nhật docs và test.

## 6. Flow
Flow là chuỗi bước xử lý.

Ví dụ file automation flow:
1. nhận input
2. kiểm tra dữ liệu
3. normalize tên file
4. trả kết quả

## 7. Acceptance criteria
Tiêu chí để biết một module hoặc sprint đã xong.

Ví dụ:
- chạy được end-to-end
- có output rõ ràng
- có log lỗi
- có test data
