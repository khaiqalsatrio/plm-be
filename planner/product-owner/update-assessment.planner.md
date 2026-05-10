# Planner - Update Assessment

## Fungsi
Memperbarui informasi dasar asesmen/produk yang masih dalam tahap draft atau butuh revisi.

## Langkah-langkah
1.  **Validasi**: Cek status asesmen (hanya `DRAFT` atau `NEED_REVISION`).
2.  **Kepemilikan**: Pastikan user yang mengedit adalah owner dari asesmen tersebut.
3.  **Update Product**: Perbarui informasi meta produk di tabel `Product`.
4.  **Update Assessment**: Perbarui field terkait di `ProductAssessment`.
5.  **Audit Log**: Catat aksi `UPDATE`.

## Endpoint
`PUT /v1/product-assessments/:id`
