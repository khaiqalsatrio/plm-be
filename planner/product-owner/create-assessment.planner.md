# Planner - Create Assessment (Draft)

## Fungsi
Membuat draft asesmen produk baru beserta entitas produknya.

## Langkah-langkah
1.  **DTO**: Gunakan `CreateProductAssessmentDto`.
2.  **Product Entity**: Cek apakah produk sudah ada, jika belum buat entitas `Product` baru.
3.  **Assessment Entity**: Buat entitas `ProductAssessment` dengan status `DRAFT`.
4.  **Nomor Asesmen**: Generate nomor unik otomatis (format: PA-YYYYMMDD-XXX).
5.  **Audit Log**: Catat aksi `CREATE` di tabel audit log.

## Endpoint
`POST /v1/product-assessments`
