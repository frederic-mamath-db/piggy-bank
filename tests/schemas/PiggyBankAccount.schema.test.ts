import { describe, it, expect } from 'vitest'
import {
  validatePiggyBankAccount,
  validatePiggyBankAccountCreate,
  validatePiggyBankAccountUpdate,
  safeParsePiggyBankAccount,
  safeParsePiggyBankAccountCreate,
  safeParsePiggyBankAccountUpdate,
  type PiggyBankAccount,
  type PiggyBankAccountCreate,
  type PiggyBankAccountUpdate,
} from '../../src/schemas/PiggyBankAccount.schema'

describe('PiggyBankAccount Schema', () => {
  const validAccount: PiggyBankAccount = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    name: 'Emergency Fund',
    accountType: 'Savings',
    currentBalance: 1000.50,
    monthlyContribution: 200.00,
    annualGrowthRate: 0.05,
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-15T12:30:00Z'),
  }

  const validCreateData: PiggyBankAccountCreate = {
    name: 'Vacation Fund',
    accountType: 'Travel',
    currentBalance: 500.00,
    monthlyContribution: 150.00,
    annualGrowthRate: 0.03,
  }

  describe('PiggyBankAccountSchema', () => {
    it('should validate a valid account', () => {
      expect(() => validatePiggyBankAccount(validAccount)).not.toThrow()
      const result = safeParsePiggyBankAccount(validAccount)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual(validAccount)
      }
    })

    it('should handle string dates by coercing to Date objects', () => {
      const accountWithStringDates = {
        ...validAccount,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-15T12:30:00Z',
      }
      
      const result = safeParsePiggyBankAccount(accountWithStringDates)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.createdAt).toBeInstanceOf(Date)
        expect(result.data.updatedAt).toBeInstanceOf(Date)
      }
    })

    it('should reject invalid UUID format', () => {
      const invalidAccount = { ...validAccount, id: 'invalid-uuid' }
      const result = safeParsePiggyBankAccount(invalidAccount)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('Invalid UUID format')
      }
    })

    it('should reject empty name', () => {
      const invalidAccount = { ...validAccount, name: '' }
      const result = safeParsePiggyBankAccount(invalidAccount)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('Name is required')
      }
    })

    it('should reject name longer than 100 characters', () => {
      const invalidAccount = { ...validAccount, name: 'a'.repeat(101) }
      const result = safeParsePiggyBankAccount(invalidAccount)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('100 characters or less')
      }
    })

    it('should reject empty account type', () => {
      const invalidAccount = { ...validAccount, accountType: '' }
      const result = safeParsePiggyBankAccount(invalidAccount)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('Account type is required')
      }
    })

    it('should reject account type longer than 50 characters', () => {
      const invalidAccount = { ...validAccount, accountType: 'a'.repeat(51) }
      const result = safeParsePiggyBankAccount(invalidAccount)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('50 characters or less')
      }
    })

    it('should reject negative current balance', () => {
      const invalidAccount = { ...validAccount, currentBalance: -100 }
      const result = safeParsePiggyBankAccount(invalidAccount)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('must be 0 or greater')
      }
    })

    it('should allow negative monthly contribution (withdrawals)', () => {
      const accountWithWithdrawal = { ...validAccount, monthlyContribution: -50 }
      expect(() => validatePiggyBankAccount(accountWithWithdrawal)).not.toThrow()
    })

    it('should reject annual growth rate less than -1.0 (-100%)', () => {
      const invalidAccount = { ...validAccount, annualGrowthRate: -1.5 }
      const result = safeParsePiggyBankAccount(invalidAccount)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('cannot be less than -100%')
      }
    })

    it('should allow annual growth rate of exactly -1.0 (-100%)', () => {
      const accountWithMaxLoss = { ...validAccount, annualGrowthRate: -1.0 }
      expect(() => validatePiggyBankAccount(accountWithMaxLoss)).not.toThrow()
    })
  })

  describe('PiggyBankAccountCreateSchema', () => {
    it('should validate valid create data', () => {
      expect(() => validatePiggyBankAccountCreate(validCreateData)).not.toThrow()
      const result = safeParsePiggyBankAccountCreate(validCreateData)
      expect(result.success).toBe(true)
    })

    it('should reject data with id field', () => {
      const dataWithId = { ...validCreateData, id: '550e8400-e29b-41d4-a716-446655440000' }
      const result = safeParsePiggyBankAccountCreate(dataWithId)
      expect(result.success).toBe(false) // id should be omitted in create schema
    })

    it('should reject data with createdAt field', () => {
      const dataWithCreatedAt = { ...validCreateData, createdAt: new Date() }
      const result = safeParsePiggyBankAccountCreate(dataWithCreatedAt)
      expect(result.success).toBe(false) // createdAt should be omitted in create schema
    })
  })

  describe('PiggyBankAccountUpdateSchema', () => {
    const validUpdateData: PiggyBankAccountUpdate = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Updated Emergency Fund',
      updatedAt: new Date(),
    }

    it('should validate valid update data', () => {
      expect(() => validatePiggyBankAccountUpdate(validUpdateData)).not.toThrow()
      const result = safeParsePiggyBankAccountUpdate(validUpdateData)
      expect(result.success).toBe(true)
    })

    it('should require id field', () => {
      const updateWithoutId = { name: 'Updated Name', updatedAt: new Date() }
      const result = safeParsePiggyBankAccountUpdate(updateWithoutId)
      expect(result.success).toBe(false)
    })

    it('should require updatedAt field', () => {
      const updateWithoutTimestamp = { id: '550e8400-e29b-41d4-a716-446655440000', name: 'Updated Name' }
      const result = safeParsePiggyBankAccountUpdate(updateWithoutTimestamp)
      expect(result.success).toBe(false)
    })

    it('should allow partial updates with only some fields', () => {
      const partialUpdate = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        currentBalance: 2000,
        updatedAt: new Date(),
      }
      expect(() => validatePiggyBankAccountUpdate(partialUpdate)).not.toThrow()
    })
  })

  describe('Error handling', () => {
    it('should throw on validation error with validate functions', () => {
      expect(() => validatePiggyBankAccount({ invalid: 'data' })).toThrow()
    })

    it('should return error details with safeParse functions', () => {
      const result = safeParsePiggyBankAccount({ invalid: 'data' })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues).toBeDefined()
        expect(result.error.issues.length).toBeGreaterThan(0)
      }
    })
  })
})
