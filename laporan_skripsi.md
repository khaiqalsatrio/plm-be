# HALAMAN JUDUL
*(Diisi oleh mahasiswa)*

# HALAMAN PENGESAHAN I
*(Diisi oleh mahasiswa)*

# HALAMAN PENGESAHAN II
*(Diisi oleh mahasiswa)*

# DAFTAR ISI
*(Diisi saat hasil akhir mencakup Daftar Tabel, Gambar, Singkatan)*

# INTISARI
Sistem *Product Lifecycle Management* (PLM) dirancang untuk memfasilitasi alur pendaftaran, peninjauan, hingga persetujuan produk korporat. Mengingat sistem ini digunakan oleh berbagai profil jabatan tingkat eksekutif, keamanan kontrol akses dan pengelolaan data master pengguna menjadi hal yang mutlak. Oleh karena itu, tugas akhir ini memfokuskan bahasannya pada perancangan skala *Full-Stack* (Antarmuka *Frontend* dan API *Backend*) meliputi **Modul Administrator, Arsitektur Kelola Peran (RBAC), Ruang Kerja Manajer Produk (Product Manager Workspace), dan Dasbor Pimpinan (Business Owner Workspace)** di sistem PLM korporasi. Aplikasi *backend* dibangun menggunakan kerangka kerja Node.js NestJS dan basis data PostgreSQL (TypeORM), sementara keamanan rute dilindungi oleh *JSON Web Token* (JWT). Pencapaian pada laporan ini difokuskan pada integrasi sistem notifikasi asinkron (*real-time*) Dasbor Admin, alur keputusan dan ringkasan eksekutif pada Dasbor Product Manager, serta fitur rekam jejak (*audit trail*) dan ekspor dokumen laporan pada Dasbor Business Owner. Hasil akhir studi menunjukkan bahwa arsitektur fungsional ini berhasil menyajikan pengelolaan entitas yang transparan, alur persetujuan terpusat, dan perlindungan otorisasi yang tahan terhadap peretasan silang profil (*cross-role hacking*).

*Kata Kunci: Product Lifecycle Management, Full-Stack, NestJS, RBAC, Admin Dashboard, Product Manager, Business Owner.*

# ABSTRACT
*The Product Lifecycle Management (PLM) system is designed to facilitate the flow of product registration, review, and corporate product approval. Given that this system is used by various profiles of executive-level positions, access control security and user master data management are absolute necessities. Therefore, this thesis focuses its discussion on the Full-Stack scale design (Frontend interface and Backend API) encompassing the **Administrator Module, Role Management Architecture (RBAC), Product Manager Workspace, and Business Owner Workspace** in corporate PLM systems. The backend application is built using the Node.js NestJS framework and PostgreSQL database (TypeORM), while route security is protected by JSON Web Token (JWT). The achievements in this report are focused on the integration of an asynchronous (real-time) notification system in the Admin Dashboard, decision workflows and executive summaries in the Product Manager Dashboard, as well as audit trail features and report document exports in the Business Owner Dashboard. The final results of the study indicate that this functional architecture successfully provides transparent entity management, centralized approval workflows, and authorization protection that is resistant to cross-role hacking.*

*Keywords: Product Lifecycle Management, Full-Stack, NestJS, RBAC, Admin Dashboard, Product Manager, Business Owner.*

# BAB I. PENDAHULUAN

## 1.1 Latar Belakang
Dalam mengembangkan dan meluncurkan layanan produk korporasi, evaluasi berlapis wajib dilakukan oleh jabatan berbeda, seperti manajer proyek, pengurus legal hukum, dan pimpinan bisnis (*Business Owner*). Perpindahan lalu lintas dokumen antar peran (*Role*) ini berada di dalam sebuah portal yang dikenal sebagai sistem informasi terpusat *Product Lifecycle Management* (PLM). Mengingat sistem informasi diakses secara masif oleh banyak profil pengguna yang memiliki jabatan krusial di perusahaan, maka pengaturan hak akses atau *Role-Based Access Control* (RBAC) menjadi fondasi keamanan paling penting. Seringkali, kurangnya kendali panel administrator sentral mengakibatkan kebocoran atau ketumpangtindihan dokumen rahasia produk, misalnya peninjau staf biasa yang seharusnya tidak berhak mengakses matriks keuntungan pimpinan pusat ternyata tidak sengaja menerima akses tersebut akibat sistem yang rentan. Oleh karena itu, korporasi memerlukan rancang bangun aplikasi modul *"Super Administrator"* utuh (dari antarmuka Web *Frontend* hingga perancangan REST API *Backend*) untuk memastikan bahwa pembuatan akun baru, perizininan, pendaftaran manajemen produk, hingga manajemen peran, dipantau secara ketat.

## 1.2 Rumusan Masalah
Berdasarkan pilar permasalahan operasional *role-based* antarmuka administratif sistem di atas, maka rumusan masalah ditekankan pada pertanyaan:
1. Sering terjadinya kesalahan manajemen kendali otorisasi (*Authorization*) yang membuat antar modul jabatan manajer saling bocor atau terkunci di dalam portal PLM.
2. Memerlukan perancangan panel aplikasi pengontrol (*Administrator Dashboard*) menyeluruh secara *Full-stack* (Antarmuka dan *Backend*) yang dapat melayani fitur pembuatan akun pengguna, perizinan (*roles & permissions*), validasi profil tanpa membebani lalu lintas (*traffic*) server utama.

## 1.3 Batasan Masalah
Tugas akhir ini memberikan batasan-batasan teknis berikut sebagai jalur panduan:
1. Pengerjaan tugas akhir ini difokuskan pada implementasi *Full-Stack* (Sisi Frontend UI dan Sisi Backend API NestJS) untuk skop **Pusat Administrator (Admin Role)**, **Ruang Kerja Manajer Produk (Product Manager Workspace)**, dan **Dasbor Pimpinan (Business Owner)**. Termasuk di dalamnya adalah sistem notifikasi pendaftaran *real-time*, antrian keputusan persetujuan produk, dan kemampuan ekspor dokumen laporan PDF.
2. Secara peranti lunak, integrasi dikembangkan tanpa melibatkan pustaka lisensi berbayar eksternal. Sisi klien (*Frontend* berbasis React) dibangun berpadu terpusat dengan peladen API murni berbasis kerangka *Node.js (NestJS dan Fastify)* dan *Database Relasional* (PostgreSQL).

## 1.4 Tujuan Tugas Akhir
Tujuan dari rancang bangun sistem modul terpadu ini adalah:
1. Merancang API terpusat peladen Nestjs yang memisahkan urusan otentikasi (Pendaftaran, *Login*, *Logout* JWT) dan Pengelolaan Pengguna (*Users*, Sistem Otorisasi Akses).
2. Mendesain dan mengimplementasikan antarmuka *Frontend* secara komprehensif untuk *Admin*, *Product Manager*, dan *Business Owner* yang nyaman *(user friendly)*, dilengkapi fitur fungsional seperti notifikasi *real-time*, rekam jejak (*audit trail*), dan ringkasan eksekutif.
3. Mendirikan algoritma RBAC di lini belakang *routing* guna me-reduksi probabilitas manipulasi dokumen oleh entitas antar-*role* tanpa menghilangkan stabilitas sistem aplikasi.

## 1.5 Manfaat Tugas Akhir
Manfaat penerapan hasil penelitian penciptaan modul Admin di proyek raksasa korporat:
1. Memberikan referensi bagi ilmu rekayasa perangkat lunak tentang metodologi penjahitan fungsionalitas antara React/Antarmuka UI (Frontend) di dalam portal sistem dengan *micro-framework backend Use-case* NestJs.
2. Membuat arsitektur perlindungan RBAC di mana manajer TI (Admin) di korporasi tidak perlu membuka basis data fisik lagi jika ingin mematikan status akun korporat yang sedang bermasalah atau mendelegasi *role*.

## 1.6 Sistematika Penulisan
### 1.6.1. Bab I
Bab pendahuluan menjabarkan secara rinci tentang landasan alasan utama mengapa peran sistem terintegrasi (Admin, PM, dan BO) diciptakan dan letak porsi bahasan tugas akhir dengan batasan cakupan fitur fungsional masing-masing *role*.
### 1.6.2. Bab II
Bab ini melandasi struktur literatur keilmuan dan kerangka teknologi pemograman seperti pembedahan JWT (JSON Web Token), sistem Notifikasi *Real-time* (*Polling*), dan arsitektur *Role-Based Access Control* (RBAC).
### 1.6.3. Bab III
Bab alur penelitian menjabarkan spesifikasi perangkat yang dipakai, rekayasa kebutuhan perangkat lunak, dan peta rancangan tata kelola UI/API.
### 1.6.4. Bab IV
Bab tentang pemaparan lengkap atas perancangan alur bisnis fitur untuk Administrator, Manajer Produk, dan Pemilik Bisnis. Penulis membedah tangkapan antarmuka UI *Frontend* dari integrasi fitur (Notifikasi, Persetujuan Keputusan, *Export* Dokumen) dan logika REST API sisi *backend*.
### 1.6.5. Bab V
Bab kompilasi simpulan dari pencapaian sistem otorisasi fungsional lintas-peran (*roles*) serta usulan kemajuan riset (*Saran*).

# BAB II. TINJAUAN PUSTAKA DAN DASAR TEORI

## 2.1 Tinjauan Pustaka
Pada bagian ini dibahas mengenai berbagai riset skripsi terdahulu (< 5 Tahun Terakhir) yang beririsan dengan *Admin Panel Dashboard*, Pembangunan Otorisasi RBAC di sistem JS (*Javascript*), dan perancangan API skalabilitas penuh (*Fullstack*). *(Catatan: Tambahkan rujukan jurnal).*

## 2.2 Dasar Teori
1. **NestJS v10+**: Kerangka Node.js penganut arsitektur perawakan Angular (Moduler, Injeksi dependensi) yang dirancang sedari awal untuk membangun kode lapis industri *Enterprise* bersertifikasi standar SOLID.
2. **PostgreSQL & TypeORM**: Sistem penyimpanan SQL multi-dimensi modern yang dipasangkan ke perlakuan objek model di TypeScript dengan ekstensi *Object Relational Mapper* (TypeORM).
3. **Role-Based Access Control (RBAC)**: Mekanisme pembatasan ruang lingkup fitur yang murni mengandalkan *identitas grup otorisasi pengguna* alih-alih identitas pengguna unik spesifiknya.
4. **JSON Web Token (JWT) Stateless**: Format klaim enkripsi HMAC *URL-Safe* yang disimpan di memori atau kuki peramban klien antarmuka tanpa menyibukkan memori internal spesifik pada peladen Node.js.

## 2.3 Analisis Perbandingan Metode
Sistem panel administrator untuk korporasi PLM ini mensimulasikan penggunaan teknik RBAC dengan *Guard Interceptor* (*Use-Case Pattern NestJS*) dibandingkan dengan *Middleware Filtering* (*Monolith Express.js*). Analisa performa desain *Guard/Use case* mengungguli sistem model murni secara keamanan dan portabilitas baca. Pasalnya, lapisan kendali administrator (Admin) dapat dicegat bahkan sebelum permintaan *Request* menyentuh struktur kode *Controller*.

## 2.4 Pertanyaan Tugas Akhir (Research Questions)
- RO1: Bagaimana penerapan integrasi fitur fungsional (*real-time notifications*, persetujuan terpusat, dan rekam jejak) di antarmuka masing-masing peran (Admin, PM, BO) dapat mengoptimalkan alur kerja sistem PLM? (RQ1)
- RO2: Bagaimana hasil keandalan pencegatan (*interceptor*) RBAC di dalam gerbang lapisan penjaga sistem NestJS dalam memisahkan dan melindungi fungsionalitas rute (seperti dasbor PM dan BO) dari pemanggilan tak berizin? (RQ2)

# BAB III. METODE TUGAS AKHIR

## 3.1 Metode Penelitian
Metode pengerjaan (*Full Stack Admin Role Integration*) melalui fase pengembangan lincah bergelombang (*Agile Sprint Iterations*):
1. Pengumpulan Desain Sistem (*Wireframing*): Mendesain halaman Frontend spesifik administrator (*Super Admin Dashboard*) serta alur pengguna baru.
2. Formulasi Relasi Pangkalan Master-Data: Penjabaran entitas Autentikasi (`user`, `role`, `permission`) di ERD fisik TypeORM.
3. Modularisasi Tata Kelola API Backend: Penerapan skrip enkripsi JWT, validasi global *DTO Validator*, hingga pengesahan pelapis tata rute sistem.

## 3.2 Alat dan Bahan Tugas Akhir
### 3.2.1 Alat Tugas akhir
Rancangan pembuatan membutuhkan piranti keras dan perangkat penulisan gubahan piranti lunak:
- *Hardware*: Mesin Notebook dengan spesifikasi menengah-atas (RAM Minimum 8GB, Komputasi CPU x64 Multicore) untuk menahan komputasi lokal *React Server* dan *NestJS Fastify* bersama-sama secara asinkron.
- *Software*: Text Editor IDE terbaik (Visual Studio Code), Mesin Injeksi RDBMS PostgreSQL, Kerangka pilar Node.js, `npm`, dan kerangka uji antarmuka (Insomnia REST/Postman) .

### 3.2.2 Bahan Tugas akhir
Bahan dasar rancangan: *Product Requirement Document* simulatif alur perizinan korporat perihal fungsi Admin. Basis dataset dari inisiasi baris semai sistem (*database super admin seeder/migration script*).

## 3.3 Alur Tugas Akhir
*(Gambaran Flowchart Pembuatan Sistem Sisi Admin)*
1. Peluncuran integrasi fondasi Repositori kode Frontend dan *Boilerplate NestJS* TypeORM.
2. Tahap pembuatan dan injektor perangkai Modul Identitas Keamanan (`users-module`, strategi enkripsi token `auth-module`, dan kelas perisai keamanan `jwt-auth.guard`).
3. Koneksi Data antar dua spektrum: Mengikat UI tabel React antarmuka yang mengirim kueri `Get All User Status` ke REST API *Use Case* Modul Admin.

# BAB IV. HASIL DAN PEMBAHASAN

## 4.1 Pembahasan Hasil Integrasi Lintas-Peran (Menjawab RO-1)
Integrasi skala *Full-Stack* berbuah kesuksesan dengan berfungsinya beberapa panel fungsional esensial di sistem PLM:
1. **Dasbor Administrator**: Implementasi notifikasi waktu-nyata (*real-time polling*) memastikan Admin segera mengetahui pendaftar baru, sementara UI tabel memfasilitasi integrasi solid dengan API *Paging/Sorting*. Panel admin hanya menyajikan fungsionalitas relevan tanpa mengizinkan manipulasi identitas "Super Admin" lain.
2. **Ruang Kerja Product Manager (PM)**: Modul *Assessment Detail* berhasil diringkas dan memuat pandangan terpusat dari domain Teknikal, Bisnis, dan Hukum (Ringkasan Eksekutif), lalu terintegrasi ke dalam formulir keputusan PM untuk menghasilkan rekomendasi dan persetujuan.
3. **Dasbor Business Owner (BO)**: UI telah dilampirkan dengan peringatan strategis untuk proyek yang tertunda di ulasan (> 7 hari), rekam jejak audit (*audit trails*), serta kapabilitas penarikan hasil akhir ulasan sebagai dokumen cetak (*PDF Export*).

## 4.2 Pembahasan Uji Intersepsi Sistem Keamanan RBAC (Menjawab RO-2)
Validasi keamanan lapis gerbang (*Guards*) berjalan absolut antar-peran. Penulis menancapkan dekorator perisai spesifik bersintaks `@Roles(...)` sesuai dengan yurisdiksi jabatan ke *endpoint* masing-masing (*misalnya* `@Roles(RoleEnum.ADMIN)` atau `@Roles(RoleEnum.BUSINESS_OWNER)`). Hasil empiris mendemonstrasikan permohonan HTTP dari JWT beridentitas di luar hak modul yang dituju akan tertolak seketika (*403 Forbidden*) tanpa masuk memproses lapisan bisnis TypeORM, menjaga integritas alur PM dan laporan BO.

## 4.3 Tinjauan Hasil Sinkronisasi Dibanding Praktik Terdahulu
Struktur desain pengkodean sistem yang terklasterisasi utuh sedari lapis klien (*Frontend Context & Pages*) hingga struktur pemecah kode API `NestJS Clean Architecture` secara asertif menang jauh dalam perihal rasio keterbacaan kode (*code readability*) untuk rekayasawan tingkat lanjutan dibandingkan penggabungan tumpang-tindih API Express MVC di dalam satu folder monolith yang sering dipraktekan bertahun kemarin.

# BAB V. KESIMPULAN DAN SARAN

## 5.1 Kesimpulan
- Pendekatan implementasi *Full-Stack* (UI Panel dan peladen NestJS) sangat sukses memfasilitasi fungsionalitas berjenjang. Pusat kontrol **Administrator Role** tangguh mengamankan identitas, ruang **Product Manager** melancarkan antrian persetujuan produk dan agregasi laporan, serta **Business Owner** kini memiliki ruang taktis berisikan pengingat cerdas (*alerts*) dan kapabilitas ekspor rekam jejak.
- Fitur keamanan RBAC lintas JWT beradaptasi sangat memuaskan di tingkat atas skema lapis *Fastify/Node.js*, menciptakan isolasi operasional yang kokoh antar *role*, menjaga data PM dari jangkauan tak berizin dan menyekat manipulasi persetujuan administratif perusahaan.

## 5.2 Saran
- Menyarankan gubahan tambahan integrasi validasi otentikasi masukan menggunakan layanan seperti Google OAuth 2.0 atau SSO internal korporasi (*Active Directory*).
- Mendorong transisi arsitektur *real-time* ke arah protokol *WebSockets* secara universal, guna menggantikan *HTTP Polling Interval* pada sistem notifikasi pendaftaran sehingga latensi (*latency*) dan beban jaringan (*bandwidth*) berkurang di waktu sibuk operasional aplikasi.

# DAFTAR PUSTAKA
(Daftar referensi Jurnal Ilmiah/Publikasi akan dimasukkan dalam tahapan penulisan asli oleh mahasiswa. Mengacu format APA JARS)
1. Contoh, A., B. (2020). NestJS Best Practices.

# LAMPIRAN
- Cuplikan Blok Kode Sistem Penjaga Autentikasi JWT (Guards) di Repositori API.
- Tangkapan layar dari tampilan murni Administrator List/Users Dashboard UI (Frontend).
- Struktur Tabel Perancangan Otorisasi Relasional TypeORM Roles/Sistem Permissions.
