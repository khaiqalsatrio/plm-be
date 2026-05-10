# Planner - Template Active Status Toggle

## Ringkasan Fitur
Implementasi sakelar Aktif/Nonaktif pada template assessment untuk mengontrol ketersediaan template bagi Product Owner, sesuai dengan spesifikasi entitas `AssessmentTemplate`.

## Tujuan
- Memungkinkan Admin untuk menonaktifkan template tanpa menghapusnya.
- Sinkronisasi status `is_active` antara UI dan Database.
- Memberikan indikasi visual yang jelas jika template tidak aktif (Draft/Nonaktif).

## Arsitektur Teknis

### Backend (NestJS)
- **UseCase**: `ToggleTemplateStatusUseCase` untuk membalikkan nilai `is_active`.
- **Controller**: Endpoint `PATCH /v1/assessment-templates/:id/toggle-status`.
- **Security**: Proteksi menggunakan `RolesGuard(ADMIN)`.

### Frontend (React)
- **Service**: Penambahan metode `toggleTemplateStatus` di `templateService.ts`.
- **UI Component**:
  - Update `getStatusBadge` untuk menangani status nonaktif.
  - Penambahan desain kustom *Switch Toggle* di baris bawah kartu template.
  - Integrasi dengan `toast` untuk umpan balik instan.

## Alur Kerja
1. Admin mengklik tombol toggle pada kartu template.
2. Frontend mengirim permintaan PATCH ke Backend.
3. Backend memperbarui kolom `is_active` dan audit fields.
4. Frontend melakukan refresh data (`fetchTemplates`) dan menampilkan notifikasi sukses.
