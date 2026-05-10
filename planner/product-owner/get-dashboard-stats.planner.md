# Planner - Get PO Dashboard Stats

## Fungsi
Mengambil statistik jumlah asesmen berdasarkan status untuk ditampilkan di dashboard PO.

## Langkah-langkah
1.  **Count by Status**: Hitung jumlah asesmen per `overall_status`.
2.  **Filter Owner**: Pastikan hanya menghitung asesmen milik PO yang sedang login.
3.  **Response Format**: Kembalikan objek berisi jumlah draft, submitted, in_review, approved, dan rejected.

## Endpoint
`GET /v1/dashboard/owner`
