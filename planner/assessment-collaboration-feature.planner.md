# Backend Planner - Assessment Collaboration (Comments)

Dokumen ini merangkum rencana arsitektur dan implementasi fitur Kolaborasi/Komentar pada modul Product Assessment sesuai SPEC PRD Poin 11.5.

## Fokus Utama
1. **Komunikasi Real-time**: Memungkinkan Product Owner, Reviewer, dan Approver berdiskusi langsung pada konteks asesmen tertentu.
2. **Persistensi Data**: Menyimpan seluruh riwayat diskusi di database untuk audit dan referensi di masa depan.
3. **Role-Based Access**: Memastikan hanya pengguna yang terlibat dalam asesmen yang dapat melihat dan mengirim komentar.

## Struktur Modul
- **Module**: `AssessmentCommentModule` (Terdaftar di `ProductAssessmentModule`).
- **Entity**: `AssessmentComment` (Relasi ManyToOne ke `ProductAssessment` dan `User`).
- **Controller**: `AssessmentCommentController` (Endpoint: `/product-assessments/:id/comments`).
- **UseCase**:
  - `CreateCommentUseCase`: Menangani penyimpanan komentar baru.
  - `FindCommentsUseCase`: Mengambil seluruh riwayat diskusi per asesmen.

## Alur Integrasi
- **Frontend**: Menggunakan `commentService.ts` untuk komunikasi API.
- **UI/UX**: Chat-like interface pada tab "Kolaborasi" di halaman detail asesmen.
- **Backend**: Validasi akses user terhadap asesmen sebelum mengizinkan pengiriman komentar.
