# API phase-by-phase development guide

This document describes how to migrate the **Simplified Accounting** backend to ASP.NET Core Web API in [`simplified-accounting-dotnetcore`](../README.md), phase by phase. The legacy Web Forms app in `simplified-accounting-system` is **not modified**; behavior is preserved by calling the same stored procedures through the ported **Service** and **Data** layers.

**Scope (agreed):** operational workflows A–E, financial reports, master data/admin APIs, and **JWT Bearer** authentication.

**Reference:** feature requirements are documented in [simplified-accounting-system/README.md](../../simplified-accounting-system/README.md).

---

## Prerequisites

| Item | Detail |
|------|--------|
| Database | SQL Server database `EchoLogyxErp` (SSDT publish + seed from legacy project) |
| Connection string | `DefaultConnection` in `src/EchoLogyxErp.Accounting.WebAPI/appsettings.json` |
| Solution | `src/EchoLogyxErp.slnx` — startup project `EchoLogyxErp.Accounting.WebAPI` |
| Demo users | e.g. `preparer1` / `Admin@123` (when seed includes users) |

---

## Architecture snapshot

```text
Client (Swagger / future Blazor)
        │
        ▼
EchoLogyxErp.Accounting.WebAPI   ← Controllers, Request models, JWT, validation
        │
        ▼
EchoLogyxErp.Accounting.Service  ← Business logic (already async)
        │
        ▼
EchoLogyxErp.Accounting.Data     ← Dapper + stored procedures
        │
        ▼
SQL Server (EchoLogyxErp)
```

**Conventions for every phase:**

- Routes: `api/accounting/{resource}/...` via `EchologyxRoutePrefix`
- Success body: `ResponseMessage<T>`
- Validation: `Models/Requests/*` with `DataAnnotations` + global `ModelValidationAttribute`
- Tenant scope: use `LoggedInUser.CompanyId` and `LoggedInUser.UserId` on protected endpoints — do not trust client-supplied company/user ids for mutations

---

## Phase 0 — API infrastructure

**Goal:** Shared plumbing so later phases only add endpoints and request types.

### Tasks

- [x] Register `ModelValidationAttribute` in `WebAPI/DependencyInjection.cs` (`AddApiServices`) alongside `CustomExceptionFilter`
- [x] Confirm `IHttpContextAccessor` is registered for `LoggedInUserService`
- [x] Extend `EchologyxRoutePrefix.cs` with constants for all resources (auth, supplier-bills, vouchers, material-receives, reports, companies, suppliers, etc.)
- [x] Standardize controllers: `[ApiController]`, route prefix (remove default `api/[controller]` stubs)
- [x] Create folder `WebAPI/Models/Requests/` and optional base types (e.g. `PagedRequest`, `DateRangeReportRequest` with `IValidatableObject` for `FromDate <= ToDate`)
- [ ] Enable `[Authorize]` on `BaseApiController` once Phase 1 login works (deferred to Phase 1)

### Key files

| File | Purpose |
|------|---------|
| `WebAPI/DependencyInjection.cs` | Global filters |
| `WebAPI/EchologyxRoutePrefix.cs` | Route constants |
| `WebAPI/Controllers/BaseApiController.cs` | `LoggedInUser` access |
| `WebAPI/Providers/ModelValidationAttribute.cs` | 400 + `ResponseMessage<bool>` |

### Exit criteria

- Solution builds
- Invalid `[FromBody]` request on a sample endpoint returns `400` with `ResponseMessage` error text
- Route prefix pattern documented and used on at least `CompanyController`

---

## Phase 1 — Authentication (JWT Bearer)

**Goal:** Replace Web Forms session with token-based auth; satisfy `LoggedInUserService` claim types `x-user-id` and `x-company-id`.

### Tasks

- [x] Port legacy `AuthService` to dotnetcore as `IAuthService` / `TryLoginAsync` (use `IUserRepository.GetUserByUserNameAsync`, `PasswordHasher`)
- [x] Register `services.AddScoped<IAuthService, AuthService>()` in `Service/DependencyInjection.cs` (uncomment/add)
- [x] Add NuGet `Microsoft.AspNetCore.Authentication.JwtBearer` to WebAPI project
- [x] Add `Jwt` section to `appsettings.json` / `appsettings.Development.json` (Key, Issuer, Audience, ExpirationMinutes)
- [x] Configure `Program.cs`: `AddAuthentication` + `AddJwtBearer`; issue claims matching `ApplicationConstants.UserID` and `ApplicationConstants.CompanyId`
- [x] Optional: `ClaimTypes.Role` from user `RoleCode` for future policies
- [x] Implement `AuthController`: `POST api/accounting/auth/login`
  - Request: `LoginRequest` (`[Required]` userName, password)
  - Response: `LoginResponse` (token + user profile fields aligned with legacy `PortalUser`)
- [x] Apply `[Authorize]` on `BaseApiController`; `AuthController` is `[AllowAnonymous]`
- [x] Swagger: Bearer security definition and “Authorize” button

### Exit criteria

- Login returns JWT; Swagger authorized calls resolve `LoggedInUser` without exceptions
- Unauthenticated call to a protected endpoint returns **401**
- Wrong password returns clear error (no token)

---

## Phase 2 — Operational workflow APIs

**Goal:** REST coverage for requirements **A–E**, material receives (bill source), and report datasets. Maps to legacy pages in the system README.

### Workflow map

| Req | Role (demo) | Controller | Service |
|-----|-------------|------------|---------|
| A | Bill Preparer | `SupplierBillsController` | `ISupplierBillService` |
| B | Accountant Executive | `SupplierBillsController` | `ISupplierBillService` |
| C | Voucher Clerk | `VouchersController` | `IVoucherPostingService` |
| D | Accountant Senior | `VouchersController` | `IVoucherPostingService` |
| E | Account Manager | `VouchersController` | `IVoucherPostingService` |
| MRR demo | — | `MaterialReceivesController` | `IMaterialReceiveService` |
| Reports | — | `ReportsController` | `IReportService`, `ITrialBalanceReportService` |

### 2A — Supplier bills (`SupplierBillsController`)

| Method | Route | Request model |
|--------|-------|----------------|
| GET | `next-bill-no` | — |
| GET | `search` | `SearchSupplierBillsRequest` |
| GET | `{id}` | route |
| GET | `{id}/details` | route |
| GET | `billable-material-receives` | `BillableMaterialReceivesRequest` |
| GET | `{id}/journal-preview` | route |
| POST | `save-draft` | `SaveSupplierBillDraftRequest` |
| POST | `{id}/submit` | route |
| POST | `{id}/accept` | route |
| POST | `{id}/reject` | `SupplierBillReasonRequest` |
| POST | `{id}/return-for-correction` | `SupplierBillReasonRequest` |

**Checklist**

- [x] All endpoints implemented and delegate to `*Async` service methods
- [x] Draft save requires at least one `materialReceiveId`
- [x] Reject/return require non-empty `reason`

### 2B — Vouchers (`VouchersController`)

**Reads:** `next-post-no`, `search`, `{id}`, `{id}/lines`, `temp-lines`, `temp-balance`, `pending-bills` (query: `accountId`, optional dates)

**Commands:** POST/DELETE `temp-lines`, `clear-temp-lines`, `{id}/begin-edit`, `save`, `{id}/approve`, `{id}/reject`, DELETE `{id}`

**Request models (examples):** `SearchVouchersRequest`, `SaveVoucherRequest`, `SaveVoucherTempLineRequest`, `RejectVoucherRequest`, `PendingBillsRequest`

**Checklist**

- [x] Payment workflow: `pending-bills` usable for approved/outstanding BVs
- [x] Reject requires `rejectionReason`
- [x] Temp line amounts validated (`>= 0`)

### 2C — Material receives (`MaterialReceivesController`)

Mirror `MaterialReceive.aspx` service usage: search, get, details, items, inventory accounts, temp lines, save, delete, begin-edit.

**Checklist**

- [x] Parity with `IMaterialReceiveService` public API
- [x] Billable MRR available to supplier bill flow (Phase 2A)

### 2D — Reports (`ReportsController`)

| GET route | Request | Service method |
|-----------|---------|----------------|
| `trial-balance` | `DateRangeReportRequest` | `GetTrialBalanceReportAsync` |
| `general-ledger` | `GeneralLedgerReportRequest` | `GetGeneralLedgerReportAsync` |
| `supplier-ledger` | `GeneralLedgerReportRequest` | `GetSupplierLedgerReportAsync` |
| `payment-register` | `PaymentRegisterReportRequest` | `GetPaymentRegisterReportAsync` |
| `ap-aging` | `ApAgingReportRequest` | `GetApAgingReportAsync` |
| `voucher/{voucherId}` | route | `GetVoucherReportAsync` |

**Checklist**

- [x] Date range validation on shared request base
- [x] RDLC export: PDF (default) and Excel (`format=excel`) file downloads via `IRdlcReportRenderer` and templates under `WebAPI/Reports/`
- [x] Empty datasets return `404` (not an empty file)

### Phase 2 exit criteria (end-to-end smoke)

With JWT as `preparer1`:

1. Search billable material receives → save draft → submit  

With JWT as `exec1`:

2. Search submitted bills → journal preview → accept  

With JWT as `senior1`:

3. Search submitted vouchers → approve  

With JWT as `manager1`:

4. `pending-bills` → create/post payment voucher (via save flow)  

Optional: run report endpoints with date filters and non-empty result on seeded data.

---

## Phase 3 — Master data and admin APIs

**Goal:** APIs for master setup pages and user administration (no legacy Web Forms changes).

### Controllers and services

| Controller | Service | Actions |
|------------|---------|---------|
| `CompanyController` | `ICompanyService` | List, get, create, update, delete (fix list vs paging params) |
| `SuppliersController` | `ISupplierService` | List (company-scoped), CRUD |
| `ChartOfAccountsController` | `IChartOfAccountService` | Tree, GL lists, save/update/delete (`ChartOfAccountSaveRequest` → `ChartOfAccountSaveCommand`) |
| `CostCentersController` | `ICostCenterService` | CRUD |
| `CostCenterGroupsController` **(new)** | `ICostCenterGroupService` | CRUD |
| `CurrencyController` | `ICurrencyService` | CRUD (company scope) |
| `PaymentModeController` | `IPaymentModeService` | CRUD |
| `VoucherTypesController` | `IVoucherTypeService` | CRUD |
| `VoucherTypePaymentModesController` **(new)** | `IVoucherTypePaymentModeService` | List mappings, set mapped modes |
| `UsersController` **(new)** | `IUserService`, `IRoleService` | User CRUD; GET roles for dropdowns |

### Request model guidelines

- Create/update DTOs expose only fields collected on legacy master pages
- Password fields: `[Required]` on create; `UpdateUserRequest` with `changePassword` flag
- Map DTOs → `EchoLogyxErp.Accounting.Data.Entities` in controllers (thin mapping)

### Phase 3 exit criteria

- [x] Each master entity supports at least the same operations as legacy services
- [x] Swagger documents all routes under `api/accounting/...` (Development + `/swagger`)
- [x] All mutations use server-side company context where legacy did

---

## Phase 4 — Verification, documentation, and hardening

**Goal:** Stable API ready for a future UI (Blazor or other client).

### Tasks

- [x] Full solution build (`Release`)
- [x] Swagger smoke script or manual checklist for every controller tag — see [API-SMOKE-CHECKLIST.md](API-SMOKE-CHECKLIST.md) and `scripts/Invoke-AccountingApiSmoke.ps1`
- [x] Normalize error responses (`EchoLogyxUnauthorizedException` → 401 in filters/middleware where needed)
- [x] Review: JWT signing key in `appsettings.Development.json` only; production uses `JWT_SIGNING_KEY`
- [ ] Optional: role-based `[Authorize(Roles = ...)]` per endpoint using `RoleCodes` (deferred)
- [x] Update root `README.md` with run instructions and link to this document

### Suggested manual test matrix

| User | Password | Focus |
|------|----------|--------|
| preparer1 | Admin@123 | Supplier bills, MRR |
| exec1 | Admin@123 | Bill verification |
| clerk1 | Admin@123 | Voucher entry |
| senior1 | Admin@123 | Voucher approval |
| manager1 | Admin@123 | Payments |
| admin | Admin@123 | Master data, users |

---

## Suggested folder layout (after all phases)

```text
EchoLogyxErp.Accounting.WebAPI/
├── Controllers/
│   ├── AuthController.cs
│   ├── SupplierBillsController.cs
│   ├── VouchersController.cs
│   ├── MaterialReceivesController.cs
│   ├── ReportsController.cs
│   ├── CompanyController.cs
│   ├── SuppliersController.cs
│   ├── ChartOfAccountsController.cs
│   ├── CostCentersController.cs
│   ├── CostCenterGroupsController.cs
│   ├── CurrencyController.cs
│   ├── PaymentModeController.cs
│   ├── VoucherTypesController.cs
│   ├── VoucherTypePaymentModesController.cs
│   └── UsersController.cs
├── Models/
│   └── Requests/
│       ├── Auth/
│       ├── SupplierBills/
│       ├── Vouchers/
│       ├── MaterialReceives/
│       ├── Reports/
│       └── MasterData/
├── Providers/
├── EchologyxRoutePrefix.cs
└── Program.cs
```

---

## Out of scope

- Any change under `simplified-accounting-system/`
- Database schema or new stored procedures (unless a bug is found in existing procs)
- RDLC/PDF rendering in API (return JSON datasets only; reporting UI can render later)
- Blazor or Web Forms UI migration

---

## Phase summary

| Phase | Focus | Depends on |
|-------|--------|------------|
| **0** | Infrastructure, validation, routes | — |
| **1** | JWT auth + login | 0 |
| **2** | Workflows A–E, MRR, reports | 1 |
| **3** | Master data + users | 1 |
| **4** | Smoke tests, hardening, README | 2, 3 |

Implement in order **0 → 1 → 2 → 3 → 4**. Phases 2 and 3 can be parallelized by different developers after Phase 1 is complete.