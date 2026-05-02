# Dokumentasi API - Product Manager Workspace

Dokumen ini berisi panduan integrasi API khusus untuk dashboard dan alur persetujuan **Product Manager (PM)**. 

---

## Base URL
`{{BASE_URL}}/v1`

**Authentication:** 
Header: `Authorization: Bearer <TOKEN>`
**Target Role:** `product_manager`

---

## 1. PM Dashboard Stats (Metrics & SLA Alert)

Digunakan untuk menampilkan ringkasan performa portofolio produk dan peringatan keterlambatan review (SLA).

- **Method**: `GET`
- **Endpoint**: `/product-managers/dashboard-stats`

### Response (200 OK)
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "key_metrics": {
      "total_assessments": 12,
      "high_risk_products": 3
    },
    "status_summary": {
      "submitted": 5,
      "in_review": 4,
      "approved": 2,
      "rejected": 1
    },
    "risk_distribution": [
      { "risk": "low", "count": "5" },
      { "risk": "medium", "count": "4" },
      { "risk": "high", "count": "3" }
    ],
    "sla_alerts": [
      {
        "id": "uuid-assessment-stuck",
        "product_name": "Produk Bottleneck X",
        "updated_at": "2026-04-25T10:00:00Z",
        "days_stuck": 5
      }
    ]
  }
}
```

### 💡 Implementasi FE
- **Key Metrics Cards**: Render `total_assessments` dan `high_risk_products` di card paling atas.
- **Charts**: Gunakan `status_summary` untuk Pie Chart status, dan `risk_distribution` untuk Bar Chart risiko.
- **SLA Banner**: Jika `sla_alerts` tidak kosong, tampilkan daftar tabel/list produk yang butuh perhatian karena tertahan > 3 hari.

---

## 2. PM Queue (Antrean Keputusan)

Daftar seluruh produk yang masuk dalam pengelolaan PM.

- **Method**: `GET`
- **Endpoint**: `/product-managers/queue`
- **Query Params**: `page`, `limit`, `status` (opsional)

### 💡 Implementasi FE
- Tampilkan tabel dengan kolom: Nomor Assessment, Nama Produk, Kategori, Skor Akhir (Overall Score), dan Status.
- Filter: Sediakan dropdown filter berdasarkan `status` (misal: hanya melihat yang `submitted`).

---

## 3. Decision Workspace (Halaman Detail)

Halaman utama tempat PM mereview hasil penilaian domain spesialis dan mengambil keputusan.

- **Method**: `GET`
- **Endpoint**: `/product-managers/assessment/:id`

### 💡 Implementasi FE (Sangat Penting)
- **3-Column Comparison**: Gunakan data dari array `reviews` untuk menampilkan perbandingan antara Technical, Business, dan Legal (Skor dan Rekomendasi masing-masing).
- **Tab History**: Tampilkan data `comments` dan `audit_logs` di bagian bawah untuk melihat riwayat revisi dan perdebatan teknis antara PO dan Reviewer.

---

## 4. Submit Final Decision

Endpoint untuk menyimpan keputusan akhir PM.

- **Method**: `POST`
- **Endpoint**: `/product-managers/assessment/:id/decision`

### Request Body
```json
{
  "decision": "approve", // Enum: approve, reject, need_revision, approve_with_condition, hold
  "decision_note": "Disetujui untuk lanjut ke tahap pilot",
  "follow_up_action": "Pastikan integrasi API payment gateway diprioritaskan",
  "due_date": "2026-06-01" // Opsional, biasanya untuk need_revision
}
```

### 💡 Implementasi FE
- **Score Warning**: Jika `total_score` dari data detail `< 60`, tampilkan dialog konfirmasi tambahan saat klik Approve: *"Skor produk ini di bawah ambang batas (60). Apakah Anda yakin ingin tetap menyetujui?"*.
- **Decision Note**: Pastikan input ini wajib diisi (*required*) jika memilih `reject` atau `need_revision`.
- **Handling Hold**: Jika PM memilih `hold`, sistem akan menyimpan status namun tetap di tahap review untuk pembahasan lebih lanjut.

---

## 5. Export Hasil Assessment

Meskipun PM memiliki workspace sendiri, untuk kebutuhan ekspor PDF tetap menggunakan endpoint global:

- **Endpoint**: `GET /v1/product-assessments/:id/export-pdf`
- **Response**: Blob (PDF File)

*(Lihat dokumentasi API Business Owner untuk contoh kode JavaScript trigger download blob)*.
