import { useState } from 'react'
import { Button, Card } from 'react-bootstrap'
import { useAuth } from '@/shared/auth'
import DataTable from '@/shared/components/DataTable'
import DeleteDialog from '@/shared/components/DeleteDialog'
import PageHeader from '@/shared/components/PageHeader'
import RowActions from '@/shared/components/RowActions'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { deletePaymentMode } from '../api/paymentModes.api'
import PaymentModeFormModal from '../components/PaymentModeFormModal'
import { paymentModeKeys, usePaymentModes } from '../model/usePaymentModes'

export default function PaymentModesPage() {
  useDocumentTitle('Payment modes')

  const canEdit = useAuth().can('masterSetup')
  const { data, isPending, error, refetch } = usePaymentModes()
  // null when closed; { mode: 'form' | 'delete', row } when open.
  const [dialog, setDialog] = useState(null)
  const closeDialog = () => setDialog(null)

  const columns = [
    { key: 'modeCode', header: 'Code' },
    { key: 'modeName', header: 'Name' },
    { key: 'shortName', header: 'Short name' },
    { key: 'remarks', header: 'Remarks' },
    canEdit && {
      key: 'actions',
      header: 'Actions',
      className: 'text-nowrap text-end',
      render: (row) => (
        <RowActions
          name={row.modeCode}
          onEdit={() => setDialog({ mode: 'form', row })}
          onDelete={() => setDialog({ mode: 'delete', row })}
        />
      ),
    },
  ].filter(Boolean)

  return (
    <>
      <PageHeader
        kicker="Master setup"
        title="Payment modes"
        lead="Define how payments are made (cash, cheque, bank, etc.) per company."
        actions={canEdit && <Button onClick={() => setDialog({ mode: 'form' })}>Add payment mode</Button>}
      />

      <Card>
        <Card.Body>
          <DataTable
            label="Payment modes"
            columns={columns}
            rows={data}
            rowKey="paymentModeId"
            isLoading={isPending}
            error={error}
            onRetry={refetch}
            emptyMessage="No payment modes found."
          />
        </Card.Body>
      </Card>

      {dialog?.mode === 'form' && <PaymentModeFormModal mode={dialog.row} onClose={closeDialog} />}
      {dialog?.mode === 'delete' && (
        <DeleteDialog
          title="Delete payment mode"
          mutationFn={deletePaymentMode}
          queryKey={paymentModeKeys.all}
          id={dialog.row.paymentModeId}
          successMessage="Payment mode deleted."
          onClose={closeDialog}
        >
          <p className="mb-0">
            Delete <strong>{dialog.row.modeCode}</strong> ({dialog.row.modeName})? This cannot be undone.
          </p>
        </DeleteDialog>
      )}
    </>
  )
}
