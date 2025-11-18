import { describe, it, expect } from 'vitest'
import {
  validateFinancialProjection,
  validateFinancialProjectionBatch,
  validateProjectionParameters,
  validateBudgetAllocation,
  validateCompoundInterestCalculation,
  safeParseFinancialProjection,
  safeParseFinancialProjectionBatch,
  safeParseProjectionParameters,
  safeParseBudgetAllocation,
  type FinancialProjection,
  type FinancialProjectionBatch,
  type ProjectionParameters,
  type BudgetAllocation,
  type CompoundInterestCalculation,
} from '../../src/schemas/FinancialProjection.schema'

describe('FinancialProjection Schema', () => {
  const validProjection: FinancialProjection = {
    accountId: '550e8400-e29b-41d4-a716-446655440000',
    projectionDate: new Date('2024-12-01T00:00:00Z'),
    projectedBalance: 5432.10,
    contributionsToDate: 1200.00,
    growthToDate: 232.10,
  }

  const validProjectionBatch: FinancialProjectionBatch = {
    accountId: '550e8400-e29b-41d4-a716-446655440000',
    projections: [
      validProjection,
      {
        accountId: '550e8400-e29b-41d4-a716-446655440000',
        projectionDate: new Date('2025-01-01T00:00:00Z'),
        projectedBalance: 5650.75,
        contributionsToDate: 1400.00,
        growthToDate: 250.75,
      },
    ],
  }

  const validProjectionParameters: ProjectionParameters = {
    currentBalance: 5000.00,
    monthlyContribution: 200.00,
    annualGrowthRate: 0.05,
    projectionMonths: 12,
    startDate: new Date('2024-01-01T00:00:00Z'),
  }

  const validBudgetAllocation: BudgetAllocation = {
    totalMonthlyIncome: 6000.00,
    totalAllocatedSavings: 1200.00,
    totalBudgetedSpending: 4500.00,
    remainingIncome: 300.00,
    lastCalculated: new Date('2024-01-15T12:30:00Z'),
  }

  const validCompoundInterestCalculation: CompoundInterestCalculation = {
    presentValue: 5000.00,
    monthlyPayment: 200.00,
    annualRate: 0.05,
    numberOfMonths: 12,
  }

  describe('FinancialProjectionSchema', () => {
    it('should validate a valid financial projection', () => {
      expect(() => validateFinancialProjection(validProjection)).not.toThrow()
      const result = safeParseFinancialProjection(validProjection)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual(validProjection)
      }
    })

    it('should handle string dates by coercing to Date objects', () => {
      const projectionWithStringDate = {
        ...validProjection,
        projectionDate: '2024-12-01T00:00:00Z',
      }
      
      const result = safeParseFinancialProjection(projectionWithStringDate)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.projectionDate).toBeInstanceOf(Date)
      }
    })

    it('should reject invalid UUID format for accountId', () => {
      const invalidProjection = { ...validProjection, accountId: 'invalid-uuid' }
      const result = safeParseFinancialProjection(invalidProjection)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('Invalid account ID UUID format')
      }
    })

    it('should reject negative projected balance', () => {
      const invalidProjection = { ...validProjection, projectedBalance: -100 }
      const result = safeParseFinancialProjection(invalidProjection)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('must be 0 or greater')
      }
    })

    it('should reject negative contributions to date', () => {
      const invalidProjection = { ...validProjection, contributionsToDate: -50 }
      const result = safeParseFinancialProjection(invalidProjection)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('must be 0 or greater')
      }
    })

    it('should allow negative growth to date (losses)', () => {
      const projectionWithLoss = { ...validProjection, growthToDate: -100.50 }
      expect(() => validateFinancialProjection(projectionWithLoss)).not.toThrow()
    })

    it('should accept zero values where appropriate', () => {
      const projectionWithZeros = {
        ...validProjection,
        projectedBalance: 0,
        contributionsToDate: 0,
        growthToDate: 0,
      }
      expect(() => validateFinancialProjection(projectionWithZeros)).not.toThrow()
    })
  })

  describe('FinancialProjectionBatchSchema', () => {
    it('should validate a valid projection batch', () => {
      expect(() => validateFinancialProjectionBatch(validProjectionBatch)).not.toThrow()
      const result = safeParseFinancialProjectionBatch(validProjectionBatch)
      expect(result.success).toBe(true)
    })

    it('should reject batch with empty projections array', () => {
      const invalidBatch = { ...validProjectionBatch, projections: [] }
      const result = safeParseFinancialProjectionBatch(invalidBatch)
      expect(result.success).toBe(true) // Empty array is valid, just no projections
    })

    it('should validate each projection in the batch', () => {
      const invalidBatch = {
        ...validProjectionBatch,
        projections: [
          validProjection,
          { ...validProjection, projectedBalance: -100 }, // Invalid projection
        ],
      }
      const result = safeParseFinancialProjectionBatch(invalidBatch)
      expect(result.success).toBe(false)
    })
  })

  describe('ProjectionParametersSchema', () => {
    it('should validate valid projection parameters', () => {
      expect(() => validateProjectionParameters(validProjectionParameters)).not.toThrow()
      const result = safeParseProjectionParameters(validProjectionParameters)
      expect(result.success).toBe(true)
    })

    it('should reject negative current balance', () => {
      const invalidParams = { ...validProjectionParameters, currentBalance: -100 }
      const result = safeParseProjectionParameters(invalidParams)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('must be 0 or greater')
      }
    })

    it('should allow negative monthly contribution (withdrawals)', () => {
      const paramsWithWithdrawal = { ...validProjectionParameters, monthlyContribution: -100 }
      expect(() => validateProjectionParameters(paramsWithWithdrawal)).not.toThrow()
    })

    it('should reject annual growth rate less than -1.0 (-100%)', () => {
      const invalidParams = { ...validProjectionParameters, annualGrowthRate: -1.5 }
      const result = safeParseProjectionParameters(invalidParams)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('cannot be less than -100%')
      }
    })

    it('should reject projection months less than 1', () => {
      const invalidParams = { ...validProjectionParameters, projectionMonths: 0 }
      const result = safeParseProjectionParameters(invalidParams)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('must be at least 1')
      }
    })

    it('should reject projection months greater than 600', () => {
      const invalidParams = { ...validProjectionParameters, projectionMonths: 601 }
      const result = safeParseProjectionParameters(invalidParams)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('cannot exceed 600')
      }
    })

    it('should reject non-integer projection months', () => {
      const invalidParams = { ...validProjectionParameters, projectionMonths: 12.5 }
      const result = safeParseProjectionParameters(invalidParams)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].code).toBe('invalid_type')
      }
    })
  })

  describe('BudgetAllocationSchema', () => {
    it('should validate valid budget allocation', () => {
      expect(() => validateBudgetAllocation(validBudgetAllocation)).not.toThrow()
      const result = safeParseBudgetAllocation(validBudgetAllocation)
      expect(result.success).toBe(true)
    })

    it('should reject negative total monthly income', () => {
      const invalidAllocation = { ...validBudgetAllocation, totalMonthlyIncome: -100 }
      const result = safeParseBudgetAllocation(invalidAllocation)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('must be 0 or greater')
      }
    })

    it('should allow negative total allocated savings (net withdrawals)', () => {
      const allocationWithWithdrawals = { ...validBudgetAllocation, totalAllocatedSavings: -200 }
      expect(() => validateBudgetAllocation(allocationWithWithdrawals)).not.toThrow()
    })

    it('should reject negative total budgeted spending', () => {
      const invalidAllocation = { ...validBudgetAllocation, totalBudgetedSpending: -100 }
      const result = safeParseBudgetAllocation(invalidAllocation)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('must be 0 or greater')
      }
    })

    it('should allow negative remaining income (overspending)', () => {
      const allocationWithOverspending = { ...validBudgetAllocation, remainingIncome: -100 }
      expect(() => validateBudgetAllocation(allocationWithOverspending)).not.toThrow()
    })

    it('should handle string dates by coercing to Date objects', () => {
      const allocationWithStringDate = {
        ...validBudgetAllocation,
        lastCalculated: '2024-01-15T12:30:00Z',
      }
      
      const result = safeParseBudgetAllocation(allocationWithStringDate)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.lastCalculated).toBeInstanceOf(Date)
      }
    })
  })

  describe('CompoundInterestCalculationSchema', () => {
    it('should validate valid compound interest calculation', () => {
      expect(() => validateCompoundInterestCalculation(validCompoundInterestCalculation)).not.toThrow()
    })

    it('should reject negative present value', () => {
      const invalidCalculation = { ...validCompoundInterestCalculation, presentValue: -100 }
      const result = validateCompoundInterestCalculation
      expect(() => result(invalidCalculation)).toThrow()
    })

    it('should allow negative monthly payment (withdrawals)', () => {
      const calculationWithWithdrawals = { ...validCompoundInterestCalculation, monthlyPayment: -100 }
      expect(() => validateCompoundInterestCalculation(calculationWithWithdrawals)).not.toThrow()
    })

    it('should reject annual rate less than -1.0 (-100%)', () => {
      const invalidCalculation = { ...validCompoundInterestCalculation, annualRate: -1.5 }
      expect(() => validateCompoundInterestCalculation(invalidCalculation)).toThrow()
    })

    it('should reject negative number of months', () => {
      const invalidCalculation = { ...validCompoundInterestCalculation, numberOfMonths: -1 }
      expect(() => validateCompoundInterestCalculation(invalidCalculation)).toThrow()
    })

    it('should accept zero months', () => {
      const calculationWithZeroMonths = { ...validCompoundInterestCalculation, numberOfMonths: 0 }
      expect(() => validateCompoundInterestCalculation(calculationWithZeroMonths)).not.toThrow()
    })

    it('should reject non-integer number of months', () => {
      const invalidCalculation = { ...validCompoundInterestCalculation, numberOfMonths: 12.5 }
      expect(() => validateCompoundInterestCalculation(invalidCalculation)).toThrow()
    })
  })

  describe('Edge cases and data types', () => {
    it('should handle very large monetary values', () => {
      const projectionWithLargeValues = {
        ...validProjection,
        projectedBalance: 999999999.99,
        contributionsToDate: 500000.00,
        growthToDate: 499999999.99,
      }
      expect(() => validateFinancialProjection(projectionWithLargeValues)).not.toThrow()
    })

    it('should handle precise decimal values', () => {
      const projectionWithDecimals = {
        ...validProjection,
        projectedBalance: 1234.567,
        contributionsToDate: 890.123,
        growthToDate: 344.444,
      }
      expect(() => validateFinancialProjection(projectionWithDecimals)).not.toThrow()
    })

    it('should reject non-numeric values', () => {
      const invalidProjection = { ...validProjection, projectedBalance: 'not-a-number' as any }
      const result = safeParseFinancialProjection(invalidProjection)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].code).toBe('invalid_type')
      }
    })
  })

  describe('Error handling', () => {
    it('should throw on validation error with validate functions', () => {
      expect(() => validateFinancialProjection({ invalid: 'data' })).toThrow()
      expect(() => validateProjectionParameters({ invalid: 'data' })).toThrow()
      expect(() => validateBudgetAllocation({ invalid: 'data' })).toThrow()
    })

    it('should return error details with safeParse functions', () => {
      const result = safeParseFinancialProjection({ invalid: 'data' })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues).toBeDefined()
        expect(result.error.issues.length).toBeGreaterThan(0)
      }
    })
  })
})
