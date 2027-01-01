import { z } from 'zod'
import { optionalText, requiredText } from '@/shared/lib/schema'

// The database columns, which are tighter than the API request model.
export const PAYMENT_MODE_LIMITS = { code: 10, name: 100, shortName: 20, remarks: 250 }

export const paymentModeSchema = z.object({
  modeCode: requiredText('Code', PAYMENT_MODE_LIMITS.code),
  modeName: requiredText('Name', PAYMENT_MODE_LIMITS.name),
  shortName: optionalText(PAYMENT_MODE_LIMITS.shortName),
  remarks: optionalText(PAYMENT_MODE_LIMITS.remarks),
})

export const toFormValues = (mode) => ({
  modeCode: mode?.modeCode ?? '',
  modeName: mode?.modeName ?? '',
  shortName: mode?.shortName ?? '',
  remarks: mode?.remarks ?? '',
})
