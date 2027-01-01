import { useState } from 'react'
import { Button, Card } from 'react-bootstrap'
import { useAuth } from '@/shared/auth'
import DataTable from '@/shared/components/DataTable'
import DeleteDialog from '@/shared/components/DeleteDialog'
import PageHeader from '@/shared/components/PageHeader'
import RowActions from '@/shared/components/RowActions'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { formatAmount } from '@/shared/lib/money'
import { deleteCurrency } from '../api/currencies.api'
import CurrencyFormModal from '../components/CurrencyFormModal'
import { currencyKeys, useCurrencies } from '../model/useCurrencies'

export default function CurrenciesPage() {
  useDocumentTitle('Currencies')

  const { user, can } = useAuth()
  const canEdit = can('masterSetup')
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
    canEdit && {
      key: 'actions',
      header: 'Actions',
      className: 'text-nowrap text-end',
      render: (currency) => (
        <RowActions
          name={currency.currencyCode}
          onEdit={() => setDialog({ mode: 'form', currency })}
          onDelete={() => setDialog({ mode: 'delete', currency })}
        />
      ),
    },
  ].filter(Boolean)

  return (
    <>
      <PageHeader
        kicker="Master setup"
        title="Currencies"
        lead={`Currency codes and exchange rates for ${user.companyName ?? 'your company'}.`}
        actions={canEdit && <Button onClick={() => setDialog({ mode: 'form' })}>Add currency</Button>}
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
      {dialog?.mode === 'delete' && (
        <DeleteDialog
          title="Delete currency"
          mutationFn={deleteCurrency}
          queryKey={currencyKeys.all}
          id={dialog.currency.currencyId}
          successMessage="Currency deleted."
          onClose={closeDialog}
        >
          <p className="mb-0">
            Delete <strong>{dialog.currency.currencyCode}</strong> ({dialog.currency.currencyName})? This cannot be
            undone.
          </p>
        </DeleteDialog>
      )}
    </>
  )
}
