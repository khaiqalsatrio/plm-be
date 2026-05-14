# PRD - Business Owner Role & Digital-Hybrid Approval Workflow
## Modul dalam PLM Product Assessment

### 1. Ringkasan

**Nama Modul**: Persetujuan Manajerial Eksekutif (Business Owner)
**Produk Induk**: PLM Product Assessment  
**Versi**: 2.0 (Digital Transformation)
**Tanggal**: 14 Mei 2026  
**Status**: Disetujui & Diimplementasikan

---

### 2. Latar Belakang

Business Owner (BO) merupakan pemangku kepentingan tertinggi di tingkat unit bisnis yang bertanggung jawab atas arah strategis dan anggaran produk. Pada versi sebelumnya, peran BO sepenuhnya offline. 

Namun, sejalan dengan inisiatif transformasi digital, Business Owner kini **memiliki akses penuh ke Dashboard Digital eksklusif** (Business Owner Workspace). Meskipun demikian, untuk mematuhi kebijakan tata kelola dan audit korporat (*Corporate Governance*), pengesahan hukum final tetap mensyaratkan **tanda tangan fisik atau e-sign pada dokumen resmi** di luar sistem.

Oleh karena itu, interaksi BO dengan sistem menggunakan model **"Digital-Hybrid Approval"**: BO memberikan persetujuan niat (Intent) secara digital di sistem untuk mempercepat alur kerja, dilanjutkan dengan tanda tangan fisik untuk keabsahan hukum.

---

### 3. Tujuan

- Memberikan visibilitas real-time (*Executive View*) kepada Business Owner mengenai status portofolio produk di unit bisnisnya.
- Menyediakan mekanisme "Digital Strategic Approval" agar BO dapat menyetujui peluncuran produk secara langsung di sistem.
- Tetap memfasilitasi format laporan cetak (PDF) untuk kebutuhan tanda tangan basah/e-sign eksternal.
- Mencatat seluruh jejak audit (*Audit Trail*) secara transparan.

---

### 4. Peran Business Owner (Aktor Digital)

- **Status Sistem**: Memiliki akses login dan workspace khusus (Dashboard).
- **Tanggung Jawab**: Memantau portofolio, meninjau ringkasan eksekutif produk, dan memberikan "Persetujuan Strategis Digital".
- **Keterbatasan**: Tidak dapat mengubah detail penilaian teknis/bisnis/hukum; hanya berfokus pada hasil konsolidasi tingkat tinggi.

---

### 5. Alur Kerja (Digital-Hybrid Approval Workflow)

Alur kerja ini merupakan penyempurnaan dari **Tahap 4: Persetujuan Manajerial** pada `SPEC/plm_product_assessment_workflow.md`:

1. **Rekomendasi PM Masuk**: 
   Setelah Product Manager memberikan rekomendasi final di sistem, status produk menjadi `IN_REVIEW`. Sistem mengirimkan notifikasi real-time kepada Business Owner.
2. **Peninjauan Digital (Oleh BO)**: 
   BO membuka Dashboard, melihat "Antrean Persetujuan" (Queue), dan membuka Detail Asesmen. BO meninjau skor agregat, level risiko, dan rekomendasi PM di sistem.
3. **Persetujuan Strategis (Oleh BO)**: 
   BO menekan tombol **"Setujui Secara Strategis"** di sistem. Aksi ini terekam di database `assessment_approvals` dan `audit_logs` sebagai bukti *intent* digital. Status utama tetap `IN_REVIEW`.
4. **Cetak & Tanda Tangan (Hybrid)**: 
   Product Owner (PO) melihat bahwa BO sudah setuju secara digital. PO mengekspor laporan akhir (PDF) menggunakan tombol *Export* dan memberikannya kepada BO untuk ditandatangani secara hukum (Tanda tangan basah atau E-Sign).
5. **Digitalisasi Bukti (Oleh PO)**: 
   PO memindai dokumen fisik yang telah ditandatangani dan mengunggahnya ke sistem.
6. **Validasi Akhir (Oleh Approver)**:
   Peran `Approver` dalam sistem memverifikasi kesesuaian persetujuan digital BO dengan dokumen fisik yang diunggah, lalu melakukan klik *Approve* akhir (`POST /v1/approvers/assessment/{id}/validate`).

---

### 6. Dukungan Fitur Sistem untuk Business Owner

Sistem menyediakan antarmuka dan layanan khusus bagi Business Owner:

#### 6.1. Executive Dashboard
- Visualisasi metrik kunci (Distribusi Risiko, Tingkat Kelulusan, Status Portofolio) secara real-time.

#### 6.2. Portfolio Queue
- Tabel antrean asesmen yang mendukung pencarian (Debounced Search) dan filter berdasarkan Status dan Tingkat Risiko.

#### 6.3. Assessment Detail & Action
- Tampilan ringkasan tingkat tinggi (*Executive View*).
- Fitur ekspor laporan ke format PDF berstandar korporat yang memiliki *signature block*.
- Tombol **Setujui Secara Strategis** dan **Minta Peninjauan Ulang**.

#### 6.4. Real-time Notifications
- Sistem notifikasi *polling* cepat (5 detik) untuk memastikan BO tidak tertinggal informasi peluncuran produk.

---

### 7. Keselarasan dengan APIDOC

Alur kerja ini memadukan *endpoints* baru khusus BO dengan *endpoints* lama:

**Endpoints Khusus Business Owner:**
- `GET /v1/business-owners/dashboard-stats` : Mengambil metrik untuk Dashboard.
- `GET /v1/business-owners/queue` : Mengambil daftar portofolio/antrean.
- `GET /v1/business-owners/assessment/{id}` : Mengambil detail ringkasan eksekutif.
- `POST /v1/business-owners/assessment/{id}/approve` : Mencatat persetujuan/penolakan strategis secara digital.

**Endpoints Lanjutan (Sesuai APIDOC Utama):**
- `GET /v1/product-assessments/{id}/export-pdf` : Ekspor laporan.
- `POST /v1/product-assessments/{id}/attachments` : Unggah bukti dokumen fisik.
- `POST /v1/approvers/assessment/{id}/validate` : Validasi akhir sistem.

---

### 8. Acceptance Criteria

- BO dapat login dan melihat Dashboard yang berisi metrik akurat.
- BO dapat memberikan persetujuan strategis secara digital yang akan tercatat di log audit.
- Setelah persetujuan digital diberikan, sistem menampilkan indikator visual "Telah Disetujui Secara Strategis".
- PO masih diwajibkan mengunggah file PDF yang ditandatangani BO ke dalam sistem untuk menyelesaikan siklus asesmen produk.
