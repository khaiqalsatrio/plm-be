# Perencanaan Fitur: Filter Log Aktivitas (Audit Trail)

## 1. Deskripsi Fitur
Fitur ini bertujuan untuk melengkapi halaman "Log Aktivitas" di sisi Admin dengan kemampuan penyaringan (filtering) tingkat lanjut. Selain pencarian teks bebas, admin harus dapat memfilter log berdasarkan:
- **Aksi (Action)**: `CREATE`, `UPDATE`, `DELETE`, `LOGIN`.
- **Entitas (Entity)**: Nama modul/tabel yang terdampak (misalnya: `assessment-templates`, `users`, `auth`).

Selain itu, fitur pencarian teks (searchbar) harus memiliki mekanisme *live search* (debounce) agar tidak memerlukan tombol submit/Enter manual.

## 2. Analisis Kebutuhan
### Backend (`plm-be`)
1. **Controller (`AuditLogController`)**: Perlu menerima query parameter tambahan yaitu `action` dan `entity`. Dokumentasi Swagger/RapiDoc (`@ApiQuery`) juga harus diperbarui.
2. **Service (`AuditLogService`)**: Fungsi `findAll` perlu disesuaikan untuk menerima parameter baru dan mengaplikasikannya ke dalam TypeORM `QueryBuilder` menggunakan kondisi `andWhere`.
3. **Database & Enum**: Memastikan bahwa nilai enum yang digunakan di Backend (`AuditActionType`) bersifat *case-sensitive* (huruf kecil: `create`, `update`, dll.), sehingga Frontend harus mengirimkan nilai yang sesuai.

### Frontend (`plm-fe`)
1. **Service (`auditLogService.ts`)**: Fungsi `getLogs` perlu diperbarui agar menyertakan parameter `action` dan `entity` ke API Backend.
2. **UI Komponen (`AuditLogManagement.tsx`)**:
   - Menghapus `<form>` dan tombol filter pasif.
   - Mengimplementasikan komponen dropdown kustom bergaya premium (menggunakan framer-motion, lucide-react) untuk filter "Aksi" dan "Entitas".
   - Menambahkan fitur *auto-search* (debounce) pada searchbar.
   - Menyediakan tombol "Reset Filter" yang muncul jika ada filter yang aktif.

## 3. Strategi Implementasi
1. **Fase 1: Penyesuaian Backend**
   - Tambahkan parameter ke `audit-log.controller.ts`.
   - Modifikasi `QueryBuilder` di `audit-log.service.ts`.
2. **Fase 2: Integrasi Service Frontend**
   - Perbarui tipe parameter fungsi pemanggil API.
3. **Fase 3: Pembuatan UI/UX**
   - Bangun dropdown kustom dengan transisi yang halus dan desain responsif (mendukung Dark Mode).
   - Sinkronisasi state React (`useState`, `useEffect`) untuk memicu *re-fetch* data secara otomatis dengan *debounce* 500ms.
4. **Fase 4: Testing & Bug Fixing**
   - Memastikan tidak ada *enum error* (menyesuaikan case-sensitivity PostgreSQL).
   - Memastikan nama entitas cocok dengan segmen URL yang di-log oleh sistem (contoh: `assessment-templates`).
