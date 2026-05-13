# Planner: Return Legal Review

## Overview
Fitur untuk mengembalikan asesmen ke Product Owner (PO) jika terdapat dokumen yang kurang atau butuh revisi mayor dari sisi hukum.

## Backend Implementation (plm-be)
- **UseCase**: `ReturnLegalReviewUseCase`
- **Logic**:
  - Update `legal_status` ke `NEED_REVISION`.
  - Update `overall_status` ke `REJECTED_BY_REVIEWER` atau `NEED_REVISION`.
  - Mencatat alasan pengembalian di audit log.
- **Endpoint**: `POST /v1/legal-reviews/:id/return`

## Frontend Implementation (plm-fe)
- **Component**: `AssessmentDetail.tsx`
- **Feature**: Modal "Kembalikan ke PO" dengan input alasan.

## Definition of Done
- [x] PO menerima notifikasi bahwa asesmen dikembalikan.
- [x] Asesmen dapat diedit kembali oleh PO.
- [x] Jejak alasan pengembalian terlihat di histori.
