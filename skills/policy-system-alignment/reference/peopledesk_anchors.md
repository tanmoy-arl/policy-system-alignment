# PeopleDesk anchors — verified 27 Dec 2026 (re-verify line numbers before citing)

Repo: **`arl/people-desk-arl-api`** (GitLab project 73, `https://gitlab.ibos.io/arl/people-desk-arl-api`), default branch **`main`**.
HEAD at verification: **`d8ca37bc`** (27-Dec-2026 10:07 UTC). Codebase is very active (749 commits in 25 Aug → 27 Dec 2026).
DB: `PeopleDeskARL` (ARL-MCP source `peopledesk_arl`, schema `saas`). Data dictionary: `PeopleDesk/read-me/Employee-HR-Data-Dictionary.md`.

## 1. Verified code anchors (line numbers = snapshot `d8ca37bc`; re-search before citing)

### Separation / resignation
- `PeopleDesk/Controllers/SAAS/Employee/EmployeeController.cs` — `CRUDEmployeeSeparation` :1968; `CRUDEmployeeSeparationWithClearance` :2018; exit-interview endpoints :2032-2074; `ReleasedEmployeeSeparation` :2126 (:2157-2174 checks `IsPipelineClosed && !IsReject` before setting `IsReleased = true`); `EmployeeSeparationListFilter` :3182; `AssetAssignByBooking` :7579; separation documents delete/update :2090-2126.
- `PeopleDesk/Services/SAAS/EmployeeService.cs` (huge — search only): `CRUDEmployeeSeparation` :4715; calls SP `saas.sprEmployeeSeparation` :4723; exit-interview draft answers :4856; `SendSeparationApplicationEmail` :5160; notice-day display :5204 (`noticeDays = lastWorkingDate − applicationDate`, `applicationDate = separation.DteSeparationDate ?? empInfo.DteApplicationDate`); exit interview :5342, :5395, :5454; workstation password `msg.AutoId + "@123"` :1652; hardcoded CC `mahmud@ibos.io`, `emdad@ibos.io` :1415 (also :13976, :17718); `CreateWorkstationUserAsync` :1375; `CheckEmailExists` :1319; `CRUDEmployeeAllBasicInfo` :2193 (`sprEmployeeCreateAndEdit`).
- `PeopleDesk/Data/Entity/EmpEmployeeSeparation.cs` — full column list (see §2).
- Separation entity fields: `IntSeparationId, IntEmployeeId, StrEmployeeName, StrEmployeeCode, StrEmployeeEmail, IntSeparationTypeId, StrSeparationTypeName, IntSeparationReasonId, StrSeparationReasonName, StrHRSeparationType, StrTypeOfTalent, StrCategoryOfExit, StrRegrettable, StrRehireEligible, DteSeparationDate, DteLastWorkingDate, StrDocumentId, StrReason, IntAccountId, IsReleased, IsExitInterviewDone, IsActive, IntCreatedBy, DteCreatedAt, IntUpdatedBy, DteUpdatedAt, IntPipelineHeaderId, IntCurrentStage, IntNextStage, StrStatus, IsPipelineClosed, IsReject, DteRejectDateTime, IntRejectedBy, IsVoluntary`.

### Approval pipeline & salary hold
- `PeopleDesk/Controllers/Global/ApprovalPipelineController.cs` — `EmployeeSeparationLandingEngine` :1856; `EmployeeSeparationApprovalEngine` :1872; salary hold set on stage pass :1931-1933 (`IntEmployeeStatusId = 4`, `StrEmployeeStatus = "Salary Hold"`, `DteSalaryHoldDate = application.DteLastWorkingDate`).
- `PeopleDesk/Services/SAAS/ApprovalPipelineService.cs` — salary hold :5714, :5742 (same `DteSalaryHoldDate = application.DteLastWorkingDate`).

### Clearance & final settlement
- `PeopleDesk/Controllers/SAAS/Employee/EmployeeClearanceController.cs` — config CRUD :22-91, `EmployeeClearancelsLanding` :99, `EmployeeClearancelsByConfigId` :118, `CreateClearanceApplication` :136, `EmployeeClearancensApprove` :151, `EmployeeClearancensApprovedThisMonth` :168, `ApproveClearancens` :183, report endpoints :199-234, `CreateFinalSettlement` :252, `UpdateFinalSettlement` :274, `FinalSettlementLanding` :297, `FinalSettlementById` :317.
- `PeopleDesk/Services/Global/EmployeeClearanceService.cs` — `NormalizeItSecondLast` ~:50; `GetClearanceApprovalConfigDepartments` ~:498; clearance creation ~:657+:694-742; `ApproveClearancens` ~:1085-1130 (Supervisor → Salary Hold :1105-1117; final serial → separation Approved + `IsPipelineClosed` :1095-1102); CPO/CHRO handling ~:1310-1345; `CreateFinalSettlement` :1529; `UpdateFinalSettlement` ~:1645; `FinalSettlementLanding` :1683; `FinalSettlementById` :1726.
- Clearance entities: `EmpClearanceApplication`, `EmpClearanceApplicationRow` (`StrDuesElementName`, `NumDuesAmount`, `IsClaim`), `EmpClearanceApplicationTransaction` (`IntSerial`, `StrStatus` bool, `StrDepartment`), `TblClearanceApprovalConfigHeader/Row`, DTOs in `PeopleDesk/Data/Entity/CreateClearanceApprovalConfigDTO.cs`.
- `PeopleDesk/Services/Report/EmployeeReportService.cs` — `PreEmployeeFinalSettlementReport` :1760; `UpdateSeparationApplicationCorrection` :2463; rejection clears `IsSalaryHold = false` :2542; final-settlement pro-rata fixes from AERP-4065 (869369ad, 21 Dec) and AERP-4238 (d85a2008, 27 Dec).
- `PeopleDesk/Controllers/Report/EmployeeReportController.cs` — `PreEmployeeFinalSettlementReport` :182, `UpdateSeparationApplicationCorrection` :228, `GetEmployeeDetails` :243 (now menu-permission guarded via 922050ef 21 Dec).

### Exit interview
- `EmpEmployeeSeparation.IsExitInterviewDone` (boolean only); `EmpExitInterviewAnsware` (Q&A rows; `isManagement` column), `EmpExitInterviewQuestion/Option/Designation`; endpoints `ExitInterviewQuestions` / `GetExitInterviewData` / `ExitInterviewAnswares` / `GetExitInterviewAnswares` (`EmployeeController.cs:2032-2074`); scripts `ExitInterview_AddIsManagement_AlterTable.sql`, `ExitInterview_SeedManagementQuestions.sql`.
- No outcome enum (Completed/Declined/Not attended), no invitation date. Live: `IsExitInterviewDone = 1` on 5 of 2,491 separations.

### Disciplinary / grievance
- `PeopleDesk/Services/SAAS/DisciplinaryMgmtService.cs` (~2128 lines) — Grievance (`TblGrievances` + categories/subcategories/misconducts/segments/appeals/committees/SLA) + Show Cause (`EmpEmployeeShowCauses`). Escalate-to-MD added 456f3909 (13 Dec).
- `PeopleDesk/Data/Entity/TblGrievance.cs` — fields incl. `DteIncidentDate`, `StrDescription`, `StrAttachment`, `StrFindings`, `StrOutcome`, `StrCommitteeReport`, `StrCategory`, `StrMisconduct`, `StrStatus`, `DteClosedDate`… No verified-loss, employee-response, competent-authority-name/designation, decision-date, approved-recovery-amount, separation link, s.27(3A) fields.
- `PeopleDesk/Models/Employee/DisciplinaryMgmtDTO.cs`, `Controllers/SAAS/Employee/DisciplinaryMgmtController.cs`.
- Live `saas.tblGrievances` / `saas.EmpEmployeeShowCauses` → invalid object name — check entity `ToTable(...)` mapping in `PeopleDeskContext.cs` before querying.

### Auth
- `AuthController.cs` :165 Base64 encode; `IsPasswordComplex` :1784; pwd expiry `DtePasswordExpDate = Now.AddMonths(3)` :861, :909, :1825-1838; `VerifyOtpToRecoverPassword` :3257; supplier reset region `AuthAppsController.cs` :1027.
- `AuthAppsController.cs` Base64 :69, :237, :770, :1051; app `GenerateRefreshToken` :715-716.
- `TokenService.cs` — `AddMonths(1)` :46, :87; `IsTokenValid` :98; `GenerateNewToken` :297; `GenerateRefreshToken` :344.
- `Program.cs` — JWT key from env `JwtSecret` in Production :118-137, hardcoded non-prod key, `JwtSettingsGuard.Validate` :140, bearer `ValidateAudience=false` :147, `ValidAlgorithms=HS256`, `ClockSkew=Zero`; Development global `AllowAnonymousFilter` :190-192; middleware order :320-368 (`UserValidityCheckedMiddleware` :358, `AuthRateLimitMiddleware` :368); `EnycriptionMiddleware` exclusions :520-573.
- `AuthRateLimitMiddleware.cs` — per-IP rules: VerifyOtp 10/min, SendOtp 5/min, RecoverPassword 10/min; **Login not limited**.
- `EmployeeMgmtHelper.cs` — OTP attempt lock (`:15`, `VerifyOTP` :163); `OtpHelper.cs` — 9-char OTP (3 letters + two 3-digit numbers).

### Documents, assets, handover (adjacent)
- `Controllers/Global/DocumentController.cs` (18 commits Dec 2026), `Services/Global/DocumentService.cs`, `Services/SAAS/EmployeeDocumentService.cs`, `Helper/SafeFileResult.cs`.
- `Controllers/SAAS/Asset/AssetController.cs`, `Services/SAAS/AssetService.cs`, `Services/SAAS/AssetManagement.cs`, `Data/Entity/AssetAssign.cs` (no return workflow; live `saas.AssetAssign` empty at check).
- Leave-replacement handover only: `lveLeaveApplication` cols `strHandoverTaskInfo` / `isHandoverTaskAgree`; scripts `CreateMenu_TaskHandoverAcknowledgement.sql`, `Live_01_…`, `Live_02_CreateMenu_HandoverTaskReport.sql`, `AlterProc_sprLeaveApplication_ReplacementEmployee.sql`, `AddStrHandoverTaskInfo_IsHandoverTaskAgree_LveLeaveApplication_AlterTable.sql`, `AddIntReplacementEmployeeId_LveLeaveApplication_AlterTable.sql`. **Not** resignation handover.
- New modules (not in older spec): `PeopleDesk/AiAccess/*.cs` (MCP server + OAuth, 26-27 Dec), `Controllers/SAAS/Event/EventController.cs` + `Services/SAAS/Event/*` (Event Management, Dec 12+), `PreOnboardingML/` + `PreOnboarding_*.sql` (Dec 22), `TblCareerPath.cs` / `CareerPathDTO.cs` (Dec 22-24), `Controllers/SAAS/ServiceDeskController.cs` (Dec 15-21), `HiredeskService.cs`.

### Notices / public / blocked endpoints (from prior spec cross-check)
- `GIOT`: `Services/Public/IotService.cs:174` — PLC `WriteAsync` still commented out; `Helper/DataFeederIntegrationHelper.cs` hardcoded `https://<plc-gateway-ip>:8882/accl/api/...` + TLS validation disabled.
- `KnowledgeGraphController.cs` — both `employees`, `departments` actions `[AllowAnonymous]`.
- `Controllers/GCIMgmt/OrganizationDocumentManagementController.cs:10` `[AllowAnonymous]`; `Controllers/SAAS/ExternalAnonymousController.cs:18` `[AllowAnonymous]`.

## 2. Live schema facts (people desk_arl, 27 Dec 2026)

- `saas.masterEmploymentType` (Account 1): **Intern 32 · Temporary Casual 34 · Probationary 35 · Permanent 36 · Contractual 37 · Casual 45 · Temporary Regular 54 · External Source 55 · Gig Employee 56 · Trainee 57**.
- `saas.EmpSeparationType` (Account 1): Resign 19, Termination 20, Dismissal 21, Discharge 22, Retirement 23, Others 24, Death 25 (other accounts have Resignation/Terminated/General…).
- `saas.empEmployeeSeparation` live columns: `intSeparationId, intEmployeeId, strEmployeeName, strEmployeeCode, strEmployeeEmail, intSeparationTypeId, strSeparationTypeName, intSeparationReasonId, strSeparationReasonName, dteSeparationDate, dteLastWorkingDate, strDocumentId, strReason, intAccountId, isReleased, isExitInterviewDone, isActive, intCreatedBy, dteCreatedAt, intUpdatedBy, dteUpdatedAt, intPipelineHeaderId, intCurrentStage, intNextStage, strStatus, isPipelineClosed, isReject, dteRejectDateTime, intRejectedBy, RowVer, strHRSeparationType, strTypeOfTalent, strCategoryOfExit, strRegrettable, strRehireEligible, isVoluntary`.
- Live aggregates at 27 Dec 2026: separations **2,491** · clearance apps **2,287** · final settlement headers **1,723** · released 1,776 · exit interview done **5**.
- Separations by employment type: Permanent 1,752 · Probationary 642 · Contractual 80 · Intern 12 · Gig Employee 4 · Temporary Regular 1.
- Notice gap `DATEDIFF(day, dteSeparationDate, dteLastWorkingDate)`: negative 8 · 0–29 = 1,678 · 30–59 = 557 · 60+ = 248 (avg 19.66 d). 2026 only: 1,195 total, **717 (<30 d, 60%)**, 1,028 (<60 d, 86%).
- `dteCreatedAt` vs `dteSeparationDate`: equal 1,988 · after 423 · before 80; `date(dteCreatedAt) > dteLastWorkingDate`: **251**. → `dteCreatedAt` = row insert, not submission date.
- `dteSeparationDate` vs `dteLastWorkingDate`: same 889 · before 1,594 · after 8 → `dteSeparationDate` behaves as application date, **not** LWD.
- `saas.empEmployeeBasicInfo` (49 cols): `intEmployeeBasicInfoId, strEmployeeCode, strCardNumber, strEmployeeName, intGenderId, strGender, intReligionId, strReligion, strMaritalStatus, strBloodGroup, intDepartmentId, intDesignationId, intSectionId, intGradeId, dteDateOfBirth, dteJoiningDate, dteInternCloseDate, dteProbationaryCloseDate, dteConfirmationDate, dteLastWorkingDate, intSupervisorId, intLineManagerId, intDottedSupervisorId, isSalaryHold, isActive, isUserInactive, isRemoteAttendance, intWorkplaceId, intBusinessUnitId, intEmploymentTypeId, strEmploymentType, intAccountId, dteCreatedAt, intCreatedBy, dteUpdatedAt, intUpdatedBy, strReferenceId, intWorkplaceGroupId, dteContactFromDate, dteContactToDate, intEmployeeRoleId, intEmployeeFunctionalRoleId, intEmployeeProcessRoleId, intCostCenterId, dteContractRenewalDate, intManagementTypeId, isSyncPending, intSubSectionId, RowVer, intEmpReqId`.
- `saas.empEmployeeBasicInfoDetails` (51 cols): `intDetailsId, intEmployeeId, strOfficeMail, strPersonalMail, strPersonalMobile, strOfficeMobile, intPayrollGroupId, strPayrollGroupName, intPayscaleGradeId, strPayscaleGradeName, intCalenderId, strCalenderName, intHRPositionId, strHRPostionName, intGradeId, intEmployeeStatusId, strEmployeeStatus, isActive, dteCreatedAt, intCreatedBy, dteUpdatedAt, intUpdatedBy, isTakeHomePay, strSalaryHoldReason, dteSalaryHoldDate, … , isCritical`. Status: **1 Active · 2 Inactive · 3 separation-related · 4 Salary Hold**. Login gate: `IntEmployeeStatusId != 1 && DteSalaryHoldDate < now`.
- `saas.pyrEmployeeSalaryElementAssignHeader`: `intEmpSalaryElementAssignHeaderId, intSalaryBreakdownHeaderId, strSalaryBreakdownHeaderTitle, intEmployeeId, intAccountId, intBusinessUnitId, numBasicORGross, numGrossSalary, numNetGrossSalary, isPerdaySalary, isActive, intCreateBy, dteCreateDateTime, …`.
- `saas.pyrSalaryBreakdownHeader`: `intSalaryBreakdownHeaderId, strSalaryBreakdownTitle, intAccountId, intSalaryPolicyId, strDependOn, isPerday, isDefault, isActive, …`.
- `saas.tblClearanceApprovalConfigRow`: `strDepartment`, `intSerialNo` (Supervisor, Line Manager, Unit Head, Finance, HR, IT, Admin Facility/Transport, Warehouse (Store), Production, Credit Control, Fair Price Shop, Electrical, Civil, Maintenance, Logistic & Distribution, CPO…).
- **No** "monthly rated" column in either employee table; proxy: `isPerdaySalary` / `isPerday`, and `sprPyrSalaryGenereateProcess.sql` treats `intEmploymentTypeid in (34,45)` as per-day-like (`:133, 377, 403, 419-422, 533-534`).
- **Blocked**: `INFORMATION_SCHEMA`, `sys.*` (`sys.sql_modules`), `auth.*` schema (SCHEMA_ACCESS_DENIED). Use `SELECT TOP 1 * FROM <table>` for columns. Table names follow entity `ToTable` mapping (e.g. `saas.empEmployeeBasicInfoDetails` plural; check `PeopleDeskContext.cs` for Disciplinary table names).

## 3. Repo facts for change analysis
- `list_commits` returns **max 100** per call; walk back via `ref=<oldest.short_id>`. `list_merge_requests` also caps at 100 (no paging). `list_tree` recursive caps at 100 entries. `get_commit(sha)` gives message + files + diffs (large diffs omitted).
- Commit volume in 25 Aug–27 Dec 2026: **749** (non-merge 422; Aug 28 · Sep 206 · Oct 131 · Nov 155 · Dec 229).
- DB scripts convention: `PeopleDesk/DB_SCRIPT/*.sql` (idempotent scripts; `USE [PeopleDeskARL]`). Menus/seeds in scripts (`CreateMenu_*.sql`).
- Working DB data dictionary copy: `PeopleDesk/read-me/Employee-HR-Data-Dictionary.md` (also `.claude/skills/peopledesk-senior-dotnet/Employee-HR-Data-Dictionary.md`).
- Prior deliverables (examples): `~/Desktop/Business Logic_AI/PeopleDesk/_CrossCheck_2026-12-27/` (spec cross-check + commits CSV); `~/Desktop/ARL Resignation Policy - PeopleDesk/` (01 report, 02 BRD, 03 email); `~/Desktop/HR Terminology Analysis/`.

## 4. Drive / Gmail notes (generic)

- Gmail signature: read it from the user's latest sent mail — `search_gmail_messages(query:"in:sent", include_headers:true)` → `get_gmail_message_content(message_id, body_format:"text")`. Copy the closing block (name, designation, unit, cell, email) exactly; never guess or reuse another person's signature.
- Gmail attachments: local paths must be under the MCP server's allowed attachment directory (e.g. `~/.workspace-mcp/attachments/`); Drive links usually work better than attachments.
- Google Drive: creating files in a folder works with `create_drive_file`; `update_drive_file` can fail with `403 appNotAuthorizedToFile` on files created by another client — create a new versioned file in the folder and tell the user to delete the old one. Files created by the same client can be updated later.
- Drive link format: `https://docs.google.com/document/d/<ID>/edit` (uploaded .md appears as a Google Doc link).
- ARL-MCP profile reminders: keep queries ≤ 300 rows; lookups by correlated scalar subquery (not JOIN — tenancy-scoped masters); never put PII in deliverables.
