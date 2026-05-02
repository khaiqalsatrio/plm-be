# Planner: Product Manager Workspace (Decision Support & Governance)

Dokumen ini merangkum rencana implementasi fitur untuk role Product Manager (PM). Role ini bertugas sebagai "Gatekeeper" yang merangkum hasil review dari domain Teknis, Bisnis, dan Legal.

## 1. Dashboard Summary (Consolidated Risk View)
**Tujuan:** Memberikan pandangan utuh (*Big Picture*) bagi PM terhadap risiko dan skor produk dari berbagai sisi.

### Konsep Teknis
- **Data Aggregation:** Membuat endpoint API yang menggabungkan data dari tabel `assessment_responses` (Technical, Business, Legal) menjadi satu objek JSON.
- **UI View:** Halaman ringkasan yang menampilkan:
    - Radar Chart atau Bar Chart perbandingan skor tiap domain.
    - Tabel ringkasan yang menampilkan *Risk Level* dari masing-masing domain (Tech: High, Biz: Low, Legal: Medium).
    - Ringkasan komentar utama dari tiap reviewer.

## 2. Recommendation Statement
**Tujuan:** Memberikan landasan opini profesional dari PM sebelum diajukan ke Business Owner.

### Konsep Teknis
- **Database:** Menambahkan kolom `pm_recommendation` (type: text) dan `pm_id` (type: uuid) pada tabel `product_assessments` atau tabel approval terkait.
- **UI:** Sebuah *Textarea* yang wajib diisi oleh PM saat memberikan keputusan akhir.

## 3. Decision: Approve with Condition
**Tujuan:** Memberikan fleksibilitas dalam pengambilan keputusan bisnis.

### Konsep Teknis
- **Status Enum:** Menambahkan nilai baru pada enum keputusan/status: `APPROVED_WITH_CONDITION`.
- **Workflow Logic:** 
    - Jika PM memilih status ini, assessment tetap dianggap lanjut (pass), namun sistem akan menandai bahwa ada hutang kewajiban (kewajiban perbaikan) yang harus dipenuhi oleh PO.
    - Status ini membedakan produk yang benar-benar bersih (*Clean Approval*) dengan produk yang butuh pengawasan ekstra.

## Alur Kerja Terintegrasi
1. PM login dan masuk ke **PM Dashboard**.
2. PM memilih produk yang statusnya `reviewed` (Sudah selesai dinilai oleh 3 domain).
3. PM meninjau **Executive Summary**.
4. PM mengisi **Recommendation Statement**.
5. PM menekan tombol keputusan (**Approve / Approve with Condition / Reject**).
