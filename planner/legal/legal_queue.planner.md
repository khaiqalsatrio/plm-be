# Planner: Legal Queue System

## Overview
Implementasi sistem antrean untuk Legal Reviewer agar dapat melihat produk yang membutuhkan tinjauan hukum.

## Backend Implementation (plm-be)
- **UseCase**: `GetLegalQueueUseCase`
- **Logic**:
  - Filter `overall_status` IN (`SUBMITTED`, `IN_REVIEW`).
  - Filter `legal_status` IN (`NOT_STARTED`, `IN_PROGRESS`).
  - Mendukung paginasi dan pencarian berdasarkan nama produk.
- **Endpoint**: `GET /v1/legal-reviews/queue`

## Frontend Implementation (plm-fe)
- **Page**: `PendingReviews.tsx` (Filtered for Legal)
- **Service**: `reviewService.getQueue('legal')`
- **UI Components**:
  - Status badge khusus Legal.
  - Quick action untuk membuka detail asesmen.

## Definition of Done
- [x] Antrean hanya menampilkan produk yang relevan untuk Legal.
- [x] Paginasi berfungsi dengan benar.
- [x] Integrasi dengan role-based access control (RBAC).
