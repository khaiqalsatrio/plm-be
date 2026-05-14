# Planner: Approver Decision Queue (Antrean Validasi)

## Deskripsi Fitur
Halaman yang berisi daftar antrean asesmen produk yang telah disetujui oleh Product Manager dan sedang menunggu validasi akhir sistem (System Approve/Reject) dari Approver.

## Endpoint Backend
- **Endpoint**: `GET /v1/approvers/queue?page=1&limit=10&search={string}&risk_level={string}`
- **Use Case**: `GetApproverQueueUseCase`
- **Tugas Utama**: Mengambil asesmen dengan status `IN_REVIEW`. Mendukung filter risiko (berdasarkan rentang skor) dan pencarian nama produk/nomor asesmen di tingkat database.

## Komponen Frontend
- **Path**: `src/pages/Approver/DecisionQueue.tsx`
- **Service**: `approverService.getQueue()`
- **Fitur Utama**:
  - Tabel dan Grid view untuk asesmen.
  - Debounced search bar (500ms).
  - Custom Dropdown beranimasi (Framer Motion) untuk Filter Risiko (Tinggi, Sedang, Rendah).
  - Indikator ketersediaan Dokumen Fisik yang telah ditandatangani.

## Status Implementasi
- [x] Backend API dengan pagination & filtering
- [x] DTO Global Update (menambahkan risk_level)
- [x] Frontend UI (Custom Dropdown Filter Risiko)
- [x] Debounce Search
