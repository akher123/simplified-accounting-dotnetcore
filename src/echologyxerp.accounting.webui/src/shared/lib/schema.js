// Building blocks for the form schemas.
import { z } from 'zod'

const tooLong = (max) => `Use at most ${max} characters.`

export const requiredText = (label, max) =>
  z.string().trim().min(1, `${label} is required.`).max(max, tooLong(max))

export const optionalText = (max) => z.string().trim().max(max, tooLong(max))

// The pattern of the Web Forms supplier page.
const EMAIL = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/

// The API refuses "" as an e-mail address, so an empty box is sent as null.
export const optionalEmail = (max) =>
  optionalText(max)
    .refine((value) => value === '' || EMAIL.test(value), 'Enter a valid email address.')
    .transform((value) => value || null)

/** For a select whose first option has the value "". The result is a number. */
export const requiredId = (message) => z.string().min(1, message).transform(Number)
