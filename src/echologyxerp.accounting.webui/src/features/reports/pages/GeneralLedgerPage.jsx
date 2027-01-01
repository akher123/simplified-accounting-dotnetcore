import AccountLedger from '../components/AccountLedger'

export default function GeneralLedgerPage() {
  return (
    <AccountLedger
      title="General ledger"
      lead="Opening balance, approved entries and running balance of one account head."
      path="get-general-ledger-report"
      accountLabel="Account head"
      message="Select an account head from the list."
    />
  )
}
