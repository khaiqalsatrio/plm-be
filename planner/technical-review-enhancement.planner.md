# Backend & Frontend Planner - Technical Review Enhancement

Dokumen ini merangkum rencana peningkatan fitur Technical Review agar sepenuhnya selaras dengan spesifikasi dalam PRD (Product Requirement Document) Poin 10 & 11.

## Fokus Utama
1. **Granularitas Penilaian**: Mengubah form penilaian sederhana menjadi penilaian berbasis kriteria spesifik (Architecture Fit, Security, Scalability, Operational Readiness, Maintainability).
2. **Fitur Hard Blocker**: Menambahkan kemampuan bagi reviewer untuk menandai isu kritikal yang menjadi penghalang mutlak (blocker).
3. **Peningkatan UI/UX**: Membuat form tinjauan terlihat lebih profesional, terstruktur, dan selaras dengan *premium design system* yang sudah ada.

## Rencana Implementasi Frontend
- **Target File**: `src/pages/Reviewer/components/TechnicalReviewForm.tsx`
- **Perubahan UI**:
  - Memecah input angka menjadi 5 kategori spesifik dengan visualisasi slider atau input numerik interaktif.
  - Menambahkan *toggle/checkbox* untuk "Mark as Hard Blocker".
  - Mengkalkulasi skor rata-rata (Technical Score) secara otomatis berdasarkan 5 kriteria tersebut sebelum dikirim ke backend.
  - Jika "Hard Blocker" dicentang, secara otomatis merubah status rekomendasi maksimal menjadi "Revision Needed" atau "Not Recommended".

## Rencana Integrasi Backend (Jika Diperlukan)
- Memastikan struktur `responses` pada payload saat *submit review* dapat menampung detail dari kelima kriteria tersebut, sehingga data granular dapat disimpan di database untuk kebutuhan audit atau reporting di masa depan.
- Memodifikasi catatan (`summary`) agar mencantumkan status "Hard Blocker" secara eksplisit jika dicentang.
