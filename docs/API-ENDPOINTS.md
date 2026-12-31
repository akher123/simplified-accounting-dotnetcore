# API endpoints

Base path: **`/api/accounting/`** (see [`EchologyxRoutePrefix.cs`](../src/EchoLogyxErp.Accounting.WebAPI/EchologyxRoutePrefix.cs)).

Each action sets a Swagger **operation id** via `Name = "{Resource}_{Action}"` on the HTTP attribute.

## CRUD convention (master data)

| Action | Preferred route | Legacy route (still supported) |
|--------|-----------------|-------------------------------|
| Create | `POST …/create` | `POST …` (resource root) |
| Update | `PUT …/{id}/update` | `PUT …/{id}` |
| Chart of accounts create/update | `POST …/create`, `PUT …/update` | `POST`/`PUT` at resource root |

## Auth

| Method | Route | Operation name |
|--------|-------|----------------|
| POST | `auth/login` | Auth_Login |

## Companies

| Method | Route | Operation name |
|--------|-------|----------------|
| GET | `companies/list` | Companies_List |
| GET | `companies/{id}` | Companies_GetById |
| POST | `companies/create` | Companies_Create |
| PUT | `companies/{id}/update` | Companies_Update |
| DELETE | `companies/{id}` | Companies_Delete |

## Suppliers

| Method | Route | Operation name |
|--------|-------|----------------|
| GET | `suppliers/list` | Suppliers_List |
| GET | `suppliers/{id}` | Suppliers_GetById |
| POST | `suppliers/create` | Suppliers_Create |
| PUT | `suppliers/{id}/update` | Suppliers_Update |
| DELETE | `suppliers/{id}` | Suppliers_Delete |

## Chart of accounts

| Method | Route | Operation name |
|--------|-------|----------------|
| GET | `chart-of-accounts/tree` | ChartOfAccounts_GetTree |
| GET | `chart-of-accounts/gl-accounts` | ChartOfAccounts_ListGlAccounts |
| GET | `chart-of-accounts/gl-accounts-by-main` | ChartOfAccounts_ListGlAccountsByMain |
| POST | `chart-of-accounts/create` | ChartOfAccounts_Create |
| PUT | `chart-of-accounts/update` | ChartOfAccounts_Update |
| DELETE | `chart-of-accounts/{accountId}` | ChartOfAccounts_Delete |

## Cost centers & groups

| Method | Route | Operation name |
|--------|-------|----------------|
| GET | `cost-centers/list` | CostCenters_List |
| GET | `cost-centers/{id}` | CostCenters_GetById |
| POST | `cost-centers/create` | CostCenters_Create |
| PUT | `cost-centers/{id}/update` | CostCenters_Update |
| DELETE | `cost-centers/{id}` | CostCenters_Delete |
| GET | `cost-center-groups/list` | CostCenterGroups_List |
| GET | `cost-center-groups/{id}` | CostCenterGroups_GetById |
| POST | `cost-center-groups/create` | CostCenterGroups_Create |
| PUT | `cost-center-groups/{id}/update` | CostCenterGroups_Update |
| DELETE | `cost-center-groups/{id}` | CostCenterGroups_Delete |

## Currencies, payment modes, voucher types

| Method | Route | Operation name |
|--------|-------|----------------|
| GET | `currencies/list` | Currencies_List |
| GET | `currencies/{id}` | Currencies_GetById |
| POST | `currencies/create` | Currencies_Create |
| PUT | `currencies/{id}/update` | Currencies_Update |
| DELETE | `currencies/{id}` | Currencies_Delete |
| GET | `payment-modes/list` | PaymentModes_List |
| GET | `payment-modes/{id}` | PaymentModes_GetById |
| POST | `payment-modes/create` | PaymentModes_Create |
| PUT | `payment-modes/{id}/update` | PaymentModes_Update |
| DELETE | `payment-modes/{id}` | PaymentModes_Delete |
| GET | `voucher-types/list` | VoucherTypes_List |
| GET | `voucher-types/{id}` | VoucherTypes_GetById |
| POST | `voucher-types/create` | VoucherTypes_Create |
| PUT | `voucher-types/{id}/update` | VoucherTypes_Update |
| DELETE | `voucher-types/{id}` | VoucherTypes_Delete |

## Voucher type ↔ payment mode mappings

| Method | Route | Operation name |
|--------|-------|----------------|
| GET | `voucher-type-payment-modes/list` | VoucherTypePaymentModes_List |
| GET | `voucher-type-payment-modes/mapped-mode-ids` | VoucherTypePaymentModes_GetMappedModeIds |
| PUT | `voucher-type-payment-modes/set-mapped-modes` | VoucherTypePaymentModes_SetMappedModes |
| DELETE | `voucher-type-payment-modes/{id}` | VoucherTypePaymentModes_DeleteMapping |

## Users

| Method | Route | Operation name |
|--------|-------|----------------|
| GET | `users/roles` | Users_ListRoles |
| GET | `users/list` | Users_List |
| GET | `users/{id}` | Users_GetById |
| POST | `users/create` | Users_Create |
| PUT | `users/{id}/update` | Users_Update |

## Supplier bills

| Method | Route | Operation name |
|--------|-------|----------------|
| GET | `supplier-bills/next-bill-no` | SupplierBills_GetNextBillNo |
| GET | `supplier-bills/search` | SupplierBills_Search |
| GET | `supplier-bills/{id}` | SupplierBills_GetById |
| GET | `supplier-bills/{id}/details` | SupplierBills_GetDetails |
| GET | `supplier-bills/billable-material-receives` | SupplierBills_GetBillableMaterialReceives |
| GET | `supplier-bills/{id}/journal-preview` | SupplierBills_GetJournalPreview |
| POST | `supplier-bills/save-draft` | SupplierBills_SaveDraft |
| POST | `supplier-bills/{id}/submit` | SupplierBills_Submit |
| POST | `supplier-bills/{id}/accept` | SupplierBills_Accept |
| POST | `supplier-bills/{id}/reject` | SupplierBills_Reject |
| POST | `supplier-bills/{id}/return-for-correction` | SupplierBills_ReturnForCorrection |

## Vouchers

| Method | Route | Operation name |
|--------|-------|----------------|
| GET | `vouchers/next-post-no` | Vouchers_GetNextPostNo |
| GET | `vouchers/search` | Vouchers_Search |
| GET | `vouchers/{id}` | Vouchers_GetById |
| GET | `vouchers/{id}/lines` | Vouchers_GetLines |
| GET | `vouchers/temp-lines` | Vouchers_GetTempLines |
| GET | `vouchers/temp-balance` | Vouchers_GetTempBalance |
| GET | `vouchers/pending-bills` | Vouchers_GetPendingBills |
| POST | `vouchers/temp-lines` | Vouchers_SaveTempLine |
| DELETE | `vouchers/temp-lines/{tempLineId}` | Vouchers_DeleteTempLine |
| POST | `vouchers/clear-temp-lines` | Vouchers_ClearTempLines |
| POST | `vouchers/{id}/begin-edit` | Vouchers_BeginEdit |
| POST | `vouchers/save` | Vouchers_Save |
| POST | `vouchers/{id}/approve` | Vouchers_Approve |
| POST | `vouchers/{id}/reject` | Vouchers_Reject |
| DELETE | `vouchers/{id}` | Vouchers_Delete |

## Material receives (MRR)

| Method | Route | Operation name |
|--------|-------|----------------|
| GET | `material-receives/next-mrr-no` | MaterialReceives_GetNextMrrNo |
| GET | `material-receives/search` | MaterialReceives_Search |
| GET | `material-receives/{id}` | MaterialReceives_GetById |
| GET | `material-receives/{id}/details` | MaterialReceives_GetDetails |
| GET | `material-receives/inventory-accounts` | MaterialReceives_GetInventoryAccounts |
| GET | `material-receives/items` | MaterialReceives_GetItems |
| GET | `material-receives/temp-lines` | MaterialReceives_GetTempLines |
| GET | `material-receives/temp-line-total` | MaterialReceives_GetTempLineTotal |
| POST | `material-receives/temp-lines` | MaterialReceives_SaveTempLine |
| DELETE | `material-receives/temp-lines/{tempLineId}` | MaterialReceives_DeleteTempLine |
| POST | `material-receives/clear-temp-lines` | MaterialReceives_ClearTempLines |
| POST | `material-receives/{id}/begin-edit` | MaterialReceives_BeginEdit |
| POST | `material-receives/save` | MaterialReceives_Save |
| DELETE | `material-receives/{id}` | MaterialReceives_Delete |

## Reports (GET, `format=pdf` or `excel`)

| Method | Route | Operation name |
|--------|-------|----------------|
| GET | `reports/trial-balance` | Reports_TrialBalance |
| GET | `reports/general-ledger` | Reports_GeneralLedger |
| GET | `reports/supplier-ledger` | Reports_SupplierLedger |
| GET | `reports/payment-register` | Reports_PaymentRegister |
| GET | `reports/ap-aging` | Reports_ApAging |
| GET | `reports/voucher/{voucherId}` | Reports_Voucher |