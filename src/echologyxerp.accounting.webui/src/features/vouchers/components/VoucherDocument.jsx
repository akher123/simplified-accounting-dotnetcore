import { Button, Card, Spinner } from 'react-bootstrap'
import { usePaymentModes } from '@/features/payment-modes'
import { VoucherPdfButton } from '@/features/reports'
import { useVoucherTypes } from '@/features/voucher-types'
import ErrorAlert from '@/shared/components/ErrorAlert'
import Fact from '@/shared/components/Fact'
import { formatDate, formatUtcDateTime } from '@/shared/lib/date'
import { formatAmount } from '@/shared/lib/money'
import { useVoucherLines } from '../model/useVouchers'
import { PAY_TYPES, sumAmounts, typeLabel, VOUCHER_STATUS } from '../model/voucherRules'
import BalanceBadge from './BalanceBadge'
import LineTable from './LineTable'
import VoucherProgress from './VoucherProgress'

const joined = (...parts) => parts.filter(Boolean).join(' • ')

/** A voucher that is shown, not edited. */
export default function VoucherDocument({ voucher }) {
  const lines = useVoucherLines(voucher.voucherId)
  const types = useVoucherTypes()
  const modes = usePaymentModes()

  const type = types.data?.find((each) => each.voucherTypeId === voucher.voucherTypeId)
  const mode = modes.data?.find((each) => each.paymentModeId === voucher.paymentModeId)
  const payType = PAY_TYPES.find((each) => each.value === voucher.payType)
  const debit = sumAmounts(lines.data ?? [], 'debitAmount')
  const credit = sumAmounts(lines.data ?? [], 'creditAmount')

  return (
    <>
      <VoucherProgress voucher={voucher} />

      <Card className="erp-card mb-3">
        <Card.Header>
          <h2 className="erp-card-title">Voucher summary</h2>
          <span className="d-flex align-items-center gap-3">
            {lines.data && (
              <span className="v-amount erp-num" aria-label="Voucher amount">
                {formatAmount(debit, 2)}
              </span>
            )}
            <VoucherPdfButton voucherId={voucher.voucherId} postNo={voucher.postNo}>
              Print / PDF
            </VoucherPdfButton>
          </span>
        </Card.Header>
        <Card.Body>
          <dl className="erp-facts">
            <Fact label="Ref no">{voucher.postNo}</Fact>
            <Fact label="Voucher no">{voucher.voucherNo}</Fact>
            <Fact label="Date">{formatDate(voucher.postDate)}</Fact>
            <Fact label="Type">{type && typeLabel(type)}</Fact>
            {(mode || payType || voucher.accountName) && (
              <Fact label="Payment">{joined(mode?.modeName, payType?.label, voucher.accountName)}</Fact>
            )}
            {voucher.chequeNo && (
              <Fact label="Cheque">{joined(voucher.chequeNo, formatDate(voucher.chequeDate))}</Fact>
            )}
            {voucher.referenceNo && <Fact label="Reference">{voucher.referenceNo}</Fact>}
            {voucher.dinNo && <Fact label="DIN">{voucher.dinNo}</Fact>}
            <Fact label="Created">{formatUtcDateTime(voucher.createdDate)}</Fact>
            {voucher.voucherStatus === VOUCHER_STATUS.approved && (
              <Fact label="Approved">{formatUtcDateTime(voucher.approvedDate)}</Fact>
            )}
            <Fact label="Narration" wide>
              {voucher.description}
            </Fact>
          </dl>
        </Card.Body>
      </Card>

      <Card className="erp-card mb-3">
        <Card.Header>
          <h2 className="erp-card-title">Voucher lines</h2>
          {lines.data && <BalanceBadge debit={debit} credit={credit} isBalanced={debit === credit && debit > 0} />}
        </Card.Header>
        <Card.Body>
          {lines.isPending && (
            <div className="erp-table-state" role="status">
              <Spinner size="sm" aria-hidden="true" />
              <span>Loading lines…</span>
            </div>
          )}
          <ErrorAlert messages={lines.error?.messages}>
            <Button variant="outline-danger" size="sm" className="mt-2" onClick={() => lines.refetch()}>
              Try again
            </Button>
          </ErrorAlert>
          {lines.data && <LineTable lines={lines.data} postNo={voucher.postNo} />}
        </Card.Body>
      </Card>
    </>
  )
}
