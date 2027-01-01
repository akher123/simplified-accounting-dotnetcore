import ConfirmDialog from '@/shared/components/ConfirmDialog'
import ReasonDialog from '@/shared/components/ReasonDialog'
import { useToast } from '@/shared/components/toast/useToast'
import { formatAmount } from '@/shared/lib/money'
import { VOUCHER_LIMITS } from '../model/voucherRules'

/**
 * The dialog that approves or rejects a voucher. `decide` is the mutation of `useDecideVoucher`,
 * held by the page so that it survives the voucher leaving the list.
 */
export default function VoucherDecision({ voucher, amount, action, decide, onClose }) {
  const toast = useToast()

  const run = (reason) =>
    decide.mutate(
      { voucherId: voucher.voucherId, action, reason },
      {
        onSuccess: () => {
          toast.success(action === 'approve' ? 'Voucher approved.' : 'Voucher rejected.')
          onClose()
        },
      },
    )

  if (action === 'approve') {
    return (
      <ConfirmDialog
        title="Approve voucher"
        confirmLabel="Approve"
        confirmVariant="success"
        isBusy={decide.isPending}
        errorMessages={decide.error?.messages}
        onConfirm={() => run()}
        onCancel={onClose}
      >
        <p className="mb-0">
          Approve voucher <strong>{voucher.voucherNo}</strong> (ref {voucher.postNo})
          {amount !== undefined && (
            <>
              {' '}
              for <strong className="erp-num">{formatAmount(amount, 2)}</strong>
            </>
          )}
          ? It cannot be changed afterwards.
        </p>
      </ConfirmDialog>
    )
  }

  return (
    <ReasonDialog
      title="Reject voucher"
      subtitle={`Voucher ${voucher.voucherNo}, ref ${voucher.postNo}`}
      submitLabel="Reject voucher"
      label="Rejection reason (for the voucher clerk)"
      placeholder="Describe what must be corrected."
      requiredMessage="Rejection reason is required."
      maxLength={VOUCHER_LIMITS.reason}
      isSubmitting={decide.isPending}
      errorMessages={decide.error?.messages}
      onSubmit={run}
      onClose={onClose}
    />
  )
}
