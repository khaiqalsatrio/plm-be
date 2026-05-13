# Planner: Submit Final Review (Technical)

## Deskripsi
Fitur untuk mengirimkan hasil akhir penilaian teknis dan menghitung skor total.

## Komponen Terkait
- **Frontend**: `TechnicalReviewForm.tsx` (Tombol "Kirim Tinjauan")
- **Backend**: `SubmitTechnicalReviewUseCase`
- **Endpoint**: `POST /v1/technical-reviews/:id/submit`

## Kriteria Selesai
- [x] Kalkulasi skor akhir (0-100%).
- [x] Validasi wajib catatan jika skor rendah atau ada blocker.
- [x] Mengubah `technical_status` menjadi `reviewed`.
- [x] Mencatat log audit `REVIEW` lengkap dengan skor.
- [x] Memicu notifikasi ke Product Owner.
