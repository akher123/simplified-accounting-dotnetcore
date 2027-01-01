import { useListMutation } from '../hooks/useListMutation'
import ConfirmDialog from './ConfirmDialog'
import { useToast } from './toast/useToast'

/** Asks before calling `mutationFn(id)`, and stays open with the reason when the server refuses. */
export default function DeleteDialog({ title, mutationFn, queryKey, id, successMessage, onClose, children }) {
  const toast = useToast()
  const { mutate, isPending, error } = useListMutation(mutationFn, queryKey)

  const remove = () =>
    mutate(id, {
      onSuccess: () => {
        toast.success(successMessage)
        onClose()
      },
    })

  return (
    <ConfirmDialog
      title={title}
      confirmLabel="Delete"
      isBusy={isPending}
      errorMessages={error?.messages}
      onConfirm={remove}
      onCancel={onClose}
    >
      {children}
    </ConfirmDialog>
  )
}
