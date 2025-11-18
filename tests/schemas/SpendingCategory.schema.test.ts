import { describe, it, expect } from 'vitest'
import {
  validateSpendingCategory,
  validateSpendingCategoryCreate,
  validateSpendingCategoryUpdate,
  safeParseSpendingCategory,
  safeParseSpendingCategoryCreate,
  safeParseSpendingCategoryUpdate,
  SPENDING_CATEGORY_COLORS,
  type SpendingCategory,
  type SpendingCategoryCreate,
  type SpendingCategoryUpdate,
} from '../../src/schemas/SpendingCategory.schema'

describe('SpendingCategory Schema', () => {
  const validSpendingCategory: SpendingCategory = {
    id: '550e8400-e29b-41d4-a716-446655440002',
    name: 'Housing',
    budgetedAmount: 1500.00,
    actualAmount: 1450.75,
    color: '#FF6B6B',
    isActive: true,
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-15T12:30:00Z'),
  }

  const validCreateData: SpendingCategoryCreate = {
    name: 'Food & Dining',
    budgetedAmount: 800.00,
    color: '#4ECDC4',
    isActive: true,
  }

  describe('SpendingCategorySchema', () => {
    it('should validate a valid spending category', () => {
      expect(() => validateSpendingCategory(validSpendingCategory)).not.toThrow()
      const result = safeParseSpendingCategory(validSpendingCategory)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual(validSpendingCategory)
      }
    })

    it('should validate spending category without actualAmount (optional field)', () => {
      const categoryWithoutActual = { ...validSpendingCategory }
      delete categoryWithoutActual.actualAmount
      
      expect(() => validateSpendingCategory(categoryWithoutActual)).not.toThrow()
      const result = safeParseSpendingCategory(categoryWithoutActual)
      expect(result.success).toBe(true)
    })

    it('should handle string dates by coercing to Date objects', () => {
      const categoryWithStringDates = {
        ...validSpendingCategory,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-15T12:30:00Z',
      }
      
      const result = safeParseSpendingCategory(categoryWithStringDates)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.createdAt).toBeInstanceOf(Date)
        expect(result.data.updatedAt).toBeInstanceOf(Date)
      }
    })

    it('should reject invalid UUID format', () => {
      const invalidCategory = { ...validSpendingCategory, id: 'invalid-uuid' }
      const result = safeParseSpendingCategory(invalidCategory)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('Invalid UUID format')
      }
    })

    it('should reject empty name', () => {
      const invalidCategory = { ...validSpendingCategory, name: '' }
      const result = safeParseSpendingCategory(invalidCategory)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('Name is required')
      }
    })

    it('should reject name longer than 100 characters', () => {
      const invalidCategory = { ...validSpendingCategory, name: 'a'.repeat(101) }
      const result = safeParseSpendingCategory(invalidCategory)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('100 characters or less')
      }
    })

    it('should reject negative budgeted amount', () => {
      const invalidCategory = { ...validSpendingCategory, budgetedAmount: -100 }
      const result = safeParseSpendingCategory(invalidCategory)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('must be 0 or greater')
      }
    })

    it('should accept zero budgeted amount', () => {
      const categoryWithZeroBudget = { ...validSpendingCategory, budgetedAmount: 0 }
      expect(() => validateSpendingCategory(categoryWithZeroBudget)).not.toThrow()
    })

    it('should reject negative actual amount', () => {
      const invalidCategory = { ...validSpendingCategory, actualAmount: -50 }
      const result = safeParseSpendingCategory(invalidCategory)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('must be 0 or greater')
      }
    })

    it('should accept zero actual amount', () => {
      const categoryWithZeroActual = { ...validSpendingCategory, actualAmount: 0 }
      expect(() => validateSpendingCategory(categoryWithZeroActual)).not.toThrow()
    })

    describe('Color validation', () => {
      it('should accept valid hex colors (uppercase)', () => {
        const categoryWithUpperHex = { ...validSpendingCategory, color: '#FF0000' }
        expect(() => validateSpendingCategory(categoryWithUpperHex)).not.toThrow()
      })

      it('should accept valid hex colors (lowercase)', () => {
        const categoryWithLowerHex = { ...validSpendingCategory, color: '#ff0000' }
        expect(() => validateSpendingCategory(categoryWithLowerHex)).not.toThrow()
      })

      it('should accept valid hex colors (mixed case)', () => {
        const categoryWithMixedHex = { ...validSpendingCategory, color: '#Ff00Aa' }
        expect(() => validateSpendingCategory(categoryWithMixedHex)).not.toThrow()
      })

      it('should reject hex colors without hash', () => {
        const invalidCategory = { ...validSpendingCategory, color: 'FF0000' }
        const result = safeParseSpendingCategory(invalidCategory)
        expect(result.success).toBe(false)
        if (!result.success) {
          expect(result.error.issues[0].message).toContain('valid hex color format')
        }
      })

      it('should reject short hex colors', () => {
        const invalidCategory = { ...validSpendingCategory, color: '#F00' }
        const result = safeParseSpendingCategory(invalidCategory)
        expect(result.success).toBe(false)
        if (!result.success) {
          expect(result.error.issues[0].message).toContain('valid hex color format')
        }
      })

      it('should reject long hex colors', () => {
        const invalidCategory = { ...validSpendingCategory, color: '#FF0000AA' }
        const result = safeParseSpendingCategory(invalidCategory)
        expect(result.success).toBe(false)
        if (!result.success) {
          expect(result.error.issues[0].message).toContain('valid hex color format')
        }
      })

      it('should reject invalid hex characters', () => {
        const invalidCategory = { ...validSpendingCategory, color: '#GG0000' }
        const result = safeParseSpendingCategory(invalidCategory)
        expect(result.success).toBe(false)
        if (!result.success) {
          expect(result.error.issues[0].message).toContain('valid hex color format')
        }
      })
    })

    it('should require isActive to be boolean', () => {
      const invalidCategory = { ...validSpendingCategory, isActive: 'true' as any }
      const result = safeParseSpendingCategory(invalidCategory)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].code).toBe('invalid_type')
      }
    })
  })

  describe('SpendingCategoryCreateSchema', () => {
    it('should validate valid create data', () => {
      expect(() => validateSpendingCategoryCreate(validCreateData)).not.toThrow()
      const result = safeParseSpendingCategoryCreate(validCreateData)
      expect(result.success).toBe(true)
    })

    it('should validate create data without actualAmount', () => {
      const createDataWithoutActual = { ...validCreateData }
      delete createDataWithoutActual.actualAmount
      
      expect(() => validateSpendingCategoryCreate(createDataWithoutActual)).not.toThrow()
    })

    it('should reject data with id field', () => {
      const dataWithId = { ...validCreateData, id: '550e8400-e29b-41d4-a716-446655440002' }
      const result = safeParseSpendingCategoryCreate(dataWithId)
      expect(result.success).toBe(false) // id should be omitted in create schema
    })

    it('should require all mandatory create fields', () => {
      const incompleteData = { name: 'Test' }
      const result = safeParseSpendingCategoryCreate(incompleteData)
      expect(result.success).toBe(false) // missing required fields
    })
  })

  describe('SpendingCategoryUpdateSchema', () => {
    const validUpdateData: SpendingCategoryUpdate = {
      id: '550e8400-e29b-41d4-a716-446655440002',
      name: 'Updated Housing',
      budgetedAmount: 1600.00,
      updatedAt: new Date(),
    }

    it('should validate valid update data', () => {
      expect(() => validateSpendingCategoryUpdate(validUpdateData)).not.toThrow()
      const result = safeParseSpendingCategoryUpdate(validUpdateData)
      expect(result.success).toBe(true)
    })

    it('should require id field', () => {
      const updateWithoutId = { name: 'Updated Name', updatedAt: new Date() }
      const result = safeParseSpendingCategoryUpdate(updateWithoutId)
      expect(result.success).toBe(false)
    })

    it('should require updatedAt field', () => {
      const updateWithoutTimestamp = { id: '550e8400-e29b-41d4-a716-446655440002', name: 'Updated Name' }
      const result = safeParseSpendingCategoryUpdate(updateWithoutTimestamp)
      expect(result.success).toBe(false)
    })

    it('should allow partial updates with only some fields', () => {
      const partialUpdate = {
        id: '550e8400-e29b-41d4-a716-446655440002',
        actualAmount: 1350.50,
        updatedAt: new Date(),
      }
      expect(() => validateSpendingCategoryUpdate(partialUpdate)).not.toThrow()
    })
  })

  describe('SPENDING_CATEGORY_COLORS constant', () => {
    it('should contain valid hex colors', () => {
      expect(SPENDING_CATEGORY_COLORS.length).toBeGreaterThan(0)
      
      SPENDING_CATEGORY_COLORS.forEach(color => {
        expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/)
      })
    })

    it('should contain at least 10 predefined colors', () => {
      expect(SPENDING_CATEGORY_COLORS.length).toBeGreaterThanOrEqual(10)
    })

    it('should have all unique colors', () => {
      const uniqueColors = new Set(SPENDING_CATEGORY_COLORS)
      expect(uniqueColors.size).toBe(SPENDING_CATEGORY_COLORS.length)
    })
  })

  describe('Error handling', () => {
    it('should throw on validation error with validate functions', () => {
      expect(() => validateSpendingCategory({ invalid: 'data' })).toThrow()
    })

    it('should return error details with safeParse functions', () => {
      const result = safeParseSpendingCategory({ invalid: 'data' })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues).toBeDefined()
        expect(result.error.issues.length).toBeGreaterThan(0)
      }
    })
  })
})
