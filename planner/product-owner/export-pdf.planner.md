# Planner - Export Assessment PDF

## Fungsi
Menghasilkan dokumen PDF berisi rangkuman detail asesmen dan hasil review.

## Langkah-langkah
1.  **Data Gathering**: Ambil detail asesmen, produk, jawaban PO, dan seluruh review dari peninjau.
2.  **PDF Generation**: Gunakan `pdfkit` untuk merancang layout dokumen.
3.  **Header & Footer**: Tambahkan logo/judul PLM dan nomor halaman.
4.  **Content**: Masukkan ringkasan skor dan status akhir.
5.  **Stream Output**: Kirim file biner langsung ke client dengan header `application/pdf`.

## Endpoint
`GET /v1/product-assessments/:id/export-pdf`
