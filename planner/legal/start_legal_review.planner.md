# Planner: Start Legal Review

## Overview
Fitur untuk menandai bahwa seorang Legal Reviewer telah mulai meninjau sebuah produk, mengubah status dari `NOT_STARTED` menjadi `IN_PROGRESS`.

## Backend Implementation (plm-be)
- **UseCase**: `StartLegalReviewUseCase`
- **Logic**:
  - Validasi keberadaan asesmen.
  - Update `legal_status` ke `IN_PROGRESS`.
  - Update `overall_status` ke `IN_REVIEW` jika sebelumnya `SUBMITTED`.
- **Endpoint**: `POST /v1/legal-reviews/:id/start`

## Frontend Implementation (plm-fe)
- **Component**: `AssessmentDetail.tsx`
- **Action**: Tombol "Start Review" (hanya muncul jika status `NOT_STARTED`).
- **Service**: `reviewService.startReview('legal', id)`

## Definition of Done
- [x] Status berubah di database saat tombol ditekan.
- [x] Audit log mencatat awal dimulainya tinjauan.
- [x] UI memperbarui tombol menjadi "Submit/Save Draft".
