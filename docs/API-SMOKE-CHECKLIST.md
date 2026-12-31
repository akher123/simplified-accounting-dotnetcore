# Accounting API smoke checklist

Use after the API is running locally (Development) and the `EchoLogyxErp` database is published and seeded.

**Base URL (default):** `http://localhost:5202`  
**Swagger UI:** `http://localhost:5202/swagger`

## 1. Authentication

| Step | Request | Expected |
|------|---------|----------|
| Login | `POST /api/accounting/auth/login` body `{ "userName": "preparer1", "password": "Admin@123" }` | `200`, `result.accessToken` present |
| Protected without token | `GET /api/accounting/supplier-bills/search?pageNumber=1&pageSize=10` | `401` |
| Validation | `POST /api/accounting/auth/login` with empty body | `400`, `errorMessage` |

## 2. Operational workflows (use Bearer token)

| Area | Sample GET (authenticated) |
|------|----------------------------|
| Supplier bills | `/api/accounting/supplier-bills/next-bill-no` |
| Supplier bills | `/api/accounting/supplier-bills/search?pageNumber=1&pageSize=10` |
| Vouchers | `/api/accounting/vouchers/next-post-no` |
| Vouchers | `/api/accounting/vouchers/search?pageNumber=1&pageSize=10` |
| Material receives | `/api/accounting/material-receives/next-mrr-no` |
| Material receives | `/api/accounting/material-receives/search?pageNumber=1&pageSize=10` |
| Reports (PDF) | `/api/accounting/reports/trial-balance?fromDate=2025-01-01&toDate=2025-12-31&format=pdf` — file download (`application/pdf` or `404` if no rows) |
| Reports (Excel) | same URL with `format=excel` — `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` |
| Reports (validation) | `format=doc` on any report route — `400` |

## 3. Master data (authenticated)

| Area | Sample GET |
|------|------------|
| Companies | `/api/accounting/companies/list?pageNumber=1&pageSize=10` |
| Suppliers | `/api/accounting/suppliers/list` |
| Chart of accounts | `/api/accounting/chart-of-accounts/tree` |
| Cost centers | `/api/accounting/cost-centers/list` |
| Cost center groups | `/api/accounting/cost-center-groups/list` |
| Currencies | `/api/accounting/currencies/list` |
| Payment modes | `/api/accounting/payment-modes/list` |
| Voucher types | `/api/accounting/voucher-types/list` |
| Voucher type payment modes | `/api/accounting/voucher-type-payment-modes/list` |
| Users / roles | `/api/accounting/users/roles` |

## 4. Role spot-checks (optional)

| User | Password | Try |
|------|----------|-----|
| exec1 | Admin@123 | Supplier bill `search` (verification) |
| senior1 | Admin@123 | Voucher `search` with status filter |
| manager1 | Admin@123 | `vouchers/pending-bills?accountId=1` (adjust account id from seed) |
| admin | Admin@123 | `users/list`, `companies/list` |

## Automated script

From repo root (API must already be listening):

```powershell
.\scripts\Invoke-AccountingApiSmoke.ps1 -BaseUrl http://localhost:5202
```