# Planner: Approver Dashboard & Statistics

## Deskripsi Fitur
Dashboard utama untuk role Approver yang menampilkan statistik real-time mengenai asesmen yang membutuhkan validasi. Dilengkapi dengan carousel panduan otomatis untuk membantu Approver memahami tugas dan tata kelola sistem.

## Endpoint Backend
- **Endpoint**: `GET /v1/approvers/dashboard-stats`
- **Use Case**: `GetApproverStatsUseCase`
- **Tugas Utama**: Mengambil data jumlah asesmen yang butuh tinjauan, menghitung asesmen dengan SLA batas kritis (< 2 hari), dan SLA segera hadir (2-5 hari).

## Komponen Frontend
- **Path**: `src/pages/Approver/Dashboard.tsx`
- **Service**: `approverService.getDashboardStats()`
- **Fitur Utama**:
  - Polling data secara berkala (real-time).
  - Carousel panduan dengan Framer Motion (Otomatis berjalan dengan opsi navigasi).
  - Lokalisasi ke Bahasa Indonesia.
  - Tampilan widget SLA Kritis.

## Status Implementasi
- [x] Backend API & Use Case
- [x] Frontend UI (Glassmorphism & Responsif)
- [x] Sinkronisasi Data Riil
- [x] Lokalisasi & Animasi
