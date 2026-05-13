# Planner: Notification Engine (Technical)

## Deskripsi
Sistem notifikasi real-time untuk memberitahu pengguna mengenai perubahan status asesmen.

## Komponen Terkait
- **Frontend**: `NotificationDropdown.tsx`
- **Backend**: `CreateNotificationUseCase` & `Notification` Entity

## Kriteria Selesai
- [x] Mengirim notifikasi ke Reviewer saat ada tugas baru (`submitted`).
- [x] Mengirim notifikasi ke PO saat review selesai (`reviewed`).
- [x] Mendukung polling berkala untuk update data terbaru.
- [x] Menampilkan badge jumlah notifikasi belum terbaca.
