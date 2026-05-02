# Planner: Fitur Remember Me (Backend)

## Tujuan
Mengimplementasikan fungsi "Remember Me" untuk menyesuaikan waktu kadaluarsa JWT berdasarkan preferensi pengguna saat login.

## Detail Implementasi
1. **Pembaruan DTO (`src/modules/public/dto/login.dto.ts`)**:
   - Tambahkan field boolean opsional `rememberMe` ke `LoginDto` menggunakan `@IsOptional()` dan `@IsBoolean()`.

2. **Pembaruan UseCase (`src/modules/public/usecases/login.usecase.ts`)**:
   - Perbarui metode `doLogin` dan `doLoginAdmin` untuk menerima dan meneruskan flag `rememberMe` ke `performLogin`.
   - Di dalam `performLogin`, periksa flag `rememberMe`.
   - Jika `rememberMe` bernilai true, setel JWT `expiresIn` ke durasi yang lebih lama (misalnya, `'30d'`).
   - Jika `rememberMe` bernilai false, setel JWT `expiresIn` ke durasi yang lebih pendek (misalnya, `'1d'`).

3. **Pembaruan Controller (`src/modules/public/login.controller.ts`)**:
   - Tidak ada perubahan besar yang diperlukan karena DTO dan UseCase akan menangani field baru tersebut.
