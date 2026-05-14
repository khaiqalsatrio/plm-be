# Planner: Approver Help Center (Pusat Bantuan)

## Deskripsi Fitur
Halaman panduan dan dukungan (FAQ) spesifik untuk role Approver yang menjelaskan tata kelola, kriteria dokumen, aturan SLA, wewenang pembatalan, serta jejak audit.

## Lokasi dan Integrasi
- **Path**: `src/pages/Shared/HelpCenter.tsx`
- **Integrasi UI**:
  - Komponen disesuaikan berdasarkan deteksi role pengguna aktif (Approver).
  - Terintegrasi langsung dengan tautan di Carousel Dashboard (tombol "Pelajari Lebih Lanjut" mengarah ke Pusat Bantuan).

## Konten Utama
1. **Verifikasi Bukti**: Penjelasan mengenai perbedaan antara Bukti Fisik (Physical Evidence) dan Persetujuan Digital (Digital Intent).
2. **Aturan Penolakan**: Syarat pembatalan atau *Reject* jika dokumen tidak memenuhi standar korporasi.
3. **SLA (Service Level Agreement)**: Tata waktu verifikasi (batas kritis 2 hari).
4. **Audit Trail**: Penjelasan bahwa tindakan final mengunci data selamanya demi kepatuhan (compliance).

## Status Implementasi
- [x] Deteksi Role Dinamis
- [x] Konten Khusus Approver (Tingkat Korporat)
- [x] UI Akordion Interaktif (Lucide-React)
- [x] Integrasi Deep-Link dari Dashboard
