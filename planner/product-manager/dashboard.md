# Planner: Product Manager Dashboard

## Deskripsi
Pusat kendali utama bagi Manajer Produk untuk memantau kesehatan portofolio produk secara real-time. Dashboard ini mengagregasi data dari berbagai tahap asesmen dan memberikan peringatan dini terhadap hambatan proses.

## Fitur Utama
- **Metrik Utama (KPI)**: Menampilkan total asesmen aktif dan jumlah produk berisiko tinggi.
- **Grafik Status Portofolio**: Visualisasi dinamis distribusi status produk (Draft, Dalam Tinjauan, Disetujui, Ditolak).
- **SLA Alert System**: Deteksi otomatis produk yang tertahan di tahap tinjauan lebih dari 3 hari.
- **Real-Time Sync**: Sinkronisasi data otomatis setiap 5 detik menggunakan polling cerdas.
- **Timeline Filter**: Penyaringan data berdasarkan rentang waktu (Bulan Ini, Tahun Ini, Semua Waktu, Rentang Kustom).

## Implementasi Teknis
- **Frontend**: `src/pages/ProductManager/Dashboard.tsx`
- **Backend Use Case**: `GetProductManagerDashboardStatsUseCase`
- **Endpoint API**: `GET /api/v1/product-managers/dashboard-stats`
- **Isolasi Data**: Menggunakan filter `product_manager_id` yang ditarik dari JWT.

## Status: 100% Selesai
