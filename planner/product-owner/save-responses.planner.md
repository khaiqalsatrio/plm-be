# Planner - Save Assessment Responses

## Fungsi
Menyimpan jawaban instrumen kuesioner yang diisi oleh Product Owner.

## Langkah-langkah
1.  **Iterasi Jawaban**: Lakukan loop pada array responses dari DTO.
2.  **Upsert Logic**: 
    *   Jika sudah ada jawaban untuk `question_id` & `assessment_id` oleh `OWNER`, lakukan update.
    *   Jika belum ada, buat record baru di `AssessmentResponse`.
3.  **Meta Data**: Simpan `section_id` dan `criteria_id` untuk kemudahan pelaporan.
4.  **Reviewer Type**: Paksa nilai ke `owner`.

## Endpoint
`POST /v1/product-assessments/:id/responses`
