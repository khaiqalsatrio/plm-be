# PRD - Approver Workspace
## Modul dalam PLM Product Assessment

### 1. Ringkasan

**Nama Modul**: Approver Workspace  
**Produk Induk**: PLM Product Assessment  
**Versi**: 1.1 (Penyelarasan Digital-Hybrid & APIDOC)  
**Tanggal**: 14 Mei 2026  
**Status**: Disetujui

---

### 2. Latar Belakang

Setelah proses review dari berbagai domain (Technical, Business, Legal) selesai dan mendapatkan rekomendasi dari Product Manager, alur kerja memasuki tahap "Digital-Hybrid Approval" oleh Business Owner (BO). BO memberikan persetujuan strategis secara digital di sistem, dilanjutkan dengan pemberian tanda tangan fisik pada dokumen resmi.

Sistem memerlukan satu langkah validasi akhir secara digital. Peran **Approver** diperlukan sebagai otoritas sistem yang menjamin bahwa seluruh prosedur tata kelola telah dipenuhi (Persetujuan Digital BO + Tanda Tangan Fisik BO) sebelum sebuah produk secara resmi mendapatkan status "Approved" di sistem PLM.

Approver berfungsi sebagai verifikator akhir yang menjembatani antara bukti fisik dan bukti digital dengan status final di database.

---

### 3. Tujuan

Menyediakan workspace yang memungkinkan Approver untuk:
- Memvalidasi kesesuaian antara Persetujuan Digital (Digital Intent) Business Owner di sistem dengan kelengkapan dokumen fisik yang telah ditandatangani.
- Meninjau skor detail dan hasil penilaian dari seluruh domain review untuk memastikan konsistensi data.
- Memberikan status final (Approved/Rejected) pada sistem guna menutup siklus assessment.
- Menjamin akuntabilitas dan kepatuhan (compliance) sistem terhadap standar perusahaan.

---

### 4. Problem Statement

Tanpa role Approver:
- **Risiko Ketidaksesuaian**: Produk bisa berstatus Approved di sistem tanpa adanya verifikasi silang antara persetujuan digital dan bukti tanda tangan fisik dari pimpinan.
- **Kurangnya Kontrol Kualitas**: Tidak ada pihak independen di akhir proses yang memeriksa kembali validitas dokumen sebelum data dikunci.
- **Audit Trail yang Lemah**: Sulit melacak siapa yang bertanggung jawab melakukan "pencet tombol" final di sistem.

---

### 5. Sasaran Bisnis

- **Data Integrity**: Memastikan status digital 100% sinkron dengan otorisasi manajerial offline.
- **Risk Mitigation**: Memberikan lapisan pertahanan terakhir terhadap potensi kesalahan input atau manipulasi data.
- **Enterprise Governance**: Memenuhi standar audit operasional perusahaan dalam peluncuran produk baru.

---

### 6. Pengguna Utama

- **Compliance Officer**
- **Head of Operations / Product Governance**
- **Designated Enterprise Approver**

---

### 7. Peran Approver dalam Sistem

Approver bertanggung jawab untuk:
- Menilai apakah dokumen fisik yang diunggah PO sudah sah dan selaras dengan Rekam Persetujuan Digital (Assessment Approval log) yang diberikan oleh BO.
- Memeriksa kesesuaian antara hasil review di sistem dengan kebijakan perusahaan.
- Memberikan validasi final: **System Approve** atau **System Reject**.
- Menutup periode assessment sehingga data tidak dapat diubah kembali.

---

### 8. Scope Fitur untuk Approver

#### Dalam Scope
- **Verification Queue**: Antrean assessment yang statusnya sudah mencapai "Waiting for Final Validation" (Endpoint: `GET /v1/approvers/queue`).
- **Digital & Physical Evidence Viewer**: Fitur untuk melihat riwayat Persetujuan Digital BO serta mengunduh lampiran dokumen fisik hasil tanda tangan.
- **Full Assessment Review**: Akses untuk melihat skor detail, jawaban kriteria, dan catatan dari semua reviewer (Tech, Bus, Legal).
- **Final Validation Panel**: Tombol aksi untuk Approve/Reject di level sistem beserta kolom catatan validasi (Endpoint: `POST /v1/approvers/assessment/{id}/validate`).
- **Audit History**: Melihat kronologi proses dari awal (PO Submit) hingga tahap akhir.

#### Di luar Scope
- Mengubah skor atau jawaban yang sudah di-input oleh reviewer (Read-Only).
- Melakukan ekspor dokumen (dilakukan oleh PO).
- Melakukan tanda tangan fisik (dilakukan oleh BO).

---

### 9. User Story

#### Verifikasi & Validasi
- Sebagai Approver, saya ingin melihat antrean produk yang sudah ditandatangani BO agar saya bisa melakukan validasi sistem tepat waktu.
- Sebagai Approver, saya ingin melihat indikator "Digital Approval" dari BO dan membandingkannya dengan file PDF yang diunggah PO.
- Sebagai Approver, saya ingin melihat detail skor teknis dan legal untuk memastikan tidak ada risiko "High/Critical" yang terlewatkan.

#### Keputusan Sistem
- Sebagai Approver, saya ingin memberikan status "System Approved" agar produk masuk ke tahap lifecycle berikutnya (misal: Development atau Launch).
- Sebagai Approver, saya ingin memberikan status "Reject" jika dokumen yang diunggah tidak sesuai atau ada kecacatan formal pada proses review.

---

### 10. Keselarasan dengan APIDOC & SPEC

Alur kerja ini mematuhi spesifikasi di `APIDOC/PLM_ASSESSMENT.md` dan `SPEC/plm_product_assessment_workflow.md` (Tahap 5):

**Flow 1: Final System Validation**
1. Approver mengakses `GET /v1/approvers/queue` untuk melihat antrean validasi.
2. Approver membuka detail asesmen dan memverifikasi indikator digital BO.
3. Approver memeriksa lampiran fisik: "Signed Assessment Document".
4. Approver mengisi "Validation Note" dan menekan tombol System Approve yang memicu `POST /v1/approvers/assessment/{id}/validate`.
5. Status `overall_status` pada `ProductAssessment` berubah menjadi `approved`.

**Flow 2: Penolakan Validasi**
1. Jika dokumen tanda tangan BO salah upload atau tidak sesuai dengan keputusan digital BO, Approver memilih System Reject / Return.
2. Approver memberikan instruksi revisi dokumen di catatan.
3. Status kembali ke `need_revision` atau tetap di `in_review` tergantung kebijakan operasional.

---

### 11. Functional Requirements

- **APP-001**: Sistem hanya mengizinkan role `approver` untuk mengubah `overall_status` menjadi `approved` di tahap akhir ini.
- **APP-002**: Sistem harus mewajibkan adanya (1) Jejak Persetujuan Digital BO dan (2) Unggahan dokumen fisik oleh PO, sebelum aksi `Approve` dapat dijalankan.
- **APP-003**: Approver memiliki hak akses baca (*Read-Only*) terhadap seluruh data asesmen.
- **APP-004**: Setiap aksi Approver harus mencatat `approver_id` dan `approved_at` pada entitas `ProductAssessment`.

---

### 12. Aturan Bisnis (Business Rules)

1. `Approver` adalah role mandiri yang terpisah dari Admin, Reviewer, dan Business Owner.
2. Approver tidak dapat memberikan keputusan `Approve` jika lampiran dokumen tanda tangan fisik belum ada di sistem.
3. Setelah Approver menekan `Approve`, assessment dianggap **Lolos (Final)** dan tidak dapat diedit kembali oleh siapapun.

---

### 13. Acceptance Criteria

- Approver dapat mengakses antrean tugas via `/v1/approvers/queue`.
- Approver dapat melihat bukti digital BO dan mengunduh file lampiran tanda tangan fisik.
- Status `overall_status` terupdate menjadi `approved` melalui endpoint `/v1/approvers/assessment/{id}/validate`.
- Role lain tidak dapat melakukan aksi final approval ini.
