import { describe, it, expect } from 'vitest'
import {
  validateIncomeSource,
  validateIncomeSourceCreate,
  validateIncomeSourceUpdate,
  safeParseIncomeSource,
  safeParseIncomeSourceCreate,
  safeParseIncomeSourceUpdate,
  type IncomeSource,
  type IncomeSourceCreate,
  type IncomeSourceUpdate,
} from '../../src/schemas/IncomeSource.schema'

describe('IncomeSource Schema', () => {
  const validIncomeSource: IncomeSource = {
    id: '550e8400-e29b-41d4-a716-446655440001',
    name: 'Software Engineer Salary',
    monthlyAmount: 5000.00,
    isActive: true,
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-15T12:30:00Z'),
  }

  const validCreateData: IncomeSourceCreate = {
    name: 'Freelance Work',
    monthlyAmount: 1500.00,
    isActive: true,
  }

  describe('IncomeSourceSchema', () => {
    it('should validate a valid income source', () => {
      expect(() => validateIncomeSource(validIncomeSource)).not.toThrow()
      const result = safeParseIncomeSource(validIncomeSource)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual(validIncomeSource)
      }
    })

    it('should handle string dates by coercing to Date objects', () => {
      const incomeSourceWithStringDates = {
        ...validIncomeSource,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-15T12:30:00Z',
      }
      
      const result = safeParseIncomeSource(incomeSourceWithStringDates)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.createdAt).toBeInstanceOf(Date)
        expect(result.data.updatedAt).toBeInstanceOf(Date)
      }
    })

    it('should reject invalid UUID format', () => {
      const invalidIncomeSource = { ...validIncomeSource, id: 'invalid-uuid' }
      const result = safeParseIncomeSource(invalidIncomeSource)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('Invalid UUID format')
      }
    })

    it('should reject empty name', () => {
      const invalidIncomeSource = { ...validIncomeSource, name: '' }
      const result = safeParseIncomeSource(invalidIncomeSource)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('Name is required')
      }
    })

    it('should reject name longer than 100 characters', () => {
      const invalidIncomeSource = { ...validIncomeSource, name: 'a'.repeat(101) }
      const result = safeParseIncomeSource(invalidIncomeSource)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('100 characters or less')
      }
    })

    it('should reject zero monthly amount', () => {
      const invalidIncomeSource = { ...validIncomeSource, monthlyAmount: 0 }
      const result = safeParseIncomeSource(invalidIncomeSource)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('must be greater than 0')
      }
    })

    it('should reject negative monthly amount', () => {
      const invalidIncomeSource = { ...validIncomeSource, monthlyAmount: -100 }
      const result = safeParseIncomeSource(invalidIncomeSource)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('must be greater than 0')
      }
    })

    it('should require isActive to be boolean', () => {
      const invalidIncomeSource = { ...validIncomeSource, isActive: 'true' as any }
      const result = safeParseIncomeSource(invalidIncomeSource)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].code).toBe('invalid_type')
      }
    })

    it('should accept both true and false for isActive', () => {
      const activeIncomeSource = { ...validIncomeSource, isActive: true }
      const inactiveIncomeSource = { ...validIncomeSource, isActive: false }
      
      expect(() => validateIncomeSource(activeIncomeSource)).not.toThrow()
      expect(() => validateIncomeSource(inactiveIncomeSource)).not.toThrow()
    })
  })

  describe('IncomeSourceCreateSchema', () => {
    it('should validate valid create data', () => {
      expect(() => validateIncomeSourceCreate(validCreateData)).not.toThrow()
      const result = safeParseIncomeSourceCreate(validCreateData)
      expect(result.success).toBe(true)
    })

    it('should reject data with id field', () => {
      const dataWithId = { ...validCreateData, id: '550e8400-e29b-41d4-a716-446655440001' }
      const result = safeParseIncomeSourceCreate(dataWithId)
      expect(result.success).toBe(false) // id should be omitted in create schema
    })

    it('should reject data with createdAt field', () => {
      const dataWithCreatedAt = { ...validCreateData, createdAt: new Date() }
      const result = safeParseIncomeSourceCreate(dataWithCreatedAt)
      expect(result.success).toBe(false) // createdAt should be omitted in create schema
    })

    it('should require all create fields', () => {
      const incompleteData = { name: 'Test' }
      const result = safeParseIncomeSourceCreate(incompleteData)
      expect(result.success).toBe(false) // missing required fields
    })
  })

  describe('IncomeSourceUpdateSchema', () => {
    const validUpdateData: IncomeSourceUpdate = {
      id: '550e8400-e29b-41d4-a716-446655440001',
      name: 'Updated Salary',
      monthlyAmount: 6000.00,
      updatedAt: new Date(),
    }

    it('should validate valid update data', () => {
      expect(() => validateIncomeSourceUpdate(validUpdateData)).not.toThrow()
      const result = safeParseIncomeSourceUpdate(validUpdateData)
      expect(result.success).toBe(true)
    })

    it('should require id field', () => {
      const updateWithoutId = { name: 'Updated Name', updatedAt: new Date() }
      const result = safeParseIncomeSourceUpdate(updateWithoutId)
      expect(result.success).toBe(false)
    })

    it('should require updatedAt field', () => {
      const updateWithoutTimestamp = { id: '550e8400-e29b-41d4-a716-446655440001', name: 'Updated Name' }
      const result = safeParseIncomeSourceUpdate(updateWithoutTimestamp)
      expect(result.success).toBe(false)
    })

    it('should allow partial updates with only some fields', () => {
      const partialUpdate = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        isActive: false,
        updatedAt: new Date(),
      }
      expect(() => validateIncomeSourceUpdate(partialUpdate)).not.toThrow()
    })

    it('should validate monthly amount in partial updates', () => {
      const invalidPartialUpdate = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        monthlyAmount: -100, // Invalid negative amount
        updatedAt: new Date(),
      }
      const result = safeParseIncomeSourceUpdate(invalidPartialUpdate)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('must be greater than 0')
      }
    })
  })

  describe('Edge cases and data types', () => {
    it('should handle decimal monthly amounts correctly', () => {
      const incomeSourceWithDecimals = { ...validIncomeSource, monthlyAmount: 3456.78 }
      expect(() => validateIncomeSource(incomeSourceWithDecimals)).not.toThrow()
    })

    it('should handle very large monthly amounts', () => {
      const incomeSourceWithLargeAmount = { ...validIncomeSource, monthlyAmount: 999999.99 }
      expect(() => validateIncomeSource(incomeSourceWithLargeAmount)).not.toThrow()
    })

    it('should reject non-numeric monthly amount', () => {
      const invalidIncomeSource = { ...validIncomeSource, monthlyAmount: 'not-a-number' as any }
      const result = safeParseIncomeSource(invalidIncomeSource)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].code).toBe('invalid_type')
      }
    })
  })

  describe('Error handling', () => {
    it('should throw on validation error with validate functions', () => {
      expect(() => validateIncomeSource({ invalid: 'data' })).toThrow()
    })

    it('should return error details with safeParse functions', () => {
      const result = safeParseIncomeSource({ invalid: 'data' })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues).toBeDefined()
        expect(result.error.issues.length).toBeGreaterThan(0)
      }
    })
  })
})
