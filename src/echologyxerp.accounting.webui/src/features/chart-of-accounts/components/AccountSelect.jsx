import { Button } from 'react-bootstrap'
import ErrorAlert from '@/shared/components/ErrorAlert'
import FormField from '@/shared/components/FormField'
import { useGlAccounts } from '../model/useChartOfAccounts'

const placeholderFor = (isPending, isEmpty) => {
  if (isPending) return 'Loading accounts…'
  return isEmpty ? 'No accounts found' : '-- Select account --'
}

/**
 * A drop-down of GL accounts; its value is the accountId. `filter` narrows the list, for example
 * `(account) => account.mapCode === '0005'`. Other props go to FormField.
 *
 * The options arrive after the first render, so control the value (with React Hook Form, use
 * `<Controller render={({ field }) => <AccountSelect {...field} />}>`).
 */
export default function AccountSelect({ label = 'Account', filter, groupClassName, disabled, ...controlProps }) {
  const { data = [], isPending, error, refetch } = useGlAccounts()
  const accounts = filter ? data.filter(filter) : data

  return (
    <div className={groupClassName}>
      <FormField label={label} as="select" disabled={disabled || isPending} {...controlProps}>
        <option value="">{placeholderFor(isPending, accounts.length === 0)}</option>
        {accounts.map((account) => (
          <option key={account.accountId} value={account.accountId}>
            {account.accountCode} to {account.accountName}
          </option>
        ))}
      </FormField>
      <ErrorAlert messages={error?.messages} className="mt-2 mb-0">
        <Button variant="outline-danger" size="sm" className="mt-2" onClick={() => refetch()}>
          Retry
        </Button>
      </ErrorAlert>
    </div>
  )
}
