import { useState } from 'react'
import { Button, Card, Col, Form, Row } from 'react-bootstrap'
import { Link, useLocation, useSearchParams } from 'react-router'
import { useAuth } from '@/shared/auth'
import DataTable from '@/shared/components/DataTable'
import ErrorAlert from '@/shared/components/ErrorAlert'
import FormField from '@/shared/components/FormField'
import PageHeader from '@/shared/components/PageHeader'
import PrevNextPager from '@/shared/components/PrevNextPager'
import { useListMutation } from '@/shared/hooks/useListMutation'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { formatDate } from '@/shared/lib/date'
import { formatAmount } from '@/shared/lib/money'
import { clearDraftLines } from '../api/materialReceives.api'
import { draftName, draftPath, readDraft, removeDraft } from '../model/draftStore'
import { PAGE_SIZE, receiveKeys, useMaterialReceiveSearch } from '../model/useMaterialReceives'
import './materialReceives.css'

// Name in the address bar, name in the API, label.
const FILTERS = [
  { name: 'mrr', param: 'searchMrrNo', label: 'MRR no', maxLength: 8 },
  { name: 'receive', param: 'searchReceiveNo', label: 'Receive no', maxLength: 30 },
  { name: 'po', param: 'searchPoNo', label: 'PO no', maxLength: 50 },
  { name: 'date', param: 'searchReceiveDate', label: 'Date', type: 'date' },
]

function SearchFilters({ values, onSearch }) {
  const [draft, setDraft] = useState(values)

  const submit = (event) => {
    event.preventDefault()
    onSearch(draft)
  }

  return (
    <Form onSubmit={submit} role="search" aria-label="Search material receives">
      <Row className="g-2 align-items-end">
        {FILTERS.map(({ name, label, ...inputProps }) => (
          <Col key={name} sm={6} lg={3} xl={2}>
            <FormField
              label={label}
              autoComplete="off"
              value={draft[name] ?? ''}
              onChange={(event) => setDraft({ ...draft, [name]: event.target.value })}
              {...inputProps}
            />
          </Col>
        ))}
        <Col xs={12} xl="auto" className="d-flex gap-2">
          <Button type="submit">Search</Button>
          <Button variant="outline-secondary" onClick={() => onSearch({})}>
            Reset
          </Button>
        </Col>
      </Row>
    </Form>
  )
}

/** Shown while a receive has changes that were not saved. */
function DraftBanner() {
  const { user } = useAuth()
  const [draft, setDraft] = useState(() => readDraft(user.userId))
  const discard = useListMutation(async () => {
    await clearDraftLines()
    removeDraft(user.userId)
  }, receiveKeys.lines)

  if (!draft?.dirty) return null

  return (
    <div className="erp-banner" role="status">
      <span>
        You have unsaved changes to <strong>{draftName(draft)}</strong>.
      </span>
      <span className="d-flex gap-2">
        <Link to={draftPath(draft)} className="btn btn-primary btn-sm">
          Continue
        </Link>
        <Button
          variant="outline-secondary"
          size="sm"
          disabled={discard.isPending}
          onClick={() => discard.mutate(undefined, { onSuccess: () => setDraft(null) })}
        >
          Discard
        </Button>
      </span>
      <ErrorAlert messages={discard.error?.messages} className="w-100 mb-0" />
    </div>
  )
}

export default function MaterialReceivesPage() {
  useDocumentTitle('Material receive')

  // Opening a receive starts an edit of it, so others get the list only.
  const canEdit = useAuth().can('materialReceive')
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const values = Object.fromEntries(FILTERS.map(({ name }) => [name, searchParams.get(name) ?? '']))
  const filters = Object.fromEntries(FILTERS.map(({ name, param }) => [param, values[name].trim()]))
  const { data, isPending, error, refetch } = useMaterialReceiveSearch(filters, page)

  // Carried to the editor, so that "back" returns to the same search.
  const linkState = { listSearch: location.search }

  const show = (next, nextPage = 1) => {
    const params = new URLSearchParams()
    for (const { name } of FILTERS) {
      if (next[name]?.trim()) params.set(name, next[name].trim())
    }
    if (nextPage > 1) params.set('page', String(nextPage))

    // The same search again means "look again".
    if (params.toString() === searchParams.toString()) refetch()
    else setSearchParams(params)
  }

  const columns = [
    {
      key: 'mrrNo',
      header: 'MRR',
      render: (receive) =>
        canEdit ? (
          <Link className="fw-semibold erp-num" to={String(receive.materialReceiveId)} state={linkState}>
            {receive.mrrNo}
          </Link>
        ) : (
          <span className="fw-semibold erp-num">{receive.mrrNo}</span>
        ),
    },
    { key: 'receiveNo', header: 'Receive no' },
    { key: 'poNo', header: 'PO' },
    { key: 'supplierName', header: 'Supplier' },
    {
      key: 'receiveDate',
      header: 'Date',
      className: 'text-nowrap erp-num',
      render: (receive) => formatDate(receive.receiveDate),
    },
    {
      key: 'lineTotal',
      header: 'Amount',
      className: 'text-end erp-num',
      render: (receive) => formatAmount(receive.lineTotal),
    },
    canEdit && {
      key: 'actions',
      header: 'Actions',
      className: 'text-end',
      render: (receive) => (
        <Link
          to={String(receive.materialReceiveId)}
          state={linkState}
          className="btn btn-outline-primary btn-sm"
          aria-label={`Open MRR ${receive.mrrNo}`}
        >
          Open
        </Link>
      ),
    },
  ].filter(Boolean)

  return (
    <div className="erp-doc">
      <PageHeader
        kicker="Operations"
        title="Material receive"
        lead="Goods received into store against purchase orders."
        actions={
          canEdit && (
            <Link to="new" state={linkState} className="btn btn-primary">
              New MRR
            </Link>
          )
        }
      />

      {canEdit && <DraftBanner />}

      <Card className="erp-card mb-3">
        <Card.Body>
          <SearchFilters key={location.search} values={values} onSearch={show} />
        </Card.Body>
      </Card>

      <Card className="erp-card">
        <Card.Body className="erp-doc-table">
          <DataTable
            label="Material receives"
            columns={columns}
            rows={data}
            rowKey="materialReceiveId"
            isLoading={isPending}
            error={error}
            onRetry={refetch}
            emptyMessage={
              page > 1 ? 'No more records. Go back to the previous page.' : 'No material receive records found.'
            }
          />
          <PrevNextPager page={page} hasNext={data?.length === PAGE_SIZE} onChange={(next) => show(values, next)} />
        </Card.Body>
      </Card>
    </div>
  )
}
