# Planner: Get Review Queue (Technical)

## Deskripsi
Fitur untuk menampilkan daftar asesmen yang memerlukan tinjauan teknis.

## Komponen Terkait
- **Frontend**: `PendingReviews.tsx`
- **Backend**: `GetTechnicalReviewQueueUseCase`
- **Endpoint**: `GET /v1/technical-reviews/queue`

## Kriteria Selesai
- [x] Menampilkan data asesmen dengan status `submitted` atau `in_progress`.
- [x] Mendukung pencarian berdasarkan nama produk atau nomor asesmen.
- [x] Menampilkan indikator SLA (waktu tersisa).
- [x] Desain kartu premium dengan info unit bisnis dan kategori produk.
