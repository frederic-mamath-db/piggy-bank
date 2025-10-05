import { z } from 'zod'

// UUID v4 pattern regex
const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

// IncomeSource Zod schema
export const IncomeSourceSchema = z.object({
  id: z.string().regex(uuidRegex, 'Invalid UUID format'),
  name: z.string().min(1, 'Name is required').max(100, 'Name must be 100 characters or less'),
  monthlyAmount: z.number().positive('Monthly amount must be greater than 0'),
  isActive: z.boolean(),
  createdAt: z.coerce.date(), // Coerce strings to Date objects
  updatedAt: z.coerce.date(),
})

// TypeScript type inferred from schema
export type IncomeSource = z.infer<typeof IncomeSourceSchema>

// Partial schema for updates (all fields optional except id)
export const IncomeSourceUpdateSchema = IncomeSourceSchema.partial().extend({
  id: z.string().regex(uuidRegex, 'Invalid UUID format'),
  updatedAt: z.coerce.date(),
})

export type IncomeSourceUpdate = z.infer<typeof IncomeSourceUpdateSchema>

// Creation schema (without id, createdAt, updatedAt - these will be generated)
// isActive is optional and defaults to true
export const IncomeSourceCreateSchema = IncomeSourceSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  isActive: z.boolean().optional().default(true),
}).strict()

export type IncomeSourceCreate = z.infer<typeof IncomeSourceCreateSchema>

// Validation helper functions
export const validateIncomeSource = (data: unknown): IncomeSource => {
  return IncomeSourceSchema.parse(data)
}

export const validateIncomeSourceCreate = (data: unknown): IncomeSourceCreate => {
  return IncomeSourceCreateSchema.parse(data)
}

export const validateIncomeSourceUpdate = (data: unknown): IncomeSourceUpdate => {
  return IncomeSourceUpdateSchema.parse(data)
}

// Safe validation functions that return results instead of throwing
export const safeParseIncomeSource = (data: unknown) => {
  return IncomeSourceSchema.safeParse(data)
}

export const safeParseIncomeSourceCreate = (data: unknown) => {
  return IncomeSourceCreateSchema.safeParse(data)
}

export const safeParseIncomeSourceUpdate = (data: unknown) => {
  return IncomeSourceUpdateSchema.safeParse(data)
}
