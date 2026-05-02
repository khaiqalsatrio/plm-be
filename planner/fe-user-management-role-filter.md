# Planner: Fitur Filter Role pada Manajemen User (Frontend)

## 1. Tujuan
Menambahkan kemampuan pemfilteran berdasarkan *Role* (Peran) pengguna di halaman Manajemen User. Fitur ini akan mempermudah Admin dalam mencari spesifik tipe pengguna seperti *Product Owner*, *Technical Reviewer*, atau *Admin* dari daftar yang panjang.

## 2. Kebutuhan UI/UX
- Sebuah tombol **Filter** dengan ikon corong (Filter) di sebelah bilah pencarian (*search bar*).
- Ketika diklik, tombol tersebut akan memunculkan menu *dropdown* melayang (*popover/dropdown*).
- Menu dropdown berisi opsi role yang tersedia:
  - Semua Role (Default)
  - Admin
  - Product Owner
  - Product Manager
  - Technical Reviewer
  - Business Reviewer
  - Business Owner
  - Legal Reviewer
  - Approver
- Menggunakan skema desain yang responsif dan mendukung *Dark Mode* sesuai tema aplikasi saat ini.

## 3. Perubahan Logika (State Management)
- Menambahkan `useState` untuk menyimpan status menu dropdown terbuka atau tertutup (`isFilterMenuOpen`).
- Menambahkan `useState` untuk menyimpan role yang sedang dipilih sebagai filter (`selectedRoleFilter`, default: `'all'`).
- Memodifikasi array yang di-render di dalam tabel. Daftar `users` (baik dari state lokal maupun hasil pemanggilan API) akan dilewatkan melalui fungsi filter `array.filter(user => user.role === selectedRoleFilter)` sebelum dirender, kecuali jika filter disetel ke `'all'`.

## 4. Komponen yang Terlibat
- File: `d:\SEMESTER6\MAGANG\plm-fe\src\pages\Admin\UserManagement.tsx`
- Ikon yang diperlukan: `Filter`, `Check` (opsional untuk menandai opsi terpilih), `ChevronDown`.
