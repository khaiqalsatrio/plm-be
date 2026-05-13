# Planner: Save Review Draft (Technical)

## Deskripsi
Fitur untuk menyimpan progres penilaian teknis tanpa men-submit hasil akhir.

## Komponen Terkait
- **Frontend**: `TechnicalReviewForm.tsx` (Tombol "Simpan Draft")
- **Backend**: `SaveTechnicalReviewDraftUseCase`
- **Endpoint**: `POST /v1/technical-reviews/:id/save`

## Kriteria Selesai
- [x] Menyimpan skor dan catatan per kriteria.
- [x] Menyimpan lampiran pendukung jika ada.
- [x] Mengisi otomatis (pre-fill) form saat Reviewer kembali ke halaman detail.
- [x] Mencatat log audit `SAVE_DRAFT`.
