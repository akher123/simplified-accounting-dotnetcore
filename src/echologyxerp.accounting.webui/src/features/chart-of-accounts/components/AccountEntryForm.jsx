import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Form, Spinner } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import ErrorAlert from '@/shared/components/ErrorAlert'
import FormField from '@/shared/components/FormField'
import { useToast } from '@/shared/components/toast/useToast'
import { actionsFor, LEVEL_NAMES, toCommand } from '../model/accountRules'
import { ACCOUNT_NAME_LIMIT, accountSchema } from '../model/accountSchema'
import { useSaveAccount } from '../model/useChartOfAccounts'

/**
 * Adds under or renames the selected account, and asks for its deletion; with `readOnly` it only
 * shows the account. Mount it with a `key` per account, so that typed text and errors do not carry
 * over to the next one.
 */
export default function AccountEntryForm({ node, readOnly = false, onAdded, onDone, onDelete }) {
  const toast = useToast()
  const save = useSaveAccount()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(accountSchema), defaultValues: { name: node?.name ?? '' } })

  const actions = node && !readOnly ? actionsFor(node) : { add: [], update: false, remove: false }
  const canType = actions.add.length > 0 || actions.update

  const submit = (childControlCode, isNew) =>
    handleSubmit(({ name }) =>
      save.mutate(
        { isNew, command: toCommand(node, childControlCode, name) },
        {
          onSuccess: () => {
            toast.success(isNew ? 'Saved successfully.' : 'Updated successfully.')
            if (isNew) onAdded()
            onDone()
          },
        },
      ),
    )

  const actionButton = (key, label, variant, onClick) => (
    <Button key={key} variant={variant} size="sm" onClick={onClick} disabled={save.isPending}>
      {label}
    </Button>
  )

  return (
    // Enter must not choose between "add" and "rename" for the user, so only the buttons save.
    <Form noValidate onSubmit={(event) => event.preventDefault()}>
      <ErrorAlert messages={save.error?.messages} />

      {!node && <p className="text-body-secondary small">Select an account in the chart.</p>}
      {node && (
        <p className="text-body-secondary small">
          Level: <strong>{LEVEL_NAMES[node.controlCode]}</strong>
          {!readOnly && !canType && '. Nothing can be added or changed at this level.'}
        </p>
      )}

      <FormField label="Parent" groupClassName="mb-3" value={node?.parentCode ?? ''} readOnly />
      <FormField label="Code" groupClassName="mb-3" value={node?.code ?? ''} readOnly />
      <FormField
        label="Name"
        groupClassName="mb-3"
        required={Boolean(node) && !readOnly}
        readOnly={readOnly}
        disabled={!readOnly && (!node || !canType)}
        maxLength={ACCOUNT_NAME_LIMIT}
        autoComplete="off"
        hint={actions.add.length > 0 ? 'To add an account, type its name and choose Add.' : undefined}
        error={errors.name}
        {...register('name')}
      />

      <div className="d-flex flex-wrap align-items-center gap-2">
        {actions.add.map((action) =>
          actionButton(action.id, action.label, 'outline-primary', submit(action.childControlCode, true)),
        )}
        {actions.update && actionButton('update', 'Update', 'primary', submit('', false))}
        {node && actionButton('clear', 'Clear', 'outline-secondary', onDone)}
        {actions.remove && actionButton('delete', 'Delete GL', 'outline-danger', () => onDelete(node))}
        {save.isPending && <Spinner size="sm" role="status" aria-label="Saving" />}
      </div>
    </Form>
  )
}
