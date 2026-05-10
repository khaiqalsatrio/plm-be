# Planner: API Admin Dashboard Aggregator

## 1. Tujuan
Menyediakan sebuah endpoint tunggal (aggregator) yang mengembalikan data ringkasan untuk keperluan halaman Dashboard Admin di frontend. Dengan pendekatan ini, frontend hanya perlu melakukan satu kali pemanggilan API untuk memuat seluruh metrik dan grafik.

## 2. Struktur Data yang Diharapkan (Response Payload)
Berdasarkan kebutuhan fitur Admin, endpoint ini akan mengembalikan struktur JSON seperti berikut:

```json
{
  "status": true,
  "message": "Dashboard data retrieved successfully",
  "data": {
    "metrics": {
      "totalUsers": 150,
      "totalTemplates": 12,
      "activeTemplates": 8,
      "totalAssessments": 45
    },
    "recentActivities": [
      // Array of 5 latest AuditLog entities
    ],
    "assessmentsByStatus": {
      "draft": 10,
      "in_review": 20,
      "approved": 10,
      "rejected": 5
    }
  }
}
```

## 3. Komponen yang Akan Dibuat / Dimodifikasi

### A. Modul Baru: `DashboardModule`
Karena dashboard bersifat agregasi lintas entitas (User, Template, AuditLog, dll), lebih rapi jika dibuatkan modul khusus, yaitu `dashboard.module.ts`. Modul ini akan mengimpor repository dari entitas lain yang dibutuhkan.

### B. Controller: `AdminDashboardController`
- **Route:** `GET /admin/dashboard`
- **Guards:** `@UseGuards(JwtAuthGuard, RolesGuard)` dengan decorator `@Roles('Super Admin', 'Admin')` untuk memastikan hanya Admin yang bisa mengaksesnya.

### C. Service: `AdminDashboardService`
Service ini akan melakukan *Dependency Injection (DI)* terhadap beberapa repository:
1.  `UserRepository`: Menghitung total pengguna.
2.  `AssessmentTemplateRepository`: Menghitung total template dan template aktif.
3.  `AuditLogRepository`: Mengambil 5 aktivitas terbaru.
4.  `ProductAssessmentRepository` (jika sudah tersedia): Mengambil statistik status penilaian.

Metode yang digunakan adalah menjalankan `Promise.all()` untuk mengeksekusi semua query secara paralel guna menjaga *response time* tetap cepat.

## 4. Keamanan & Performa
- Data yang ditarik untuk `recentActivities` harus dibatasi (contoh: `take: 5` atau `take: 10`) dan diurutkan berdasarkan `created_at DESC`.
- Endpoint ini harus dikunci hanya untuk role Admin untuk mencegah kebocoran data metrik sistem ke pengguna biasa.
