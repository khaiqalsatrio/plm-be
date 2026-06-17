# BAB II: ANALISIS KEBUTUHAN DAN PERANCANGAN

## 2.1 Analisis Kebutuhan

### A. Proses Pengambilan Data (Requirement Gathering)
Pengembangan platform *PLM Product Assessment* ini dilakukan secara berkelompok oleh tim rekayasa perangkat lunak. Untuk menjaga kejelasan kontribusi dalam pengerjaan proyek ini, penulis membatasi ruang lingkup laporan pada modul-modul yang dirancang dan diimplementasikan secara mandiri oleh penulis, yaitu modul **Admin, Product Owner (PO), Business Owner (BO), dan Product Manager (PM)**. Modul penilaian spesialis (*Reviewers Workspace*) dan verifikasi sistem akhir (*Approver*) dirancang dan dikembangkan oleh anggota tim lainnya.

Kami melakukan pengumpulan data kebutuhan sistem melalui metode studi dokumentasi, yaitu dengan menganalisis secara mendalam dokumen spesifikasi teknis (*technical specifications*) dan *Product Requirement Document* (PRD) yang telah disediakan langsung oleh pihak perusahaan tempat magang. Dokumen acuan tersebut meliputi spesifikasi kebutuhan ruang kerja untuk aktor yang menjadi tanggung jawab penulis (*Admin, Product Owner, Business Owner,* dan *Product Manager Workspaces*), serta dokumen spesifikasi alur kerja asesmen produk akhir secara menyeluruh (*end-to-end workflow spec*) untuk memastikan integrasi data antar-modul berjalan lancar.

Melalui analisis terhadap berkas PRD dan spesifikasi tersebut, penulis mengidentifikasi kebutuhan transisi dari proses asesmen produk manual (yang sebelumnya dilakukan secara tidak terstruktur atau *ad-hoc* melalui dokumen terpisah) ke dalam sebuah platform berbasis web yang terpusat dan terstandar. Dari hasil studi dokumen ini, penulis memetakan seluruh kebutuhan bisnis, batasan fungsional, hak akses otorisasi (*Role-Based Access Control*), hingga alur tanda tangan persetujuan (*hybrid approval*) yang menjadi tanggung jawab pengembangan penulis, serta merancang arsitektur integrasi data kuesioner asesmen yang dikirimkan oleh modul penilai (*Reviewers*) milik rekan tim.

---

### B. Proses Analisis Kebutuhan (Requirement Analysis)
Setelah mengumpulkan data kebutuhan melalui analisis dokumen spesifikasi perusahaan, kami melakukan analisis kebutuhan dengan mempertimbangkan batasan alur kerja manajerial serta ruang lingkup pengerjaan penulis. Penulis menggunakan metode *User Story* untuk menggambarkan kebutuhan pengguna pada modul **Admin, Product Owner, Business Owner, dan Product Manager** secara lebih jelas dan terstruktur.

Dari hasil analisis dokumen spesifikasi teknis, penulis menemukan bahwa tantangan terbesar dalam proses peninjauan produk selama ini adalah **isolasi komunikasi (*siloed communication*)** antar tim penilai dan **lambatnya proses koordinasi penyelarasan** yang berdampak langsung pada peran yang penulis kembangkan:
1.  **Product Owner** sering mengalami ketidakpastian status karena tidak dapat memantau proses penilaian secara langsung dan sulit mengklarifikasi catatan revisi.
2.  **Product Manager** kesulitan mengonsolidasikan skor karena data tersebar secara manual, sehingga menghambat pengambilan keputusan rekomendasi persetujuan secara cepat.
3.  **Business Owner** kesulitan memberikan persetujuan hukum secara resmi karena dokumen fisik tidak terintegrasi secara aman dengan sistem digital.

Oleh karena itu, penulis merancang sistem pelaporan berbasis web yang berfokus pada penyelesaian masalah tersebut. Untuk Product Owner, penulis membangun dasbor pemantauan status real-time dan form inisiasi produk. Untuk Product Manager, penulis merancang dasbor visual konsolidasi (*PM Workspace Dashboard*) yang menampilkan grafik radar agregat dari skor yang dikirimkan oleh modul penilai (buatan rekan tim) sehingga keputusan rekomendasi (*Approve/Reject*) dapat diambil secara instan. Untuk Business Owner dan PO, penulis menyediakan fitur integrasi tanda tangan (*hybrid approval*) melalui ekspor laporan berstandar PDF dan pengunggahan kembali bukti fisik.

Guna memetakan kebutuhan tersebut secara konkret, berikut adalah beberapa *User Story* dalam ruang lingkup pengerjaan penulis (*Scope Penulis*):
*   **Admin**: *"Sebagai seorang Admin, saya ingin mengonfigurasi kategori produk, unit bisnis, template asesmen, serta mendaftarkan akun pengguna agar konfigurasi dasar instrumen asesmen siap digunakan oleh Product Owner."*
*   **Product Owner (PO)**: *"Sebagai seorang Product Owner, saya ingin menginisiasi asesmen produk baru secara digital, memantau status secara real-time, dan mengunggah berkas laporan yang telah ditandatangani agar produk saya segera disetujui oleh sistem."*
*   **Business Owner (BO)**: *"Sebagai seorang Business Owner, saya ingin meninjau berkas laporan akhir berbentuk PDF yang rapi untuk saya berikan tanda tangan fisik secara sah sebagai bukti persetujuan unit bisnis."*
*   **Product Manager (PM)**: *"Sebagai seorang Product Manager, saya ingin melihat visualisasi akumulasi skor dan tingkat risiko terbesar dari data review (yang diintegrasikan dari modul buatan rekan tim) agar saya dapat memberikan keputusan rekomendasi persetujuan secara objektif dan cepat."*

---

### C. Daftar Kebutuhan
Berdasarkan analisis kebutuhan yang telah dilakukan, berikut adalah daftar kebutuhan perangkat lunak yang dirancang dan dikerjakan dalam proyek ini, dibatasi khusus pada ruang lingkup tanggung jawab penulis (Admin, Product Owner, Business Owner, dan Product Manager):

1.  **R-001: Autentikasi dan Otorisasi Peran (RBAC)**
    1). User Story: "Sebagai pengguna (Admin, PO, PM, BO), saya ingin masuk ke dalam sistem menggunakan akun terdaftar dan memiliki akses yang dibatasi sesuai peran saya, agar keamanan data sistem tetap terjaga."
    2). Data: Email pengguna, sandi/password, data peran (*role*), dan daftar hak izin (*permissions*).
    3). Constraint: Autentikasi menggunakan metode stateless JWT Token, masa berlaku token terbatas, validasi otorisasi di tingkat rute (*Route Guards*).

2.  **R-002: Formulir Inisiasi Asesmen Produk**
    1). User Story: "Sebagai Product Owner (PO), saya ingin mengisi data produk baru dan memilih template asesmen, agar saya dapat mengajukan asesmen produk ke tim penilai."
    2). Data: Nama produk (`product_name`), kode produk (`product_code`), deskripsi, kategori produk, unit bisnis, template asesmen yang dipilih.
    3). Constraint: Pengisian nama produk wajib, kode produk harus unik di dalam database, hanya bisa menggunakan template asesmen aktif.

3.  **R-003: Penyimpanan Draf Asesmen Produk**
    1). User Story: "Sebagai Product Owner (PO), saya ingin menyimpan pengajuan asesmen saya sebagai draf, agar saya dapat melengkapi atau memperbaikinya sebelum dikirim secara final."
    2). Data: Status asesmen (`draft`), data dasar produk, tanggal pembuatan.
    3). Constraint: Status draf hanya bisa diedit oleh pembuat (PO terkait), tidak dapat dilihat oleh Reviewer sebelum di-submit.

4.  **R-004: Dasbor Pemantauan Status Real-Time**
    1). User Story: "Sebagai Product Owner (PO), saya ingin melihat daftar pengajuan produk saya lengkap dengan status terbarunya secara real-time, agar saya dapat mengetahui progres peninjauan dengan transparan."
    2). Data: Daftar produk, status asesmen (`draft / submitted / in_review / need_revision / rejected / approved`), tanggal pembaruan status.
    3). Constraint: PO hanya dapat melihat daftar produk yang diajukan oleh dirinya sendiri, pembaruan status otomatis tanpa refresh halaman.

5.  **R-005: Konfigurasi Data Master (Kategori & Unit Bisnis)**
    1). User Story: "Sebagai Admin, saya ingin mengelola data kategori produk dan unit bisnis, agar data master tersebut tersedia dan konsisten untuk digunakan dalam formulir inisiasi produk."
    2). Data: Nama kategori, nama unit bisnis, status aktif.
    3). Constraint: Hanya dapat dikelola oleh pengguna dengan peran Admin, entri data divalidasi keunikan namanya.

6.  **R-006: Konfigurasi Template & Pertanyaan Kriteria Asesmen**
    1). User Story: "Sebagai Admin, saya ingin membuat dan menyusun kuesioner kriteria asesmen yang dibagi per bidang (teknis, hukum, bisnis) ke dalam sebuah template, agar kuesioner tersebut dapat didistribusikan ke tim penilai."
    2). Data: Nama template, versi template, kriteria pertanyaan (`criterion_code`, `question_text`), pengelompokan bidang (`section`: technical / business / legal).
    3). Constraint: Perubahan kriteria pada template tidak memengaruhi asesmen produk yang sedang berjalan (mengunci versi saat inisiasi), kode kriteria harus terstandardisasi.

7.  **R-007: Dasbor Konsolidasi dan Analitik Product Manager**
    1). User Story: "Sebagai Product Manager (PM), saya ingin melihat konsolidasi nilai rata-rata dan tingkat risiko terbesar dari seluruh bidang penilai dalam dasbor visual, agar saya dapat mengambil keputusan rekomendasi persetujuan secara cepat dan objektif."
    2). Data: Visualisasi bagan radar (*radar chart*), sebaran skor review (teknis, hukum, bisnis), tingkat risiko terbesar (`high / medium / low`).
    3). Constraint: Dasbor konsolidasi hanya tersedia setelah semua Reviewer menyelesaikan penilaian mereka (status: `finalized` per domain).

8.  **R-008: Keputusan Rekomendasi Asesmen oleh Product Manager**
    1). User Story: "Sebagai Product Manager (PM), saya ingin memberikan keputusan final (rekomendasi persetujuan, revisi, atau penolakan), agar pengajuan produk dapat melangkah ke tahap persetujuan manajerial atau diperbaiki."
    2). Data: Catatan keputusan PM, pilihan keputusan (`Approved / Need Revision / Rejected`).
    3). Constraint: Keputusan `Need Revision` akan mengembalikan status asesmen ke draf PO untuk diedit kembali, keputusan `Rejected` akan mematikan proses asesmen secara permanen.

9.  **R-009: Ekspor Berkas Laporan PDF (Hybrid Approval)**
    1). User Story: "Sebagai Product Owner (PO), saya ingin mengekspor seluruh hasil laporan akumulasi asesmen ke format PDF resmi, agar dokumen tersebut dapat dicetak dan ditandatangani secara fisik oleh Business Owner."
    2). Data: Akumulasi skor review, rincian produk, catatan rekomendasi PM, blok tanda tangan (*signature block*) Business Owner.
    3). Constraint: Tombol ekspor hanya aktif jika PM telah menyetujui status rekomendasi (`waiting_signature`), berkas PDF terformat secara rapi sesuai standar korporat.

10. **R-010: Unggah Berkas & Verifikasi Tanda Tangan Fisik**
    1). User Story: "Sebagai Product Owner (PO) dan Business Owner (BO), saya ingin mengunggah dokumen PDF bertanda tangan fisik ke dalam sistem dan menyimpannya secara terenkripsi, agar bukti persetujuan manajerial tercatat secara resmi."
    2). Data: Berkas PDF hasil pemindaian (*scanned PDF*), tautan berkas (`signed_pdf_url`).
    3). Constraint: Berkas harus berformat PDF, maksimal ukuran berkas 5MB, tersimpan secara aman di Object Storage (MinIO) dengan nama berkas unik terenkripsi.

---

### D. Analisis Kebutuhan Fungsional (Functional Requirements)
Kebutuhan fungsional mendefinisikan fitur-fitur dan operasi spesifik yang harus dapat dilakukan oleh sistem perangkat lunak. Kebutuhan fungsional dalam ruang lingkup pengembangan penulis (*Admin, PO, BO, PM*) dirancang sebagai berikut:

#### 1. Modul Autentikasi dan Manajemen Pengguna (RBAC - Scope Penulis)
*   Sistem harus dapat memverifikasi identitas pengguna menggunakan autentikasi *stateless* berbasis *JSON Web Token* (JWT) pada saat proses masuk (*login*).
*   Sistem harus membatasi hak akses halaman dan endpoint API berdasarkan peran (*role*) pengguna (Cakupan pengerjaan penulis: Admin, Product Owner, Business Owner, dan Product Manager).

#### 2. Modul Admin (Manajemen Data Master - Scope Penulis)
*   Sistem harus menyediakan formulir bagi Admin untuk mengelola kategori produk (`categories`) dan unit bisnis (`business-units`).
*   Sistem harus menyediakan formulir bagi Admin untuk membuat, memperbarui, dan menonaktifkan template asesmen (`assessment-templates`) serta pertanyaan kriteria peninjauan (`assessment-criteria`).
*   Sistem harus menyediakan antarmuka bagi Admin untuk mengelola registrasi akun dan penugasan peran (*role assignment*).

#### 3. Modul Product Owner (Inisiasi Asesmen - Scope Penulis)
*   Sistem harus menyediakan formulir multi-tahap bagi Product Owner untuk menginisiasi pengajuan produk baru (memasukkan nama, kode, deskripsi, kategori, unit bisnis, dan pilihan template).
*   Sistem harus memungkinkan Product Owner menyimpan draf dokumen asesmen sebelum diajukan secara final ke tahap peninjauan.
*   Sistem harus menyediakan fitur ekspor berkas laporan asesmen ke format PDF yang berisi skor akumulasi review (diambil dari database buatan rekan tim) untuk diunduh.
*   Sistem harus memfasilitasi pengunggahan kembali dokumen laporan PDF yang sudah ditandatangani oleh Business Owner secara fisik.

#### 4. Modul Product Manager & Business Owner (Konsolidasi & Persetujuan - Scope Penulis)
*   Sistem harus menampilkan *dashboard* konsolidasi yang memvisualisasikan skor rata-rata dalam bentuk grafik radar dan tingkat risiko tertinggi dari data review kepada Product Manager.
*   Sistem harus memungkinkan Product Manager mengambil keputusan final berupa: *Recommended* (menyetujui untuk tanda tangan), *Need Revision* (mengembalikan ke PO untuk direvisi), atau *Reject* (menolak produk).
*   Sistem harus menampilkan berkas laporan akhir berbentuk PDF yang rapi bagi Business Owner untuk diverifikasi dan diberikan persetujuan berupa tanda tangan fisik secara offline.

#### 5. Modul Eksternal (Integrasi Rekan Tim)
*   *Modul Reviewer*: Digunakan oleh penilai teknis, bisnis, dan hukum untuk mengisi skor asesmen yang nantinya datanya dikonsolidasikan dan divisualisasikan oleh modul PM buatan penulis.
*   *Modul Live Chat*: Digunakan oleh PO dan Reviewer untuk berdiskusi real-time di mana modul PO buatan penulis terintegrasi dengan event WebSocket ini.
*   *Modul Approver*: Digunakan untuk memberikan status verifikasi sistem akhir terhadap dokumen yang telah diunggah oleh PO.

---

### E. Analisis Kebutuhan Non-Fungsional (Non-Functional Requirements)
Kebutuhan non-fungsional menetapkan kriteria untuk menilai kualitas operasional, keamanan, dan kinerja sistem perangkat lunak yang diimplementasikan oleh penulis:

1.  **Kinerja (Performance)**
    *   Backend sistem (Admin, PO, BO, PM) harus mampu menangani throughput request per detik (RPS) yang tinggi dengan *overhead* memori yang rendah menggunakan framework NestJS yang berjalan di atas HTTP adapter **Fastify** (bukan Express).
2.  **Keamanan (Security)**
    *   Password pengguna wajib di-hash satu arah menggunakan algoritma **Bcrypt** sebelum disimpan ke database.
    *   Kolom data pribadi sensitif pengguna (*Personally Identifiable Information / PII*) seperti nama, email, dan nomor telepon wajib dienkripsi di dalam database (*encryption at rest*) menggunakan AES-256-GCM lewat pustaka `pii-cyclops` guna memenuhi UU Perlindungan Data Pribadi (UU PDP No. 27 Tahun 2022).
    *   Semua endpoint API internal (Admin, PO, PM) harus dilindungi dengan validasi otorisasi di tingkat rute (*Route Guards*).
3.  **Usability (Kemudahan Penggunaan)**
    *   Antarmuka pengguna (*user interface*) dasbor PO, PM, dan Admin harus responsif menggunakan framework Tailwind CSS v4.
    *   Tampilan dasbor administrasi dan visualisasi konsolidasi harus profesional dan seragam menggunakan pustaka komponen **Ant Design 6**.
4.  **Keandalan (Reliability)**
    *   Sistem harus menjamin integritas data transaksi dan relasi basis data yang mematuhi kaidah ACID (*Atomicity, Consistency, Isolation, Durability*) menggunakan RDBMS **PostgreSQL** dengan penanganan query terabstraksi via ORM **TypeORM**.

---

## 2.2 Perancangan Sistem

### A. Perancangan Alur Kerja (Workflow / Process Design)
Alur kerja sistem dirancang secara terstruktur guna menjamin akuntabilitas setiap aktor. Proses transisi status asesmen produk digambarkan melalui diagram urutan (*sequence diagram*) di bawah ini, dengan penegasan batasan pengerjaan penulis (*Scope Penulis*):

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Admin (Scope Penulis)
    actor PO as Product Owner (Scope Penulis)
    participant Sys as Sistem PLM (Backend Penulis)
    actor Rev as 3 Reviewers (TR, BR, LR - Rekan Tim)
    actor PM as Product Manager (Scope Penulis)
    actor BO as Business Owner (Scope Penulis - Offline)
    actor App as Approver (Rekan Tim)

    Note over Admin, Sys: Pre-Assessment: Setup (Scope Penulis)
    Admin->>Sys: Konfigurasi Kriteria & Template Asesmen
    
    Note over PO, Sys: Tahap 1: Inisiasi (Scope Penulis)
    PO->>Sys: Input Data Produk Baru & Kuesioner Awal (Draft)
    PO->>Sys: Submit Pengajuan Asesmen (Status: SUBMITTED)
    
    Note over Sys, Rev: Tahap 2: Penilaian Paralel (Integrasi Data)
    Sys->>Rev: Kirim Notifikasi Penilaian Baru (Status: IN_REVIEW)
    par Review Mandiri (Dikembangkan Rekan Tim)
        Rev-->>Sys: Simpan Penilaian Teknis
        Rev-->>Sys: Simpan Penilaian Bisnis
        Rev-->>Sys: Simpan Penilaian Hukum
    end
    Note over Sys: Domain Review Selesai (FINALIZED)
    
    Note over PM, Sys: Tahap 3: Rekomendasi Manajer (Scope Penulis)
    PM->>Sys: Tinjau Skor Akumulasi & Radar Chart
    alt Butuh Revisi
        PM-->>PO: Kembalikan untuk Diperbaiki (Status: NEED_REVISION)
    else Ditolak
        PM-->>Sys: Tolak Pengajuan Asesmen (Status: REJECTED)
    else Direkomendasikan
        PM->>Sys: Berikan Rekomendasi Persetujuan (Status: WAITING_SIGNATURE)
    end
    
    Note over PO, BO: Tahap 4: Persetujuan Manajerial (Scope Penulis)
    PO->>Sys: Unduh Laporan Ringkasan PDF Asesmen
    PO->>BO: Ajukan Dokumen untuk Tanda Tangan (Fisik/E-Sign)
    BO-->>PO: Menandatangani Dokumen secara Offline
    PO->>Sys: Unggah Berkas PDF Hasil Tanda Tangan
    
    Note over App, Sys: Tahap 5: Verifikasi Akhir (Integrasi Data)
    Sys->>App: Notifikasi Dokumen Telah Diunggah
    App->>Sys: Verifikasi Dokumen & Approve Sistem (Status: APPROVED)
```

---

### B. Perancangan Basis Data (Database Design / ERD)
Perancangan basis data bertujuan untuk menyusun relasi tabel-tabel secara optimal. Struktur relasi basis data digambarkan melalui Entity Relationship Diagram (ERD) berikut, di mana tabel-tabel bertanda bintang (*) merupakan cakupan tabel yang dikelola langsung oleh modul buatan penulis:

```mermaid
erDiagram
    users ||--o{ products : "creates (Penulis)"
    users }|--|| roles : "has (Penulis)"
    products ||--|| product_assessments : "evaluated_by (Penulis)"
    assessment_templates ||--o{ product_assessments : "defines (Penulis)"
    assessment_templates ||--o{ assessment_criteria : "contains (Penulis)"
    assessment_criteria ||--o{ assessment_responses : "graded_by"
    product_assessments ||--o{ assessment_responses : "includes"
    product_assessments ||--o{ comments : "has_discussion"
    users ||--o{ comments : "writes"

    users {
        uuid id PK "User Account *"
        string email "PII Encrypted *"
        string password_hash "Bcrypt Hashed *"
        string name "PII Encrypted *"
        uuid role_id FK "RBAC *"
        timestamp created_at
    }

    roles {
        uuid id PK "Roles & Perms *"
        string name "*"
        string permissions "*"
    }

    products {
        uuid id PK "Product Data *"
        string product_name "*"
        string product_code "*"
        string description "*"
        uuid created_by FK "PO User *"
        timestamp created_at
    }

    product_assessments {
        uuid id PK "Assessment Status *"
        uuid product_id FK "*"
        uuid template_id FK "*"
        string status "draft / submitted / in_review / etc *"
        string signed_pdf_url "Signed File URL *"
        timestamp created_at
    }

    assessment_templates {
        uuid id PK "Templates *"
        string name "*"
        string version "*"
    }

    assessment_criteria {
        uuid id PK "Criteria Questions *"
        uuid template_id FK "*"
        string section "technical / business / legal *"
        string criterion_code "*"
        string question_text "*"
    }

    assessment_responses {
        uuid id PK "Scores (Integrated)"
        uuid assessment_id FK
        uuid criteria_id FK
        integer score
        string risk_level "low / medium / high"
        string notes
        uuid reviewer_id FK
    }

    comments {
        uuid id PK "WebSocket Comments"
        uuid assessment_id FK
        uuid user_id FK
        string comment_text
        uuid parent_comment_id FK
        timestamp created_at
    }
```

---

### C. Perancangan Antarmuka Pengguna (UI/UX Design)
Perancangan antarmuka ditujukan untuk menjamin efisiensi alur kerja bagi peran pengguna yang dikembangkan secara mandiri oleh penulis:

1.  **Halaman Autentikasi (Masuk & Daftar - Scope Penulis)**
    *   Halaman minimalis berorientasi keamanan yang memvalidasi email korporat, password, dan penugasan peran awal pengguna sebelum diarahkan ke dasbor masing-masing.
2.  **Halaman Dasbor Product Owner (PO Workspace - Scope Penulis)**
    *   Menampilkan tabel daftar produk milik PO lengkap dengan filter kategori, kolom kode produk, serta indikator status pengajuan (`draft`, `in_review`, `need_revision`, `approved`).
    *   Menyediakan tombol **Initiate Assessment** yang membuka formulir bertingkat (*step-by-step form*) untuk mengisikan data dasar produk dan memilih kuesioner awal.
    *   Menyediakan tombol untuk mengunduh laporan PDF dan mengunggah kembali dokumen bukti tanda tangan fisik BO.
3.  **Halaman Dasbor Product Manager (PM Workspace - Scope Penulis)**
    *   Menampilkan grafik radar agregat sebaran skor dari Technical, Business, dan Legal Reviewer (diintegrasikan dari database yang diisi modul buatan rekan tim) untuk mempermudah deteksi titik risiko produk.
    *   Menyediakan tombol aksi cepat (*Approve/Reject/Need Revision*) yang secara otomatis memicu transisi status asesmen produk di backend.
4.  **Halaman Dasbor Admin (Admin Workspace - Scope Penulis)**
    *   Menyediakan menu pengelolaan master data: pembuatan kategori produk, manajemen unit bisnis perusahaan, pendaftaran akun baru, serta pembuatan kuesioner kriteria dan template asesmen produk.
5.  **Halaman Eksternal (Integrasi Rekan Tim)**
    *   *Workspace Reviewer*: Halaman pengisian kuesioner oleh tim penilai (Teknis, Bisnis, Hukum) dan panel kolaborasi chat terapung berbasis WebSocket yang datanya diintegrasikan ke halaman PO dan PM buatan penulis.
