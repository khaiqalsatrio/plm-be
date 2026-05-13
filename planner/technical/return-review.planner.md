# Planner: Return Review to PO (Technical)

## Deskripsi
Fitur untuk mengembalikan asesmen ke Product Owner jika diperlukan revisi data teknis.

## Komponen Terkait
- **Frontend**: `TechnicalReviewForm.tsx` (Tombol "Kembalikan ke PO")
- **Backend**: `ReturnTechnicalReviewUseCase`
- **Endpoint**: `POST /v1/technical-reviews/:id/return`

## Kriteria Selesai
- [x] Mengubah `overall_status` asesmen menjadi `need_revision`.
- [x] Mengubah `technical_status` menjadi `returned`.
- [x] Menyertakan catatan alasan pengembalian (mandatory).
- [x] Mencatat log audit `RETURN`.
