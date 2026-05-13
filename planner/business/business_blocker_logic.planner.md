# Planner: Business Blocker Logic

## Overview
Sistem pencegahan/peringatan jika terdapat ketidaksesuaian strategis atau risiko bisnis fatal.

## Implementation Details
- **Soft Blocker (Automated)**:
  - Trigger: Skor `BUS-STRAT` ≤ 20.
  - Action: Munculkan peringatan visual di UI "Soft Blocker Detected".
- **Manual Blocker (User Triggered)**:
  - Action: Reviewer mengaktifkan toggle "Manual Business Blocker".
  - Validation: Wajib menyertakan justifikasi minimal 10 karakter di backend.

## Definition of Done
- [x] Peringatan otomatis muncul saat skor strategis rendah.
- [x] Toggle manual blocker berfungsi dan tervalidasi di backend.
- [x] Pencatatan status blocker di Audit Log.
