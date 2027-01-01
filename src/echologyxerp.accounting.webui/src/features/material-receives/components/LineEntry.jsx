import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
import { Button, Col, Form, Row, Spinner } from 'react-bootstrap'
import { Controller, useForm, useWatch } from 'react-hook-form'
import FormField from '@/shared/components/FormField'
import { formatAmount, parseAmount } from '@/shared/lib/money'
import { lineSchema } from '../model/materialReceiveSchema'
import ItemPicker from './ItemPicker'

const EMPTY = { item: null, itemId: 0, quantity: '', rate: '' }

const toValues = (line) =>
  line
    ? {
        item: line,
        itemId: line.itemId,
        quantity: String(line.quantity),
        rate: String(line.rate),
      }
    : EMPTY

/**
 * Adds a draft line, or changes `line`. Mount it with a `key` per line being changed.
 * `onPendingChange` tells the page whether something typed here has not been added yet.
 */
export default function LineEntry({ line, items, isLoadingItems, isSaving, onSave, onCancel, onPendingChange }) {
  const itemRef = useRef(null)
  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    setFocus,
    formState: { errors, isDirty },
  } = useForm({
    // The schema returns only what is saved; `item` is kept to show the choice.
    resolver: zodResolver(lineSchema),
    defaultValues: toValues(line),
  })
  const [item, quantity, rate] = useWatch({ control, name: ['item', 'quantity', 'rate'] })
  const isPending = line ? isDirty : Boolean(item || quantity || rate)

  useEffect(() => {
    onPendingChange(isPending)
  }, [isPending, onPendingChange])

  useEffect(() => {
    if (line) setFocus('quantity')
  }, [line, setFocus])

  const submit = (event) =>
    handleSubmit((values) =>
      onSave(values, () => {
        reset(EMPTY)
        itemRef.current?.focus()
      }),
    )(event)

  return (
    <Form noValidate onSubmit={submit} className="mrr-line-entry" aria-label="Item line">
      <Row className="g-2 align-items-start">
        <Col xs={12} md={6}>
          <Controller
            control={control}
            name="itemId"
            render={({ fieldState }) => (
              <ItemPicker
                items={items}
                isLoading={isLoadingItems}
                value={item}
                error={fieldState.error}
                inputRef={itemRef}
                onChange={(next) => {
                  setValue('item', next, { shouldDirty: true })
                  setValue('itemId', next?.itemId ?? 0, { shouldDirty: true, shouldValidate: Boolean(next) })
                  if (next) setFocus('quantity')
                }}
              />
            )}
          />
        </Col>
        <Col xs={4} md={2}>
          <FormField label="Qty" inputMode="decimal" autoComplete="off" error={errors.quantity} {...register('quantity')} />
        </Col>
        <Col xs={4} md={2}>
          <FormField label="Rate" inputMode="decimal" autoComplete="off" error={errors.rate} {...register('rate')} />
        </Col>
        <Col xs={4} md={2}>
          <FormField
            label="Amount"
            readOnly
            tabIndex={-1}
            className="erp-num"
            value={formatAmount(parseAmount(quantity) * parseAmount(rate))}
          />
        </Col>
      </Row>
      <div className="d-flex align-items-center justify-content-end gap-2 mt-2">
        {isSaving && <Spinner size="sm" role="status" aria-label="Saving line" />}
        {line && (
          <Button variant="link" size="sm" onClick={onCancel} disabled={isSaving}>
            Cancel line edit
          </Button>
        )}
        <Button type="submit" variant="outline-primary" size="sm" className="px-4" disabled={isSaving}>
          {line ? 'Update line' : 'Add line'}
        </Button>
      </div>
    </Form>
  )
}
