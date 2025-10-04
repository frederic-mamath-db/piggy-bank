import { z } from 'zod'

// UUID v4 pattern regex
const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

// PiggyBankAccount Zod schema
export const PiggyBankAccountSchema = z.object({
  id: z.string().regex(uuidRegex, 'Invalid UUID format'),
  name: z.string().min(1, 'Name is required').max(100, 'Name must be 100 characters or less'),
  accountType: z.string().min(1, 'Account type is required').max(50, 'Account type must be 50 characters or less'),
  currentBalance: z.number().min(0, 'Current balance must be 0 or greater'),
  monthlyContribution: z.number(), // Can be negative for withdrawals
  annualGrowthRate: z.number().min(-1.0, 'Annual growth rate cannot be less than -100%'),
  createdAt: z.coerce.date(), // Coerce strings to Date objects
  updatedAt: z.coerce.date(),
})

// TypeScript type inferred from schema
export type PiggyBankAccount = z.infer<typeof PiggyBankAccountSchema>

// Partial schema for updates (all fields optional except id)
export const PiggyBankAccountUpdateSchema = PiggyBankAccountSchema.partial().extend({
  id: z.string().regex(uuidRegex, 'Invalid UUID format'),
  updatedAt: z.coerce.date(),
})

export type PiggyBankAccountUpdate = z.infer<typeof PiggyBankAccountUpdateSchema>

// Creation schema (without id, createdAt, updatedAt - these will be generated)
export const PiggyBankAccountCreateSchema = PiggyBankAccountSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).strict()

export type PiggyBankAccountCreate = z.infer<typeof PiggyBankAccountCreateSchema>

// Validation helper functions
export const validatePiggyBankAccount = (data: unknown): PiggyBankAccount => {
  return PiggyBankAccountSchema.parse(data)
}

export const validatePiggyBankAccountCreate = (data: unknown): PiggyBankAccountCreate => {
  return PiggyBankAccountCreateSchema.parse(data)
}

export const validatePiggyBankAccountUpdate = (data: unknown): PiggyBankAccountUpdate => {
  return PiggyBankAccountUpdateSchema.parse(data)
}

// Safe validation functions that return results instead of throwing
export const safeParsePiggyBankAccount = (data: unknown) => {
  return PiggyBankAccountSchema.safeParse(data)
}

export const safeParsePiggyBankAccountCreate = (data: unknown) => {
  return PiggyBankAccountCreateSchema.safeParse(data)
}

export const safeParsePiggyBankAccountUpdate = (data: unknown) => {
  return PiggyBankAccountUpdateSchema.safeParse(data)
}
