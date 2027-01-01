import AccountLedger from '../components/AccountLedger'

// The stored procedure accepts only heads under this main account (accounts and bills payable).
const PAYABLE_ACCOUNT_MAIN_ID = 16
const isPayable = (account) => account.accountMainId === PAYABLE_ACCOUNT_MAIN_ID

export default function SupplierLedgerPage() {
  return (
    <AccountLedger
      title="Supplier ledger"
      lead="Statement of one payable account: bills, payments and the running balance."
      path="get-supplier-ledger-report"
      accountLabel="Payable account"
      accountFilter={isPayable}
      message="Select a payable account from the list."
    />
  )
}
