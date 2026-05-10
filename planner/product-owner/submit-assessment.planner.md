# Planner - Submit Assessment

## Fungsi
Mengajukan asesmen yang sudah lengkap ke tahap peninjauan (Review).

## Langkah-langkah
1.  **Validasi Data**: Pastikan kolom wajib produk dan kuesioner sudah terisi.
2.  **Ubah Status**: Ubah status `overall_status` menjadi `SUBMITTED`.
3.  **Timestamp**: Isi field `submitted_at` dengan waktu saat ini.
4.  **Audit Log**: Catat aksi `SUBMIT`.

## Endpoint
`POST /v1/product-assessments/:id/submit`
