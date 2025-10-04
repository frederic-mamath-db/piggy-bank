import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
  PiggyBankAccountService,
} from '../../src/services/PiggyBankAccount.service'
import { localStorageManager } from '../../src/services/LocalStorageManager.service'
import type { PiggyBankAccount, PiggyBankAccountCreate } from '../../src/schemas/PiggyBankAccount.schema'

// Mock LocalStorageManager module
vi.mock('../../src/services/LocalStorageManager.service', () => ({
  LocalStorageManager: {
    getInstance: vi.fn(),
    resetInstance: vi.fn(),
  },
  localStorageManager: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
  },
  STORAGE_KEYS: {
    ACCOUNTS: 'piggy-bank:accounts',
    INCOME_SOURCES: 'piggy-bank:income-sources',
    SPENDING_CATEGORIES: 'piggy-bank:spending-categories',
    SCHEMA_VERSION: 'piggy-bank:schema-version',
  },
}))

// Get typed mock reference
const mockLocalStorageManager = vi.mocked(localStorageManager)

describe('PiggyBankAccountService', () => {
  let service: PiggyBankAccountService

  const mockAccount: PiggyBankAccount = {
    id: '123e4567-e89b-42d3-a456-426614174000', // Fixed: third group starts with '4' for UUID v4
    name: 'Emergency Fund',
    accountType: 'Savings',
    currentBalance: 5000,
    monthlyContribution: 500,
    annualGrowthRate: 0.02,
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-01T00:00:00.000Z'),
  }

  const mockCreateData: PiggyBankAccountCreate = {
    name: 'New Account',
    accountType: 'Investment',
    currentBalance: 1000,
    monthlyContribution: 200,
    annualGrowthRate: 0.05,
  }

  beforeEach(() => {
    // Reset service singleton
    PiggyBankAccountService.resetInstance()
    service = PiggyBankAccountService.getInstance()
    
    // Clear all mocks
    vi.clearAllMocks()
    
    // Set up default successful storage responses
    mockLocalStorageManager.getItem.mockReturnValue({
      success: true,
      data: [],
    })
    mockLocalStorageManager.setItem.mockReturnValue({
      success: true,
    })
  })

  afterEach(() => {
    PiggyBankAccountService.resetInstance()
  })

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      const instance1 = PiggyBankAccountService.getInstance()
      const instance2 = PiggyBankAccountService.getInstance()
      
      expect(instance1).toBe(instance2)
      expect(instance1).toBeInstanceOf(PiggyBankAccountService)
    })
  })

  describe('create', () => {
    it('should create a new account with valid data', async () => {
      const result = await service.create(mockCreateData)
      
      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data!.name).toBe(mockCreateData.name)
      expect(result.data!.accountType).toBe(mockCreateData.accountType)
      expect(result.data!.currentBalance).toBe(mockCreateData.currentBalance)
      expect(result.data!.monthlyContribution).toBe(mockCreateData.monthlyContribution)
      expect(result.data!.annualGrowthRate).toBe(mockCreateData.annualGrowthRate)
      expect(result.data!.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
      expect(result.data!.createdAt).toBeInstanceOf(Date)
      expect(result.data!.updatedAt).toBeInstanceOf(Date)
      
      expect(mockLocalStorageManager.setItem).toHaveBeenCalledWith('piggy-bank:accounts', [result.data])
    })

    it('should reject invalid input data', async () => {
      const invalidData = {
        name: '', // Invalid: empty name
        accountType: 'Investment',
        currentBalance: 1000,
        monthlyContribution: 200,
        annualGrowthRate: 0.05,
      }

      const result = await service.create(invalidData as PiggyBankAccountCreate)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Validation failed')
      expect(result.error).toContain('name')
    })

    it('should reject duplicate account names', async () => {
      // Set up existing accounts
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockAccount],
      })

      const duplicateNameData = {
        ...mockCreateData,
        name: mockAccount.name, // Same name as existing account
      }

      const result = await service.create(duplicateNameData)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('already exists')
    })

    it('should handle storage errors during creation', async () => {
      mockLocalStorageManager.setItem.mockReturnValue({
        success: false,
        error: 'Storage full',
      })

      const result = await service.create(mockCreateData)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Failed to save account')
    })

    it('should handle errors when getting existing accounts', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: false,
        error: 'Storage error',
      })

      const result = await service.create(mockCreateData)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Storage error')
    })
  })

  describe('getAll', () => {
    it('should return all accounts', async () => {
      const accounts = [mockAccount]
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: accounts,
      })

      const result = await service.getAll()
      
      expect(result.success).toBe(true)
      expect(result.data).toEqual(accounts)
      expect(mockLocalStorageManager.getItem).toHaveBeenCalledWith('piggy-bank:accounts')
    })

    it('should return empty array when no accounts exist', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: null,
      })

      const result = await service.getAll()
      
      expect(result.success).toBe(true)
      expect(result.data).toEqual([])
    })

    it('should filter out invalid account data', async () => {
      const accounts = [
        mockAccount,
        { id: 'invalid', name: 'Invalid Account' }, // Invalid schema
      ]
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: accounts,
      })

      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

      const result = await service.getAll()
      
      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(1)
      expect(result.data).toEqual([mockAccount])
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Invalid account data found and skipped:'),
        expect.any(Object),
        expect.any(Object)
      )

      consoleSpy.mockRestore()
    })

    it('should handle storage errors', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: false,
        error: 'Storage error',
      })

      const result = await service.getAll()
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Failed to retrieve accounts')
    })
  })

  describe('getById', () => {
    it('should return account by id', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockAccount],
      })

      const result = await service.getById(mockAccount.id)
      
      expect(result.success).toBe(true)
      expect(result.data).toEqual(mockAccount)
    })

    it('should return null for non-existent id', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockAccount],
      })

      const result = await service.getById('non-existent-id')
      
      expect(result.success).toBe(true)
      expect(result.data).toBeNull()
    })

    it('should handle errors from getAll', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: false,
        error: 'Storage error',
      })

      const result = await service.getById(mockAccount.id)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Storage error')
    })
  })

  describe('update', () => {
    it('should update existing account', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockAccount],
      })

      const updateData = { currentBalance: 6000 }
      const result = await service.update(mockAccount.id, updateData)
      
      expect(result.success).toBe(true)
      expect(result.data!.currentBalance).toBe(6000)
      expect(result.data!.updatedAt).toBeInstanceOf(Date)
      expect(mockLocalStorageManager.setItem).toHaveBeenCalled()
    })

    it('should reject invalid update data', async () => {
      const invalidData = { currentBalance: -100 } // Invalid: negative balance

      const result = await service.update(mockAccount.id, invalidData)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Validation failed')
    })

    it('should return error for non-existent account', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [],
      })

      const result = await service.update('12345678-1111-4111-a111-111111111111', { currentBalance: 1000 })
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('not found')
    })

    it('should reject duplicate names', async () => {
      const account2 = { ...mockAccount, id: '12345678-2222-4222-a222-222222222222', name: 'Different Account' }
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockAccount, account2],
      })

      const result = await service.update(account2.id, { name: mockAccount.name })
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('already exists')
    })

    it('should allow keeping the same name', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockAccount],
      })

      const result = await service.update(mockAccount.id, { name: mockAccount.name })
      
      expect(result.success).toBe(true)
    })

    it('should handle storage errors during update', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockAccount],
      })
      mockLocalStorageManager.setItem.mockReturnValue({
        success: false,
        error: 'Storage full',
      })

      const result = await service.update(mockAccount.id, { currentBalance: 6000 })
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Failed to save updated account')
    })
  })

  describe('delete', () => {
    it('should delete existing account', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockAccount],
      })

      const result = await service.delete(mockAccount.id)
      
      expect(result.success).toBe(true)
      expect(mockLocalStorageManager.setItem).toHaveBeenCalledWith('piggy-bank:accounts', [])
    })

    it('should return error for non-existent account', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [],
      })

      const result = await service.delete('non-existent-id')
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('not found')
    })

    it('should handle storage errors during deletion', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockAccount],
      })
      mockLocalStorageManager.setItem.mockReturnValue({
        success: false,
        error: 'Storage error',
      })

      const result = await service.delete(mockAccount.id)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Failed to save after deletion')
    })
  })

  describe('addAmount', () => {
    it('should add amount to account balance', async () => {
      // Mock getById to return the account
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockAccount],
      })

      const result = await service.addAmount(mockAccount.id, 1000)
      
      expect(result.success).toBe(true)
      expect(result.data!.currentBalance).toBe(6000) // 5000 + 1000
    })

    it('should reject negative amounts', async () => {
      const result = await service.addAmount(mockAccount.id, -100)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Amount must be positive')
    })

    it('should reject zero amounts', async () => {
      const result = await service.addAmount(mockAccount.id, 0)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Amount must be positive')
    })

    it('should handle non-existent account', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [],
      })

      const result = await service.addAmount('non-existent-id', 100)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('not found')
    })
  })

  describe('subtractAmount', () => {
    it('should subtract amount from account balance', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockAccount],
      })

      const result = await service.subtractAmount(mockAccount.id, 1000)
      
      expect(result.success).toBe(true)
      expect(result.data!.currentBalance).toBe(4000) // 5000 - 1000
    })

    it('should not allow balance to go below zero', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockAccount],
      })

      const result = await service.subtractAmount(mockAccount.id, 6000)
      
      expect(result.success).toBe(true)
      expect(result.data!.currentBalance).toBe(0) // Math.max(0, 5000 - 6000)
    })

    it('should reject negative amounts', async () => {
      const result = await service.subtractAmount(mockAccount.id, -100)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Amount must be positive')
    })

    it('should reject zero amounts', async () => {
      const result = await service.subtractAmount(mockAccount.id, 0)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Amount must be positive')
    })
  })

  describe('getSummary', () => {
    it('should return accounts summary', async () => {
      const accounts = [
        mockAccount,
        { ...mockAccount, id: '12345678-3333-4333-a333-333333333333', currentBalance: 3000, monthlyContribution: 300, annualGrowthRate: 0.03 },
      ]
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: accounts,
      })

      const result = await service.getSummary()
      
      expect(result.success).toBe(true)
      expect(result.data!.totalAccounts).toBe(2)
      expect(result.data!.totalCurrentBalance).toBe(8000) // 5000 + 3000
      expect(result.data!.totalMonthlyContributions).toBe(800) // 500 + 300
      expect(result.data!.averageGrowthRate).toBe(0.025) // (0.02 + 0.03) / 2
    })

    it('should handle empty accounts list', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [],
      })

      const result = await service.getSummary()
      
      expect(result.success).toBe(true)
      expect(result.data!.totalAccounts).toBe(0)
      expect(result.data!.totalCurrentBalance).toBe(0)
      expect(result.data!.totalMonthlyContributions).toBe(0)
      expect(result.data!.averageGrowthRate).toBe(0)
    })

    it('should handle storage errors', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: false,
        error: 'Storage error',
      })

      const result = await service.getSummary()
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Storage error')
    })
  })

  describe('Error Handling', () => {
    it('should handle unexpected errors in create', async () => {
      // Force an error by making getAll throw
      mockLocalStorageManager.getItem.mockImplementation(() => {
        throw new Error('Unexpected error')
      })

      const result = await service.create(mockCreateData)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Unexpected error')
    })

    it('should handle non-Error objects thrown', async () => {
      mockLocalStorageManager.getItem.mockImplementation(() => {
        throw 'String error'
      })

      const result = await service.getAll()
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Unknown error occurred')
    })
  })
})
