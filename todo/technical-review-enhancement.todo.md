# Todo - Technical Review Enhancement

Daftar tugas implementasi untuk peningkatan fitur Technical Review Form.

## Frontend Tasks (`plm-fe`)
- [ ] Buka file `src/pages/Reviewer/components/TechnicalReviewForm.tsx`.
- [ ] Ubah state `formData` untuk menampung 5 kriteria spesifik: `architecture`, `security`, `scalability`, `operational`, dan `maintainability`.
- [ ] Tambahkan state boolean `isBlocker` untuk fitur "Hard Blocker".
- [ ] Implementasi UI input untuk kelima kriteria tersebut (bisa menggunakan slider atau input number dengan styling premium).
- [ ] Implementasi UI toggle/checkbox untuk "Hard Blocker" dengan warna peringatan (misal: merah/rose).
- [ ] Tambahkan logika: Jika `isBlocker` aktif, `recommendation` tidak boleh "Pass" atau "Recommended".
- [ ] Sesuaikan fungsi `handleSubmit` untuk menghitung rata-rata dari 5 kriteria dan memformat payload `responses` beserta tambahan informasi blocker pada `summary`.

## Backend Tasks (`plm-be`) (Opsional / Verifikasi)
- [ ] Pastikan payload dari form yang baru (terutama array `responses`) dapat diproses dan disimpan oleh endpoint pengiriman review tanpa masalah.
- [ ] Pastikan informasi "Hard Blocker" tercatat dengan baik di database (bisa disisipkan di dalam note/summary jika tidak ada field khusus).
