# Planner - Duplicate Assessment

## Fungsi
Menduplikasi asesmen yang sudah ada ke asesmen baru agar PO tidak perlu mengisi dari nol.

## Langkah-langkah
1.  **Fetch Original**: Ambil data asesmen asli beserta produk dan jawabannya.
2.  **Clone Product**: Buat entitas produk baru (dengan nama baru jika disediakan).
3.  **Clone Assessment**: Buat entitas asesmen baru berstatus `DRAFT`.
4.  **Clone Responses**: Salin semua jawaban kuesioner dari asesmen asli ke asesmen baru.
5.  **Audit Log**: Catat aksi duplikasi.

## Endpoint
`POST /v1/product-assessments/duplicate`
