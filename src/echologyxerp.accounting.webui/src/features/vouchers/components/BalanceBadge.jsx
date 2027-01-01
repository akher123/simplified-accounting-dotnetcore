import { formatAmount } from '@/shared/lib/money'

/** Says whether debit and credit agree. The word carries the meaning; the colour only helps. */
export default function BalanceBadge({ debit, credit, isBalanced }) {
  const difference = Math.abs(Math.round((debit - credit) * 100) / 100)
  let text = 'Balanced'
  if (!isBalanced) text = difference ? `Out of balance by ${formatAmount(difference, 2)}` : 'Out of balance'

  return (
    <span className={`erp-status erp-status-${isBalanced ? 'success' : 'warning'}`} role="status">
      {text}
    </span>
  )
}
