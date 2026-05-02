# TODO: Fitur Remember Me (Backend)

- [x] Perbarui `LoginDto` di `src/modules/public/dto/login.dto.ts` untuk menyertakan field boolean `rememberMe` yang opsional.
- [x] Perbarui `LoginUseCase` di `src/modules/public/usecases/login.usecase.ts` untuk menerima dan memproses flag `rememberMe`.
- [x] Implementasikan kadaluarsa JWT kondisional di `performLogin` (`30d` jika true, `1d` jika false).
