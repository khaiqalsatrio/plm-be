# Backend Todo - Assessment Collaboration (Comments)

Daftar tugas implementasi fitur Kolaborasi/Komentar sesuai SPEC PRD Poin 11.5.

## Backend Tasks
- [x] Definisikan entitas `AssessmentComment` dengan relasi yang tepat.
- [x] Buat `AssessmentCommentModule` dan registrasikan di `ProductAssessmentModule`.
- [x] Implementasi `CreateCommentUseCase` untuk menyimpan diskusi.
- [x] Implementasi `AssessmentCommentController` dengan RBAC guard.
- [x] Pastikan data user (actor) terikut dalam response list komentar.

## Frontend Tasks
- [x] Buat `commentService.ts` untuk menangani API request.
- [x] Implementasi UI Chat-like pada `AssessmentDetail.tsx`.
- [x] Hubungkan state `activeTab` agar memicu fetch data saat tab "Kolaborasi" dibuka.
- [x] Tambahkan feedback visual (toast) saat pengiriman komentar berhasil/gagal.
- [x] Pastikan auto-scroll ke pesan terbaru.
