# Backend Planner - Owner Dashboard Enhancement

Dokumen ini merangkum rencana sinkronisasi data dan peningkatan fungsionalitas Dashboard untuk Product Owner.

## Fokus Utama
1. **Akurasi Metrik**: Memastikan angka pada kartu statistik (Draf, Dalam Tinjauan, Disetujui) sesuai dengan kondisi riil di database.
2. **Konteks Aktivitas**: Mengubah log aktivitas global menjadi log aktivitas spesifik asesmen milik pengguna.
3. **User Experience**: Memberikan gambaran cepat yang informatif mengenai progres produk tanpa harus membuka halaman detail satu per satu.

## Peningkatan Logic (Backend)
- **Service**: `DashboardService`.
- **Method**: `getOwnerDashboardData`.
- **Perubahan**:
  - Menggabungkan status `SUBMITTED` dan `IN_REVIEW` ke dalam metrik "Dalam Tinjauan".
  - Mengalihkan sumber data `recentActivities` dari log sistem umum ke `AssessmentAuditLog`.
  - Melakukan join ke entitas `Product` untuk mendapatkan nama target aksi.

## Visualisasi (Frontend)
- Pemetaan ulang status label ("submitted" -> "Menunggu Tinjauan").
- Sinkronisasi warna dan ikon pada kartu Riwayat Aktivitas.
- Penambahan informasi Aktor pada setiap baris aktivitas di Dashboard.
