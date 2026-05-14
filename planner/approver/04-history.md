# Planner: Approver Audit History (Riwayat Validasi)

## Deskripsi Fitur
Halaman log atau riwayat yang menampilkan seluruh asesmen yang telah diproses dan mendapatkan status final (Disetujui, Ditolak, atau Butuh Revisi). Berguna sebagai alat audit bagi manajemen.

## Endpoint Backend
- **Endpoint**: `GET /v1/approvers/history?page=1&limit=10&search={string}`
- **Use Case**: `GetApproverHistoryUseCase`
- **Tugas Utama**: Mengambil entitas `ProductAssessment` yang statusnya final (tidak lagi `PENDING` atau `IN_REVIEW`), dengan dukungan sorting terbaru dan pencarian string.

## Komponen Frontend
- **Path**: `src/pages/Approver/History.tsx`
- **Service**: `approverService.getHistory()`
- **Fitur Utama**:
  - Tabel riwayat dengan tampilan Status dan Skor yang elegan.
  - Search bar yang dilengkapi dengan tombol reset (X).
  - Sinkronisasi real-time dengan paginasi.
  - Lokalisasi UI ke Bahasa Indonesia.

## Status Implementasi
- [x] Backend Use Case & Endpoint (Sync)
- [x] Frontend Fetch Logic & Pagination
- [x] Clear Search Button & Debounce
- [x] Lokalisasi Penuh (Bahasa Indonesia)
