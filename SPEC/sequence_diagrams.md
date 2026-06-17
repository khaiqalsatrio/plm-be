# PLM Product Assessment - Technical Sequence Diagrams

Dokumen ini menyediakan diagram sequence teknis yang merinci interaksi antara aktor (Client/User), Controller, Guard, Use Case, Repositories/Entities, serta subsistem pendukung (seperti Notification service dan MinIO storage) dalam sistem Product Lifecycle Management (PLM).

---

## 1. Alur Otentikasi Pengguna (User Authentication Flow)

Diagram ini menggambarkan proses login pengguna (baik admin maupun non-admin) dan bagaimana request selanjutnya divalidasi oleh `JwtAuthGuard`.

```mermaid
sequenceDiagram
    autonumber
    actor Client as User / Admin Client
    participant LC as LoginController
    participant LU as LoginUseCase
    participant UR as UserRepository
    participant AU as AuthAuditUseCase
    participant Guard as JwtAuthGuard

    %% Login Process
    Note over Client, UR: Proses Login (Otentikasi)
    Client->>LC: POST /v1/login (Username, Password, rememberMe)
    activate LC
    LC->>LU: doLogin(req, LoginDto)
    activate LU
    LU->>UR: findOne({ email_hash })
    activate UR
    UR-->>LU: Return User Entity (Password Hash, Role, DLL)
    deactivate UR
    
    LU->>LU: Verify Password (bcrypt.compare)
    
    opt Fingerprint Binding
        LU->>UR: update(user.id, { fingerprint })
    end
    
    LU->>LU: sign JWT Token (with Payload & Secret)
    LU-->>LC: Return User Details & Token
    deactivate LU
    
    LC->>AU: recordSafe({ req, action: 'login', status: 'success', userId })
    LC-->>Client: Respond with Token & User Metadata (HTTP 200)
    deactivate LC

    %% Request Guarding Process
    Note over Client, Guard: Request Selanjutnya (Otorisasi)
    Client->>Guard: HTTP Request with Header (Authorization: Bearer <Token>)
    activate Guard
    Guard->>Guard: Extract & Verify Token (jwt.verify)
    Guard->>Guard: Hash Token (SHA-256)
    
    participant RTR as RevokedTokenRepository
    Guard->>RTR: findOne({ token_hash })
    activate RTR
    RTR-->>Guard: Return RevokedToken or null
    deactivate RTR
    
    alt Token is Revoked
        Guard-->>Client: Respond 401 Unauthorized (Token Revoked)
    else Token is Valid
        Guard->>Guard: Bind user payload to request.logged
        Guard-->>Client: Allow request to proceed to Controller
    end
    deactivate Guard
```

---

## 2. Pembuatan dan Pengiriman Asesmen (Assessment Initiation & Submission Flow)

Alur ketika **Product Owner (PO)** membuat draf dokumen asesmen baru, menyimpan jawaban kuesioner, hingga mengirimkan dokumen tersebut agar siap ditinjau secara paralel.

```mermaid
sequenceDiagram
    autonumber
    actor PO as Product Owner (Client)
    participant PAC as ProductAssessmentController
    participant CAC as CreateAssessmentUseCase
    participant SAC as SubmitAssessmentUseCase
    participant ProdR as ProductRepository
    participant PAR as ProductAssessmentRepository
    participant ALR as AssessmentAuditLogRepository
    participant Notif as CreateNotificationUseCase

    %% Create Assessment
    Note over PO, PAR: Pembuatan Draft Asesmen
    PO->>PAC: POST /v1/product-assessments (CreateProductAssessmentDto)
    activate PAC
    PAC->>CAC: execute(CreateProductAssessmentDto, loggedUser)
    activate CAC
    CAC->>ProdR: findOne or create new Product
    CAC->>ProdR: save(Product Entity)
    CAC->>CAC: generateAssessmentNo()
    CAC->>PAR: save(ProductAssessment Entity as DRAFT)
    CAC->>ALR: save(AssessmentAuditLog as CREATE DRAFT)
    CAC-->>PAC: Return saved ProductAssessment
    deactivate CAC
    PAC-->>PO: Respond HTTP 201 Created (Draft Data)
    deactivate PAC

    %% Submit Assessment
    Note over PO, Notif: Pengiriman Asesmen (Submit)
    PO->>PAC: POST /v1/product-assessments/:id/submit
    activate PAC
    PAC->>SAC: execute(id, loggedUser)
    activate SAC
    SAC->>PAR: findOne(id, relations: ['product', 'responses'])
    activate PAR
    PAR-->>SAC: Return Assessment Details
    deactivate PAR
    
    SAC->>SAC: Validate PRD Compliance & Responses (Min. 1 response)
    
    SAC->>PAR: save(Assessment Entity as SUBMITTED)
    SAC->>ALR: save(AssessmentAuditLog as SUBMIT)
    
    opt Is Resubmission (Status was NEED_REVISION)
        SAC->>Notif: execute(Notify PM - Resubmit)
    end
    
    SAC-->>PAC: Return updated ProductAssessment
    deactivate SAC
    PAC-->>PO: Respond HTTP 200 OK (Submitted)
    deactivate PAC
```

---

## 3. Proses Penilaian Paralel oleh Reviewer (Parallel Review Flow)

Proses ketika penilai domain (Technical, Business, atau Legal Reviewer) memulai peninjauan, mengunggah lampiran opsional, menyimpan progres draf, dan mengirimkan keputusan akhir tinjauan domain.

```mermaid
sequenceDiagram
    autonumber
    actor Rev as Reviewer (Technical/Business/Legal)
    participant TRC as TechnicalReviewController
    participant SRU as SaveTechnicalReviewUseCase
    participant SubRU as SubmitTechnicalReviewUseCase
    participant RespR as AssessmentResponseRepository
    participant RevR as AssessmentReviewRepository
    participant PAR as ProductAssessmentRepository
    participant ALR as AssessmentAuditLogRepository
    participant Notif as CreateNotificationUseCase

    %% Start / Save Draft Review
    Note over Rev, RespR: Menyimpan Draft Tinjauan
    Rev->>TRC: POST /v1/technical-reviews/:id/responses (Saveresponses/Draft)
    activate TRC
    TRC->>SRU: execute(id, SaveTechnicalReviewDto, loggedUser)
    activate SRU
    loop For each response DTO
        SRU->>RespR: upsert response (Save/Update)
    end
    SRU-->>TRC: Return success metadata
    deactivate SRU
    TRC-->>Rev: Respond HTTP 200 OK
    deactivate TRC

    %% Submit Final Review
    Note over Rev, Notif: Pengiriman Penilaian Akhir (Submit)
    Rev->>TRC: POST /v1/technical-reviews/:id/submit (SubmitTechnicalReviewDto)
    activate TRC
    TRC->>SubRU: execute(id, SubmitTechnicalReviewDto, loggedUser)
    activate SubRU
    
    Note over SubRU: Start Transaction
    SubRU->>SubRU: Validate Corporate Grade (Check Blocker & min. 10 chars if score < 60)
    
    loop For each response DTO
        SubRU->>RespR: upsert response (Save/Update)
    end
    
    SubRU->>RespR: find(assessment_id, TECHNICAL responses)
    SubRU->>SubRU: Calculate final domain score (average)
    
    SubRU->>RevR: save(AssessmentReview Entity as REVIEWED)
    
    SubRU->>PAR: save(ProductAssessment status = REVIEWED, score, risk_level)
    SubRU->>ALR: save(AssessmentAuditLog as REVIEW)
    
    Note over SubRU: Commit Transaction
    
    SubRU->>Notif: execute(Notify PO - Review Finished)
    
    opt All Domains Finished (Technical, Business, Legal == REVIEWED)
        SubRU->>Notif: execute(Notify PM - Ready for PM Decision)
    end
    
    SubRU-->>TRC: Return success & final_score
    deactivate SubRU
    TRC-->>Rev: Respond HTTP 200 OK (Submitted)
    deactivate TRC
```

---

## 4. Keputusan dan Rekomendasi Manajer (PM Consolidation & Decision Flow)

Alur konsolidasi penilaian oleh **Product Manager (PM)** untuk menentukan keputusan akhir: menyetujui, mengembalikan untuk revisi, atau menolak usulan produk.

```mermaid
sequenceDiagram
    autonumber
    actor PM as Product Manager
    participant PMC as ProductManagerController
    participant FDU as SubmitFinalDecisionUseCase
    participant PAR as ProductAssessmentRepository
    participant AppR as AssessmentApprovalRepository
    participant ALR as AssessmentAuditLogRepository
    participant Notif as CreateNotificationUseCase

    PM->>PMC: POST /v1/product-managers/:id/decision (SubmitFinalDecisionDto)
    activate PMC
    PMC->>FDU: execute(id, SubmitFinalDecisionDto, loggedUser)
    activate FDU
    FDU->>PAR: findOne(id, relations: ['product'])
    activate PAR
    PAR-->>FDU: Return Assessment Details
    deactivate PAR
    
    alt If Decision is APPROVE / APPROVE_WITH_CONDITION
        FDU->>FDU: Validate that all 3 reviews are complete (REVIEWED)
        Note over FDU: Throws BadRequestException if incomplete
    end
    
    Note over FDU: Start Transaction
    
    FDU->>AppR: save(AssessmentApproval Record)
    
    alt Decision == REJECT
        FDU->>PAR: update overall_status = REJECTED
    else Decision == NEED_REVISION
        FDU->>PAR: update overall_status = NEED_REVISION
    else Decision == HOLD
        FDU->>PAR: update overall_status = IN_REVIEW (Wait)
    else Decision == APPROVE / APPROVE_WITH_CONDITION
        FDU->>PAR: update overall_status = APPROVED, approved_by, approved_at
    end
    
    FDU->>ALR: save(AssessmentAuditLog as REJECT / APPROVE / UPDATE)
    
    Note over FDU: Commit Transaction
    
    FDU->>Notif: execute(Notify PO of decision: APPROVED / REJECTED / NEED_REVISION)
    
    FDU-->>PMC: Return success response
    deactivate FDU
    PMC-->>PM: Respond HTTP 200 OK
    deactivate PMC
```

---

## 5. Persetujuan Manajerial Hybrid dan Validasi Sistem (Hybrid Approval & Verification Flow)

Alur penandatanganan dokumen di luar sistem (offline) oleh **Business Owner (BO)**, pengunggahan dokumen bertanda tangan oleh **Product Owner (PO)**, hingga verifikasi dan penutupan status asesmen oleh **Approver (System)**.

```mermaid
sequenceDiagram
    autonumber
    actor PO as Product Owner
    actor BO as Business Owner (Offline)
    actor App as Approver (System)
    participant PAC as ProductAssessmentController
    participant MinIO as MinioService
    participant AttR as AssessmentAttachmentRepository
    participant APC as ApproverController
    participant FVU as SubmitFinalValidationUseCase
    participant PAR as ProductAssessmentRepository
    
    %% Step 1: Export PDF
    Note over PO, PAC: Langkah 1: Ekspor & Penandatanganan Offline
    PO->>PAC: GET /v1/product-assessments/:id/export-pdf
    activate PAC
    Note over PAC: Generate PDF document using PDFKit
    PAC-->>PO: Stream PDF file download
    deactivate PAC
    
    PO->>BO: Present PDF document for signature
    BO-->>PO: Sign document (Wet ink / digital signature)

    %% Step 2: Upload Signed Document
    Note over PO, AttR: Langkah 2: Upload Dokumen Bertanda Tangan
    PO->>PAC: POST /v1/product-assessments/:id/attachments (Multipart Form Data)
    activate PAC
    Note over PAC: Check file type and limit
    PAC->>MinIO: putObject(Bucket, Filename, Stream)
    activate MinIO
    MinIO-->>PAC: Return object URL/key
    deactivate MinIO
    PAC->>AttR: save(AssessmentAttachment as SIGNED_DOCUMENT)
    PAC-->>PO: Respond HTTP 201 Created (Attachment Uploaded)
    deactivate PAC

    %% Step 3: Final Verification by Approver
    Note over App, PAR: Langkah 3: Validasi Akhir oleh Approver
    App->>APC: POST /v1/approvers/:id/validation (SubmitFinalValidationDto)
    activate APC
    APC->>FVU: execute(id, SubmitFinalValidationDto, loggedUser)
    activate FVU
    FVU->>PAR: findOne(id, relations: ['attachments', 'product'])
    activate PAR
    PAR-->>FVU: Return Assessment Details with Attachments
    deactivate PAR
    
    alt Decision == APPROVED
        FVU->>FVU: Verify if SIGNED_DOCUMENT attachment exists
        Note over FVU: Throws BadRequestException if missing
    end
    
    Note over FVU: Start Transaction
    FVU->>PAR: update overall_status = APPROVED (or REJECTED)
    FVU->>PAR: save audit log
    Note over FVU: Commit Transaction
    
    participant Notif as CreateNotificationUseCase
    FVU->>Notif: execute(Notify PO - Final status: APPROVED/REJECTED)
    
    FVU-->>APC: Return success response
    deactivate FVU
    APC-->>App: Respond HTTP 200 OK
    deactivate APC
```
