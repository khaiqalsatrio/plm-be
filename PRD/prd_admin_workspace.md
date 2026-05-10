# PRD - Admin Workspace (System Configuration & Management)

## 1. Pendahuluan
Dokumen ini merinci kebutuhan fungsional untuk **Admin Workspace** pada sistem PLM Product Assessment. Admin bertanggung jawab penuh atas manajemen pengguna, konfigurasi data master, dan pembuatan template kuesioner yang menjadi dasar proses assessment.

## 2. Tujuan Utama
*   Mengelola siklus hidup pengguna sistem (User Lifecycle).
*   Menjaga integritas data master (Business Units, Categories, dll).
*   Membangun dan memelihara template kuesioner penilaian risiko.
*   Memantau aktivitas sistem melalui jejak audit (Audit Logs).

---

## 3. Fitur Utama

### 3.1 Manajemen Pengguna (User Management)
*   **Aksi**:
    *   Menambah user baru dengan password default.
    *   Mengatur peran (Role) user dari 8 aktor yang tersedia (PO, TR, BR, LR, PM, BO, Approver, Admin).
    *   Mengedit informasi profil user.
    *   Menghapus (Soft/Hard Delete) user yang sudah tidak aktif.
*   **Validasi**: Email harus unik. Role harus sesuai dengan konstanta sistem.

### 3.2 Manajemen Data Master (Master Data)
*   **Business Units**: Admin dapat mengelola daftar Unit Bisnis (Create, Read, Update, Delete) yang nantinya akan dipilih oleh Product Owner saat pendaftaran produk.
*   **Categories**: Mengelola kategori produk (Software, Hardware, Service, dll).
*   **Risk Levels**: Mengelola ambang batas (threshold) tingkat risiko.
*   **Status**: Admin dapat menonaktifkan (`is_active: false`) data master tanpa menghapusnya untuk menjaga histori data.

### 3.3 Template Builder (Assessment Templates)
*   **Struktur Hirarki**:
    *   **Template**: Versi utama kuesioner.
    *   **Section**: Pengelompokan pertanyaan (misal: Arsitektur, Keamanan Data).
    *   **Criteria**: Sub-kategori penilaian.
    *   **Question**: Pertanyaan spesifik dengan bobot nilai.
*   **Workflow Template**:
    *   **Draft**: Template sedang dalam proses penyusunan.
    *   **Published**: Template aktif dan bisa digunakan oleh PO untuk assessment baru.
    *   **Archived**: Template lama yang sudah tidak digunakan lagi.

### 3.4 Monitoring & Audit Logs
*   **Aksi**: Melihat riwayat aktivitas seluruh user di sistem.
*   **Informasi**: Menampilkan Aktor, Aksi (Create/Update/Delete), Modul, Deskripsi Perubahan, dan Timestamp.
*   **Filter**: Berdasarkan rentang tanggal, aktor, atau modul spesifik.

---

## 4. Kebutuhan Antarmuka (UI/UX)
*   **Dashboard Admin**: Menampilkan statistik jumlah user per role dan jumlah assessment yang sedang berjalan.
*   **Settings Page**: Halaman sentral untuk manajemen profil admin dan konfigurasi cepat sistem (seperti Business Unit CRUD).
*   **Tabular View**: Penggunaan tabel dengan fitur pencarian (search) dan paginasi yang efisien untuk mengelola ribuan data user/log.

## 5. Keamanan & Otoritas
*   Admin memiliki level akses tertinggi di sistem.
*   Hanya Admin yang dapat mengakses menu **Settings > Management** dan **Audit Logs**.
*   Semua perubahan pada data master harus terekam dalam Audit Log secara otomatis.
