# Backend Planner - Assessment Audit Trail

Dokumen ini merangkum rencana implementasi sistem pelacakan perubahan (Audit Trail) untuk modul Product Assessment sesuai SPEC PRD Poin 17.

## Fokus Utama
1. **Compliance**: Memenuhi standar audit dengan mencatat setiap perubahan status dan aksi kritikal.
2. **Transparansi**: Menampilkan riwayat "Siapa, Melakukan Apa, Kapan, dan Apa yang Berubah".
3. **Data Integrity**: Mencatat nilai lama (old value) dan nilai baru (new value) untuk perbandingan.

## Struktur Modul
- **Entity**: `AssessmentAuditLog` (Mencatat ID asesmen, Tipe Aksi, Nilai Lama, Nilai Baru, dan Aktor).
- **Relasi**: ManyToOne ke `ProductAssessment` dan `User` (Actor).
- **Integrasi UseCase**:
  - `CreateAssessmentUseCase`: Mencatat aksi 'CREATE'.
  - `SubmitAssessmentUseCase`: Mencatat aksi 'SUBMIT' dan perubahan status.
  - `SaveReviewUseCase`: Mencatat setiap penyerahan review dari tim teknis/bisnis/hukum.

## Visualisasi (Frontend)
- Tab "Jejak Audit" di halaman detail asesmen.
- Tampilan berbasis **Timeline** dengan pengurutan terbaru di atas (Descending).
- Indikator warna berdasarkan jenis aksi untuk kemudahan pemindaian informasi.
