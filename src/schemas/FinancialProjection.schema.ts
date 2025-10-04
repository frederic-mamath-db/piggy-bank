import { z } from 'zod'

// UUID v4 pattern regex
const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

// FinancialProjection Zod schema
export const FinancialProjectionSchema = z.object({
  accountId: z.string().regex(uuidRegex, 'Invalid account ID UUID format'),
  projectionDate: z.coerce.date(),
  projectedBalance: z.number().min(0, 'Projected balance must be 0 or greater'),
  contributionsToDate: z.number().min(0, 'Contributions to date must be 0 or greater'),
  growthToDate: z.number(), // Can be negative if there are losses
})

// TypeScript type inferred from schema
export type FinancialProjection = z.infer<typeof FinancialProjectionSchema>

// Schema for creating multiple projections for an account
export const FinancialProjectionBatchSchema = z.object({
  accountId: z.string().regex(uuidRegex, 'Invalid account ID UUID format'),
  projections: z.array(FinancialProjectionSchema),
})

export type FinancialProjectionBatch = z.infer<typeof FinancialProjectionBatchSchema>

// Schema for projection calculation parameters
export const ProjectionParametersSchema = z.object({
  currentBalance: z.number().min(0, 'Current balance must be 0 or greater'),
  monthlyContribution: z.number(), // Can be negative for withdrawals
  annualGrowthRate: z.number().min(-1.0, 'Annual growth rate cannot be less than -100%'),
  projectionMonths: z.number().int().min(1, 'Projection months must be at least 1').max(600, 'Projection months cannot exceed 600 (50 years)'),
  startDate: z.coerce.date(),
})

export type ProjectionParameters = z.infer<typeof ProjectionParametersSchema>

// Validation helper functions
export const validateFinancialProjection = (data: unknown): FinancialProjection => {
  return FinancialProjectionSchema.parse(data)
}

export const validateFinancialProjectionBatch = (data: unknown): FinancialProjectionBatch => {
  return FinancialProjectionBatchSchema.parse(data)
}

export const validateProjectionParameters = (data: unknown): ProjectionParameters => {
  return ProjectionParametersSchema.parse(data)
}

// Safe validation functions that return results instead of throwing
export const safeParseFinancialProjection = (data: unknown) => {
  return FinancialProjectionSchema.safeParse(data)
}

export const safeParseFinancialProjectionBatch = (data: unknown) => {
  return FinancialProjectionBatchSchema.safeParse(data)
}

export const safeParseProjectionParameters = (data: unknown) => {
  return ProjectionParametersSchema.safeParse(data)
}

// Helper schema for BudgetAllocation (referenced in data model)
export const BudgetAllocationSchema = z.object({
  totalMonthlyIncome: z.number().min(0, 'Total monthly income must be 0 or greater'),
  totalAllocatedSavings: z.number(), // Can be negative if more withdrawals than contributions
  totalBudgetedSpending: z.number().min(0, 'Total budgeted spending must be 0 or greater'),
  remainingIncome: z.number(), // Can be negative if overspending
  lastCalculated: z.coerce.date(),
})

export type BudgetAllocation = z.infer<typeof BudgetAllocationSchema>

export const validateBudgetAllocation = (data: unknown): BudgetAllocation => {
  return BudgetAllocationSchema.parse(data)
}

export const safeParseBudgetAllocation = (data: unknown) => {
  return BudgetAllocationSchema.safeParse(data)
}

// Compound interest calculation formula validation
// FV = PV × (1 + r/12)^n + PMT × [((1 + r/12)^n - 1) / (r/12)]
export const CompoundInterestCalculationSchema = z.object({
  presentValue: z.number().min(0, 'Present value must be 0 or greater'),
  monthlyPayment: z.number(), // Can be negative for withdrawals
  annualRate: z.number().min(-1.0, 'Annual rate cannot be less than -100%'),
  numberOfMonths: z.number().int().min(0, 'Number of months must be 0 or greater'),
})

export type CompoundInterestCalculation = z.infer<typeof CompoundInterestCalculationSchema>

export const validateCompoundInterestCalculation = (data: unknown): CompoundInterestCalculation => {
  return CompoundInterestCalculationSchema.parse(data)
}
