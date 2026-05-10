# PLM Product Assessment - End-to-End Workflow

Dokumen ini merangkum alur kerja (workflow) lengkap untuk proses **Product Assessment** berdasarkan kumpulan dokumen PRD. Gunakan dokumen ini sebagai acuan cepat untuk melacak urutan, status, dan aktor yang terlibat.

## 1. Daftar Aktor (Role)

1.  **Product Owner (PO)**: Inisiator pengajuan, pengisi data produk, dan penjawab kuesioner awal.
2.  **Technical Reviewer (TR)**: Penilai risiko teknis, infrastruktur, dan keamanan.
3.  **Business Reviewer (BR)**: Penilai potensi pasar, finansial, dan kelayakan strategi bisnis.
4.  **Legal Reviewer (LR)**: Penilai kepatuhan hukum, kontrak, dan regulasi.
5.  **Product Manager (PM)**: *Gatekeeper* yang memberikan konsolidasi dan keputusan/rekomendasi final.
6.  **Business Owner (BO)**: Pimpinan eksekutif unit bisnis yang memberikan restu manajerial (Tanda tangan fisik/e-sign).
7.  **Approver**: Verifikator sistem yang memeriksa kelengkapan dokumen final dan menutup siklus (System Approve).
8.  **Admin**: Pengelola user, master data, dan konfigurasi template instrumen assessment.

---

## 2. Diagram Alir (Workflow Diagram)

```mermaid
sequenceDiagram
    autonumber
    actor Adm as Admin
    actor PO as Product Owner
    participant Sys as System
    actor Rev as 3 Reviewers (TR, BR, LR)
    actor PM as Product Manager
    actor BO as Business Owner (Offline)
    actor App as Approver (System)

    Note over Adm, Sys: Pre-Assessment: Setup
    Adm->>Sys: Configure Assessment Template & Questions
    
    Note over PO, Sys: Step 1: Initiation
    PO->>Sys: Create Draft (Product Data & Questionnaire)
    PO->>Sys: Submit Assessment
    Note over Sys: Status: SUBMITTED
    
    Note over Sys, Rev: Step 2: Parallel Review
    Sys->>Rev: Notify for Review (Based on Template)
    Note over Sys: Status: IN_REVIEW
    
    par Parallel Review Cycle
        Rev-->>Sys: Submit Technical Review (Score & Risk)
        Rev-->>Sys: Submit Business Review (Score & Risk)
        Rev-->>Sys: Submit Legal Review (Score & Risk)
    end
    
    Note over Sys: Domain Status: FINALIZED
    Sys->>PM: Notify Ready for PM Decision
    
    Note over PM, Sys: Step 3: Manager Recommendation
    PM->>Sys: Review Consolidation & Give Recommendation
    alt Need Revision
        PM-->>PO: Return for Revision
        Note over Sys: Status: NEED_REVISION
    else Reject
        PM-->>Sys: Reject Assessment
        Note over Sys: Status: REJECTED
    else Recommended
        PM->>Sys: Submit Recommendation
        Note over Sys: Status: IN_REVIEW (Wait for Signature)
    end
    
    Note over PO, BO: Step 4: Executive Approval (Hybrid)
    PO->>Sys: Export Final Assessment PDF
    PO->>BO: Present PDF for Physical/Digital Signature
    BO-->>PO: Sign Document (Offline)
    PO->>Sys: Upload Signed Document
    
    Note over App, Sys: Step 5: Final Verification
    Sys->>App: Notify Document Uploaded
    App->>Sys: Verify Signature & System Approve
    Note over Sys: Status: APPROVED
```

---

## 3. Detail Tahapan (Step-by-Step)

### Tahap 1: Inisiasi (Initiation)
*   **Aktor**: Product Owner (PO)
*   **Aksi**: PO membuat draft assessment, memilih template yang sesuai, mengisi data dasar produk, serta menjawab kuesioner awal. Setelah lengkap, PO menekan tombol *Submit*.
*   **Perubahan Status**: `draft` ➔ `submitted`

### Tahap 2: Penilaian Paralel (Parallel Review)
*   **Aktor**: Technical, Business, dan Legal Reviewer
*   **Aksi**: Sistem secara otomatis mengubah status ke `in_review`. Masing-masing reviewer memberikan penilaian per kriteria sesuai domainnya, menyimpulkan *Risk Level*, dan memberikan catatan rekomendasi.
*   **Perubahan Status**: `in_review` (Status per domain: `not_started` ➔ `in_progress` ➔ `finalized`).

### Tahap 3: Rekomendasi Manajer (PM Decision)
*   **Aktor**: Product Manager (PM)
*   **Aksi**: PM meninjau skor agregat dan risiko tertinggi. Keputusannya bisa berupa:
    *   **Recommended**: Menyetujui hasil review untuk diajukan ke eksekutif.
    *   **Need Revision**: Mengembalikan ke PO untuk perbaikan data/jawaban.
    *   **Reject**: Menghentikan proses assessment.
*   **Perubahan Status**: `need_revision`, `rejected`, atau tetap `in_review` (menunggu upload dokumen).

### Tahap 4: Persetujuan Manajerial (Hybrid Approval)
*   **Aktor**: Product Owner (PO) & Business Owner (BO)
*   **Aksi**: PO mengunduh laporan PDF yang sudah berisi skor review, meminta tanda tangan basah/e-sign ke BO secara offline, lalu mengunggah kembali dokumen tersebut ke sistem sebagai bukti final.

### Tahap 5: Validasi Sistem Akhir (Final Verification)
*   **Aktor**: Approver
*   **Aksi**: Approver memverifikasi bahwa dokumen yang diunggah PO benar-benar sudah ditandatangani oleh BO yang berwenang. Jika valid, Approver menutup siklus dengan klik *Approve*.
*   **Perubahan Status**: `in_review` ➔ `approved`.

---

## 4. Aturan Bisnis & Kasus Pengecualian

1.  **SLA Monitoring**: Sistem melacak waktu setiap tahapan. Jika Reviewer melewati batas waktu, PM akan menerima notifikasi *Overdue*.
2.  **Iterasi Revisi**: PO dapat melakukan revisi berkali-kali jika diminta oleh PM atau jika dokumen ditolak oleh Approver di tahap akhir.
3.  **Versi Template**: Jika Admin memperbarui template saat assessment berjalan, assessment tersebut tetap menggunakan versi template saat inisiasi kecuali PO melakukan *reset* atau duplikasi.
