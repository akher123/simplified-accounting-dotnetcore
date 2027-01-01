import { z } from 'zod'
import { optionalText, requiredText } from '@/shared/lib/schema'

// The database columns, which are tighter than the API request model.
export const VOUCHER_TYPE_LIMITS = { code: 10, name: 100, remarks: 50 }

export const voucherTypeSchema = z.object({
  typeCode: requiredText('Code', VOUCHER_TYPE_LIMITS.code),
  typeName: requiredText('Name', VOUCHER_TYPE_LIMITS.name),
  remarks: optionalText(VOUCHER_TYPE_LIMITS.remarks),
})

export const toFormValues = (voucherType) => ({
  typeCode: voucherType?.typeCode ?? '',
  typeName: voucherType?.typeName ?? '',
  remarks: voucherType?.remarks ?? '',
})
