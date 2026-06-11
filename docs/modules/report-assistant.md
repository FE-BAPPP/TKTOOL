# Module: Report Assistant

## Mục tiêu
Nhận dữ liệu thô và tạo summary dễ đọc cho người dùng.

## Problem this solves
Người dùng có dữ liệu dài, nhiều dòng, cần tóm tắt nhanh để ra quyết định.

## Input
- report text
- bảng dữ liệu
- document nội dung thô

## Output
- summary
- action items
- highlighted issues

## API đã có trong code
- `GET /modules`
- `GET /modules/report-assistant`
- `POST /modules/report-assistant/run`

## Payload mẫu để test
### Dạng text
```json
{
	"reportText": "Doanh thu tuần này giảm 12%. Hai chiến dịch không đạt KPI. Cần kiểm tra lại nguồn traffic." 
}
```

### Dạng bảng dữ liệu
```json
{
	"rows": [
		{ "category": "Ads", "spend": 1200, "revenue": 800 },
		{ "category": "Organic", "spend": 0, "revenue": 1500 }
	]
}
```

## Output mẫu
```json
{
	"ok": true,
	"runId": "...",
	"moduleKey": "report-assistant",
	"input": {
		"reportTextLength": 84,
		"rowCount": 0
	},
	"output": {
		"summary": "Doanh thu tuần này giảm 12%. Hai chiến dịch không đạt KPI.",
		"actionItems": ["Provide structured data for deeper insights"],
		"highlightedIssues": ["No structured rows provided"],
		"textSummary": { "summary": "...", "wordCount": 14, "sentenceCount": 2 },
		"rowSummary": null
	}
}
```

## Tech concepts cần hiểu
### 1. Summarization
Là tóm tắt nội dung dài thành ngắn hơn.

### 2. Classification
Là phân loại nội dung theo nhóm.

Ví dụ:
- lỗi
- cảnh báo
- thông tin

### 3. Prompting
Là cách viết yêu cầu cho AI để nó trả kết quả đúng format.

## Flow cụ thể
1. Nhận report.
2. Làm sạch đầu vào.
3. Gửi sang AI wrapper.
4. Chuẩn hóa output.
5. Trả summary.

## Logic hiện tại trong code
Module này đang chạy ở:
- [apps/api/src/modules/runners/report-assistant.runner.ts](../../apps/api/src/modules/runners/report-assistant.runner.ts)

Hiện tại module đang làm theo cách đơn giản:
- nếu có `reportText` thì tóm tắt lấy 2 câu đầu
- nếu có `rows` thì tổng hợp số liệu dạng tổng và trung bình
- trả action items mặc định để QA biết đang ở phase demo

## Khi nào dùng n8n
Dùng khi report đến từ:
- email
- webhook
- Google Drive

## Khi nào cần Prisma
Lưu:
- report history
- summary history
- prompt template version

Prisma chưa được nối vào module này, sẽ bổ sung khi có run history.

## QA cần kiểm tra
- input dài vẫn xử lý được
- output có cấu trúc rõ
- summary không bị rỗng
- input thiếu `reportText` và `rows` vẫn không crash
- text ngắn vẫn có output hợp lệ
- rows có field số thì summary có total/average

## Từ khóa cần nhớ
- `summary`: phần tóm tắt text
- `actionItems`: gợi ý hành động tiếp theo
- `highlightedIssues`: cảnh báo trong data
- `rowSummary`: thống kê số liệu từ rows
