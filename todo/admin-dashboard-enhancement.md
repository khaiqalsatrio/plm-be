# TODO: Peningkatan Dashboard Admin (Backend)

- [x] Evaluasi dokumen spesifikasi (SPEC) untuk memvalidasi kebutuhan filter rentang waktu.
- [x] Perbarui `DashboardService.getAdminDashboardData` untuk menerima argumen `period`.
- [x] Modifikasi query `productAssessmentRepository.count()` menggunakan `QueryBuilder` untuk mendukung filter berdasarkan `created_at`.
- [x] Pastikan penghitungan statis seperti Total User dan Total Produk tetap bersifat kumulatif.
- [x] Perbarui `DashboardController.getAdminDashboard` untuk menerima `Query('period')`.
- [x] Tambahkan dekorator `@ApiQuery` di Controller untuk memperbarui dokumentasi Swagger secara otomatis.
- [x] Verifikasi API berfungsi tanpa error pada berbagai input rentang waktu.
