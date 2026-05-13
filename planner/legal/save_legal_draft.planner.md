# Planner: Save Legal Review Draft

## Overview
Fitur untuk menyimpan progres penilaian hukum tanpa mengirimkan hasil akhir, memungkinkan reviewer melanjutkan pekerjaan nanti.

## Backend Implementation (plm-be)
- **UseCase**: `SaveLegalReviewUseCase`
- **Logic**:
  - Menyimpan jawaban per kriteria ke `assessment_responses`.
  - Mencatat aksi `SAVE_DRAFT` di audit log.
  - Memastikan data lama di-update (upsert).
- **Endpoint**: `POST /v1/legal-reviews/:id/save`

## Frontend Implementation (plm-fe)
- **Component**: `LegalReviewForm.tsx`
- **Feature**: Tombol "Simpan Draft".
- **Real-time Sync**: Memuat data awal dari database saat form dibuka (`initialData`).

## Definition of Done
- [x] Progres tersimpan meskipun browser ditutup.
- [x] Nilai skor dan catatan per kriteria terekam dengan benar.
- [x] Muncul notifikasi sukses saat berhasil simpan.
