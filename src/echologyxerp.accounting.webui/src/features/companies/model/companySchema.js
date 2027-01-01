import { z } from 'zod'
import { optionalText, requiredText } from '@/shared/lib/schema'

// The database columns, which are much tighter than the API request model (the code is 3 characters).
export const COMPANY_LIMITS = { code: 3, name: 150, prefix: 10, description: 250, address: 250 }

export const companySchema = z.object({
  companyCode: requiredText('Company code', COMPANY_LIMITS.code),
  companyName: requiredText('Company name', COMPANY_LIMITS.name),
  prefix: optionalText(COMPANY_LIMITS.prefix),
  description: optionalText(COMPANY_LIMITS.description),
  address: optionalText(COMPANY_LIMITS.address),
})

export const toFormValues = (company) => ({
  companyCode: company?.companyCode ?? '',
  companyName: company?.companyName ?? '',
  prefix: company?.prefix ?? '',
  description: company?.description ?? '',
  address: company?.address ?? '',
})
