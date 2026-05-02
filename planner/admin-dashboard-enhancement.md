# Planner: Peningkatan Dashboard Admin (Backend)

## 1. Latar Belakang & Tujuan
Berdasarkan dokumen PRD Product Manager dan kebutuhan operasional Admin, diperlukan fitur pemfilteran data metrik berdasarkan rentang waktu tertentu. Hal ini sangat penting untuk analisis tren, pemantauan KPI, dan evaluasi kinerja sistem dalam rentang waktu yang spesifik (harian, mingguan, bulanan, tahunan).

## 2. Fitur yang Diimplementasikan
- **Dukungan Parameter Rentang Waktu (Period)**: Menambahkan kemampuan API dashboard untuk menerima dan memproses rentang waktu yang diminta oleh frontend.

## 3. Komponen yang Terpengaruh
- **DashboardController (`src/modules/dashboard/dashboard.controller.ts`)**: 
  - Menambahkan parameter query `?period=...`.
  - Menambahkan anotasi `@ApiQuery` untuk dokumentasi otomatis di Swagger.
- **DashboardService (`src/modules/dashboard/usecases/dashboard.service.ts`)**:
  - Menghitung rentang waktu berdasarkan input (today, week, month, year, all).
  - Menerapkan filter logika tanggal pada perhitungan total asesmen dan sebaran status asesmen.
  - Mempertahankan metrik akumulatif untuk jumlah pengguna, jumlah template, dan jumlah produk.

## 4. Alur Data (Data Flow)
1. Klien (Frontend) mengirimkan request GET ke endpoint `/v1/dashboard/admin?period=<nilai>`.
2. Controller menangkap parameter `period` dan mengirimkannya ke `DashboardService.getAdminDashboardData`.
3. Service menentukan `startDate` dari tanggal saat ini dikurangi durasi yang dipilih.
4. Service menjalankan query `COUNT` menggunakan QueryBuilder untuk status dan total asesmen, dengan filter `created_at >= startDate`.
5. Service mengembalikan objek agregasi metrik ke Controller, lalu dikirim ke Klien sebagai respons 200 OK.
