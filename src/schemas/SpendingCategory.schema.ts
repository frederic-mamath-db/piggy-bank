import { z } from 'zod'

// UUID v4 pattern regex
const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

// Hex color pattern regex (e.g., #FF0000 or #ff0000)
const hexColorRegex = /^#[0-9A-Fa-f]{6}$/

// SpendingCategory Zod schema
export const SpendingCategorySchema = z.object({
  id: z.string().regex(uuidRegex, 'Invalid UUID format'),
  name: z.string().min(1, 'Name is required').max(100, 'Name must be 100 characters or less'),
  budgetedAmount: z.number().min(0, 'Budgeted amount must be 0 or greater'),
  actualAmount: z.number().min(0, 'Actual amount must be 0 or greater').optional(),
  color: z.string().regex(hexColorRegex, 'Color must be a valid hex color format (e.g., #FF0000)'),
  isActive: z.boolean(),
  createdAt: z.coerce.date(), // Coerce strings to Date objects
  updatedAt: z.coerce.date(),
})

// TypeScript type inferred from schema
export type SpendingCategory = z.infer<typeof SpendingCategorySchema>

// Partial schema for updates (all fields optional except id)
export const SpendingCategoryUpdateSchema = SpendingCategorySchema.partial().extend({
  id: z.string().regex(uuidRegex, 'Invalid UUID format'),
  updatedAt: z.coerce.date(),
})

export type SpendingCategoryUpdate = z.infer<typeof SpendingCategoryUpdateSchema>

// Creation schema (without id, createdAt, updatedAt - these will be generated)
// isActive defaults to true, actualAmount is optional
const SpendingCategoryCreateBaseSchema = SpendingCategorySchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  isActive: z.boolean().optional().default(true),
}).strict()

export const SpendingCategoryCreateSchema = SpendingCategoryCreateBaseSchema

export type SpendingCategoryCreate = z.input<typeof SpendingCategoryCreateSchema>

// Validation helper functions
export const validateSpendingCategory = (data: unknown): SpendingCategory => {
  return SpendingCategorySchema.parse(data)
}

export const validateSpendingCategoryCreate = (data: unknown): SpendingCategoryCreate => {
  return SpendingCategoryCreateSchema.parse(data)
}

export const validateSpendingCategoryUpdate = (data: unknown): SpendingCategoryUpdate => {
  return SpendingCategoryUpdateSchema.parse(data)
}

// Safe validation functions that return results instead of throwing
export const safeParseSpendingCategory = (data: unknown) => {
  return SpendingCategorySchema.safeParse(data)
}

export const safeParseSpendingCategoryCreate = (data: unknown) => {
  return SpendingCategoryCreateSchema.safeParse(data)
}

export const safeParseSpendingCategoryUpdate = (data: unknown) => {
  return SpendingCategoryUpdateSchema.safeParse(data)
}

// Common color presets for spending categories
export const SPENDING_CATEGORY_COLORS = [
  '#FF6B6B', // Red - Housing
  '#4ECDC4', // Teal - Food
  '#45B7D1', // Blue - Transportation
  '#96CEB4', // Green - Entertainment
  '#FFEAA7', // Yellow - Shopping
  '#DDA0DD', // Plum - Healthcare
  '#FFA07A', // Light Salmon - Utilities
  '#98D8C8', // Mint - Education
  '#F7DC6F', // Light Yellow - Travel
  '#BB8FCE', // Light Purple - Other
] as const

export type SpendingCategoryColor = typeof SPENDING_CATEGORY_COLORS[number]
