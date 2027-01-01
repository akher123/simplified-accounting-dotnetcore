// The columns the voucher list and the approval queue have in common.
import { Link } from 'react-router'
import { formatDate } from '@/shared/lib/date'
import { formatAmount } from '@/shared/lib/money'

export const FILTERS = ['ref', 'voucher', 'date']

export const FILTER_FIELDS = [
  { name: 'ref', label: 'Ref no', maxLength: 10 },
  { name: 'voucher', label: 'Voucher no', maxLength: 20 },
  { name: 'date', label: 'Date', type: 'date' },
]

export const toSearchParams = (values) => ({
  searchPostNo: values.ref.trim(),
  searchVoucherNo: values.voucher.trim(),
  searchDate: values.date,
})

export const voucherColumns = (linkState) => [
  {
    key: 'postNo',
    header: 'Ref',
    render: (voucher) => (
      <Link className="fw-semibold erp-num" to={String(voucher.voucherId)} state={linkState}>
        {voucher.postNo}
      </Link>
    ),
  },
  { key: 'voucherNo', header: 'Voucher no', className: 'erp-num' },
  {
    key: 'typeCode',
    header: 'Type',
    render: (voucher) => <span title={voucher.typeName}>{voucher.typeCode}</span>,
  },
  {
    key: 'postDate',
    header: 'Date',
    className: 'text-nowrap erp-num',
    render: (voucher) => formatDate(voucher.postDate),
  },
  {
    key: 'totalAmount',
    header: 'Amount',
    className: 'text-end erp-num',
    render: (voucher) => formatAmount(voucher.totalAmount, 2),
  },
]
