# API Documentation - PLM Product Assessment

Dokumen ini adalah acuan teknis resmi yang telah disinkronkan dengan **RapiDoc (v1)**.

## Base URL
Base URL: `{{HOST}}/v1`

---

## 1. Product Owner (PO) Workspace

### 1.1 List My Assessments
*   **Endpoint:** `GET /v1/product-assessments`
*   **Aktor:** `product_owner`
*   **Query Params:** `page`, `limit`, `status`, `search`

### 1.2 Create & Manage
*   **Create Draft:** `POST /v1/product-assessments`
*   **Update Draft:** `PUT /v1/product-assessments/{id}`
*   **Get Detail:** `GET /v1/product-assessments/{id}`
*   **Duplicate:** `POST /v1/product-assessments/duplicate`
*   **Submit to Review:** `POST /v1/product-assessments/{id}/submit`

### 1.3 Collaboration & Assets
*   **Export PDF:** `GET /v1/product-assessments/{id}/export-pdf`
*   **Upload Attachment:** `POST /v1/product-assessments/{id}/attachments`
*   **Get Comments:** `GET /v1/product-assessments/{id}/comments`
*   **Post Comment:** `POST /v1/product-assessments/{id}/comments`

---

## 2. Reviewer Workspace (Technical, Business, Legal)

### 2.1 Queue & Stats
*   **Get Queue:** `GET /v1/{type}-reviews/queue`
*   **Dashboard Stats:** `GET /v1/{type}-reviews/dashboard-stats`

### 2.2 Review Lifecycle
*   **Start Review:** `POST /v1/{type}-reviews/{id}/start`
*   **Save Draft:** `POST /v1/{type}-reviews/{id}/save`
*   **Submit Review:** `POST /v1/{type}-reviews/{id}/submit`
*   **Return to PO:** `POST /v1/{type}-reviews/{id}/return`

---

## 3. Manager & Approver Workspace

### 3.1 PM Decision
*   **PM Queue:** `GET /v1/product-managers/queue`
*   **Submit Recommendation:** `POST /v1/product-managers/assessment/{id}/decision`

### 3.2 Final Approval
*   **Approver Queue:** `GET /v1/approvers/queue`
*   **Final Validation:** `POST /v1/approvers/assessment/{id}/validate`

---

## 4. Admin Workspace (Master Data & Templates)

### 4.1 Manajemen Pengguna & Sistem
*   **Daftar User:** `GET /v1/users`
*   **Tambah User:** `POST /v1/users`
*   **Ubah User:** `PUT /v1/users/{id}`
*   **Hapus User:** `DELETE /v1/users/{id}`
*   **Audit Logs:** `GET /v1/audit-logs` (Melihat riwayat aktivitas seluruh sistem)

### 4.2 Template Engine
*   **Manage Templates:** `GET|POST|PUT|DELETE /v1/assessment-templates`
*   **Publish Template:** `POST /v1/assessment-templates/{id}/publish`
*   **Toggle Status:** `PATCH /v1/assessment-templates/{id}/toggle-status`
*   **Unit Bisnis:** `GET|POST|PUT|DELETE /v1/master-data/business-units`
*   **Get Active Templates:** `GET /v1/master-data/templates` (Untuk dropdowns)
