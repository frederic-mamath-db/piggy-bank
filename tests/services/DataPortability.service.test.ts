import { describe, it, expect, beforeEach, vi } from 'vitest'
import { DataPortabilityService } from '../../src/services/DataPortability.service'
import { PiggyBankAccountService } from '../../src/services/PiggyBankAccount.service'
import { IncomeSourceService } from '../../src/services/IncomeSource.service'
import { SpendingCategoryService } from '../../src/services/SpendingCategory.service'
import { FinancialProjectionService } from '../../src/services/FinancialProjection.service'
import { localStorageManager } from '../../src/services/LocalStorageManager.service'

// Mock all the services and dependencies
vi.mock('../../src/services/LocalStorageManager.service', () => ({
  localStorageManager: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
    getStorageInfo: vi.fn(),
  },
  STORAGE_KEYS: {
    ACCOUNTS: 'piggy-bank:accounts',
    INCOME_SOURCES: 'piggy-bank:income-sources',
    SPENDING_CATEGORIES: 'piggy-bank:spending-categories',
    PROJECTIONS: 'piggy-bank:projections',
    SCHEMA_VERSION: 'piggy-bank:schema-version',
  }
}))

vi.mock('../../src/services/PiggyBankAccount.service', () => ({
  PiggyBankAccountService: {
    getInstance: vi.fn(),
  }
}))

vi.mock('../../src/services/IncomeSource.service', () => ({
  IncomeSourceService: {
    getInstance: vi.fn(),
  }
}))

vi.mock('../../src/services/SpendingCategory.service', () => ({
  SpendingCategoryService: {
    getInstance: vi.fn(),
  }
}))

vi.mock('../../src/services/FinancialProjection.service', () => ({
  FinancialProjectionService: {
    getInstance: vi.fn(),
  }
}))

const mockLocalStorageManager = localStorageManager as any
const mockPiggyBankAccountService = PiggyBankAccountService as any
const mockIncomeSourceService = IncomeSourceService as any
const mockSpendingCategoryService = SpendingCategoryService as any
const mockFinancialProjectionService = FinancialProjectionService as any

describe('DataPortabilityService', () => {
  let service: DataPortabilityService

  // Sample test data
  const sampleAccount = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    name: 'Test Account',
    accountType: 'savings',
    currentBalance: 1000,
    monthlyContribution: 200,
    annualGrowthRate: 0.025,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  }

  const sampleIncome = {
    id: '550e8400-e29b-41d4-a716-446655440001',
    name: 'Test Income',
    monthlyAmount: 3000,
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  }

  const sampleCategory = {
    id: '550e8400-e29b-41d4-a716-446655440002',
    name: 'Test Category',
    budgetedAmount: 500,
    actualAmount: 400,
    color: '#FF6B6B',
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  }

  const sampleProjection = {
    accountId: '550e8400-e29b-41d4-a716-446655440000',
    projectionDate: new Date('2024-12-31'),
    projectedBalance: 1500,
    contributionsToDate: 500,
    growthToDate: 125,
  }

  const sampleProjectionBatch = {
    accountId: '550e8400-e29b-41d4-a716-446655440000',
    projections: [sampleProjection],
  }

  beforeEach(() => {
    vi.clearAllMocks()
    DataPortabilityService.resetInstance()
    service = DataPortabilityService.getInstance()

    // Setup localStorage mocks
    mockLocalStorageManager.clear.mockReturnValue({ success: true })
    mockLocalStorageManager.removeItem.mockReturnValue({ success: true })
    mockLocalStorageManager.getStorageInfo.mockReturnValue({
      success: true,
      data: { used: 1024, quota: 5242880 }
    })

    // Setup service mocks with all required methods
    mockPiggyBankAccountService.getInstance.mockReturnValue({
      getAll: vi.fn().mockResolvedValue({ success: true, data: [] }),
      create: vi.fn().mockResolvedValue({ success: true, data: sampleAccount }),
    } as any)

    mockIncomeSourceService.getInstance.mockReturnValue({
      getAll: vi.fn().mockResolvedValue({ success: true, data: [] }),
      create: vi.fn().mockResolvedValue({ success: true, data: sampleIncome }),
    } as any)

    mockSpendingCategoryService.getInstance.mockReturnValue({
      getAll: vi.fn().mockReturnValue({ success: true, data: [] }),
      create: vi.fn().mockReturnValue({ success: true, data: sampleCategory }),
    } as any)

    mockFinancialProjectionService.getInstance.mockReturnValue({
      getAllProjections: vi.fn().mockResolvedValue({ success: true, data: [] }),
      saveProjections: vi.fn().mockResolvedValue({ success: true }),
    } as any)
  })

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      const instance1 = DataPortabilityService.getInstance()
      const instance2 = DataPortabilityService.getInstance()
      expect(instance1).toBe(instance2)
    })

    it('should reset instance for testing', () => {
      const instance1 = DataPortabilityService.getInstance()
      DataPortabilityService.resetInstance()
      const instance2 = DataPortabilityService.getInstance()
      expect(instance1).not.toBe(instance2)
    })
  })

  describe('exportAllData', () => {
    it('should export all data successfully', async () => {
      // Setup successful responses
      mockPiggyBankAccountService.getInstance().getAll.mockResolvedValue({
        success: true, data: [sampleAccount]
      })
      mockIncomeSourceService.getInstance().getAll.mockResolvedValue({
        success: true, data: [sampleIncome]
      })
      mockSpendingCategoryService.getInstance().getAll.mockReturnValue({
        success: true, data: [sampleCategory]
      })
      mockFinancialProjectionService.getInstance().getAllProjections.mockResolvedValue({
        success: true, data: [sampleProjectionBatch]
      })

      const result = await service.exportAllData()

      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data!.accounts).toHaveLength(1)
      expect(result.data!.incomeSources).toHaveLength(1)
      expect(result.data!.spendingCategories).toHaveLength(1)
      expect(result.data!.projections).toHaveLength(1)
      expect(result.data!.version).toBe('1.0.0')
      expect(result.data!.exportDate).toBeDefined()
    })

    it('should handle PiggyBank account service errors', async () => {
      mockPiggyBankAccountService.getInstance().getAll.mockResolvedValue({
        success: false, error: 'Account error'
      })

      const result = await service.exportAllData()

      expect(result.success).toBe(false)
      expect(result.error).toBe('Failed to export PiggyBank accounts: Account error')
    })

    it('should handle income source service errors', async () => {
      mockPiggyBankAccountService.getInstance().getAll.mockResolvedValue({
        success: true, data: []
      })
      mockIncomeSourceService.getInstance().getAll.mockResolvedValue({
        success: false, error: 'Income error'
      })

      const result = await service.exportAllData()

      expect(result.success).toBe(false)
      expect(result.error).toBe('Failed to export income sources: Income error')
    })

    it('should handle spending category service errors', async () => {
      mockPiggyBankAccountService.getInstance().getAll.mockResolvedValue({
        success: true, data: []
      })
      mockIncomeSourceService.getInstance().getAll.mockResolvedValue({
        success: true, data: []
      })
      mockSpendingCategoryService.getInstance().getAll.mockReturnValue({
        success: false, error: 'Spending error'
      })

      const result = await service.exportAllData()

      expect(result.success).toBe(false)
      expect(result.error).toBe('Failed to export spending categories: Spending error')
    })

    it('should handle projection service errors', async () => {
      mockPiggyBankAccountService.getInstance().getAll.mockResolvedValue({
        success: true, data: []
      })
      mockIncomeSourceService.getInstance().getAll.mockResolvedValue({
        success: true, data: []
      })
      mockSpendingCategoryService.getInstance().getAll.mockReturnValue({
        success: true, data: []
      })
      mockFinancialProjectionService.getInstance().getAllProjections.mockResolvedValue({
        success: false, error: 'Projection error'
      })

      const result = await service.exportAllData()

      expect(result.success).toBe(false)
      expect(result.error).toBe('Failed to export projections: Projection error')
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
      mockPiggyBankAccountService.getInstance().getAll.mockResolvedValue({
        success: true, data: [sampleAccount]
      })

      const result = await service.exportToJson()

      expect(result.success).toBe(true)
      expect(typeof result.data).toBe('string')

      const parsed = JSON.parse(result.data!)
      expect(parsed.version).toBe('1.0.0')
      expect(parsed.accounts).toHaveLength(1)
    })

    it('should handle export errors', async () => {
      mockPiggyBankAccountService.getInstance().getAll.mockResolvedValue({
        success: false, error: 'Export error'
      })

      const result = await service.exportToJson()

      expect(result.success).toBe(false)
      expect(result.error).toBe('Failed to export PiggyBank accounts: Export error')
    })
  })

  describe('clearAllData', () => {
    it('should clear all data successfully', async () => {
      const result = await service.clearAllData()

      expect(result.success).toBe(true)
      expect(mockLocalStorageManager.removeItem).toHaveBeenCalledTimes(4)
    })

    it('should handle storage errors', async () => {
      mockLocalStorageManager.removeItem.mockReturnValue({
        success: false, error: 'Storage error'
      })

      const result = await service.clearAllData()

      expect(result.success).toBe(false)
      expect(result.error).toContain('Failed to clear some data')
    })
  })

  describe('getDataSummary', () => {
    it('should return data summary successfully', async () => {
      mockPiggyBankAccountService.getInstance().getAll.mockResolvedValue({
        success: true, data: [sampleAccount]
      })
      mockIncomeSourceService.getInstance().getAll.mockResolvedValue({
        success: true, data: [sampleIncome]
      })
      mockSpendingCategoryService.getInstance().getAll.mockReturnValue({
        success: true, data: [sampleCategory]
      })
      mockFinancialProjectionService.getInstance().getAllProjections.mockResolvedValue({
        success: true, data: [sampleProjectionBatch]
      })

      const result = await service.getDataSummary()

      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data!.totalAccounts).toBe(1)
      expect(result.data!.totalIncomeSources).toBe(1)
      expect(result.data!.totalSpendingCategories).toBe(1)
      expect(result.data!.totalProjections).toBe(1)
      expect(result.data!.storageUsed).toBe('1024 bytes')
    })

    it('should handle service errors gracefully', async () => {
      mockPiggyBankAccountService.getInstance().getAll.mockResolvedValue({
        success: false, error: 'Service error'
      })

      const result = await service.getDataSummary()

      expect(result.success).toBe(true)
      expect(result.data!.totalAccounts).toBe(0)
    })

    it('should handle storage info errors', async () => {
      mockLocalStorageManager.getStorageInfo.mockReturnValue({
        success: false, error: 'Storage error'
      })

      const result = await service.getDataSummary()

      expect(result.success).toBe(true)
      expect(result.data!.storageUsed).toBe('Unknown')
    })
  })

  describe('importFromJson', () => {
    const validExportData = {
      version: '1.0.0',
      exportDate: '2024-01-01T00:00:00.000Z',
      accounts: [sampleAccount],
      incomeSources: [sampleIncome],
      spendingCategories: [sampleCategory],
      projections: [sampleProjectionBatch],
    }

    it('should import valid JSON data successfully', async () => {
      const jsonData = JSON.stringify(validExportData)

      const result = await service.importFromJson(jsonData, { clearExisting: false })

      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data!.accountsImported).toBe(1)
      expect(result.data!.incomeSourcesImported).toBe(1)
      expect(result.data!.spendingCategoriesImported).toBe(1)
      expect(result.data!.projectionsImported).toBe(1)
    })

    it('should handle invalid JSON', async () => {
      const result = await service.importFromJson('invalid json', { clearExisting: false })

      expect(result.success).toBe(false)
      expect(result.error).toContain('Invalid JSON format')
    })

    it('should handle invalid export data format', async () => {
      const invalidData = { version: '1.0.0' }
      const jsonData = JSON.stringify(invalidData)

      const result = await service.importFromJson(jsonData, { clearExisting: false })

      expect(result.success).toBe(false)
      expect(result.error).toContain('Invalid export format')
    })

    it('should clear existing data when requested', async () => {
      const jsonData = JSON.stringify(validExportData)

      const result = await service.importFromJson(jsonData, { clearExisting: true })

      expect(mockLocalStorageManager.removeItem).toHaveBeenCalled()
      expect(result.success).toBe(true)
      expect(result.data!.warnings).toContain('All existing data was cleared before import')
    })

    it('should handle service creation errors', async () => {
      mockPiggyBankAccountService.getInstance().create.mockResolvedValue({
        success: false, error: 'Creation failed'
      })

      const jsonData = JSON.stringify(validExportData)

      const result = await service.importFromJson(jsonData, { clearExisting: false })

      expect(result.success).toBe(true)
      expect(result.data!.errors).toContain('Failed to import account "Test Account": Creation failed')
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
