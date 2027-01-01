import { z } from 'zod'
import { optionalEmail, optionalText, requiredText } from '@/shared/lib/schema'

// The database columns, which are tighter than the API request model.
export const SUPPLIER_LIMITS = {
  name: 100,
  contact: 100,
  phone: 20,
  email: 100,
  address: 255,
  city: 50,
  country: 50,
}

export const supplierSchema = z.object({
  supplierName: requiredText('Supplier name', SUPPLIER_LIMITS.name),
  contactPerson: optionalText(SUPPLIER_LIMITS.contact),
  phone: optionalText(SUPPLIER_LIMITS.phone),
  email: optionalEmail(SUPPLIER_LIMITS.email),
  address: optionalText(SUPPLIER_LIMITS.address),
  city: optionalText(SUPPLIER_LIMITS.city),
  country: optionalText(SUPPLIER_LIMITS.country),
})

export const toFormValues = (supplier) => ({
  supplierName: supplier?.supplierName ?? '',
  contactPerson: supplier?.contactPerson ?? '',
  phone: supplier?.phone ?? '',
  email: supplier?.email ?? '',
  address: supplier?.address ?? '',
  city: supplier?.city ?? '',
  country: supplier?.country ?? '',
})
