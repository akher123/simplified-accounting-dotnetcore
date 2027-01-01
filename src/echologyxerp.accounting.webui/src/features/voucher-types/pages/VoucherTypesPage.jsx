import { useState } from 'react'
import { Button, Card } from 'react-bootstrap'
import { useAuth } from '@/shared/auth'
import DataTable from '@/shared/components/DataTable'
import DeleteDialog from '@/shared/components/DeleteDialog'
import PageHeader from '@/shared/components/PageHeader'
import RowActions from '@/shared/components/RowActions'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { deleteVoucherType } from '../api/voucherTypes.api'
import VoucherTypeFormModal from '../components/VoucherTypeFormModal'
import { useVoucherTypes, voucherTypeKeys } from '../model/useVoucherTypes'

export default function VoucherTypesPage() {
  useDocumentTitle('Voucher types')

  const canEdit = useAuth().can('masterSetup')
  const { data, isPending, error, refetch } = useVoucherTypes()
  const [dialog, setDialog] = useState(null)
  const closeDialog = () => setDialog(null)

  const columns = [
    { key: 'typeCode', header: 'Code' },
    { key: 'typeName', header: 'Name' },
    { key: 'remarks', header: 'Remarks' },
    canEdit && {
      key: 'actions',
      header: 'Actions',
      className: 'text-nowrap text-end',
      render: (row) => (
        <RowActions
          name={row.typeCode}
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
        title="Voucher types"
        lead="Define voucher categories used in accounting entries."
        actions={canEdit && <Button onClick={() => setDialog({ mode: 'form' })}>Add voucher type</Button>}
      />

      <Card>
        <Card.Body>
          <DataTable
            label="Voucher types"
            columns={columns}
            rows={data}
            rowKey="voucherTypeId"
            isLoading={isPending}
            error={error}
            onRetry={refetch}
            emptyMessage="No voucher types found."
          />
        </Card.Body>
      </Card>

      {dialog?.mode === 'form' && <VoucherTypeFormModal voucherType={dialog.row} onClose={closeDialog} />}
      {dialog?.mode === 'delete' && (
        <DeleteDialog
          title="Delete voucher type"
          mutationFn={deleteVoucherType}
          queryKey={voucherTypeKeys.all}
          id={dialog.row.voucherTypeId}
          successMessage="Voucher type deleted."
          onClose={closeDialog}
        >
          <p className="mb-0">
            Delete <strong>{dialog.row.typeCode}</strong> ({dialog.row.typeName})? It is removed for every company and
            cannot be undone.
          </p>
        </DeleteDialog>
      )}
    </>
  )
}
