# Todo - Template Active Status Toggle

## Persiapan
- [x] Analisis file `plm_product_assessment_entities.md` di folder SPEC.
- [x] Identifikasi field `is_active` pada entitas `AssessmentTemplate`.

## Backend Implementation
- [x] Buat file `toggle-template-status.usecase.ts`.
- [x] Daftarkan UseCase ke dalam `assessment-template.module.ts`.
- [x] Tambahkan endpoint `PATCH` di `assessment-template.controller.ts`.
- [x] Tambahkan dokumentasi Swagger (`@ApiOperation`).

## Frontend Implementation
- [x] Tambahkan metode `toggleTemplateStatus` di `src/services/templateService.ts`.
- [x] Update fungsi `getStatusBadge` di `TemplateManagement.tsx`.
- [x] Implementasi UI Switch Toggle di bagian bawah kartu template.
- [x] Hubungkan UI dengan fungsi `handleToggleStatus`.
- [x] Pastikan tanggal pembuatan tetap muncul di samping toggle.

## Testing & Finishing
- [x] Verifikasi toggle berfungsi mengubah status di UI (Label berubah menjadi Nonaktif).
- [x] Pastikan notifikasi Toast muncul setelah perubahan.
- [x] Verifikasi perubahan tersimpan secara permanen di Database.
