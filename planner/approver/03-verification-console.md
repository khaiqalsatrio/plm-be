# Planner: Approver Verification Console & Final Validation

## Deskripsi Fitur
Halaman detail asesmen di mana Approver dapat melihat riwayat persetujuan digital Business Owner, memeriksa dokumen fisik (PDF) yang diunggah, dan memberikan validasi final (Approve/Reject) untuk menutup siklus asesmen.

## Endpoint Backend
- **Endpoint Detail**: `GET /v1/approvers/assessment/:id`
- **Endpoint Validasi**: `POST /v1/approvers/assessment/:id/validate`
- **Use Case**: 
  - `GetApproverAssessmentDetailUseCase`
  - `SubmitFinalValidationUseCase`
- **Tugas Utama**: 
  - Menampilkan seluruh nilai dan review tiap domain (Tech, Legal, Business).
  - Memperbarui `overall_status` ke `APPROVED` atau `REJECTED/NEED_REVISION`.
  - Mengunci entitas dan merekam `approver_id` untuk keperluan Audit Trail (APP-004).

## Komponen Frontend
- **Path**: `src/pages/Approver/VerificationConsole.tsx`
- **Service**: 
  - `approverService.getAssessmentDetail()`
  - `approverService.submitValidation()`
- **Fitur Utama**:
  - Modal konfirmasi validasi dengan opsi Catatan Validasi (Validation Note).
  - Peninjau PDF bawaan.
  - Komparator Bukti Digital vs Dokumen Fisik.

## Status Implementasi
- [x] Backend Endpoint Detail & Validate
- [x] Keamanan Guard & Hak Akses
- [x] Frontend Detail View
- [x] Fungsionalitas Tombol Validasi (Approve/Reject)
