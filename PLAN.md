# Product Plan

## 1. Muc tieu
Xay dung mot san pham automation gom nhieu module doc lap, chung mot core, de giai quyet nhieu pain co lien quan trong cung mot he sinh thai. Uu tien ship nhanh, co duoc gia tri thuc te som, sau do moi mo rong thanh cac module rieng.

## 2. Nguyen tac san pham
- Mot san pham, nhieu module.
- Pain nao co the chung luong du lieu, chung quy trinh, chung output thi gom vao cung mot module lon.
- Pain nao khong lien quan truc tiep thi tach thanh module doc lap, nhung van dung chung core platform.
- Khong xay SaaS lon ngay. Build MVP nho, chay duoc, ban duoc.
- Moi module phai co input, processing, output, va cach test ro rang.

## 3. Dinh nghia san pham
San pham tam thoi co the dat ten la: AI Operations Automation Suite.

Core cua san pham se gom:
- Authentication va workspace settings.
- Data ingestion layer: upload file, webhook, API, Google Sheets, CSV, PDF.
- Workflow engine: n8n hoac orchestration layer de noi cac buoc.
- AI layer: prompt, extraction, summary, classification, routing.
- Logging va audit trail.
- Template system cho tung module.

## 3.1. Tech stack chinh
- Frontend: Next.js.
- Backend: Nest.js API routes.
- Database: PostgreSQL + Prisma.
- Auth: Auth.js hoac simple auth tu build.
- Automation: n8n webhook.
- AI: OpenRouter hoac DeepSeek wrapper.
- Deploy: Vercel hoac VPS.

## 4. Module strategy
### Nhom module co the gom chung
Neu cac pain co chung du lieu dau vao va chung dau ra, se gom thanh 1 nhom:
- Don hang, hoa don, va doi soat.
- Bao cao, tong hop, va tom tat.
- Nhac viec, canh bao, va follow-up.

### Module doc lap
Neu pain khong co su lien ket ro rang, tach thanh module rieng:
- PDF rename / file normalization.
- TikTok Shop order reconciliation.
- Invoice tracking / payment reminders.
- Report summarization.
- Custom automation setup.

## 5. Thu tu build MVP
### Phase 1: Core platform
- Tao skeleton project.
- Tao core data model.
- Tao quy uoc module.
- Tao pipeline chay workflow co ban.
- Tao logging va trang thai xu ly.

### Phase 2: Module dau tien
Chon 1 module co pain ro nhat va co kha nang ban som nhat.
Dau ra muc tieu:
- User nap du lieu.
- He thong xu ly tu dong.
- User nhan ket qua ngay.

### Phase 3: Them module thu 2 va thu 3
- Tiep tuc dung chung core.
- Moi module co config rieng.
- Moi module co trang demo va output khac nhau.

### Phase 4: Dong goi san pham
- Template workflow.
- Onboarding toi gian.
- Pricing cho setup service hoac subscription nho.

## 6. Cac module de uu tien xem xet
### Module A: File automation
- Doi ten PDF theo rule.
- Extract text tu PDF.
- Chuan hoa ten file va metadata.

### Module B: Order reconciliation
- Doc don hang tu source.
- So khop so lieu.
- Bao loi khi co sai lech.

### Module C: Report assistant
- Tong hop du lieu.
- Tom tat bao cao.
- Gui output qua email hoac chat.

### Module D: Reminder automation
- Nhac cong no, deadline, hoac task follow-up.
- Tao alert tu lich hoac su kien.

## 7. Kien truc de code
- Frontend: Next.js dashboard toi gian de quan ly module va xem ket qua.
- Backend: Nest.js API routes cho module, auth, va orchestration.
- Database: PostgreSQL qua Prisma schema va repository layer.
- Workflow: n8n webhook cho cac buoc automation.
- AI helpers: OpenRouter hoac DeepSeek wrapper cho extraction, classification, summary.
- Storage: luu file, log, config, va template.
- Deploy target: Vercel neu uu tien frontend nhanh, VPS neu can custom backend va webhook control ro hon.

## 8. Tieu chi chung mot module
Mot pain duoc dua vao san pham khi thoa:
- Co cung loai input hoac co the chuyen ve cung format.
- Co cung nhom user muc tieu.
- Co the reusable voi quy trinh gan giong.
- Co the demo trong 1-3 phut.
- Co kha nang tao ra gia tri tinh tien.

## 9. Definition of done cho MVP
- Co it nhat 1 module chay end-to-end.
- Co log de debug.
- Co demo data.
- Co huong dan su dung ngan gon.
- Co cach thu phi hoac goi ban dau.

## 10. Ke hoach code dau tien
1. Tao core skeleton.
2. Tao module registry.
3. Tao Prisma schema va PostgreSQL connection.
4. Tao workflow executor va n8n webhook adapter.
5. Tao auth layer.
6. Tao module dau tien.
7. Tao trang demo va test data.
8. Validate end-to-end.

## 11. Risk va cach tranh
- Khong overbuild UI.
- Khong tach qua nhieu module neu chung du lieu va chung process.
- Khong them pain moi truoc khi module dau tien co nguoi dung thu.
- Khong doi hoan hao moi ship.

## 12. Next action
- Xac dinh module MVP dau tien.
- Bat dau scaffold project va workflow.
- Scaffold Next.js + Nest.js + Prisma + PostgreSQL.
- Chon Auth.js hoac simple auth cho MVP.

## 13. Sprint plan nhe
### Sprint 0: Setup nen tang
- Tao repo structure.
- Tao Next.js app va Nest.js API skeleton.
- Tao PostgreSQL + Prisma schema ban dau.
- Tao auth flow co ban.

### Sprint 1: Core platform
- Tao module registry.
- Tao workflow executor.
- Tao logging va audit trail.
- Tao layout dashboard co ban.

### Sprint 2: Module MVP dau tien
- Chon 1 pain cua module chinh.
- Tao input form hoac upload flow.
- Tao processing pipeline.
- Tao output screen va trang thai xu ly.

### Sprint 3: Automation va AI
- Ket noi n8n webhook.
- Tao OpenRouter hoac DeepSeek wrapper.
- Tao prompt templates va output normalization.

### Sprint 4: Hardening va deploy
- Tao test data.
- Tao validation va error handling.
- Deploy Vercel hoac VPS.
- Tao demo flow va pricing note.

## 14. Backlog template cho moi module
- Module name.
- Pain duoc giai quyet.
- Input.
- Processing steps.
- Output.
- Acceptance criteria.
- Non-goals.
- Dependencies.
- Estimated effort.

## 15. Definition of done cho sprint
Mot sprint chi xem la xong khi:
- Co task da duoc code xong.
- Co validate bang output thuc te hoac test data.
- Co ghi chu ngan ve dieu da hoac chua hoan thanh.
- Khong con task mo trong sprint do.
