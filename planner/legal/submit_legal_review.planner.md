# Planner: Submit Legal Review & Hard Blocker

## Overview
Proses finalisasi penilaian hukum dengan validasi kepatuhan ketat (Hard Blocker) sesuai PRD.

## Backend Implementation (plm-be)
- **UseCase**: `SubmitLegalReviewUseCase`
- **Business Rule (PRD 15.2)**:
  - Jika `Regulatory Compliance` (LEGAL-COMP) skor <= 20, **rekomendasi PASS dilarang**.
  - Kalkulasi skor rata-rata dari 5 pilar kriteria.
- **Status Change**: `legal_status` -> `REVIEWED`.
- **Endpoint**: `POST /v1/legal-reviews/:id/submit`

## Frontend Implementation (plm-fe)
- **Component**: `LegalReviewForm.tsx`
- **Validation**: Tampilan peringatan visual jika terdeteksi Hard Blocker.
- **5 Pillars**: Form mencakup Regulatory, Privacy, Contract, License, dan Risk.

## Definition of Done
- [x] Sistem menolak submission jika aturan Hard Blocker dilanggar.
* [x] Skor akhir terhitung secara otomatis.
* [x] Audit log mencatat hasil akhir review.
