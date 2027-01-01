import { useState } from 'react'
import { Button, Card, Spinner } from 'react-bootstrap'
import { Link, useLocation, useParams } from 'react-router'
import { useSuppliers } from '@/features/suppliers'
import { useAuth } from '@/shared/auth'
import ErrorAlert from '@/shared/components/ErrorAlert'
import PageHeader from '@/shared/components/PageHeader'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import ReceiptEditor from '../components/ReceiptEditor'
import { draftName, draftPath, readDraft, removeDraft } from '../model/draftStore'
import { useOpenDraft, useStoreAccounts } from '../model/useMaterialReceives'
import './materialReceives.css'

// The saved choice stays selectable even if it is no longer in the list, as on the old page.
const withSaved = (options, saved) =>
  saved && !options.some((option) => option.id === saved.id) ? [...options, saved] : options

const toStore = ({ id, code, name }) => ({ id, label: [code, name].filter(Boolean).join(' to ') })

function Editor({ receiveId, visit, listPath }) {
  const { user } = useAuth()
  const isValid = Number.isInteger(receiveId) && receiveId >= 0

  // Unsaved work on a different receive is not replaced without asking.
  const [otherDraft, setOtherDraft] = useState(() => {
    const draft = readDraft(user.userId)
    return draft?.dirty && draft.materialReceiveId !== receiveId ? draft : null
  })
  const opened = useOpenDraft({
    userId: user.userId,
    materialReceiveId: receiveId,
    visit,
    enabled: isValid && !otherDraft,
  })
  const suppliers = useSuppliers()
  const stores = useStoreAccounts()

  const title = () => {
    if (receiveId === 0) return 'New material receive'
    return opened.data?.mrrNo ? `Material receive ${opened.data.mrrNo}` : 'Material receive'
  }

  const renderBody = () => {
    if (!isValid) return <ErrorAlert messages={['Material receive not found.']} />

    if (otherDraft) {
      const discard = () => {
        removeDraft(user.userId)
        setOtherDraft(null)
      }

      return (
        <Card className="erp-card">
          <Card.Body>
            <h2 className="h5">You have unsaved changes</h2>
            <p>
              Only one material receive can be in progress. Your changes to <strong>{draftName(otherDraft)}</strong>{' '}
              are not saved yet.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Link to={draftPath(otherDraft)} className="btn btn-primary">
                Continue those changes
              </Link>
              <Button variant="outline-danger" onClick={discard}>
                Discard them
              </Button>
            </div>
          </Card.Body>
        </Card>
      )
    }

    const failed = [opened, suppliers, stores].filter((query) => query.error && !query.data)
    if (failed.length > 0) {
      return (
        <ErrorAlert messages={failed[0].error.messages}>
          <Button variant="outline-danger" size="sm" className="mt-2" onClick={() => failed[0].refetch()}>
            Try again
          </Button>
        </ErrorAlert>
      )
    }

    if (!opened.data || !suppliers.data || !stores.data) {
      return (
        <div className="erp-table-state" role="status">
          <Spinner size="sm" aria-hidden="true" />
          <span>Loading…</span>
        </div>
      )
    }

    const draft = opened.data

    return (
      <ReceiptEditor
        userId={user.userId}
        draft={draft}
        listPath={listPath}
        suppliers={withSaved(
          suppliers.data.map((supplier) => ({ id: supplier.supplierID, name: supplier.supplierName })),
          draft.supplier,
        )}
        stores={withSaved(
          stores.data.map((account) =>
            toStore({ id: account.accountId, code: account.accountCode, name: account.accountName }),
          ),
          draft.store && toStore(draft.store),
        )}
      />
    )
  }

  return (
    <div className="erp-doc">
      <Link to={listPath} className="erp-back">
        <span aria-hidden="true">← </span>Back to list
      </Link>
      <PageHeader kicker="Operations" title={title()} />
      {renderBody()}
    </div>
  )
}

export default function MaterialReceiveEditorPage() {
  useDocumentTitle('Material receive')

  const { id } = useParams()
  const location = useLocation()

  // A new visit gets a new editor, even for the same receive.
  return (
    <Editor
      key={location.key}
      visit={location.key}
      receiveId={id === undefined ? 0 : Number(id)}
      listPath={`/material-receives${location.state?.listSearch ?? ''}`}
    />
  )
}
