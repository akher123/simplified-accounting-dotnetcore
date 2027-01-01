import { z } from 'zod'

// Lengths and precision follow the database columns, which are tighter than the old page allowed.
export const CURRENCY_LIMITS = { code: 10, name: 100, remarks: 250 }

// 9 + 6 digits: the most a JavaScript number keeps without rounding.
const RATE_PATTERN = /^\d{1,9}(\.\d{1,6})?$/

export const currencySchema = z.object({
  currencyCode: z
    .string()
    .trim()
    .min(1, 'Currency code is required.')
    .max(CURRENCY_LIMITS.code, `Use at most ${CURRENCY_LIMITS.code} characters.`),
  currencyName: z
    .string()
    .trim()
    .min(1, 'Currency name is required.')
    .max(CURRENCY_LIMITS.name, `Use at most ${CURRENCY_LIMITS.name} characters.`),
  exchangeRate: z
    .string()
    .trim()
    .min(1, 'Exchange rate is required.')
    .transform((value) => value.replaceAll(',', ''))
    .pipe(
      z
        .string()
        .regex(RATE_PATTERN, 'Enter a number with at most 9 whole digits and 6 decimals.')
        .transform(Number)
        .pipe(z.number().positive('Exchange rate must be greater than zero.')),
    ),
  remarks: z.string().trim().max(CURRENCY_LIMITS.remarks, `Use at most ${CURRENCY_LIMITS.remarks} characters.`),
})

export const toFormValues = (currency) => ({
  currencyCode: currency?.currencyCode ?? '',
  currencyName: currency?.currencyName ?? '',
  exchangeRate: Number(currency?.exchangeRate ?? 1).toFixed(6),
  remarks: currency?.remarks ?? '',
})
