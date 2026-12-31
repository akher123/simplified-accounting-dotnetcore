# simplified-accounting-dotnetcore

ASP.NET Core **Web API** for the Simplified Accounting module (supplier bills, vouchers, MRR, RDLC report exports (PDF/Excel), and master data). Business logic and SQL access live in `EchoLogyxErp.Accounting.Service` and `EchoLogyxErp.Accounting.Data`; the legacy Web Forms UI remains in `../simplified-accounting-system/` and is **not** required to run the API.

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
dotnet run --project EchoLogyxErp.Accounting.WebAPI --launch-profile http
```

(`http` sets `ASPNETCORE_ENVIRONMENT=Development` and loads `appsettings.Development.json`, including the dev JWT signing key.)

Default URL (IIS Express profile): **http://localhost:5202**  
Swagger UI (Development only): **http://localhost:5202/swagger**

## Authentication

1. `POST /api/accounting/auth/login` with JSON:

```json
{ "userName": "preparer1", "password": "Admin@123" }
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