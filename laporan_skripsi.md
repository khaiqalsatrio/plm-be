# HALAMAN JUDUL
*(Diisi oleh mahasiswa)*

# HALAMAN PENGESAHAN I
*(Diisi oleh mahasiswa)*

# HALAMAN PENGESAHAN II
*(Diisi oleh mahasiswa)*

# DAFTAR ISI
*(Diisi saat hasil akhir mencakup Daftar Tabel, Gambar, Singkatan)*

# INTISARI
Sistem *Product Lifecycle Management* (PLM) dirancang untuk memfasilitasi alur pendaftaran, peninjauan, hingga persetujuan produk korporat. Mengingat sistem ini digunakan oleh berbagai profil jabatan tingkat eksekutif, keamanan kontrol akses dan pengelolaan data master pengguna menjadi hal yang mutlak. Oleh karena itu, tugas akhir ini memfokuskan bahasannya pada perancangan skala *Full-Stack* (Antarmuka *Frontend* dan API *Backend*) khusus untuk **Modul Administrator dan Arsitektur Kelola Peran (RBAC)** di sistem PLM korporasi. Aplikasi *backend* dibangun menggunakan kerangka kerja Node.js NestJS dan basis data PostgreSQL (TypeORM), semetara keamanan rute dilindungi oleh *JSON Web Token* (JWT). Penelitian ini dikerjakan secara tim, di mana pencapaian pada laporan ini difokuskan pada hasil penciptaan panel Dasbor Admin yang terintegrasi secara asinkron (*real-time*) guna mengawasi hak akses (*Role*), sinkronisasi pendaftaran akun (*users*), serta pengelolaan *Master Data*. Hasil akhir studi menunjukkan bahwa arsitektur administrator terpusat berhasil menyajikan pengelolaan entitas pengguna yang transparan dan perlindungan otorisasi yang tahan terhadap peretasan profil *non-admin*.

*Kata Kunci: Product Lifecycle Management, Full-Stack, NestJS, Administrator Dashboard, RBAC.*

# ABSTRACT
*The Product Lifecycle Management (PLM) system is designed to facilitate the flow of product registration, review, and corporate product approval. Given that this system is used by various profiles of executive-level positions, access control security and user master data management are absolute necessities. Therefore, this thesis focuses its discussion on the Full-Stack scale design (Frontend interface and Backend API) specifically for the **Administrator Module and Role Management Architecture (RBAC)** in corporate PLM systems. The backend application is built using the Node.js NestJS framework and PostgreSQL database (TypeORM), while route security is protected by JSON Web Token (JWT). This research was conducted in a team, where the achievements in this report are focused on the creation of an Admin Dashboard panel that is asynchronously integrated (real-time) to supervise access rights (Role), user registration synchronization, and Master Data management. The final results of the study indicate that the centralized administrator architecture successfully provides transparent user entity management and authorization protection that is resistant to hacking by non-admin profiles.*

*Keywords: Product Lifecycle Management, Full-Stack, NestJS, Administrator Dashboard, RBAC.*

# BAB I. PENDAHULUAN

## 1.1 Latar Belakang
Dalam mengembangkan dan meluncurkan layanan produk korporasi, evaluasi berlapis wajib dilakukan oleh jabatan berbeda, seperti manajer proyek, pengurus legal hukum, dan pimpinan bisnis (*Business Owner*). Perpindahan lalu lintas dokumen antar peran (*Role*) ini berada di dalam sebuah portal yang dikenal sebagai sistem informasi terpusat *Product Lifecycle Management* (PLM). Mengingat sistem informasi diakses secara masif oleh banyak profil pengguna yang memiliki jabatan krusial di perusahaan, maka pengaturan hak akses atau *Role-Based Access Control* (RBAC) menjadi fondasi keamanan paling penting. Seringkali, kurangnya kendali panel administrator sentral mengakibatkan kebocoran atau ketumpangtindihan dokumen rahasia produk, misalnya peninjau staf biasa yang seharusnya tidak berhak mengakses matriks keuntungan pimpinan pusat ternyata tidak sengaja menerima akses tersebut akibat sistem yang rentan. Oleh karena itu, korporasi memerlukan rancang bangun aplikasi modul *"Super Administrator"* utuh (dari antarmuka Web *Frontend* hingga perancangan REST API *Backend*) untuk memastikan bahwa pembuatan akun baru, perizininan, pendaftaran manajemen produk, hingga manajemen peran, dipantau secara ketat.

## 1.2 Rumusan Masalah
Berdasarkan pilar permasalahan operasional *role-based* antarmuka administratif sistem di atas, maka rumusan masalah ditekankan pada pertanyaan:
1. Sering terjadinya kesalahan manajemen kendali otorisasi (*Authorization*) yang membuat antar modul jabatan manajer saling bocor atau terkunci di dalam portal PLM.
2. Memerlukan perancangan panel aplikasi pengontrol (*Administrator Dashboard*) menyeluruh secara *Full-stack* (Antarmuka dan *Backend*) yang dapat melayani fitur pembuatan akun pengguna, perizinan (*roles & permissions*), validasi profil tanpa membebani lalu lintas (*traffic*) server utama.

## 1.3 Batasan Masalah
Tugas akhir ini memberikan batasan-batasan teknis berikut sebagai jalur panduan:
1. Sistem besar PLM ini dibuat secara berpasangan dalam skala tim, sehingga pengerjaan **tugas akhir ini dibatasi dan difokuskan murni** pada implementasi *Full-Stack* (Sisi Frontend UI dan Sisi Backend API NestJS) untuk skop **Pusat Administrator (Admin Role)**, sistem keamanan Autentikasi (JWT) tipe *Role-Based Access Control* (RBAC), serta Modul Manajemen Pengguna (*Users* / *Master Data*). Modul operasional seperti Dashboard Pimpinan dan Modul Review ditelaah oleh rekan peneliti lain.
2. Secara peranti lunak, integrasi dikembangkan tanpa melibatkan pustaka lisensi berbayar eksternal. Sisi klien (*Frontend*) dibangun berpadu terpusat dengan peladen API murni berbasis kerangka *Node.js (NestJS dan Fastify)* dan *Database Relasional* (PostgreSQL).

## 1.4 Tujuan Tugas Akhir
Tujuan dari rancang bangun sistem modul Administratif ini adalah:
1. Merancang API terpusat peladen Nestjs yang memisahkan urusan otentikasi (Pendaftaran, *Login*, *Logout* JWT) dan Pengelolaan Pengguna (*Users*, Sistem Otorisasi Akses).
2. Mendesain dan mengimplementasikan antarmuka *Frontend Role Admin Dashboard* yang nyaman *(user friendly)*, fungsional, dan dapat secara terangkai (sinkron) menarik data dari *backend database* TypeORM.
3. Mendirikan algoritma RBAC di lini belakang *routing* guna me-reduksi probabilitas manipulasi dokumen oleh entitas tak dikenal tanpa menghilangkan stabilitas sistem aplikasi.

## 1.5 Manfaat Tugas Akhir
Manfaat penerapan hasil penelitian penciptaan modul Admin di proyek raksasa korporat:
1. Memberikan referensi bagi ilmu rekayasa perangkat lunak tentang metodologi penjahitan fungsionalitas antara React/Antarmuka UI (Frontend) di dalam portal sistem dengan *micro-framework backend Use-case* NestJs.
2. Membuat arsitektur perlindungan RBAC di mana manajer TI (Admin) di korporasi tidak perlu membuka basis data fisik lagi jika ingin mematikan status akun korporat yang sedang bermasalah atau mendelegasi *role*.

## 1.6 Sistematika Penulisan
### 1.6.1. Bab I
Bab pendahuluan menjabarkan secara rinci tentang landasan alasan utama mengapa peran Modul Utama (*Administrator*) diciptakan dan letak porsi bahasan tugas akhir secara berkelompok dengan batasan cakupan *Full-Stack User/Admin Moduls*.
### 1.6.2. Bab II
Bab ini melandasai struktur literatur keilmuan dan kerangka teknologi pemograman seperti pembedahan JWT (Jason Web Token), *Guard* pada NestJS, dan *Dependency Injection*.
### 1.6.3. Bab III
Bab alur penelitian menjabarkan spesifikasi perangkat yang dipakai (OS, bahasa pemograman asinkron), set data, rekayasa kebutuhan perangkat lunak (ERD Role-User) dan peta rancangan tata kelolanya.
### 1.6.4. Bab IV
Bab tentang pemaparan lengkap atas perancangan algoritma pengelompokan (*clustering*) modul Administarif. Penulis akan membedah tangkapan antarmuka UI *Frontend* dari sistem administrasi pengguna dikombinasikan cuplikan logika REST API sisi *backend*-nya.
### 1.6.5. Bab V
Bab kompilasi simpulan dari *Research Questions* (RQ) serta usulan kemajuan riset (*Saran*).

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
- RO1: Bagaimana penerapan pola rancangan spesifik UI Dasbor Administrator mempermudah transisi sinkronisasi data Master entitas di repositori API sistem? (RQ1)
- RO2: Bagaimana hasil keandalan pencegatan (*interceptor*) RBAC di dalam gerbang lapisan penjaga sistem NestJS dalam menahan pergerakan pemanggilan rute pengguna (*non-admin*) secara ilegal? (RQ2)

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

## 4.1 Pembahasan Hasil Sinkronisasi Dasbor Administrator (Menjawab RO-1)
Integrasi skala *Full-Stack* berbuah manis saat panel administrator dan basis API Restful mampu bertukar gubahan muatan *JSON*. Implementasi sisi pengguna menampilkan *sidebar* manajemen profesional yang bebas rintangan memori kaku, sementara repositori peladen di belakang berhasil meredam struktur baris fungsi menggunakan `AdminController` - mendelegasi eksekusi akhir murni ke file seperti `get-user.usecase.ts` dan `auth.usecase.ts`. Komponen Tabel User pada *Frontend* terintegrasi solid dengan API *Paging/Sorting* `plm-be`.

### 4.1.1 Pengendali Entitas Profil (Keamanan Sistem)
Panel antarmuka administrasi didesain tidak menampilkan parameter profil "Super Admin" lain akibat adanya batasan `where` kondisional di logika barisan kontroler NestJS, hal tersebut membuktikan sinkronisasi UI-API aman serta tahan manipulasi.

## 4.2 Pembahasan Uji Intersepsi Sistem Keamanan RBAC (Menjawab RO-2)
Validasi keamanan lapis gerbang (*Guards*) berjalan absolut. Penulis menancapkan dekorator perisai khusus bersintaks `@Roles(RoleEnum.ADMIN)` kepada semua modul API administratif peka seperti `master-data/business-units` dan `users/register`. Hasil empiris dalam posman simulasi mendemonstrasikan; permohonan HTTP (*Request*) dari JWT beridentitas *Product Manager* terpental secara instan dengan mengembalikan kode kegagalan keamanan HTTP Kode Dasar *403 Forbidden* tanpa sempat membebani mesin TypeORM memproses validasi pangkalan data sedikitpun. 

## 4.3 Tinjauan Hasil Sinkronisasi Dibanding Praktik Terdahulu
Struktur desain pengkodean sistem yang terklasterisasi utuh sedari lapis klien (*Frontend Context & Pages*) hingga struktur pemecah kode API `NestJS Clean Architecture` secara asertif menang jauh dalam perihal rasio keterbacaan kode (*code readability*) untuk rekayasawan tingkat lanjutan dibandingkan penggabungan tumpang-tindih API Express MVC di dalam satu folder monolith yang sering dipraktekan bertahun kemarin.

# BAB V. KESIMPULAN DAN SARAN

## 5.1 Kesimpulan
- Pendekatan implementasi *Full-Stack* (UI Panel dan peladen NestJS) dengan fokus kepada pengadaan otoritas pusat **Administrator Role** dinilai sangat sukses memberikan manajemen kontrol kendali mutlak di atas alur operasional internal (registrasi akun, pencabutan identitas, pengamatan data statistik registrasi).
- Fitur keamanan RBAC lintas JWT tidak terbukti kedaluwarsa melainkan beradaptasi sangat memuaskan di tingkat atas skema lapis *Fastify/Node.js*, menciptakan benteng siber gerbang solid pembeda identitas jabatan di aplikasi bisnis berbasis PLM ini.

## 5.2 Saran
- Menyarankan gubahan tambahan integrasi validasi Otoritas Masuk via layanan terkelola di gerbang depan, semisal Google OAuth 2.0 atau SSO internal perusahaan masa depan (*Active Directory*) untuk panel pendaftaran Admin.
- Sistem notifikasi waktu-nyata lanjutan di UI Administratif khusus menggunakaan perantara koneksi *WebSockets* alih-alih melakukan *Polling Interval HTTP* untuk menekan batas penggunaan pita jaringan (*bandwidth*).

# DAFTAR PUSTAKA
(Daftar referensi Jurnal Ilmiah/Publikasi akan dimasukkan dalam tahapan penulisan asli oleh mahasiswa. Mengacu format APA JARS)
1. Contoh, A., B. (2020). NestJS Best Practices.

# LAMPIRAN
- Cuplikan Blok Kode Sistem Penjaga Autentikasi JWT (Guards) di Repositori API.
- Tangkapan layar dari tampilan murni Administrator List/Users Dashboard UI (Frontend).
- Struktur Tabel Perancangan Otorisasi Relasional TypeORM Roles/Sistem Permissions.
