import { useState } from 'react'
import { Button, Card, Form, InputGroup } from 'react-bootstrap'
import { useAuth } from '@/shared/auth'
import DataTable from '@/shared/components/DataTable'
import DeleteDialog from '@/shared/components/DeleteDialog'
import PageHeader from '@/shared/components/PageHeader'
import Pager from '@/shared/components/Pager'
import RowActions from '@/shared/components/RowActions'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { deleteCompany } from '../api/companies.api'
import CompanyFormModal from '../components/CompanyFormModal'
import { companyKeys, useCompanyPage } from '../model/useCompanies'

const PAGE_SIZE = 10

export default function CompaniesPage() {
  useDocumentTitle('Companies')

  const canEdit = useAuth().can('masterSetup')
  const [typed, setTyped] = useState('')
  const [search, setSearch] = useState({ searchText: '', pageNumber: 1 })
  const { data, isPending, isPlaceholderData, error, refetch } = useCompanyPage({ ...search, pageSize: PAGE_SIZE })
  const [dialog, setDialog] = useState(null)
  const closeDialog = () => setDialog(null)

  // Deleting the only row of the last page would leave an empty page behind.
  const lastPage = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE))
  if (data && !isPlaceholderData && search.pageNumber > lastPage) setSearch({ ...search, pageNumber: lastPage })

  const submitSearch = (event) => {
    event.preventDefault()
    setSearch({ searchText: typed.trim(), pageNumber: 1 })
  }

  const clearSearch = () => {
    setTyped('')
    setSearch({ searchText: '', pageNumber: 1 })
  }

  const columns = [
    { key: 'companyCode', header: 'Code' },
    { key: 'companyName', header: 'Name' },
    { key: 'prefix', header: 'Prefix' },
    { key: 'address', header: 'Address' },
    canEdit && {
      key: 'actions',
      header: 'Actions',
      className: 'text-nowrap text-end',
      render: (row) => (
        <RowActions
          name={row.companyCode}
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
        title="Companies"
        lead="Manage legal entities and prefixes used across accounting."
        actions={canEdit && <Button onClick={() => setDialog({ mode: 'form' })}>Add company</Button>}
      />

      <Card>
        <Card.Body>
          <Form role="search" onSubmit={submitSearch} className="col-md-6 col-lg-4 mb-3">
            <InputGroup size="sm">
              <Form.Control
                aria-label="Search by code or name"
                placeholder="Search by code or name"
                value={typed}
                onChange={(event) => setTyped(event.target.value)}
              />
              <Button type="submit" variant="outline-primary">
                Search
              </Button>
              {search.searchText && (
                <Button variant="outline-secondary" onClick={clearSearch}>
                  Clear
                </Button>
              )}
            </InputGroup>
          </Form>
          <DataTable
            label="Companies"
            columns={columns}
            rows={data?.items}
            rowKey="companyId"
            isLoading={isPending}
            error={error}
            onRetry={refetch}
            emptyMessage={search.searchText ? 'No companies match the search.' : 'No companies found.'}
          />
          <Pager
            page={search.pageNumber}
            pageSize={PAGE_SIZE}
            total={data?.total ?? 0}
            onChange={(pageNumber) => setSearch({ ...search, pageNumber })}
          />
        </Card.Body>
      </Card>

      {dialog?.mode === 'form' && <CompanyFormModal company={dialog.row} onClose={closeDialog} />}
      {dialog?.mode === 'delete' && (
        <DeleteDialog
          title="Delete company"
          mutationFn={deleteCompany}
          queryKey={companyKeys.all}
          id={dialog.row.companyId}
          successMessage="Company deleted."
          onClose={closeDialog}
        >
          <p className="mb-0">
            Delete <strong>{dialog.row.companyCode}</strong> ({dialog.row.companyName})? This cannot be undone.
          </p>
        </DeleteDialog>
      )}
    </>
  )
}
