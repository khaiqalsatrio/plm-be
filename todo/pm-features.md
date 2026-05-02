# Todo: Product Manager Features Implementation

Daftar tugas ini ditujukan untuk Mahasiswa yang memegang Role Product Manager (Fokus Decision Support).

## Fase 1: Persiapan Database & API
- [ ] **Database Migration**
  - [ ] Tambahkan kolom `pm_recommendation` (text) di tabel `product_assessments`.
  - [ ] Tambahkan kolom `pm_id` (uuid) di tabel `product_assessments`.
  - [ ] Update Enum Status untuk menyertakan `APPROVED_WITH_CONDITION`.
- [ ] **Backend: API Aggregator**
  - [ ] Buat endpoint `GET /v1/pm/assessment-summary/:id`.
  - [ ] Logic: Ambil skor akhir dan level risiko dari Technical, Business, dan Legal dalam satu query/response.
- [ ] **Backend: Decision API**
  - [ ] Buat endpoint `POST /v1/pm/submit-recommendation`.
  - [ ] Update status assessment berdasarkan keputusan PM.

## Fase 2: Frontend - Dashboard & Summary View
- [ ] **Frontend: Layout & Menu**
  - [ ] Pastikan menu "PM Workspace" muncul di sidebar saat login sebagai PM.
- [ ] **Frontend: PM Dashboard**
  - [ ] Tampilkan daftar produk yang berstatus `reviewed` (siap untuk diberi rekomendasi).
- [ ] **Frontend: Executive Summary Page**
  - [ ] Buat tampilan "One Page Summary" yang menggabungkan:
    - Skor Teknis, Bisnis, Legal.
    - Level Risiko tiap domain.
    - Komentar utama dari masing-masing reviewer.

## Fase 3: Frontend - Recommendation Form
- [ ] **Frontend: Recommendation Form**
  - [ ] Buat form input untuk `Recommendation Statement`.
  - [ ] Buat dropdown/button grup untuk pilihan: **Approve, Approve with Condition, Reject**.
- [ ] **Frontend: Feedback Loop**
  - [ ] Tampilkan status terbaru setelah PM memberikan rekomendasi.

## Fase 4: Testing & Skripsi Prep
- [ ] **End-to-End Test:** Simulasikan 3 Reviewer selesai menilai -> PM login -> PM baca ringkasan -> PM kasih keputusan "Approve with Condition".
- [ ] **Skripsi Draft:** Mulai tulis bab mengenai "Sistem Pendukung Keputusan" (Decision Support) dan bagaimana PM melakukan harmonisasi dari 3 domain yang berbeda.
