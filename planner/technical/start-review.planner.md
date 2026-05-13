# Planner: Start Review (Technical)

## Deskripsi
Fitur untuk menandai dimulainya proses peninjauan teknis.

## Komponen Terkait
- **Frontend**: `AssessmentDetail.tsx` (Tombol "Mulai Tinjauan")
- **Backend**: `StartTechnicalReviewUseCase`
- **Endpoint**: `POST /v1/technical-reviews/:id/start`

## Kriteria Selesai
- [x] Mengubah `technical_status` menjadi `in_progress`.
- [x] Mencatat log audit awal peninjauan.
- [x] Membuka akses ke form penilaian teknis.
