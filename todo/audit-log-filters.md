# Todo: Filter Log Aktivitas (Audit Trail)

Status: **SELESAI (COMPLETED)**

## Backend (`plm-be`)
- [x] Perbarui `AuditLogController` (`src/modules/audit-logs/audit-log.controller.ts`) untuk menerima parameter query `action` dan `entity`.
- [x] Tambahkan dekorator Swagger/RapiDoc (`@ApiQuery`) untuk dokumentasi API.
- [x] Modifikasi metode `findAll` di `AuditLogService` (`src/modules/audit-logs/audit-log.service.ts`) untuk mendukung filter `andWhere` pada kolom `action` dan `entity_name`.

## Frontend (`plm-fe`)
- [x] Perbarui parameter pada fungsi `getLogs` di `auditLogService.ts`.
- [x] Implementasikan UI filter "Aksi" dengan desain dropdown kustom premium (Framer Motion).
- [x] Implementasikan UI filter "Entitas" dengan desain dropdown kustom premium dan ikon `Database`.
- [x] Integrasikan pencarian otomatis (*live search* / debounce 500ms) pada kolom searchbar.
- [x] Buat tombol "Reset Filter" untuk mengosongkan semua state pencarian dengan mudah.
- [x] Hapus elemen form tradisional (`handleSearch` dan `onSubmit`) yang sudah tidak diperlukan.

## Bug Fixes / Penyesuaian
- [x] **Enum Error**: Memperbaiki nilai ID opsi aksi di Frontend menjadi huruf kecil (contoh: `create`, `update`) agar valid dengan *case-sensitivity* enum `AuditActionType` PostgreSQL di Backend.
- [x] **Entity Name Mapping**: Menyesuaikan ID filter opsi entitas di Frontend (contoh: `assessment-templates`, `users`) agar sesuai secara eksak dengan nilai segmen URL yang di-intercept dan direkam oleh `AuditLogInterceptor` di Backend.
- [x] Menambahkan impor ikon yang hilang (`ChevronDown`) di halaman Log Aktivitas.
