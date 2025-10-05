import { describe, it, expect, beforeEach, vi } from 'vitest'
import { DataPortabilityService } from '../../src/services/DataPortability.service'
import { PiggyBankAccountService } from '../../src/services/PiggyBankAccount.service'
import { IncomeSourceService } from '../../src/services/IncomeSource.service'
import { SpendingCategoryService } from '../../src/services/SpendingCategory.service'
import { FinancialProjectionService } from '../../src/services/FinancialProjection.service'
import { localStorageManager } from '../../src/services/LocalStorageManager.service'
import type { PiggyBankAccount } from '../../src/schemas/PiggyBankAccount.schema'
import type { IncomeSource } from '../../src/schemas/IncomeSource.schema'
import type { SpendingCategory } from '../../src/schemas/SpendingCategory.schema'
import type { FinancialProjection } from '../../src/schemas/FinancialProjection.schema'

// Mock all the services and dependencies
vi.mock('../../src/services/LocalStorageManager.service', () => ({
  localStorageManager: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
    getInfo: vi.fn(),
  },
  STORAGE_KEYS: {
    PIGGY_BANK_ACCOUNTS: 'piggy_bank_accounts',
    INCOME_SOURCES: 'income_sources',
    SPENDING_CATEGORIES: 'spending_categories',
    PROJECTIONS: 'projections',
  }
}))

vi.mock('../../src/services/PiggyBankAccount.service')
vi.mock('../../src/services/IncomeSource.service')
vi.mock('../../src/services/SpendingCategory.service')
vi.mock('../../src/services/FinancialProjection.service')

const mockLocalStorageManager = localStorageManager as any
const mockPiggyBankAccountService = PiggyBankAccountService as any
const mockIncomeSourceService = IncomeSourceService as any
const mockSpendingCategoryService = SpendingCategoryService as any
const mockFinancialProjectionService = FinancialProjectionService as any

describe('DataPortabilityService', () => {
  let service: DataPortabilityService

  // Sample test data
  const samplePiggyBankAccount: PiggyBankAccount = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    name: 'Test Account',
    accountType: 'savings',
    currentBalance: 1000,
    monthlyContribution: 200,
    annualGrowthRate: 0.025,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  }

  const sampleIncomeSource: IncomeSource = {
    id: '550e8400-e29b-41d4-a716-446655440001',
    name: 'Test Income',
    monthlyAmount: 3000,
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  }

  const sampleSpendingCategory: SpendingCategory = {
    id: '550e8400-e29b-41d4-a716-446655440002',
    name: 'Test Category',
    budgetedAmount: 500,
    actualAmount: 400,
    color: '#FF6B6B',
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  }

  const sampleProjection: FinancialProjection = {
    accountId: '550e8400-e29b-41d4-a716-446655440000',
    projectionDate: new Date('2024-12-31'),
    projectedBalance: 1500,
    contributionsToDate: 500,
    growthToDate: 125,
  }

  beforeEach(() => {
    vi.clearAllMocks()
    
    // Reset singleton instances
    DataPortabilityService.resetInstance()
    
    service = DataPortabilityService.getInstance()

    // Setup service mocks
    mockPiggyBankAccountService.getInstance = vi.fn().mockReturnValue({
      getAll: vi.fn().mockReturnValue({ success: true, data: [] })
    })
    
    mockIncomeSourceService.getInstance = vi.fn().mockReturnValue({
      getAll: vi.fn().mockReturnValue({ success: true, data: [] })
    })
    
    mockSpendingCategoryService.getInstance = vi.fn().mockReturnValue({
      getAll: vi.fn().mockReturnValue({ success: true, data: [] })
    })
    
    mockFinancialProjectionService.getInstance = vi.fn().mockReturnValue({
      getAll: vi.fn().mockReturnValue({ success: true, data: [] })
    })
  })

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      const instance1 = DataPortabilityService.getInstance()
      const instance2 = DataPortabilityService.getInstance()
      
      expect(instance1).toBe(instance2)
    })
  })

  describe('exportAllData', () => {
    it('should export all data successfully', async () => {
      const mockAccountService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [samplePiggyBankAccount] })
      }
      const mockIncomeService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [sampleIncomeSource] })
      }
      const mockSpendingService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [sampleSpendingCategory] })
      }
      const mockProjectionService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [sampleProjection] })
      }

      mockPiggyBankAccountService.getInstance.mockReturnValue(mockAccountService)
      mockIncomeSourceService.getInstance.mockReturnValue(mockIncomeService)
      mockSpendingCategoryService.getInstance.mockReturnValue(mockSpendingService)
      mockFinancialProjectionService.getInstance.mockReturnValue(mockProjectionService)

      const result = await service.exportAllData()

      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data!.accounts).toHaveLength(1)
      expect(result.data!.incomeSources).toHaveLength(1)
      expect(result.data!.spendingCategories).toHaveLength(1)
      expect(result.data!.projections).toHaveLength(1)
      expect(result.data!.exportDate).toBeDefined()
      expect(result.data!.version).toBe('1.0.0')
    })

    it('should handle account service errors', async () => {
      const mockAccountService = {
        getAll: vi.fn().mockReturnValue({ success: false, error: 'Account error' })
      }

      mockPiggyBankAccountService.getInstance.mockReturnValue(mockAccountService)

      const result = await service.exportAllData()

      expect(result.success).toBe(false)
      expect(result.error).toBe('Failed to export PiggyBank accounts: Account error')
    })

    it('should handle income source service errors', async () => {
      const mockAccountService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [] })
      }
      const mockIncomeService = {
        getAll: vi.fn().mockReturnValue({ success: false, error: 'Income error' })
      }

      mockPiggyBankAccountService.getInstance.mockReturnValue(mockAccountService)
      mockIncomeSourceService.getInstance.mockReturnValue(mockIncomeService)

      const result = await service.exportAllData()

      expect(result.success).toBe(false)
      expect(result.error).toBe('Failed to export income sources: Income error')
    })

    it('should handle spending category service errors', async () => {
      const mockAccountService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [] })
      }
      const mockIncomeService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [] })
      }
      const mockSpendingService = {
        getAll: vi.fn().mockReturnValue({ success: false, error: 'Spending error' })
      }

      mockPiggyBankAccountService.getInstance.mockReturnValue(mockAccountService)
      mockIncomeSourceService.getInstance.mockReturnValue(mockIncomeService)
      mockSpendingCategoryService.getInstance.mockReturnValue(mockSpendingService)

      const result = await service.exportAllData()

      expect(result.success).toBe(false)
      expect(result.error).toBe('Failed to export spending categories: Spending error')
    })

    it('should handle projection service errors', async () => {
      const mockAccountService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [] })
      }
      const mockIncomeService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [] })
      }
      const mockSpendingService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [] })
      }
      const mockProjectionService = {
        getAll: vi.fn().mockReturnValue({ success: false, error: 'Projection error' })
      }

      mockPiggyBankAccountService.getInstance.mockReturnValue(mockAccountService)
      mockIncomeSourceService.getInstance.mockReturnValue(mockIncomeService)
      mockSpendingCategoryService.getInstance.mockReturnValue(mockSpendingService)
      mockFinancialProjectionService.getInstance.mockReturnValue(mockProjectionService)

      const result = await service.exportAllData()

      expect(result.success).toBe(false)
      expect(result.error).toBe('Failed to export financial projections: Projection error')
    })

    it('should handle unexpected errors', async () => {
      mockPiggyBankAccountService.getInstance.mockImplementation(() => {
        throw new Error('Unexpected error')
      })

      const result = await service.exportAllData()

      expect(result.success).toBe(false)
      expect(result.error).toBe('Unexpected error')
    })
  })

  describe('exportToJson', () => {
    it('should export data to JSON string', async () => {
      const mockAccountService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [samplePiggyBankAccount] })
      }
      const mockIncomeService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [] })
      }
      const mockSpendingService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [] })
      }
      const mockProjectionService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [] })
      }

      mockPiggyBankAccountService.getInstance.mockReturnValue(mockAccountService)
      mockIncomeSourceService.getInstance.mockReturnValue(mockIncomeService)
      mockSpendingCategoryService.getInstance.mockReturnValue(mockSpendingService)
      mockFinancialProjectionService.getInstance.mockReturnValue(mockProjectionService)

      const result = await service.exportToJson()

      expect(result.success).toBe(true)
      expect(typeof result.data).toBe('string')
      
      const parsed = JSON.parse(result.data!)
      expect(parsed.accounts).toHaveLength(1)
      expect(parsed.version).toBe('1.0.0')
    })

    it('should handle export errors', async () => {
      const mockAccountService = {
        getAll: vi.fn().mockReturnValue({ success: false, error: 'Export error' })
      }

      mockPiggyBankAccountService.getInstance.mockReturnValue(mockAccountService)

      const result = await service.exportToJson()

      expect(result.success).toBe(false)
      expect(result.error).toBe('Failed to export PiggyBank accounts: Export error')
    })
  })

  describe('importFromJson', () => {
    it('should import valid JSON data successfully', async () => {
      const importData = {
        version: '1.0.0',
        exportDate: new Date().toISOString(),
        accounts: [samplePiggyBankAccount],
        incomeSources: [sampleIncomeSource],
        spendingCategories: [sampleSpendingCategory],
        projections: []
      }

      const jsonString = JSON.stringify(importData)

      mockLocalStorageManager.setItem.mockReturnValue({ success: true })

      const result = await service.importFromJson(jsonString)

      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data!.accountsImported).toBe(1)
      expect(result.data!.incomeSourcesImported).toBe(1)
      expect(result.data!.spendingCategoriesImported).toBe(1)
      expect(result.data!.projectionsImported).toBe(0)
    })

    it('should reject invalid JSON', async () => {
      const result = await service.importFromJson('invalid json')

      expect(result.success).toBe(false)
      expect(result.error).toContain('Invalid JSON format')
    })

    it('should reject data with invalid structure', async () => {
      const invalidData = { someField: 'invalid' }
      const jsonString = JSON.stringify(invalidData)

      const result = await service.importFromJson(jsonString)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Invalid export data structure')
    })

    it('should handle storage errors during import', async () => {
      const importData = {
        version: '1.0.0',
        exportDate: new Date().toISOString(),
        accounts: [samplePiggyBankAccount],
        incomeSources: [],
        spendingCategories: [],
        projections: []
      }

      const jsonString = JSON.stringify(importData)

      mockLocalStorageManager.setItem.mockReturnValue({ success: false, error: 'Storage error' })

      const result = await service.importFromJson(jsonString)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Failed to import PiggyBank accounts: Storage error')
    })

    it('should handle unexpected errors', async () => {
      mockLocalStorageManager.setItem.mockImplementation(() => {
        throw new Error('Unexpected error')
      })

      const importData = {
        version: '1.0.0',
        exportDate: new Date().toISOString(),
        accounts: [],
        incomeSources: [],
        spendingCategories: [],
        projections: []
      }

      const result = await service.importFromJson(JSON.stringify(importData))

      expect(result.success).toBe(false)
      expect(result.error).toBe('Unexpected error')
    })
  })

  describe('clearAllData', () => {
    it('should clear all data successfully', async () => {
      mockLocalStorageManager.clear.mockReturnValue({ success: true })

      const result = await service.clearAllData()

      expect(result.success).toBe(true)
      expect(result.data).toBe(true)
      expect(mockLocalStorageManager.clear).toHaveBeenCalled()
    })

    it('should handle storage errors', async () => {
      mockLocalStorageManager.clear.mockReturnValue({ success: false, error: 'Clear error' })

      const result = await service.clearAllData()

      expect(result.success).toBe(false)
      expect(result.error).toBe('Clear error')
    })

    it('should handle unexpected errors', async () => {
      mockLocalStorageManager.clear.mockImplementation(() => {
        throw new Error('Unexpected error')
      })

      const result = await service.clearAllData()

      expect(result.success).toBe(false)
      expect(result.error).toBe('Unexpected error')
    })
  })

  describe('getDataSummary', () => {
    it('should return data summary successfully', async () => {
      const mockAccountService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [samplePiggyBankAccount, samplePiggyBankAccount] })
      }
      const mockIncomeService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [sampleIncomeSource] })
      }
      const mockSpendingService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [sampleSpendingCategory] })
      }
      const mockProjectionService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [sampleProjection] })
      }

      mockPiggyBankAccountService.getInstance.mockReturnValue(mockAccountService)
      mockIncomeSourceService.getInstance.mockReturnValue(mockIncomeService)
      mockSpendingCategoryService.getInstance.mockReturnValue(mockSpendingService)
      mockFinancialProjectionService.getInstance.mockReturnValue(mockProjectionService)

      mockLocalStorageManager.getInfo.mockReturnValue({
        success: true,
        data: { used: 1024, available: 4096, total: 5120 }
      })

      const result = await service.getDataSummary()

      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data!.totalAccounts).toBe(2)
      expect(result.data!.totalIncomeSources).toBe(1)
      expect(result.data!.totalSpendingCategories).toBe(1)
      expect(result.data!.totalProjections).toBe(1)
      expect(result.data!.storageUsed).toBe('1024 bytes')
    })

    it('should handle service errors gracefully', async () => {
      const mockAccountService = {
        getAll: vi.fn().mockReturnValue({ success: false, error: 'Account error' })
      }
      const mockIncomeService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [] })
      }
      const mockSpendingService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [] })
      }
      const mockProjectionService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [] })
      }

      mockPiggyBankAccountService.getInstance.mockReturnValue(mockAccountService)
      mockIncomeSourceService.getInstance.mockReturnValue(mockIncomeService)
      mockSpendingCategoryService.getInstance.mockReturnValue(mockSpendingService)
      mockFinancialProjectionService.getInstance.mockReturnValue(mockProjectionService)

      mockLocalStorageManager.getInfo.mockReturnValue({ success: true, data: { used: 0 } })

      const result = await service.getDataSummary()

      expect(result.success).toBe(true)
      expect(result.data!.totalAccounts).toBe(0) // Failed to get accounts, default to 0
    })

    it('should handle storage info errors', async () => {
      const mockAccountService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [] })
      }
      const mockIncomeService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [] })
      }
      const mockSpendingService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [] })
      }
      const mockProjectionService = {
        getAll: vi.fn().mockReturnValue({ success: true, data: [] })
      }

      mockPiggyBankAccountService.getInstance.mockReturnValue(mockAccountService)
      mockIncomeSourceService.getInstance.mockReturnValue(mockIncomeService)
      mockSpendingCategoryService.getInstance.mockReturnValue(mockSpendingService)
      mockFinancialProjectionService.getInstance.mockReturnValue(mockProjectionService)

      mockLocalStorageManager.getInfo.mockReturnValue({ success: false, error: 'Storage error' })

      const result = await service.getDataSummary()

      expect(result.success).toBe(true)
      expect(result.data!.storageUsed).toBe('Unknown')
    })

    it('should handle unexpected errors', async () => {
      mockPiggyBankAccountService.getInstance.mockImplementation(() => {
        throw new Error('Unexpected error')
      })

      const result = await service.getDataSummary()

      expect(result.success).toBe(false)
      expect(result.error).toBe('Unexpected error')
    })
  })

  describe('Error Handling', () => {
    it('should handle non-Error objects thrown', async () => {
      mockPiggyBankAccountService.getInstance.mockImplementation(() => {
        throw 'String error'
      })

      const result = await service.exportAllData()

      expect(result.success).toBe(false)
      expect(result.error).toBe('Unknown error occurred')
    })
  })
})
