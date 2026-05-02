# Todo: Admin Features Implementation

Daftar tugas ini ditujukan untuk Mahasiswa yang memegang Role Admin (Fokus Backend & Frontend Governance).

## Fase 1: Persiapan Audit Trail (Fondasi Keamanan)
*Ini dikerjakan pertama agar semua perubahan data ke depannya otomatis terekam.*

- [ ] **Backend: Entity & Migration**
  - [ ] Buat file `audit-log.entity.ts`.
  - [ ] Definisikan kolom (id, user_id, action, entity_name, old_values, new_values, dll).
  - [ ] Sinkronisasi database.
- [ ] **Backend: Module & Service**
  - [ ] Buat `AuditLogModule` dan `AuditLogService`.
  - [ ] Buat fungsi `createLog(data)`.
- [ ] **Backend: Interceptor**
  - [ ] Buat `AuditInterceptor` (`src/common/interceptors/audit.interceptor.ts`).
  - [ ] Tangkap request user (method, url, body) dan response status.
  - [ ] Daftarkan interceptor secara global di `main.ts` atau `app.module.ts`.

## Fase 2: Backend - Template Builder & Versioning
*Membangun logika utama untuk membuat kuesioner dinamis.*

- [ ] **Backend: Entities Validation**
  - [ ] Pastikan entitas `AssessmentTemplate`, `Section`, `Criteria`, dan `Question` sudah sesuai dengan struktur di `entities.json`.
- [ ] **Backend: CRUD Template (Standard)**
  - [ ] Buat endpoint `POST /v1/assessment-templates` (Membuat template baru).
  - [ ] Buat endpoint `GET /v1/assessment-templates` (List template).
  - [ ] Buat endpoint `GET /v1/assessment-templates/:id` (Detail beserta pertanyaan).
- [ ] **Backend: Logika Versioning (Update Template)**
  - [ ] Buat endpoint `PUT/PATCH /v1/assessment-templates/:id`.
  - [ ] Implementasikan logika: Jika di-update, set template lama ke `archived`, lalu *clone* datanya menjadi versi baru (version + 1), simpan hasil update di versi baru tersebut.

## Fase 3: Frontend - Admin UI
*Membangun antarmuka untuk Admin berinteraksi dengan API.*

- [ ] **Frontend: Layout & Menu**
  - [ ] Tambahkan menu "Template Builder" dan "Audit Logs" di `AdminLayout.tsx`.
- [ ] **Frontend: Template Management**
  - [ ] Buat halaman `TemplateList` (menampilkan tabel template dan versinya).
  - [ ] Buat halaman `TemplateForm` (Form dinamis).
  - [ ] Implementasikan `useFieldArray` (dari React Hook Form) agar Admin bisa menambah/menghapus *Section* dan *Question* dengan tombol "Add Question" / "Remove Question".
- [ ] **Frontend: Audit Log UI**
  - [ ] Buat halaman `AuditLogList` (Tabel *read-only* untuk memantau perubahan data).
  - [ ] Tambahkan fitur filter/pencarian berdasarkan `action` atau `user`.

## Fase 4: Testing & Skripsi Prep
- [ ] **End-to-End Test:** Simulasikan membuat template v1 -> Mendaftarkan produk -> Mengubah template menjadi v2 -> Mendaftarkan produk lain. Pastikan produk pertama tetap memakai soal versi 1.
- [ ] **Skripsi Draft:** Mulai tulis bab implementasi mengenai cara kerja *Interceptor* untuk Audit dan algoritma *Cloning* untuk Versioning.
