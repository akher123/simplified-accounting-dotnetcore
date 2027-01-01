# simplified-accounting-dotnetcore

ASP.NET Core **Web API** and **React** web app (`src/echologyxerp.accounting.webui`) for the Simplified Accounting module (supplier bills, vouchers, MRR, RDLC report exports (PDF/Excel), and master data). Business logic and SQL access live in `EchoLogyxErp.Accounting.Service` and `EchoLogyxErp.Accounting.Data`; the legacy Web Forms UI remains in `../simplified-accounting-system/` and is **not** required to run the API.

## Documentation

- [API phase-by-phase development](docs/API-PHASE-BY-PHASE-DEVELOPMENT.md) — migration phases and exit criteria
- [API smoke checklist](docs/API-SMOKE-CHECKLIST.md) — manual and scripted verification
- [API endpoints](docs/API-ENDPOINTS.md) — routes and Swagger operation names

## Prerequisites

- .NET SDK 11 (see `TargetFramework` in the Web API project)
- SQL Server with database **EchoLogyxErp** (publish SSDT project + seed from `simplified-accounting-system`, same as the legacy app)
- Connection string in `src/EchoLogyxErp.Accounting.WebAPI/appsettings.json` → `ConnectionStrings:DefaultConnection`

## Run the API

```powershell
cd src
dotnet run --project EchoLogyxErp.Accounting.WebAPI --launch-profile https
```

(`https` sets `ASPNETCORE_ENVIRONMENT=Development` and loads `appsettings.Development.json`, including the dev JWT signing key.)

API: **https://localhost:7179** (also http://localhost:5202)  
Swagger UI (Development only): **https://localhost:7179/swagger**

## Run the web app

Start the API first, then:

```powershell
cd src/echologyxerp.accounting.webui
npm install
npm run dev
```

Open **http://localhost:62774**. The dev server forwards `/api` to `https://localhost:7179`.

## Access by role

The API enforces this; the web app only hides what a role cannot use. Every signed-in user can view lists and reports.

| Work | Who can change it |
|------|-------------------|
| Users, cost centers and all master setup | Admin |
| Material receive, supplier bills | Bill Preparer, Admin |
| Bill verification | Accountant Executive, Admin |
| Manual vouchers | Voucher Clerk, Account Manager, Admin |
| Supplier bill payments | Account Manager, Admin |
| Voucher approval | Accountant Senior, Admin |

- Nobody approves their own voucher or verifies their own bill, Admin included.
- A voucher made from a supplier bill cannot be edited or deleted. If it is rejected, the bill is returned.
- A payment cannot exceed the amount still due on its bill.

## Passwords and sign-in

- Passwords are not published here. The seed script sets a starting password for the demo users: give every user a different password before real use.
- New passwords need at least 8 characters. Users change their own from the account menu; an administrator can reset them on the Users screen.
- Sign-in and password changes are limited to 10 attempts per minute per IP address.
- A user who is disabled, or whose role or company changes, is signed out on their next request.

## Upgrading an existing database

1. Back up the database.
2. Publish the database project (Generate Script first and review it). If the build fails on `EchoLogyxErp_Seed.sql`, set its Build Action to **None**.
3. Run `Scripts/Upgrade/ReturnRejectedBillVouchers.sql` once.
4. Restart the API.

## Authentication

1. `POST /api/accounting/auth/login` with JSON:

```json
{ "userName": "preparer1", "password": "<password>" }
```

2. Use the returned `result.accessToken` on other calls:

```http
Authorization: Bearer <accessToken>
```

In Swagger, click **Authorize** and enter `Bearer <token>`.

### JWT configuration

| Environment | Configuration |
|-------------|----------------|
| **Development** | Signing key in `appsettings.Development.json` → `Jwt:Key` (local dev only) |
| **Production / Release** | Set environment variable `JWT_SIGNING_KEY` (min 32 characters), or User Secrets / secure vault. Do not commit production keys. |

Optional overrides in `appsettings.json`: `Jwt:Issuer`, `Jwt:Audience`, `Jwt:ExpirationMinutes`.

## Build (Release)

```powershell
dotnet build src/EchoLogyxErp.slnx -c Release
```

For Release runs locally, export `JWT_SIGNING_KEY` before starting the API, or use `ASPNETCORE_ENVIRONMENT=Development` only on dev machines.

## Smoke test

With the API running:

```powershell
.\scripts\Invoke-AccountingApiSmoke.ps1 -BaseUrl http://localhost:5202
```

## API route prefix

All endpoints are under **`/api/accounting/`** (for example `GET /api/accounting/supplier-bills/search`). Master-data creates use **`POST …/create`** and updates **`PUT …/{id}/update`**; legacy root POST/PUT routes still work. See [API endpoints](docs/API-ENDPOINTS.md) and Swagger for the full list.

## Solution layout

| Project | Role |
|---------|------|
| `EchoLogyxErp.Accounting.WebAPI` | Controllers, JWT, validation, OpenAPI |
| `EchoLogyxErp.Accounting.Service` | Business services (async) |
| `EchoLogyxErp.Accounting.Data` | Dapper + stored procedures |
| `EchoLogyxErp.Accounting.Shared` | DTOs, constants, shared exceptions |