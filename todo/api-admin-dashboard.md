# Todo: Implementasi API Admin Dashboard

## Persiapan
- [x] Buat file `planner/api-admin-dashboard.md` (Selesai)
- [x] Buat file `todo/api-admin-dashboard.md` (Selesai)

## Backend (NestJS)
- [x] Buat modul baru `DashboardModule` (`src/modules/dashboard/dashboard.module.ts`). (Selesai)
- [x] Pastikan entitas `User`, `AssessmentTemplate`, `AuditLog`, dan `ProductAssessment` diimpor. (Selesai)
- [x] Buat service `AdminDashboardService`. (Selesai)
- [x] Buat controller `AdminDashboardController`. (Selesai)
- [x] Daftarkan `DashboardModule` ke dalam `AppModule`. (Selesai)

## Frontend Integrasi
- [x] Buat fungsi pemanggilan API di frontend (`dashboardService.ts`). (Selesai)
- [x] Hubungkan komponen di `Dashboard.tsx` dengan data aktual dari API. (Selesai)

## Pengujian
- [x] Verifikasi endpoint melalui Swagger / RapiDoc. (Selesai)
- [x] Pastikan data dashboard muncul dengan benar di UI. (Selesai)
