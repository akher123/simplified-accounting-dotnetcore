import ConfirmDialog from '@/shared/components/ConfirmDialog'
import { useToast } from '@/shared/components/toast/useToast'
import { useDeleteCurrency } from '../model/useCurrencies'

export default function DeleteCurrencyDialog({ currency, onClose }) {
  const toast = useToast()
  const { mutate, isPending, error } = useDeleteCurrency()

  const remove = () =>
    mutate(currency.currencyId, {
      onSuccess: () => {
        toast.success('Currency deleted.')
        onClose()
      },
    })

  return (
    <ConfirmDialog
      title="Delete currency"
      confirmLabel="Delete"
      isBusy={isPending}
      errorMessages={error?.messages}
      onConfirm={remove}
      onCancel={onClose}
    >
      <p className="mb-0">
        Delete <strong>{currency.currencyCode}</strong> ({currency.currencyName})? This cannot be undone.
      </p>
    </ConfirmDialog>
  )
}
