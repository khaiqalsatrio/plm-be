# Dokumentasi API - Business Owner Workspace

Dokumen ini berisi panduan integrasi API khusus untuk tampilan/dashboard **Business Owner (BO)**. Panduan ini mencakup endpoint yang digunakan, struktur *request/response*, serta saran implementasi untuk tim Frontend.

---

## Base URL
Semua endpoint di bawah menggunakan base URL:
`{{BASE_URL}}/v1`

**Authentication:** 
Semua endpoint mewajibkan *header* `Authorization: Bearer <T0KEN>` yang valid.
**Target Role:** `business_owner`

---

## 1. Dashboard Statistics & Strategic Alerts

Endpoint ini digunakan untuk memuat data ringkasan di halaman utama dashboard Business Owner, termasuk peringatan strategis untuk produk yang tertahan.

- **Method**: `GET`
- **Endpoint**: `/business-owners/dashboard-stats`

### Response (200 OK)
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "total_products": 15,
    "status_summary": [
      {
        "status": "in_review",
        "count": "5"
      },
      {
        "status": "submitted",
        "count": "10"
      }
    ],
    "risk_distribution": [
      {
        "risk": "High",
        "count": "2"
      },
      {
        "risk": "Medium",
        "count": "13"
      }
    ],
    "strategic_alerts": [
      {
        "id": "uuid-assessment-srtring",
        "product_name": "Nama Produk X",
        "status": "in_review",
        "updated_at": "2026-04-20T10:00:00Z",
        "days_stuck": 12
      }
    ]
  }
}
```

### 💡 Saran Implementasi (Frontend)
- **Komponen UI**: Gunakan untuk menampilkan `Cards` statistik utama (Total Produk, Total High Risk). Chart/Pie Chart bisa menggunakan array dari `status_summary` dan `risk_distribution`.
- **Alert Table**: Jika array `strategic_alerts` memiliki panjang `> 0`, tampilkan *banner/warning table* di atas bagian portofolio biasa karena produk ini macet selama lebih dari 7 hari di proses review.

---

## 2. Portfolio Monitoring (Antrean Assessment)

Endpoint ini digunakan untuk memuat daftar seluruh assessment yang berada di dalam Business Unit dari Business Owner tersebut (mengabaikan mode DRAFT).

- **Method**: `GET`
- **Endpoint**: `/business-owners/queue`
- **Query Parameters**:
  - `page` (opsional, default: 1)
  - `limit` (opsional, default: 10)

### Response (200 OK)
```json
{
  "success": true,
  "message": "Success",
  "data": [
    {
      "id": "uuid-assessment-1",
      "assessment_no": "ASM/2026/001",
      "overall_status": "in_review",
      "overall_risk_level": "Medium",
      "submitted_at": "2026-05-01T10:00:00Z",
      "product": {
        "id": "uuid-product-1",
        "product_name": "Aplikasi Bisnis A",
        "category": { "name": "Software" },
        "business_unit": { "name": "Divisi IT" }
      }
      // ... field assessment lainnya
    }
  ],
  "meta": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "total_page": 5
  }
}
```

### 💡 Saran Implementasi (Frontend)
- **Komponen UI**: Render tabel data.
- **Paginasi**: Gunakan `meta.page`, `meta.limit`, dan `meta.total_page` untuk menghandle komponen paginasi di *bottom* table.
- **Navigasi**: Saat *row* tabel di-klik, arahkan (redirect) pengguna ke halaman detail `/business-owner/assessment/:id`.

---

## 3. Executive Review & Detail Assessment

Tampilan ini adalah halaman utama saat BO ingin meninjau ulang kelayakan produk (Read-Only) sebelum melakukan *Export PDF*. Endpoint ini sudah mencakup data relasional secara lengkap.

- **Method**: `GET`
- **Endpoint**: `/business-owners/assessment/:id`
- **Path Parameter**: 
  - `id` (UUID dari Assessment)

### Response (200 OK)
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "id": "uuid-assessment",
    "overall_status": "submitted",
    "technical_score": 85.5,
    "business_score": 90.0,
    "legal_score": 80.0,
    "total_score": 85.16,
    "recommendation": "Recommended",
    "product": { ... },
    "reviews": [
      {
        "domain": "technical",
        "status": "completed",
        "reviewer": { "name": "Joni Teknis" }
      }
    ],
    "approvals": [
      {
        "status": "pending",
        "approver": { "name": "Pak Manajer" }
      }
    ],
    "attachments": [
      {
        "file_name": "dokumen.pdf",
        "file_url": "https://minio.server/... "
      }
    ],
    "comments": [
      {
        "content": "Mohon perbaiki bagian arsitektur",
        "created_at": "...",
        "user": { "name": "Joni Teknis", "role": "technical_reviewer" }
      }
    ],
    "audit_logs": [
      {
        "action_type": "update",
        "note": "Status changed to in_review",
        "created_at": "..."
      }
    ]
  }
}
```

### 💡 Saran Implementasi (Frontend)
- **Komponen Rekomendasi**: Tampilkan dengan tegas rekomendasi akhir (misal: "Recommended", "Not Recommended") berdasarkan `recommendation` dan `total_score`.
- **Audit & Diskusi**: Buat tab/seksi "Riwayat Diskusi" menggunakan data `comments` dan "Riwayat Aktivitas" menggunakan data `audit_logs` agar BO tahu histori pembahasan di balik layar.
- **Peringatan Akses**: Jika BO mencoba membuka id assessment dari Business Unit lain, API ini akan melempar error `403 Forbidden`. Tangkap *error* ini di Frontend dan arahkan pengguna kembali ke Dashboard dengan pesan *toast*.

---

## 4. Export Laporan (Tanda Tangan Fisik)

Setelah mereview detail data di atas, BO harus bisa melakukan *Export* PDF untuk ditandatangani.

- **Method**: `GET`
- **Endpoint**: `/product-assessments/:id/export-pdf`
- **Path Parameter**: 
  - `id` (UUID dari Assessment)

*(Perhatikan endpoint ini ada di sub-path `/product-assessments/`, bukan `/business-owners/`)*

### Response Type
- `application/pdf`
- Bukan format JSON. File ini akan terunduh otomatis (bentuk *Blob Stream* / File).

### 💡 Saran Implementasi (Frontend)
- Karena endpoint ini mengembalikan blob, gunakan trik standar frontend untuk memicu *File Download*:
```javascript
const handleDownloadPDF = async (id) => {
  try {
    const response = await api.get(`/v1/product-assessments/${id}/export-pdf`, {
      responseType: 'blob' 
    });
    
    // Bikin link & triger click download
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `assessment-${id.substring(0,8)}.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    // Tangani error, misal jika format gagal atau belum diizinkan
    toast.error("Gagal mengunduh dokumen PDF.");
  }
};
```
- Buat sebuah tombol **"Unduh Dokumen untuk Tanda Tangan"** yang besar dan diletakkan di bagian atas halaman Eksekutif Review.
