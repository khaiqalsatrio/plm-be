# Planner: Audit Trail & Visual Highlighting (Technical)

## Deskripsi
Fitur untuk melacak histori perubahan dan memberikan indikator visual pada data yang diperbarui.

## Komponen Terkait
- **Frontend**: `AssessmentDetail.tsx` (Tab Jejak Audit & Updated Badge)
- **Backend**: `UpdateAssessmentUseCase` & `AssessmentAuditLog` Entity

## Kriteria Selesai
- [x] Menampilkan perbandingan nilai "Sebelum" dan "Sesudah" di tab histori.
- [x] Mendeteksi aksi `PRODUCT_UPDATED` untuk memberikan badge **"Updated"**.
- [x] Menggunakan pulse animation pada badge untuk menarik perhatian Reviewer.
- [x] Mencatat setiap perubahan field sensitif (deskripsi, objective, dll).
