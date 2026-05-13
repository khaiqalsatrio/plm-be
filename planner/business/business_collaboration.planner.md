# Planner: Business Collaboration & Sync

## Overview
Sinkronisasi draf dan alur komunikasi antara Business Reviewer dan Product Owner.

## Implementation Details
- **Real-time Save Draft**:
  - Menyimpan respons 5 pilar tanpa submit akhir.
  - Mencatat audit `SAVE_DRAFT`.
- **Return for Revision**:
  - Status berubah menjadi `RETURNED`.
  - Mengirim notifikasi instan (WARNING) ke Product Owner.
  - Mencatat alasan pengembalian di Audit Log.

## Definition of Done
- [x] Reviewer dapat menyimpan progres tanpa kehilangan data.
- [x] PO menerima notifikasi saat asesmen dikembalikan.
- [x] Seluruh perubahan terekam di Audit Trail.
