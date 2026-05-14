# Planner: Antrean Keputusan (Decision Queue)

## Deskripsi
Daftar kerja (worklist) bagi Manajer Produk untuk melihat semua asesmen yang memerlukan tinjauan akhir dan keputusan strategis.

## Fitur Utama
- **Dual View Mode**: Pilihan tampilan Daftar (List) untuk efisiensi atau Kotak (Grid) untuk visibilitas visual yang lebih baik.
- **Informasi Produk Lengkap**: Menampilkan Nomor Asesmen, Nama Produk, Kategori, dan Skor Agregat secara langsung.
- **Advanced Filtering**: Penyaringan berdasarkan status asesmen dan level risiko (High, Medium, Low).
- **Search Engine**: Pencarian cepat berdasarkan nama produk atau nomor asesmen.
- **Pagination**: Navigasi data yang efisien untuk volume asesmen yang besar.

## Implementasi Teknis
- **Frontend**: `src/pages/ProductManager/DecisionQueue.tsx`
- **Backend Use Case**: `GetProductManagerQueueUseCase`
- **Endpoint API**: `GET /api/v1/product-managers/queue`
- **Isolasi Data**: Filter otomatis berdasarkan PM yang sedang login.

## Status: 100% Selesai
