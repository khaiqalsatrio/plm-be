# Backend Todo - Assessment Audit Trail

Daftar tugas implementasi sistem Audit Trail sesuai SPEC PRD Poin 17.

## Backend Tasks
- [x] Perbarui entitas `AssessmentAuditLog` untuk menyertakan relasi `actor` ke tabel `User`.
- [x] Pastikan `GetAssessmentsUseCase` (findOne) melakukan join ke `audit_logs.actor`.
- [x] Implementasi pengurutan (sorting) DESC pada audit logs agar data terbaru muncul pertama.
- [x] Sinkronisasi field `action_type` dan `note` pada setiap use case pemicu log.

## Frontend Tasks
- [x] Buat pemetaan data `auditLogs` pada `AssessmentDetail.tsx`.
- [x] Implementasi UI Timeline yang informatif dan responsif.
- [x] Tambahkan logika perbandingan "Old Value vs New Value" secara visual.
- [x] Pastikan format waktu menggunakan lokalisasi Indonesia (ID).
- [x] Sinkronisasi ID tab "audit" agar konten muncul dengan benar.
