# Module: Reminder Automation

## Mục tiêu
Tạo nhắc việc, nhắc deadline, và cảnh báo follow-up tự động.

## Problem this solves
Người dùng quên việc, trễ deadline, hoặc không follow-up đúng lúc.

## Input
- due date
- task name
- reminder rule

## Output
- scheduled reminder
- notification payload

## API đã có trong code
- `GET /modules`
- `GET /modules/reminder-automation`
- `POST /modules/reminder-automation/run`

## Payload mẫu để test
```json
{
	"taskName": "Gui bao cao cuoi tuan",
	"dueDate": "2026-05-30T09:00:00Z",
	"reminderRule": "before:1d",
	"channel": "email"
}
```

## Output mẫu
```json
{
	"ok": true,
	"runId": "...",
	"moduleKey": "reminder-automation",
	"input": {
		"taskName": "Gui bao cao cuoi tuan",
		"dueDate": "2026-05-30T09:00:00.000Z",
		"reminderRule": "before:1d",
		"channel": "email"
	},
	"output": {
		"status": "scheduled",
		"reminderAt": "2026-05-29T09:00:00.000Z",
		"notificationPayload": {
			"channel": "email",
			"taskName": "Gui bao cao cuoi tuan",
			"dueDate": "2026-05-30T09:00:00.000Z",
			"reminderAt": "2026-05-29T09:00:00.000Z"
		},
		"highlightedIssues": [],
		"summary": "Reminder scheduled for Gui bao cao cuoi tuan at 2026-05-29T09:00:00.000Z"
	}
}
```

## Tech concepts cần hiểu
### 1. Scheduling
Là lên lịch chạy tự động theo thời gian.

### 2. Trigger rule
Là điều kiện để nhắc.

Ví dụ:
- trước deadline 1 ngày
- mỗi thứ Hai
- khi task quá hạn

### 3. Notification channel
Là nơi gửi nhắc, ví dụ:
- email
- Telegram
- Zalo

## Flow cụ thể
1. Nhận task và deadline.
2. Tính thời điểm nhắc.
3. Lưu rule.
4. Tới giờ thì gửi notification.

## Logic hiện tại trong code
Module này đang chạy ở:
- [apps/api/src/modules/runners/reminder-automation.runner.ts](../../apps/api/src/modules/runners/reminder-automation.runner.ts)

Hiện tại module xử lý theo cách đơn giản:
- nếu thiếu `dueDate` thì đánh dấu `needs-review`
- `reminderRule` hỗ trợ dạng `before:1d`, `before:2h`, `offsetMinutes:30`, `at:2026-05-30T10:00:00Z`
- nếu rule không hợp lệ thì fallback về dueDate

## Khi nào dùng n8n
Đây là module hợp với n8n nhất vì có nhiều bước lịch và gửi thông báo.

## Khi nào cần Prisma
Lưu:
- reminder rule
- lịch nhắc
- trạng thái đã gửi chưa

Prisma chưa được nối vào module này, sẽ bổ sung khi có run history.

## QA cần kiểm tra
- deadline gần hiện tại
- task thiếu thời gian
- rule bị trùng
- dueDate sai format
- reminderRule sai format
- channel thiếu vẫn chạy với default

## Từ khóa cần nhớ
- `reminderRule`: luật tính thời điểm nhắc
- `reminderAt`: thời điểm nhắc thực tế
- `notificationPayload`: dữ liệu gửi đi
- `needs-review`: trạng thái khi input thiếu
