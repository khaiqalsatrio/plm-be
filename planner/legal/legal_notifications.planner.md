# Planner: Legal Review Notifications

## Overview
Sistem notifikasi otomatis untuk memberitahu pihak terkait tentang progres tinjauan hukum.

## Implementation Details
- **Trigger Points**:
  - Saat Reviewer mulai meninjau (Opsional).
  - Saat Reviewer men-submit hasil akhir -> Notifikasi ke PO.
  - Saat Reviewer mengembalikan asesmen -> Notifikasi ke PO.
- **Service**: `NotificationModule` & `CreateNotificationUseCase`.

## Definition of Done
- [x] Notifikasi muncul di lonceng (UI).
- [x] Notifikasi berisi link langsung ke asesmen terkait.
- [x] Pesan notifikasi informatif (mencantumkan skor/hasil).
