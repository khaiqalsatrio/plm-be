# Todo: Business Owner Features Implementation

Daftar tugas ini ditujukan untuk Mahasiswa yang memegang Role Business Owner (Fokus Managerial Approval).

## Fase 1: PDF Export Service (Backend)
- [ ] **Backend: PDF Library Setup**
  - [ ] Buat file `pdf-export.service.ts`.
  - [ ] Implementasikan fungsi `generateAssessmentPdf(id)` menggunakan `pdfkit`.
- [ ] **Backend: Export Endpoint**
  - [ ] Tambahkan endpoint `GET /v1/business-owners/assessment/:id/export` di `BusinessOwnerController`.
  - [ ] Pastikan endpoint mengembalikan file dengan `Content-Type: application/pdf`.
- [ ] **Backend: Data Integration**
  - [ ] Tarik data skor domain dan Rekomendasi PM ke dalam dokumen PDF.

## Fase 2: Frontend - Executive Review & Export
- [ ] **Frontend: Download Button**
  - [ ] Tambahkan tombol "Unduh Laporan Assessment (PDF)" di halaman detail BO.
- [ ] **Frontend: Executive Summary UI**
  - [ ] Pastikan field `PM Recommendation` muncul dengan jelas di halaman detail BO.
  - [ ] Tampilkan ringkasan risiko dalam bentuk visual yang mudah dibaca (Badge warna: Merah/Kuning/Hijau).

## Fase 3: Dashboard Enhancements
- [ ] **Frontend: Strategic Alert Widgets**
  - [ ] Tambahkan widget "Critical Risk Products" (Menghitung produk unit bisnis tersebut yang skor risikonya kritis).
  - [ ] Tambahkan widget "Delayed Reviews" (Menghitung produk yang tertahan > 7 hari).
- [ ] **Backend: Analytics Logic**
  - [ ] Update `GetBusinessOwnerDashboardStatsUseCase` untuk menghitung data *alert* tersebut.

## Fase 4: Workflow Completion
- [ ] **Frontend: Signed Document Viewer**
  - [ ] Tambahkan bagian "Signed Approval Document" di halaman detail agar BO bisa melihat hasil scan tanda tangannya yang sudah diunggah oleh PO.
- [ ] **End-to-End Test:** PM Rekomendasi -> BO Download PDF -> BO Tanda Tangan (Simulasi) -> PO Upload PDF -> Approver Validasi.

## Fase 5: Skripsi Prep
- [ ] **Skripsi Draft:** Tulis mengenai implementasi "Hybrid Governance" (Dokumentasi digital vs Tanda tangan fisik) dan cara sistem menjembatani keduanya melalui fitur ekspor PDF.
