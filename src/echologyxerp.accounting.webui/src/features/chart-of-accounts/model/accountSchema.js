import { z } from 'zod'
import { requiredText } from '@/shared/lib/schema'

// The database columns are shorter than the API allows.
export const ACCOUNT_NAME_LIMIT = 150

export const accountSchema = z.object({ name: requiredText('Name', ACCOUNT_NAME_LIMIT) })
