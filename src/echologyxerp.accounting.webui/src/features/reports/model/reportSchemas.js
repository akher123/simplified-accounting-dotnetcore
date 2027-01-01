import { z } from 'zod'
import { firstDayOfMonth, today } from '@/shared/lib/date'
import { requiredId } from '@/shared/lib/schema'

const date = (message) => z.string().regex(/^\d{4}-\d{2}-\d{2}$/, message)

const period = {
  fromDate: date('Enter a valid from date.'),
  toDate: date('Enter a valid to date.'),
}

const inOrder = (schema) =>
  schema.refine((values) => values.fromDate <= values.toDate, {
    path: ['toDate'],
    message: 'The to date cannot be before the from date.',
  })

export const periodSchema = inOrder(z.object(period))

export const accountPeriodSchema = (message) => inOrder(z.object({ accountId: requiredId(message), ...period }))

export const agingSchema = z.object({ asOfDate: date('Enter a valid date.'), supplierId: z.string() })

export const defaultPeriod = () => ({ fromDate: firstDayOfMonth(), toDate: today() })
