import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useId, useState } from 'react'
import { Button, Col, Form, InputGroup, Row, Spinner } from 'react-bootstrap'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { AccountSelect } from '@/features/chart-of-accounts'
import { useAuth } from '@/shared/auth'
import ErrorAlert from '@/shared/components/ErrorAlert'
import FormField from '@/shared/components/FormField'
import { formatAmount, parseAmount } from '@/shared/lib/money'
import { usePendingBills } from '../model/useVouchers'
import { isBillVoucher, lineSchema, remainingOf, round, VOUCHER_LIMITS } from '../model/voucherRules'
import PendingBillsDialog from './PendingBillsDialog'

const amountOf = (value) => (value ? String(value) : '')

const billOf = (line) =>
  line?.billReferenceNo
    ? { billReferenceNo: line.billReferenceNo, billDetailNo: line.billDetailNo, billKey: line.billKey }
    : null

function toValues(line, costCenters, currencies) {
  const currency =
    currencies.find((each) => each.currencyId === line?.currencyId) ??
    currencies.find((each) => each.currencyCode === 'BDT') ??
    currencies[0]

  return {
    accountId: line ? String(line.accountId) : '',
    // With a single cost center there is nothing to choose.
    costCenterId: line ? String(line.costCenterId) : costCenters.length === 1 ? String(costCenters[0].costCenterId) : '',
    currencyId: currency ? String(currency.currencyId) : '',
    exchangeRate: String(line?.exchangeRate ?? currency?.exchangeRate ?? 1),
    debitAmount: amountOf(line?.debitAmount),
    creditAmount: amountOf(line?.creditAmount),
    description: line?.description ?? '',
    billNo: line?.billNo ?? '',
  }
}

/** What the amount paid means for the bill it pays. */
function PaymentHint({ amount, balance }) {
  if (balance === null || !amount) return null

  if (amount > balance) {
    return (
      <span className="v-hint v-hint-warning">
        This is more than the bill’s balance of {formatAmount(balance, 2)}.
      </span>
    )
  }

  return (
    <span className="v-hint">
      {amount < balance
        ? `Part payment: ${formatAmount(round(balance - amount), 2)} will remain.`
        : 'This pays the bill in full.'}
    </span>
  )
}

/** Adds a draft line, or changes `line`. */
export default function LineEntry({
  line,
  type,
  costCenters,
  currencies,
  draftLines,
  savedLines,
  suggested,
  isSaving,
  onSave,
  onCancel,
  onPendingChange,
}) {
  const billId = useId()
  const [bill, setBill] = useState(() => billOf(line))
  const [isPicking, setPicking] = useState(false)
  const [message, setMessage] = useState(null)
  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    setFocus,
    getValues,
    formState: { errors, isDirty },
  } = useForm({ resolver: zodResolver(lineSchema), defaultValues: toValues(line, costCenters, currencies) })

  const [accountId, debit, credit, rate, description] = useWatch({
    control,
    name: ['accountId', 'debitAmount', 'creditAmount', 'exchangeRate', 'description'],
  })

  const isPayer = useAuth().can('billPayment')
  const isBill = isBillVoucher(type?.typeCode)
  const canPay = isPayer && Boolean(type) && !isBill
  const pending = usePendingBills(Number(accountId), canPay)

  // The bills as this line sees them: what the other lines of the voucher pay is taken off.
  const otherLines = draftLines.filter((each) => each.voucherTempLineId !== line?.voucherTempLineId)
  const paidBill = canPay && bill ? pending.data?.find((each) => each.billDetailNo === bill.billDetailNo) : undefined
  const balance = paidBill ? remainingOf(paidBill, otherLines, savedLines) : null

  const isPending = line ? isDirty : Boolean(accountId || debit || credit || description)
  useEffect(() => {
    onPendingChange(isPending)
  }, [isPending, onPendingChange])

  const clearBill = () => {
    setBill(null)
    setMessage(null)
    if (!isBill) setValue('billNo', '', { shouldDirty: true })
  }

  const openPicker = () => {
    if (!accountId) return setMessage('Select an account first.')
    if (pending.isFetching) return setMessage('Still looking for bills. Try again in a moment.')
    if (pending.error) return pending.refetch()
    if (!pending.data?.length) return setMessage('No pending bills for this account.')

    setMessage(null)
    setPicking(true)
  }

  const pickBill = (picked, remaining) => {
    setBill({
      billReferenceNo: picked.billReferenceNo,
      billDetailNo: picked.billDetailNo,
      billKey: picked.billKey,
    })
    setValue('billNo', picked.billNo ?? '', { shouldDirty: true })
    setValue('debitAmount', String(remaining), { shouldDirty: true, shouldValidate: Boolean(errors.debitAmount) })
    setValue('creditAmount', '', { shouldDirty: true })
    setPicking(false)
    // Ready for a smaller amount to be typed over it.
    setTimeout(() => setFocus('debitAmount', { shouldSelect: true }))
  }

  const fillDifference = (name, value) => {
    setValue(name, String(value), { shouldDirty: true })
    setValue(name === 'debitAmount' ? 'creditAmount' : 'debitAmount', '')
  }

  const submit = handleSubmit((values) => {
    if (!type) return setMessage('Select a voucher type before adding lines.')
    setMessage(null)

    onSave(values, canPay ? bill : null, () => {
      const { costCenterId, currencyId, exchangeRate } = getValues()
      reset({ ...toValues(null, costCenters, currencies), costCenterId, currencyId, exchangeRate })
      setBill(null)
      // After the fields are enabled again.
      setTimeout(() => setFocus('accountId'))
    })
  })

  // One side of a line is debit or credit, so typing one empties the other.
  const emptyOther = (other) => (event) => {
    if (event.target.value) setValue(other, '')
  }

  const showSuggestion = !line && !debit && !credit && draftLines.length > 0
  const value = round((parseAmount(debit) || parseAmount(credit)) * parseAmount(rate))

  return (
    <div className="v-entry">
      <Form noValidate onSubmit={submit} aria-label="Voucher line">
        {/* The form empties once the line is saved, so nothing is typed into it meanwhile. */}
        <Row as="fieldset" disabled={isSaving} className="g-2">
          <Col xs={12} lg={5}>
            <Controller
              control={control}
              name="accountId"
              render={({ field }) => (
                <AccountSelect
                  {...field}
                  label="Account head"
                  required
                  error={errors.accountId}
                  onChange={(event) => {
                    field.onChange(event)
                    clearBill()
                  }}
                />
              )}
            />
          </Col>
          <Col xs={12} lg={3}>
            <FormField
              label="Cost center"
              required
              as="select"
              error={errors.costCenterId}
              {...register('costCenterId')}
            >
              <option value="">-- Select --</option>
              {costCenters.map((each) => (
                <option key={each.costCenterId} value={each.costCenterId}>
                  {each.costCenterName}
                </option>
              ))}
            </FormField>
          </Col>
          <Col xs={6} lg={2}>
            <FormField
              label="Debit"
              inputMode="decimal"
              autoComplete="off"
              className="erp-num"
              error={errors.debitAmount}
              {...register('debitAmount', { onChange: emptyOther('creditAmount') })}
            />
          </Col>
          <Col xs={6} lg={2}>
            <FormField
              label="Credit"
              inputMode="decimal"
              autoComplete="off"
              className="erp-num"
              error={errors.creditAmount}
              {...register('creditAmount', { onChange: emptyOther('debitAmount') })}
            />
          </Col>

          <Col xs={12} md={6} xl={4}>
            <FormField
              label="Note"
              autoComplete="off"
              maxLength={VOUCHER_LIMITS.note}
              error={errors.description}
              {...register('description')}
            />
          </Col>
          <Col xs={12} md={6} xl={3}>
            <Form.Group>
              <Form.Label htmlFor={billId}>Bill no</Form.Label>
              <InputGroup>
                <Form.Control
                  id={billId}
                  autoComplete="off"
                  maxLength={VOUCHER_LIMITS.billNo}
                  readOnly={!isBill}
                  placeholder={isPayer && !isBill ? 'From Select bill' : ''}
                  {...register('billNo')}
                />
                {canPay && (
                  <Button variant="outline-primary" onClick={openPicker}>
                    {pending.isFetching && <Spinner size="sm" className="me-1" aria-hidden="true" />}
                    Select bill
                    {pending.data?.length > 0 && (
                      <span className="v-bill-count" aria-label={`${pending.data.length} pending`}>
                        {pending.data.length}
                      </span>
                    )}
                  </Button>
                )}
              </InputGroup>
            </Form.Group>
          </Col>
          <Col xs={4} xl={2}>
            <FormField
              label="Currency"
              as="select"
              error={errors.currencyId}
              {...register('currencyId', {
                onChange: (event) => {
                  const picked = currencies.find((each) => String(each.currencyId) === event.target.value)
                  if (picked) setValue('exchangeRate', String(picked.exchangeRate))
                },
              })}
            >
              <option value="">-- Select --</option>
              {currencies.map((each) => (
                <option key={each.currencyId} value={each.currencyId}>
                  {each.currencyCode}
                </option>
              ))}
            </FormField>
          </Col>
          <Col xs={4} xl={1}>
            <FormField
              label="Rate"
              inputMode="decimal"
              autoComplete="off"
              className="erp-num"
              error={errors.exchangeRate}
              {...register('exchangeRate')}
            />
          </Col>
          <Col xs={4} xl={2}>
            <FormField
              label="Value"
              className="erp-num"
              readOnly
              tabIndex={-1}
              value={value ? formatAmount(value, 2) : ''}
            />
          </Col>
        </Row>

        {canPay && bill && (
          <div className="v-paying" role="status">
            <span>
              Paying bill ref <strong className="erp-num">{bill.billReferenceNo}</strong>
              {balance !== null && (
                <>
                  , balance <strong className="erp-num">{formatAmount(balance, 2)}</strong>
                </>
              )}
            </span>
            <PaymentHint amount={parseAmount(debit)} balance={balance} />
            <Button variant="link" size="sm" className="ms-auto p-0" onClick={clearBill}>
              Remove bill
            </Button>
          </div>
        )}
        {message && (
          <p className="v-hint v-hint-warning mt-2 mb-0" role="alert">
            {message}
          </p>
        )}
        <ErrorAlert messages={pending.error?.messages} className="mt-2 mb-0" />

        <div className="d-flex flex-wrap align-items-center justify-content-end gap-2 mt-3">
          {showSuggestion && suggested.suggestedCredit > 0 && (
            <Button
              variant="link"
              size="sm"
              className="me-auto p-0"
              onClick={() => fillDifference('creditAmount', suggested.suggestedCredit)}
            >
              Use the difference as credit: {formatAmount(suggested.suggestedCredit, 2)}
            </Button>
          )}
          {showSuggestion && suggested.suggestedDebit > 0 && (
            <Button
              variant="link"
              size="sm"
              className="me-auto p-0"
              onClick={() => fillDifference('debitAmount', suggested.suggestedDebit)}
            >
              Use the difference as debit: {formatAmount(suggested.suggestedDebit, 2)}
            </Button>
          )}
          {line && (
            <Button variant="outline-secondary" onClick={onCancel}>
              Cancel line edit
            </Button>
          )}
          <Button type="submit" variant="outline-primary" disabled={isSaving}>
            {isSaving && <Spinner size="sm" className="me-2" aria-hidden="true" />}
            {line ? 'Update line' : 'Add line'}
          </Button>
        </div>
      </Form>

      {isPicking && pending.data?.length > 0 && (
        <PendingBillsDialog
          bills={pending.data}
          draftLines={otherLines}
          savedLines={savedLines}
          onSelect={pickBill}
          onClose={() => setPicking(false)}
        />
      )}
    </div>
  )
}
