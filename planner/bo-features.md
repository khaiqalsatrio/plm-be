# Planner: Business Owner Workspace (Managerial Review & Export)

Dokumen ini merangkum rencana implementasi fitur untuk role Business Owner (BO). Fokus utama role ini adalah pengawasan portofolio unit bisnis dan penyediaan dokumen fisik untuk tanda tangan manajerial.

## 1. Export Assessment to PDF
**Tujuan:** Menyediakan dokumen formal hasil penilaian yang bisa dicetak dan ditandatangani secara fisik oleh BO.

### Konsep Teknis
- **Library:** Menggunakan `pdfkit` yang sudah ada di `package.json`.
- **Content:** PDF harus mencakup:
    - Header (Nama Produk, Tanggal, No. Assessment).
    - Skor Akhir & Risk Level (Summary).
    - Ringkasan masukan dari Reviewer Teknis, Bisnis, dan Legal.
    - Pernyataan Rekomendasi Final dari Product Manager (PM).
    - Slot tanda tangan untuk Business Owner di bagian bawah.
- **Endpoint:** `GET /v1/business-owners/assessment/:id/export` yang mengembalikan stream PDF.

## 2. Executive Assessment Review (Read-Only)
**Tujuan:** Memberikan tampilan ringkas namun padat informasi bagi petinggi bisnis.

### Konsep Teknis
- **UI Design:** Halaman detail khusus BO yang bersifat *read-only*. 
- **Highlight:** Menampilkan **PM Recommendation Statement** secara mencolok di bagian atas.
- **Visibility:** Menampilkan riwayat diskusi/komentar agar BO tahu konteks di balik sebuah skor.

## 3. BU Health Summary (Dashboard Alert)
**Tujuan:** Memungkinkan BO mengidentifikasi masalah strategis secara cepat.

### Konsep Teknis
- **Strategic Alert:** Menambahkan widget di dashboard yang mendeteksi:
    - Produk dengan status `Critical Risk`.
    - Produk yang sudah "diam" di tahap review lebih dari X hari (Stuck Assessment).
- **Filtering:** Memastikan semua data yang muncul di dashboard tetap terfilter berdasarkan `business_unit_id` milik BO.

## 4. Alur Upload Tanda Tangan Fisik
**Tujuan:** Melengkapi siklus "Hybrid Digital-Fisik" sesuai SPEC.

### Konsep Teknis
- **Attachment Type:** Menambahkan kategori dokumen baru: `SIGNED_APPROVAL_DOC`.
- **Workflow:** Setelah BO tanda tangan di kertas, PO mengunggah foto/scan dokumen tersebut. Sistem akan menampilkan dokumen ini di workspace BO sebagai bukti proses manajerial telah selesai.
