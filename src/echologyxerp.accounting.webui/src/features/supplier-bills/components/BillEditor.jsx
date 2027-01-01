import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Alert, Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router'
import ConfirmDialog from '@/shared/components/ConfirmDialog'
import ErrorAlert from '@/shared/components/ErrorAlert'
import FormField from '@/shared/components/FormField'
import { useToast } from '@/shared/components/toast/useToast'
import { useUnsavedGuard } from '@/shared/hooks/useUnsavedGuard'
import { formatAmount } from '@/shared/lib/money'
import {
  BILL_LIMITS,
  BILL_STATUS,
  billSchema,
  emptyBill,
  roundingGap,
  sameSelection,
  savedSelection,
  sumAmounts,
  toBillValues,
} from '../model/billRules'
import { billKeys, useBillableReceives, useNextBillNo, useSaveBill } from '../model/useSupplierBills'
import BillNotice from './BillNotice'
import BillProgress from './BillProgress'
import ReceivePicker from './ReceivePicker'

/** A new bill (`bill` is null), or a draft or returned one being changed. */
export default function BillEditor({ bill, suppliers, listPath }) {
  const billId = bill?.supplierBillId ?? 0
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    getValues,
    reset,
    control,
    formState: { errors, isDirty: isHeaderDirty },
  } = useForm({
    resolver: zodResolver(billSchema),
    defaultValues: bill ? toBillValues(bill) : emptyBill(),
  })

  const supplierId = Number(useWatch({ control, name: 'supplierId' })) || 0
  const receives = useBillableReceives(supplierId, billId)
  const nextBillNo = useNextBillNo(!bill)
  const save = useSaveBill()

  // Ticks made on screen, for one supplier. Until there are any, the server's selection shows.
  const [picked, setPicked] = useState(null)
  const rows = receives.data ?? []
  const saved = savedSelection(rows)
  const selected = picked?.supplierId === supplierId ? picked.ids : saved
  const selectedRows = rows.filter((row) => selected.has(row.materialReceiveId))
  const total = sumAmounts(selectedRows, 'lineTotal')
  const gap = roundingGap(selectedRows)
  const isDirty = isHeaderDirty || (picked?.supplierId === supplierId && !sameSelection(picked.ids, saved))

  const [problem, setProblem] = useState(location.state?.problem ?? null)
  const [confirming, setConfirming] = useState(null)
  const { blocker, allowLeave } = useUnsavedGuard(isDirty)
  const isBusy = save.isPending || receives.isFetching

  // A receive changed after the bill was saved, so the stored total is out of date.
  const isStale = bill && !isDirty && receives.data && total !== bill.totalAmount

  const perform = async (values, submit) => {
    setProblem(null)

    let result
    try {
      result = await save.mutateAsync({
        supplierBillId: billId || null,
        supplierId: values.supplierId,
        billDate: values.billDate,
        remarks: values.remarks,
        materialReceiveIds: selectedRows.map((row) => row.materialReceiveId),
        submit,
      })
    } catch {
      setConfirming(null)
      // A receive may have been billed by someone else in the meantime.
      queryClient.invalidateQueries({ queryKey: billKeys.all })
      return
    }

    setConfirming(null)
    const { id, submitError } = result

    if (submit && !submitError) {
      allowLeave()
      toast.success('Supplier bill submitted for verification.')
      navigate(listPath)
      queryClient.invalidateQueries({ queryKey: billKeys.all })
      return
    }

    if (!submitError) toast.success('Bill saved as draft.')

    if (!bill) {
      allowLeave()
      navigate(`/supplier-bills/${id}`, {
        replace: true,
        state: { ...location.state, problem: submitError?.messages },
      })
      queryClient.invalidateQueries({ queryKey: billKeys.all })
      return
    }

    await queryClient.invalidateQueries({ queryKey: billKeys.all })
    reset(getValues())
    setPicked(null)
    if (submitError) setProblem(submitError.messages)
  }

  /** Both buttons check the form and the selection first. */
  const checked = (next) =>
    handleSubmit((values) => {
      if (selectedRows.length === 0) return setProblem(['Select at least one MRR.'])
      setProblem(null)
      return next(values)
    })

  const saveDraft = (event) => checked((values) => perform(values, false))(event)
  const askToSubmit = (event) => checked(setConfirming)(event)

  return (
    <>
      <BillProgress bill={bill ?? { status: BILL_STATUS.draft }} />
      {bill && <BillNotice bill={bill} />}

      <Form id="sb-bill" noValidate onSubmit={saveDraft} aria-label="Supplier bill">
        <Card className="erp-card mb-3">
          <Card.Header>
            <h2 className="erp-card-title">Bill details</h2>
          </Card.Header>
          <Card.Body>
            <Row className="g-3">
              <Col sm={6} lg={2}>
                <FormField
                  label="Bill no"
                  readOnly
                  value={bill?.supplierBillNo ?? nextBillNo.data ?? ''}
                  hint={bill ? undefined : 'Assigned when you save.'}
                />
              </Col>
              <Col sm={6} lg={4}>
                <FormField label="Supplier" required as="select" error={errors.supplierId} {...register('supplierId')}>
                  <option value="">Select supplier…</option>
                  {suppliers.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </FormField>
              </Col>
              <Col sm={6} lg={2}>
                <FormField label="Bill date" required type="date" error={errors.billDate} {...register('billDate')} />
              </Col>
              <Col sm={6} lg={4}>
                <FormField
                  label="Remarks"
                  maxLength={BILL_LIMITS.remarks}
                  autoComplete="off"
                  error={errors.remarks}
                  {...register('remarks')}
                />
              </Col>
            </Row>
          </Card.Body>
        </Card>

        <Card className="erp-card">
          <Card.Header>
            <h2 className="erp-card-title">Material receives</h2>
            {supplierId > 0 && receives.data && <span className="erp-count">{selectedRows.length} selected</span>}
          </Card.Header>
          <Card.Body>
            {supplierId === 0 && (
              <div className="erp-empty">
                <p className="erp-empty-title">Choose a supplier first</p>
                <p className="mb-0">Their unbilled material receives will be listed here.</p>
              </div>
            )}
            {supplierId > 0 && receives.isPending && (
              <div className="erp-table-state" role="status">
                <Spinner size="sm" aria-hidden="true" />
                <span>Loading receipts…</span>
              </div>
            )}
            <ErrorAlert messages={receives.error?.messages}>
              <Button variant="outline-danger" size="sm" className="mt-2" onClick={() => receives.refetch()}>
                Try again
              </Button>
            </ErrorAlert>
            {supplierId > 0 && receives.data && (
              <ReceivePicker
                // A new supplier starts with no filter on page 1.
                key={supplierId}
                receives={rows}
                selected={selected}
                disabled={save.isPending}
                onChange={(ids) => {
                  setPicked({ supplierId, ids })
                  setProblem(null)
                }}
              />
            )}
          </Card.Body>
        </Card>
      </Form>

      <div className="erp-summary">
        <ErrorAlert messages={problem ?? save.error?.messages} className="w-100 mb-0" />
        {isStale && (
          <Alert variant="warning" className="w-100 mb-0">
            A receipt on this bill changed after it was saved ({formatAmount(bill.totalAmount)} then). Save the bill to
            update its total.
          </Alert>
        )}
        {gap && (
          <Alert variant="warning" className="w-100 mb-0">
            This selection cannot be accepted. Rounded to 2 decimals, the receipts add up to{' '}
            <strong>{formatAmount(gap.lines, 2)}</strong> but the total is{' '}
            <strong>{formatAmount(gap.total, 2)}</strong>. Choose a different set of receipts.
          </Alert>
        )}
        <div className="erp-total">
          <span className="erp-total-label">Total</span>
          <output className="erp-total-value" aria-label="Total">
            {formatAmount(total)}
          </output>
          <span className="erp-muted">
            {selectedRows.length} {selectedRows.length === 1 ? 'receipt' : 'receipts'}
          </span>
        </div>
        <div className="d-flex flex-wrap justify-content-end gap-2 ms-auto">
          <Link to={listPath} className="btn btn-outline-secondary">
            Close
          </Link>
          <Button type="submit" form="sb-bill" variant="outline-primary" disabled={isBusy}>
            {save.isPending && !save.variables?.submit && <Spinner size="sm" className="me-2" aria-hidden="true" />}
            Save draft
          </Button>
          <Button className="px-4" onClick={askToSubmit} disabled={isBusy}>
            Submit
          </Button>
        </div>
      </div>

      {confirming && (
        <ConfirmDialog
          title="Submit for verification"
          confirmLabel="Submit bill"
          confirmVariant="primary"
          isBusy={save.isPending}
          onConfirm={() => perform(confirming, true)}
          onCancel={() => setConfirming(null)}
        >
          <p>
            Submit this bill for verification? It has <strong>{selectedRows.length}</strong>{' '}
            {selectedRows.length === 1 ? 'receipt' : 'receipts'}, total <strong>{formatAmount(total)}</strong>.
          </p>
          <p className="mb-0 erp-muted">You cannot change it after this, unless it is returned to you.</p>
        </ConfirmDialog>
      )}
      {blocker.state === 'blocked' && (
        <ConfirmDialog
          title="Leave without saving?"
          confirmLabel="Leave"
          onConfirm={() => blocker.proceed()}
          onCancel={() => blocker.reset()}
        >
          <p className="mb-0">The changes to this bill are not saved and will be lost.</p>
        </ConfirmDialog>
      )}
    </>
  )
}
