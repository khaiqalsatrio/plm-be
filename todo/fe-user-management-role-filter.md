# Todo: Implementasi Filter Role Manajemen User

## Persiapan
- [x] Buat dokumen `planner/fe-user-management-role-filter.md`.
- [x] Buat dokumen `todo/fe-user-management-role-filter.md`.

## Integrasi Frontend (`UserManagement.tsx`)
- [x] Buka file `src/pages/Admin/UserManagement.tsx`.
- [x] Tambahkan tipe data statis atau daftar *Roles* untuk opsi filter.
- [x] Buat state `isFilterMenuOpen` (boolean).
- [x] Buat state `selectedRoleFilter` (string, nilai awal `'all'`).
- [x] Sisipkan elemen UI tombol "Filter" di sebelah kanan atau kiri *search bar* di bagian header halaman.
- [x] Buat komponen menu *dropdown* absolut yang muncul jika tombol filter diklik.
- [x] Terapkan logika penyaringan lokal pada data pengguna (menggabungkan logika pencarian nama/email dengan penyaringan *role*).
- [x] Tutup menu filter saat pengguna mengklik opsi atau mengklik di luar area menu (opsional melalui backdrop).

## Testing
- [x] Pastikan menu dapat dibuka/tutup dengan lancar.
- [x] Coba filter berdasarkan salah satu role (contoh: "Product Owner") dan pastikan tabel hanya menampilkan pengguna dengan role tersebut.
- [x] Kembalikan ke "Semua Role" dan pastikan seluruh daftar pengguna kembali muncul.
- [x] Pastikan tidak bentrok dengan fungsi pencarian (Filter role + Pencarian teks dapat berjalan bersamaan).

