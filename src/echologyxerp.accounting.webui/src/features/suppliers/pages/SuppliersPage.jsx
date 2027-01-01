import { useState } from 'react'
import { Badge, Button, Card, Form } from 'react-bootstrap'
import { useAuth } from '@/shared/auth'
import DataTable from '@/shared/components/DataTable'
import DeleteDialog from '@/shared/components/DeleteDialog'
import PageHeader from '@/shared/components/PageHeader'
import RowActions from '@/shared/components/RowActions'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { deleteSupplier } from '../api/suppliers.api'
import SupplierFormModal from '../components/SupplierFormModal'
import { supplierKeys, useSuppliers } from '../model/useSuppliers'

export default function SuppliersPage() {
  useDocumentTitle('Suppliers')

  const canEdit = useAuth().can('masterSetup')
  const [includeInactive, setIncludeInactive] = useState(false)
  const { data, isPending, error, refetch } = useSuppliers({ includeInactive })
  const [dialog, setDialog] = useState(null)
  const closeDialog = () => setDialog(null)

  const columns = [
    {
      key: 'supplierName',
      header: 'Name',
      render: (row) => (
        <>
          {row.supplierName}
          {!row.isActive && (
            <Badge bg="secondary" className="ms-2">
              Inactive
            </Badge>
          )}
        </>
      ),
    },
    { key: 'contactPerson', header: 'Contact' },
    { key: 'phone', header: 'Phone' },
    { key: 'email', header: 'Email' },
    { key: 'city', header: 'City' },
    canEdit && {
      key: 'actions',
      header: 'Actions',
      className: 'text-nowrap text-end',
      // The API refuses changes to an inactive supplier, so those rows get no buttons.
      render: (row) =>
        row.isActive && (
          <RowActions
            name={row.supplierName}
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
        title="Suppliers"
        lead="Manage vendor contacts and locations used in purchasing."
        actions={canEdit && <Button onClick={() => setDialog({ mode: 'form' })}>Add supplier</Button>}
      />

      <Card>
        <Card.Body>
          <Form.Check
            id="include-inactive"
            label="Include inactive"
            className="mb-2"
            checked={includeInactive}
            onChange={(event) => setIncludeInactive(event.target.checked)}
          />
          <DataTable
            label="Suppliers"
            columns={columns}
            rows={data}
            rowKey="supplierID"
            isLoading={isPending}
            error={error}
            onRetry={refetch}
            emptyMessage="No suppliers found."
          />
        </Card.Body>
      </Card>

      {dialog?.mode === 'form' && <SupplierFormModal supplier={dialog.row} onClose={closeDialog} />}
      {dialog?.mode === 'delete' && (
        <DeleteDialog
          title="Delete supplier"
          mutationFn={deleteSupplier}
          queryKey={supplierKeys.all}
          id={dialog.row.supplierID}
          successMessage="Supplier deleted."
          onClose={closeDialog}
        >
          <p className="mb-0">
            Delete <strong>{dialog.row.supplierName}</strong>? The supplier is marked inactive; its account head stays
            in the chart of accounts.
          </p>
        </DeleteDialog>
      )}
    </>
  )
}
