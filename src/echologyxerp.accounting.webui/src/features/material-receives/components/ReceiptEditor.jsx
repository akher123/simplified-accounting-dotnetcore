import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { Button, Card, Form, Spinner } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import ConfirmDialog from '@/shared/components/ConfirmDialog'
import DeleteDialog from '@/shared/components/DeleteDialog'
import ErrorAlert from '@/shared/components/ErrorAlert'
import { useToast } from '@/shared/components/toast/useToast'
import { useListMutation } from '@/shared/hooks/useListMutation'
import { formatAmount } from '@/shared/lib/money'
import {
  clearDraftLines,
  deleteDraftLine,
  deleteMaterialReceive,
  getMaterialReceive,
  saveDraftLine,
  saveMaterialReceive,
} from '../api/materialReceives.api'
import { readDraft, removeDraft, writeDraft } from '../model/draftStore'
import { emptyReceipt, receiptSchema, toSaveRequest } from '../model/materialReceiveSchema'
import { receiveKeys, useDraftLines, useItems, useNextMrrNo } from '../model/useMaterialReceives'
import LineEntry from './LineEntry'
import LineTable from './LineTable'
import ReceiptFields from './ReceiptFields'

// There is one set of draft lines per user, so another tab can take it over.
const DRAFT_TAKEN =
  'This draft was saved, discarded or replaced by another material receive in a different tab. Reload the page.'
const LINE_PENDING = 'An item line is not added yet. Add it or cancel it before saving.'

/** The header and lines of one receive. `draft` describes what the server's draft lines hold. */
export default function ReceiptEditor({ userId, draft, suppliers, stores, listPath }) {
  const receiveId = draft.materialReceiveId
  const isNew = receiveId === 0
  const navigate = useNavigate()
  const toast = useToast()
  const queryClient = useQueryClient()

  const nextMrrNo = useNextMrrNo(isNew)
  const items = useItems()
  const draftLines = useDraftLines(true)
  const lines = draftLines.data?.lines ?? []

  const [editing, setEditing] = useState(null)
  const [hasPendingLine, setPendingLine] = useState(false)
  const [dialog, setDialog] = useState(null)
  const [problem, setProblem] = useState(null)
  const isDeleted = useRef(false)

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(receiptSchema),
    defaultValues: draft.values ?? { ...emptyReceipt(), accountId: String(stores[0]?.id ?? '') },
  })

  const isStillOurs = () => readDraft(userId)?.materialReceiveId === receiveId

  /** Records that there is unsaved work. False when the draft is no longer this receive's. */
  const keepDraft = () => {
    const current = readDraft(userId)
    if (current?.materialReceiveId !== receiveId) {
      setProblem(DRAFT_TAKEN)
      return false
    }

    writeDraft(userId, { ...current, values: getValues(), dirty: true })
    setProblem(null)
    return true
  }

  const saveLine = useListMutation(saveDraftLine, receiveKeys.lines)
  const removeLine = useListMutation(deleteDraftLine, receiveKeys.lines)
  const save = useListMutation(async (values) => {
    // The server assigns the number of a new receive; the request just must not be empty.
    const id = await saveMaterialReceive(
      toSaveRequest(receiveId, draft.mrrNo ?? nextMrrNo.data ?? 'NEW', values),
    )
    const saved = await getMaterialReceive(id).catch(() => null)
    return saved?.mrrNo
  }, receiveKeys.all)

  const isBusy = save.isPending || saveLine.isPending || removeLine.isPending || draftLines.isFetching

  const addLine = (values, done) => {
    if (!keepDraft()) return

    saveLine.mutate(
      { materialReceiveTempDetailId: editing?.materialReceiveTempDetailId ?? 0, ...values },
      {
        onSuccess: () => {
          setEditing(null)
          done()
        },
      },
    )
  }

  const deleteLine = (line) => {
    if (!keepDraft()) return

    removeLine.mutate(line.materialReceiveTempDetailId, {
      onSuccess: () => {
        if (editing?.materialReceiveTempDetailId === line.materialReceiveTempDetailId) setEditing(null)
      },
    })
  }

  const submit = handleSubmit((values) => {
    if (!isStillOurs()) return setProblem(DRAFT_TAKEN)
    if (hasPendingLine) return setProblem(LINE_PENDING)
    if (lines.length === 0) return setProblem('Add at least one item line before saving.')
    setProblem(null)

    save.mutate(values, {
      onSuccess: (mrrNo) => {
        removeDraft(userId)
        queryClient.invalidateQueries({ queryKey: ['mrr-next-no'] })
        toast.success(`Material receive ${mrrNo ? `${mrrNo} ` : ''}saved successfully.`)
        navigate(listPath)
      },
    })
  })

  const startAnother = () => {
    if (isStillOurs()) removeDraft(userId)
    navigate('/material-receives/new')
  }

  const remove = async (id) => {
    await deleteMaterialReceive(id)
    isDeleted.current = true

    if (isStillOurs()) {
      removeDraft(userId)
      // The receive is gone; lines left behind do no harm.
      await clearDraftLines().catch(() => {})
    }
  }

  const closeDelete = () => {
    setDialog(null)
    if (isDeleted.current) navigate(listPath)
  }

  const lineError = saveLine.error ?? removeLine.error
  // The warning about an unadded line goes away once the entry is emptied.
  const warning = problem === LINE_PENDING && !hasPendingLine ? null : problem

  return (
    <>
      <Card className="erp-card mb-3">
        <Card.Header>
          <h2 className="erp-card-title">Receipt details</h2>
        </Card.Header>
        <Card.Body>
          <Form id="mrr-receipt" noValidate onSubmit={submit} onChange={keepDraft} aria-label="Receipt details">
            <ReceiptFields
              register={register}
              errors={errors}
              mrrNo={draft.mrrNo ?? nextMrrNo.data ?? ''}
              mrrNoHint={isNew ? 'Assigned when you save.' : undefined}
              suppliers={suppliers}
              stores={stores}
            />
          </Form>
        </Card.Body>
      </Card>

      <Card className="erp-card">
        <Card.Header>
          <h2 className="erp-card-title">Items</h2>
          <span className="erp-count">
            {lines.length} {lines.length === 1 ? 'line' : 'lines'}
          </span>
        </Card.Header>
        <Card.Body>
          <ErrorAlert messages={items.error?.messages} />
          <LineEntry
            key={editing?.materialReceiveTempDetailId ?? 'new'}
            line={editing}
            items={items.data ?? []}
            isLoadingItems={items.isPending}
            isSaving={saveLine.isPending}
            onSave={addLine}
            onCancel={() => setEditing(null)}
            onPendingChange={setPendingLine}
          />
          <ErrorAlert messages={lineError?.messages} />

          {draftLines.isPending && (
            <div className="erp-table-state" role="status">
              <Spinner size="sm" aria-hidden="true" />
              <span>Loading lines…</span>
            </div>
          )}
          <ErrorAlert messages={draftLines.error?.messages}>
            <Button variant="outline-danger" size="sm" className="mt-2" onClick={() => draftLines.refetch()}>
              Try again
            </Button>
          </ErrorAlert>
          {draftLines.data && (
            <LineTable
              lines={lines}
              editingId={editing?.materialReceiveTempDetailId}
              disabled={saveLine.isPending || removeLine.isPending || save.isPending}
              onEdit={setEditing}
              onDelete={deleteLine}
            />
          )}
        </Card.Body>
      </Card>

      <div className="erp-summary">
        <ErrorAlert messages={warning ? [warning] : save.error?.messages} className="w-100 mb-0" />
        <div className="erp-total">
          <span className="erp-total-label">Total</span>
          {/* The server's total of the draft lines. */}
          <output className="erp-total-value" aria-label="Total">
            {formatAmount(draftLines.data?.total ?? 0)}
          </output>
        </div>
        <div className="d-flex flex-wrap justify-content-end gap-2 ms-auto">
          {!isNew && (
            <Button variant="outline-danger" onClick={() => setDialog('delete')} disabled={isBusy}>
              Delete
            </Button>
          )}
          <Button
            variant="outline-secondary"
            onClick={() => (isStillOurs() && readDraft(userId).dirty ? setDialog('another') : startAnother())}
            disabled={isBusy}
          >
            Another MRR
          </Button>
          <Button type="submit" form="mrr-receipt" className="px-4" disabled={isBusy}>
            {save.isPending && <Spinner size="sm" className="me-2" aria-hidden="true" />}
            Save
          </Button>
        </div>
      </div>

      {dialog === 'another' && (
        <ConfirmDialog
          title="Start another MRR"
          confirmLabel="Discard and start"
          onConfirm={startAnother}
          onCancel={() => setDialog(null)}
        >
          <p className="mb-0">The changes you have not saved will be lost.</p>
        </ConfirmDialog>
      )}
      {dialog === 'delete' && (
        <DeleteDialog
          title="Delete material receive"
          mutationFn={remove}
          queryKey={receiveKeys.all}
          id={receiveId}
          successMessage="Material receive deleted."
          onClose={closeDelete}
        >
          <p className="mb-0">
            Delete this material receive? <strong>MRR {draft.mrrNo}</strong>
          </p>
        </DeleteDialog>
      )}
    </>
  )
}
