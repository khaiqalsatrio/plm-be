# Backend Todo - Owner Dashboard Enhancement

Daftar tugas sinkronisasi dan perbaikan Dashboard Product Owner.

## Backend Tasks
- [x] Perbarui fungsi `getStatusCount` di `DashboardService` agar mendukung array status (operator IN).
- [x] Sinkronisasi metrik "Dalam Tinjauan" agar mencakup status `SUBMITTED`.
- [x] Ganti query `recentActivities` agar mengambil data dari `AssessmentAuditLog`.
- [x] Tambahkan join ke `Product` dan `Actor` pada query aktivitas dashboard.
- [x] Format response agar menyertakan `target_name` dan `actor_name`.

## Frontend Tasks
- [x] Update `PODashboard.tsx` untuk menampilkan data aktivitas yang lebih detail (Target & Actor).
- [x] Perbaiki pemetaan label status "submitted" menjadi "Menunggu Tinjauan" pada tabel daftar produk (`MyAssessment.tsx`).
- [x] Sinkronisasi gaya visual (badge color) di seluruh dashboard dan halaman daftar.
- [x] Pastikan sinkronisasi waktu real-time pada header dashboard.
