import { useState } from 'react'
import { Button, Card } from 'react-bootstrap'
import { useCompanyOptions } from '@/features/companies'
import DataTable from '@/shared/components/DataTable'
import ErrorAlert from '@/shared/components/ErrorAlert'
import PageHeader from '@/shared/components/PageHeader'
import RowActions from '@/shared/components/RowActions'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import UserFormModal from '../components/UserFormModal'
import { useRoles, useUsers } from '../model/useUsers'

export default function UsersPage() {
  useDocumentTitle('Users')

  const { data, isPending, error, refetch } = useUsers()
  const companies = useCompanyOptions()
  const roles = useRoles()
  const [dialog, setDialog] = useState(null)
  // The form's drop-downs need their options before it opens.
  const canEdit = Boolean(companies.data && roles.data)

  const columns = [
    { key: 'userName', header: 'User name' },
    { key: 'displayName', header: 'Display name' },
    { key: 'companyName', header: 'Company' },
    { key: 'roleName', header: 'Role' },
    { key: 'email', header: 'Email' },
    { key: 'isActive', header: 'Active', render: (row) => (row.isActive ? 'Yes' : 'No') },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-nowrap text-end',
      // There is no delete: a user is switched off by clearing "Active".
      render: (row) => canEdit && <RowActions name={row.userName} onEdit={() => setDialog({ row })} />,
    },
  ]

  return (
    <>
      <PageHeader
        kicker="Administration"
        title="Users"
        lead="Manage application accounts and roles."
        actions={
          <Button disabled={!canEdit} onClick={() => setDialog({})}>
            Add user
          </Button>
        }
      />

      <Card>
        <Card.Body>
          <ErrorAlert messages={(companies.error ?? roles.error)?.messages} />
          <DataTable
            label="Users"
            columns={columns}
            rows={data}
            rowKey="userId"
            isLoading={isPending}
            error={error}
            onRetry={refetch}
            emptyMessage="No users found."
          />
        </Card.Body>
      </Card>

      {dialog && (
        <UserFormModal
          user={dialog.row}
          companies={companies.data}
          roles={roles.data}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  )
}
