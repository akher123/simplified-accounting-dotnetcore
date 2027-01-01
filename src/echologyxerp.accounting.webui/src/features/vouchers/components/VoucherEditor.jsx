import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { Button, Card, Form, Spinner } from 'react-bootstrap'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { useMappedModeIds } from '@/features/voucher-type-payment-modes'
import ConfirmDialog from '@/shared/components/ConfirmDialog'
import DeleteDialog from '@/shared/components/DeleteDialog'
import ErrorAlert from '@/shared/components/ErrorAlert'
import { useToast } from '@/shared/components/toast/useToast'
import { useListMutation } from '@/shared/hooks/useListMutation'
import { formatAmount } from '@/shared/lib/money'
import {
  clearDraftLines,
  deleteDraftLine,
  deleteVoucher,
  getNextPostNo,
  saveDraftLine,
  saveVoucher,
} from '../api/vouchers.api'
import { readDraft, removeDraft, writeDraft } from '../model/draftStore'
import { useDraftLines, useNextPostNo, useVoucherLines, voucherKeys } from '../model/useVouchers'
import {
  emptyHeader,
  hasPayMode,
  headerSchema,
  toLineRequest,
  toSaveRequest,
  VOUCHER_STATUS,
} from '../model/voucherRules'
import BalanceBadge from './BalanceBadge'
import LineEntry from './LineEntry'
import LineTable from './LineTable'
import VoucherFields from './VoucherFields'

// There is one set of draft lines per user, so another tab can take it over.
const DRAFT_TAKEN =
  'This draft was saved, discarded or replaced by another voucher in a different tab. Reload the page.'
const LINE_PENDING = 'A line is not added yet. Add it or clear it before saving.'
const NOT_BALANCED = 'Debit and credit must be equal before saving the voucher.'

const NO_LINES = []
const NO_BALANCE = { debitTotal: 0, creditTotal: 0, isBalanced: false, suggestedDebit: 0, suggestedCredit: 0 }

/**
 * The header and lines of one voucher. `draft` describes what the server's draft lines hold;
 * `voucher` is the saved voucher, or null for a new one.
 */
export default function VoucherEditor({
  userId,
  draft,
  voucher,
  types,
  paymentModes,
  costCenters,
  currencies,
  listPath,
}) {
  const voucherId = draft.voucherId
  const isNew = voucherId === 0
  const navigate = useNavigate()
  const toast = useToast()
  const queryClient = useQueryClient()

  const nextPostNo = useNextPostNo(isNew)
  const draftLines = useDraftLines()
  // What this voucher already pays on bills, needed to show their balances correctly.
  const savedLines = useVoucherLines(voucherId)
  const lines = draftLines.data?.lines ?? NO_LINES
  const balance = draftLines.data?.balance ?? NO_BALANCE

  const [editing, setEditing] = useState(null)
  const [entryNo, setEntryNo] = useState(0)
  const [hasPendingLine, setPendingLine] = useState(false)
  const [dialog, setDialog] = useState(null)
  const [problem, setProblem] = useState(null)
  const isDeleted = useRef(false)

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    control,
    formState: { errors },
  } = useForm({ resolver: zodResolver(headerSchema), defaultValues: draft.values ?? emptyHeader() })

  const [typeId, modeId] = useWatch({ control, name: ['voucherTypeId', 'paymentModeId'] })
  const type = types.find((each) => String(each.voucherTypeId) === typeId)
  const mapped = useMappedModeIds(hasPayMode(type?.typeCode) ? Number(typeId) : 0)
  // A type without a mapping offers every mode. The chosen one never disappears.
  const payModes = paymentModes.filter(
    (mode) =>
      !mapped.data?.length || mapped.data.includes(mode.paymentModeId) || String(mode.paymentModeId) === modeId,
  )
  const postNo = voucher?.postNo ?? nextPostNo.data ?? ''

  const isStillOurs = () => readDraft(userId)?.voucherId === voucherId

  /** Records that there is unsaved work. False when the draft is no longer this voucher's. */
  const keepDraft = () => {
    const current = readDraft(userId)
    if (current?.voucherId !== voucherId) {
      setProblem(DRAFT_TAKEN)
      return false
    }

    writeDraft(userId, { ...current, values: getValues(), dirty: true })
    setProblem(null)
    return true
  }

  const saveLine = useListMutation(saveDraftLine, voucherKeys.draft)
  const removeLine = useListMutation(deleteDraftLine, voucherKeys.draft)
  const save = useListMutation(async (values) => {
    // The number of a new voucher is read at the last moment, as others may have saved meanwhile.
    const number = voucher?.postNo ?? (await getNextPostNo())
    await saveVoucher(toSaveRequest({ voucher, postNo: number, values, typeCode: type?.typeCode }))
    return number
  }, voucherKeys.all)

  const isBusy = save.isPending || saveLine.isPending || removeLine.isPending || draftLines.isFetching

  const addLine = (values, bill, done) => {
    if (!keepDraft()) return

    saveLine.mutate(toLineRequest({ lineId: editing?.voucherTempLineId ?? 0, type, postNo, bill, values }), {
      onSuccess: () => {
        setEditing(null)
        done()
      },
    })
  }

  const deleteLine = (line) => {
    if (!keepDraft()) return

    removeLine.mutate(line.voucherTempLineId, {
      onSuccess: () => {
        if (editing?.voucherTempLineId === line.voucherTempLineId) setEditing(null)
      },
    })
  }

  const cancelLineEdit = () => {
    setEditing(null)
    setEntryNo((number) => number + 1)
  }

  const submit = handleSubmit((values) => {
    if (!isStillOurs()) return setProblem(DRAFT_TAKEN)
    if (hasPendingLine) return setProblem(LINE_PENDING)
    if (!balance.isBalanced) return setProblem(NOT_BALANCED)
    setProblem(null)

    save.mutate(values, {
      onSuccess: (number) => {
        removeDraft(userId)
        queryClient.invalidateQueries({ queryKey: ['voucher-next-no'] })
        toast.success(`Voucher ${number} saved and sent for approval.`)
        navigate(listPath)
      },
    })
  })

  const startAnother = () => {
    if (isStillOurs()) removeDraft(userId)
    navigate('/vouchers/new')
  }

  const remove = async (id) => {
    await deleteVoucher(id)
    isDeleted.current = true

    if (isStillOurs()) {
      removeDraft(userId)
      // The voucher is gone; lines left behind do no harm.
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
          <h2 className="erp-card-title">Voucher details</h2>
        </Card.Header>
        <Card.Body>
          <Form id="v-header" noValidate onSubmit={submit} onChange={keepDraft} aria-label="Voucher details">
            <VoucherFields
              register={register}
              errors={errors}
              types={types}
              typeCode={type?.typeCode}
              onTypeChange={() => setValue('paymentModeId', '')}
              payModes={payModes}
              postNo={postNo}
              postNoHint={isNew ? 'Assigned on save.' : undefined}
              hasMore={Boolean(draft.values?.referenceNo || draft.values?.dinNo)}
            />
          </Form>
        </Card.Body>
      </Card>

      <Card className="erp-card">
        <Card.Header>
          <h2 className="erp-card-title">Voucher lines</h2>
          <span className="erp-count">
            {lines.length} {lines.length === 1 ? 'line' : 'lines'}
          </span>
        </Card.Header>
        <Card.Body>
          <LineEntry
            key={editing?.voucherTempLineId ?? `new-${entryNo}`}
            line={editing}
            type={type}
            costCenters={costCenters}
            currencies={currencies}
            draftLines={lines}
            // The server does not count what a rejected voucher paid.
            savedLines={voucher?.voucherStatus === VOUCHER_STATUS.rejected ? NO_LINES : (savedLines.data ?? NO_LINES)}
            suggested={balance}
            isSaving={saveLine.isPending}
            onSave={addLine}
            onCancel={cancelLineEdit}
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
              postNo={postNo}
              editingId={editing?.voucherTempLineId}
              disabled={saveLine.isPending || removeLine.isPending || save.isPending}
              onEdit={setEditing}
              onDelete={deleteLine}
            />
          )}
        </Card.Body>
      </Card>

      <div className="erp-summary v-summary">
        <ErrorAlert messages={warning ? [warning] : save.error?.messages} className="w-100 mb-0" />
        <div className="erp-total">
          <span className="erp-total-label">Debit</span>
          <output className="erp-total-value" aria-label="Total debit">
            {formatAmount(balance.debitTotal, 2)}
          </output>
        </div>
        <div className="erp-total">
          <span className="erp-total-label">Credit</span>
          <output className="erp-total-value" aria-label="Total credit">
            {formatAmount(balance.creditTotal, 2)}
          </output>
        </div>
        <BalanceBadge debit={balance.debitTotal} credit={balance.creditTotal} isBalanced={balance.isBalanced} />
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
            New voucher
          </Button>
          <Button
            type="submit"
            form="v-header"
            className="px-4"
            disabled={isBusy || !balance.isBalanced}
            title={balance.isBalanced ? undefined : NOT_BALANCED}
          >
            {save.isPending && <Spinner size="sm" className="me-2" aria-hidden="true" />}
            Save voucher
          </Button>
        </div>
      </div>

      {dialog === 'another' && (
        <ConfirmDialog
          title="Start a new voucher"
          confirmLabel="Discard and start"
          onConfirm={startAnother}
          onCancel={() => setDialog(null)}
        >
          <p className="mb-0">The changes you have not saved will be lost.</p>
        </ConfirmDialog>
      )}
      {dialog === 'delete' && (
        <DeleteDialog
          title="Delete voucher"
          mutationFn={remove}
          queryKey={voucherKeys.all}
          id={voucherId}
          successMessage="Voucher deleted."
          onClose={closeDelete}
        >
          <p className="mb-0">
            Delete this voucher? <strong>{draft.voucherNo}</strong>
          </p>
        </DeleteDialog>
      )}
    </>
  )
}
