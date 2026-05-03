# API Documentation: Product Manager (PM) Workspace

Dokumen ini berisi spesifikasi API untuk fitur tambahan pada **Product Manager Workspace**, mencakup *Consolidated Risk View* (Executive Summary) dan *Recommendation Statement*.

---

## Base URL & Authentication

- **Base Path**: `/v1/product-managers`
- **Authentication**: Memerlukan Bearer Token JWT di header.
- **Role Required**: `product_manager`

```http
Authorization: Bearer <token_anda>
```

---

## 1. Get Executive Summary (Consolidated Risk View)

Mengambil ringkasan hasil penilaian dari ketiga domain (Technical, Business, Legal) untuk membantu PM mengambil keputusan.

- **Method**: `GET`
- **Path**: `/assessment/:id/summary`

### Response (200 OK)

```json
{
  "success": true,
  "message": "Success retrieve data",
  "data": {
    "assessment_id": "uuid-assessment-123",
    "assessment_no": "ASM-2026-001",
    "product_name": "My Awesome Product",
    "total_score": 75.5,
    "overall_risk_level": "medium",
    "domains": [
      {
        "name": "Technical",
        "score": 80,
        "risk_level": "low",
        "status": "reviewed",
        "reviewer_note": "Arsitektur sudah solid, butuh sedikit optimasi cache.",
        "recommendation": "pass"
      },
      {
        "name": "Business",
        "score": 65,
        "risk_level": "medium",
        "status": "reviewed",
        "reviewer_note": "Target pasar perlu dipertajam lagi.",
        "recommendation": "pass_with_notes"
      },
      {
        "name": "Legal",
        "score": 85,
        "risk_level": "low",
        "status": "reviewed",
        "reviewer_note": "Dokumen compliance lengkap.",
        "recommendation": "pass"
      }
    ]
  }
}
```

---

## 2. Submit Final Decision

Mengirimkan keputusan akhir PM, termasuk rekomendasi profesional dan rencana tindak lanjut.

- **Method**: `POST`
- **Path**: `/assessment/:id/decision`

### Request Body

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `decision` | Enum | Yes | Keputusan PM (`approve`, `approve_with_condition`, `need_revision`, `reject`, `hold`) |
| `pm_recommendation` | String | No | Opini/Rekomendasi profesional PM |
| `decision_note` | String | No | Catatan keputusan umum |
| `follow_up_action` | String | No | Tindakan lanjutan (wajib diisi jika `approve_with_condition`) |
| `due_date` | DateString | No | Tenggat waktu untuk tindakan lanjutan (ISO Date format) |

**Contoh Payload:**

```json
{
  "decision": "approve_with_condition",
  "pm_recommendation": "Secara teknis dan legal sudah aman, namun dari sisi bisnis ada beberapa KPI yang harus dipenuhi dalam 3 bulan pertama.",
  "decision_note": "Lanjut ke tahap pengembangan dengan syarat.",
  "follow_up_action": "PO harus menyerahkan laporan penetrasi pasar bulan depan.",
  "due_date": "2026-06-30"
}
```

### Response (200 OK)

```json
{
  "success": true,
  "message": "Keputusan approve_with_condition berhasil disimpan",
  "data": {
    "success": true,
    "message": "Keputusan approve_with_condition berhasil disimpan",
    "status": "approved"
  }
}
```

---

## Referensi Enum / Constants

### ApprovalDecision
- `approve`
- `approve_with_condition`
- `need_revision`
- `reject`
- `hold`

### RiskLevel
- `low`, `medium`, `high`, `critical`

### ReviewRecommendation (Domain Reviewer)
- `pass`, `pass_with_notes`, `revision_needed`, `not_recommended`
