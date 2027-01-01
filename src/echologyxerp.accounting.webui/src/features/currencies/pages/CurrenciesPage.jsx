import { useState } from 'react'
import { Button, Card } from 'react-bootstrap'
import { useAuth } from '@/shared/auth'
import DataTable from '@/shared/components/DataTable'
import PageHeader from '@/shared/components/PageHeader'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { formatAmount } from '@/shared/lib/money'
import CurrencyFormModal from '../components/CurrencyFormModal'
import DeleteCurrencyDialog from '../components/DeleteCurrencyDialog'
import { useCurrencies } from '../model/useCurrencies'

export default function CurrenciesPage() {
  useDocumentTitle('Currencies')

  const { user } = useAuth()
  const { data, isPending, error, refetch } = useCurrencies()
  // null when closed; { mode: 'form' | 'delete', currency } when open.
  const [dialog, setDialog] = useState(null)
  const closeDialog = () => setDialog(null)

  const columns = [
    { key: 'currencyCode', header: 'Code' },
    { key: 'currencyName', header: 'Name' },
    {
      key: 'exchangeRate',
      header: 'Exchange rate',
      className: 'text-end',
      render: (currency) => formatAmount(currency.exchangeRate, 6),
    },
    { key: 'remarks', header: 'Remarks' },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-nowrap text-end',
      render: (currency) => (
        <>
          <Button
            variant="outline-secondary"
            size="sm"
            className="me-1"
            aria-label={`Edit ${currency.currencyCode}`}
            onClick={() => setDialog({ mode: 'form', currency })}
          >
            Edit
          </Button>
          <Button
            variant="outline-danger"
            size="sm"
            aria-label={`Delete ${currency.currencyCode}`}
            onClick={() => setDialog({ mode: 'delete', currency })}
          >
            Delete
          </Button>
        </>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        kicker="Master setup"
        title="Currencies"
        lead={`Currency codes and exchange rates for ${user.companyName ?? 'your company'}.`}
        actions={<Button onClick={() => setDialog({ mode: 'form' })}>Add currency</Button>}
      />

      <Card>
        <Card.Body>
          <DataTable
            label="Currencies"
            columns={columns}
            rows={data}
            rowKey="currencyId"
            isLoading={isPending}
            error={error}
            onRetry={refetch}
            emptyMessage="No currencies found."
          />
        </Card.Body>
      </Card>

      {dialog?.mode === 'form' && <CurrencyFormModal currency={dialog.currency} onClose={closeDialog} />}
      {dialog?.mode === 'delete' && <DeleteCurrencyDialog currency={dialog.currency} onClose={closeDialog} />}
    </>
  )
}
