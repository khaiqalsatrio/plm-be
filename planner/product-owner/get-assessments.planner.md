# Planner - Get My Assessments

## Fungsi
Mengambil daftar asesmen yang dimiliki oleh Product Owner yang sedang login.

## Langkah-langkah
1.  **Filter Owner**: Ambil asesmen dimana `owner_id` (di tabel Product) sama dengan ID user yang login.
2.  **Pagination**: Terapkan limit dan page.
3.  **Search & Sort**: Tambahkan pencarian berdasarkan nama produk dan urutkan berdasarkan update terbaru.
4.  **Join**: Join dengan tabel `Product` dan `BusinessUnit` untuk data tampilan.

## Endpoint
`GET /v1/product-assessments`
