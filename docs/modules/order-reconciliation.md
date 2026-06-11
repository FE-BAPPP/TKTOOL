# Module: Order Reconciliation

## Mục tiêu
So khớp dữ liệu đơn hàng từ nhiều nguồn để tìm chênh lệch.

## Problem this solves
Đơn hàng thường nằm ở nhiều hệ thống khác nhau và dễ lệch số liệu.

## Input
- order rows từ source A
- order rows từ source B

## Output
- mismatch report
- reconciliation result

## API đã có trong code
- `GET /modules`
- `GET /modules/order-reconciliation`
- `POST /modules/order-reconciliation/run`

## Payload mẫu để test
```json
{
	"sourceARows": [
		{ "orderId": "A001", "sku": "SKU-1", "quantity": 2, "amount": 100 },
		{ "orderId": "A002", "sku": "SKU-2", "quantity": 1, "amount": 50 }
	],
	"sourceBRows": [
		{ "orderId": "A001", "sku": "SKU-1", "quantity": 3, "amount": 100 },
		{ "orderId": "A003", "sku": "SKU-3", "quantity": 1, "amount": 70 }
	]
}
```

## Output mẫu
```json
{
	"ok": true,
	"runId": "...",
	"moduleKey": "order-reconciliation",
	"input": {
		"sourceARowCount": 2,
		"sourceBRowCount": 2
	},
	"output": {
		"matchedCount": 1,
		"mismatchCount": 3,
		"missingInSourceACount": 1,
		"missingInSourceBCount": 1,
		"quantityMismatchCount": 1,
		"amountMismatchCount": 0,
		"mismatches": [],
		"summary": "..."
	}
}
```

## Tech concepts cần hiểu
### 1. Data matching
Đây là việc so sánh hai tập dữ liệu để tìm item trùng hoặc lệch.

### 2. Key mapping
Phải có khóa để map đơn hàng, ví dụ:
- orderId
- sku
- sku + timestamp

### 3. Diff report
Report chênh lệch là kết quả cho biết:
- thiếu dòng nào
- lệch số lượng nào
- lệch giá nào

### 4. Normalization
Trước khi so khớp, dữ liệu cần được đưa về cùng format.

Trong module này, code đang làm các việc như:
- đổi text về chuỗi an toàn
- parse số lượng và số tiền
- tạo match key từ `orderId` hoặc fallback key

## Flow cụ thể
1. Nhận dữ liệu từ 2 nguồn.
2. Chuẩn hóa format.
3. So khớp theo key.
4. Tìm mismatch.
5. Xuất report.

## Logic hiện tại trong code
Module này đang chạy ở:
- [apps/api/src/modules/runners/order-reconciliation.runner.ts](../../apps/api/src/modules/runners/order-reconciliation.runner.ts)

Nó xử lý theo cách đơn giản:
- đọc `sourceARows` và `sourceBRows`
- map từng row thành dạng chuẩn
- so sánh bằng `orderId` hoặc fallback key
- đếm mismatch theo loại
- trả summary cho user

## Khi nào dùng n8n
Dùng khi cần kéo dữ liệu từ:
- Google Sheets
- webhook từ shop system
- email attachment

Nếu sau này nối n8n, flow thường sẽ là:
1. n8n nhận webhook.
2. n8n gom dữ liệu từ hai nguồn.
3. n8n gọi API module này.
4. n8n gửi report sang email hoặc dashboard.

## Khi nào cần Prisma
Lưu:
- lịch sử đối soát
- kết quả mismatch
- cấu hình mapping field

Prisma chưa được nối vào module này, nhưng về sau sẽ cần để lưu run history và report.

## QA cần kiểm tra
- dữ liệu thiếu cột
- dữ liệu trùng dòng
- dữ liệu lệch format ngày tháng
- orderId bị thiếu nhưng vẫn có fallback key
- quantity/amount là chuỗi số vẫn parse được
- source A hoặc source B rỗng vẫn không crash

## Từ khóa cần nhớ
- `matchKey`: khóa dùng để so khớp hai dòng.
- `mismatch`: dòng bị lệch giữa hai nguồn.
- `normalization`: chuẩn hóa dữ liệu trước khi so sánh.
- `report`: kết quả tổng hợp cuối cùng.
