import { describe, it, expect, beforeEach, vi } from 'vitest'
import { FinancialProjectionService } from '../../src/services/FinancialProjection.service'
import { localStorageManager } from '../../src/services/LocalStorageManager.service'
import { piggyBankAccountService } from '../../src/services/PiggyBankAccount.service'
import type { 
  FinancialProjectionBatch, 
  ProjectionParameters, 
  CompoundInterestCalculation 
} from '../../src/schemas/FinancialProjection.schema'
import type { PiggyBankAccount } from '../../src/schemas/PiggyBankAccount.schema'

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
    PROJECTIONS: 'piggy-bank:projections',
    SCHEMA_VERSION: 'piggy-bank:schema-version',
  },
}))

// Mock PiggyBankAccountService
vi.mock('../../src/services/PiggyBankAccount.service', () => ({
  piggyBankAccountService: {
    getById: vi.fn(),
    getAll: vi.fn(),
  },
}))

// Get typed mock references
const mockLocalStorageManager = vi.mocked(localStorageManager)
const mockPiggyBankAccountService = vi.mocked(piggyBankAccountService)

describe('FinancialProjectionService', () => {
  let service: FinancialProjectionService

  beforeEach(() => {
    // Reset singleton instance
    FinancialProjectionService.resetInstance()
    
    // Get fresh instance
    service = FinancialProjectionService.getInstance()
    
    // Reset all mocks
    vi.clearAllMocks()
  })

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      const instance1 = FinancialProjectionService.getInstance()
      const instance2 = FinancialProjectionService.getInstance()
      expect(instance1).toBe(instance2)
    })
  })

  describe('calculateCompoundInterest', () => {
    it('should calculate compound interest correctly for positive values', () => {
      const params: CompoundInterestCalculation = {
        presentValue: 1000,
        monthlyPayment: 100,
        annualRate: 0.06, // 6% annual
        numberOfMonths: 12,
      }

      const result = service.calculateCompoundInterest(params)
      
      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      // With 6% annual (0.5% monthly), $1000 initial + $100/month for 12 months
      // Should be approximately $2265
      expect(result.data!).toBeGreaterThan(2200)
      expect(result.data!).toBeLessThan(2300)
    })

    it('should handle zero months', () => {
      const params: CompoundInterestCalculation = {
        presentValue: 1000,
        monthlyPayment: 100,
        annualRate: 0.06,
        numberOfMonths: 0,
      }

      const result = service.calculateCompoundInterest(params)
      
      expect(result.success).toBe(true)
      expect(result.data).toBe(1000) // Should return present value
    })

    it('should handle zero interest rate', () => {
      const params: CompoundInterestCalculation = {
        presentValue: 1000,
        monthlyPayment: 100,
        annualRate: 0,
        numberOfMonths: 12,
      }

      const result = service.calculateCompoundInterest(params)
      
      expect(result.success).toBe(true)
      expect(result.data).toBe(2200) // 1000 + (100 * 12)
    })

    it('should handle negative monthly payments (withdrawals)', () => {
      const params: CompoundInterestCalculation = {
        presentValue: 5000,
        monthlyPayment: -200,
        annualRate: 0.04,
        numberOfMonths: 12,
      }

      const result = service.calculateCompoundInterest(params)
      
      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data!).toBeGreaterThan(0) // Should still be positive
      expect(result.data!).toBeLessThan(5000) // Should be less than initial due to withdrawals
    })

    it('should handle negative growth rates (losses)', () => {
      const params: CompoundInterestCalculation = {
        presentValue: 1000,
        monthlyPayment: 0,
        annualRate: -0.1, // -10% annual loss
        numberOfMonths: 12,
      }

      const result = service.calculateCompoundInterest(params)
      
      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data!).toBeLessThan(1000) // Should lose value
    })

    it('should ensure non-negative results', () => {
      const params: CompoundInterestCalculation = {
        presentValue: 100,
        monthlyPayment: -200, // Large withdrawals
        annualRate: -0.5, // -50% annual loss
        numberOfMonths: 12,
      }

      const result = service.calculateCompoundInterest(params)
      
      expect(result.success).toBe(true)
      expect(result.data).toBe(0) // Should floor at 0, not go negative
    })

    it('should reject invalid parameters', () => {
      const invalidParams = {
        presentValue: -100, // Negative present value
        monthlyPayment: 100,
        annualRate: 0.06,
        numberOfMonths: 12,
      }

      const result = service.calculateCompoundInterest(invalidParams as CompoundInterestCalculation)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Validation failed')
    })

    it('should reject interest rates below -100%', () => {
      const invalidParams = {
        presentValue: 1000,
        monthlyPayment: 100,
        annualRate: -1.5, // -150% is impossible
        numberOfMonths: 12,
      }

      const result = service.calculateCompoundInterest(invalidParams as CompoundInterestCalculation)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Validation failed')
    })
  })

  describe('generateProjections', () => {
    const mockAccount: PiggyBankAccount = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Test Savings',
      accountType: 'savings',
      currentBalance: 1000,
      monthlyContribution: 200,
      annualGrowthRate: 0.05,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    it('should generate projections for valid account and parameters', async () => {
      const params: ProjectionParameters = {
        currentBalance: 1000,
        monthlyContribution: 200,
        annualGrowthRate: 0.05,
        projectionMonths: 6,
        startDate: new Date('2023-01-01'),
      }

      mockPiggyBankAccountService.getById.mockResolvedValue({
        success: true,
        data: mockAccount,
      })

      const result = await service.generateProjections(mockAccount.id, params)
      
      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data!.accountId).toBe(mockAccount.id)
      expect(result.data!.projections).toHaveLength(6)
      
      // Check first projection
      const firstProjection = result.data!.projections[0]
      expect(firstProjection.projectedBalance).toBeGreaterThan(1200) // Initial + contribution + some growth
      expect(firstProjection.contributionsToDate).toBe(200)
      
      // Check that projections increase over time
      const lastProjection = result.data!.projections[5]
      expect(lastProjection.projectedBalance).toBeGreaterThan(firstProjection.projectedBalance)
      expect(lastProjection.contributionsToDate).toBe(1200) // 6 * 200
    })

    it('should handle projections with zero growth rate', async () => {
      const params: ProjectionParameters = {
        currentBalance: 1000,
        monthlyContribution: 100,
        annualGrowthRate: 0,
        projectionMonths: 3,
        startDate: new Date('2023-01-01'),
      }

      mockPiggyBankAccountService.getById.mockResolvedValue({
        success: true,
        data: mockAccount,
      })

      const result = await service.generateProjections(mockAccount.id, params)
      
      expect(result.success).toBe(true)
      expect(result.data!.projections).toHaveLength(3)
      
      const lastProjection = result.data!.projections[2]
      expect(lastProjection.projectedBalance).toBe(1300) // 1000 + (3 * 100)
      expect(lastProjection.growthToDate).toBe(0)
    })

    it('should handle negative monthly contributions (withdrawals)', async () => {
      const params: ProjectionParameters = {
        currentBalance: 5000,
        monthlyContribution: -300,
        annualGrowthRate: 0.03,
        projectionMonths: 12,
        startDate: new Date('2023-01-01'),
      }

      mockPiggyBankAccountService.getById.mockResolvedValue({
        success: true,
        data: mockAccount,
      })

      const result = await service.generateProjections(mockAccount.id, params)
      
      expect(result.success).toBe(true)
      expect(result.data!.projections).toHaveLength(12)
      
      const lastProjection = result.data!.projections[11]
      expect(lastProjection.contributionsToDate).toBe(-3600) // 12 * -300
      expect(lastProjection.projectedBalance).toBeGreaterThan(0) // Should remain positive due to growth
    })

    it('should ensure balances never go negative', async () => {
      const params: ProjectionParameters = {
        currentBalance: 500,
        monthlyContribution: -200, // Large withdrawals
        annualGrowthRate: 0.01, // Small growth
        projectionMonths: 6,
        startDate: new Date('2023-01-01'),
      }

      mockPiggyBankAccountService.getById.mockResolvedValue({
        success: true,
        data: mockAccount,
      })

      const result = await service.generateProjections(mockAccount.id, params)
      
      expect(result.success).toBe(true)
      
      // All projections should have non-negative balances
      result.data!.projections.forEach(projection => {
        expect(projection.projectedBalance).toBeGreaterThanOrEqual(0)
      })
    })

    it('should return error for non-existent account', async () => {
      const params: ProjectionParameters = {
        currentBalance: 1000,
        monthlyContribution: 100,
        annualGrowthRate: 0.05,
        projectionMonths: 6,
        startDate: new Date('2023-01-01'),
      }

      mockPiggyBankAccountService.getById.mockResolvedValue({
        success: false,
        error: 'Account not found',
      })

      const result = await service.generateProjections('non-existent-id', params)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Account not found')
    })

    it('should validate projection parameters', async () => {
      const invalidParams = {
        currentBalance: -100, // Invalid negative balance
        monthlyContribution: 100,
        annualGrowthRate: 0.05,
        projectionMonths: 6,
        startDate: new Date('2023-01-01'),
      }

      const result = await service.generateProjections(mockAccount.id, invalidParams as ProjectionParameters)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Validation failed')
    })

    it('should round projected values to 2 decimal places', async () => {
      const params: ProjectionParameters = {
        currentBalance: 1000.33,
        monthlyContribution: 123.456,
        annualGrowthRate: 0.0567,
        projectionMonths: 3,
        startDate: new Date('2023-01-01'),
      }

      mockPiggyBankAccountService.getById.mockResolvedValue({
        success: true,
        data: mockAccount,
      })

      const result = await service.generateProjections(mockAccount.id, params)
      
      expect(result.success).toBe(true)
      
      result.data!.projections.forEach(projection => {
        // Check that values are rounded to 2 decimal places
        expect(projection.projectedBalance).toBe(Math.round(projection.projectedBalance * 100) / 100)
        expect(projection.contributionsToDate).toBe(Math.round(projection.contributionsToDate * 100) / 100)
        expect(projection.growthToDate).toBe(Math.round(projection.growthToDate * 100) / 100)
      })
    })
  })

  describe('saveProjections', () => {
    const mockBatch: FinancialProjectionBatch = {
      accountId: '550e8400-e29b-41d4-a716-446655440000',
      projections: [
        {
          accountId: '550e8400-e29b-41d4-a716-446655440000',
          projectionDate: new Date('2023-02-01'),
          projectedBalance: 1200,
          contributionsToDate: 200,
          growthToDate: 4.17,
        }
      ],
    }

    it('should save new projections successfully', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [] })
      mockLocalStorageManager.setItem.mockReturnValue({ success: true })

      const result = await service.saveProjections(mockBatch)
      
      expect(result.success).toBe(true)
      expect(result.data).toBe(true)
      expect(mockLocalStorageManager.setItem).toHaveBeenCalledWith(
        'piggy-bank:projections',
        [mockBatch]
      )
    })

    it('should replace existing projections for the same account', async () => {
      const existingBatch: FinancialProjectionBatch = {
        accountId: '550e8400-e29b-41d4-a716-446655440000',
        projections: [
          {
            accountId: '550e8400-e29b-41d4-a716-446655440000',
            projectionDate: new Date('2023-01-01'),
            projectedBalance: 1000,
            contributionsToDate: 0,
            growthToDate: 0,
          }
        ],
      }

      mockLocalStorageManager.getItem.mockReturnValue({ 
        success: true, 
        data: [existingBatch] 
      })
      mockLocalStorageManager.setItem.mockReturnValue({ success: true })

      const result = await service.saveProjections(mockBatch)
      
      expect(result.success).toBe(true)
      expect(mockLocalStorageManager.setItem).toHaveBeenCalledWith(
        'piggy-bank:projections',
        [mockBatch] // Should replace, not append
      )
    })

    it('should preserve projections for other accounts', async () => {
      const otherAccountBatch: FinancialProjectionBatch = {
        accountId: '550e8400-e29b-41d4-a716-446655440001',
        projections: [
          {
            accountId: '550e8400-e29b-41d4-a716-446655440001',
            projectionDate: new Date('2023-01-01'),
            projectedBalance: 5000,
            contributionsToDate: 0,
            growthToDate: 0,
          }
        ],
      }

      mockLocalStorageManager.getItem.mockReturnValue({ 
        success: true, 
        data: [otherAccountBatch] 
      })
      mockLocalStorageManager.setItem.mockReturnValue({ success: true })

      const result = await service.saveProjections(mockBatch)
      
      expect(result.success).toBe(true)
      expect(mockLocalStorageManager.setItem).toHaveBeenCalledWith(
        'piggy-bank:projections',
        [otherAccountBatch, mockBatch] // Should preserve other account
      )
    })

    it('should handle storage errors', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ 
        success: false, 
        error: 'Storage error' 
      })

      const result = await service.saveProjections(mockBatch)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Storage error')
    })

    it('should validate batch data', async () => {
      const invalidBatch = {
        accountId: 'invalid-uuid',
        projections: [],
      }

      const result = await service.saveProjections(invalidBatch as FinancialProjectionBatch)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Validation failed')
    })
  })

  describe('getProjectionsForAccount', () => {
    it('should return projections for existing account', async () => {
      const mockBatch: FinancialProjectionBatch = {
        accountId: '550e8400-e29b-41d4-a716-446655440000',
        projections: [],
      }

      mockLocalStorageManager.getItem.mockReturnValue({ 
        success: true, 
        data: [mockBatch] 
      })

      const result = await service.getProjectionsForAccount('550e8400-e29b-41d4-a716-446655440000')
      
      expect(result.success).toBe(true)
      expect(result.data).toEqual(mockBatch)
    })

    it('should return null for non-existent account', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ 
        success: true, 
        data: [] 
      })

      const result = await service.getProjectionsForAccount('non-existent-id')
      
      expect(result.success).toBe(true)
      expect(result.data).toBeNull()
    })

    it('should handle storage errors', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ 
        success: false, 
        error: 'Storage error' 
      })

      const result = await service.getProjectionsForAccount('some-id')
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Storage error')
    })
  })

  describe('getAllProjections', () => {
    it('should return all projections', async () => {
      const mockProjections: FinancialProjectionBatch[] = [
        {
          accountId: '550e8400-e29b-41d4-a716-446655440000',
          projections: [],
        },
        {
          accountId: '550e8400-e29b-41d4-a716-446655440001',
          projections: [],
        }
      ]

      mockLocalStorageManager.getItem.mockReturnValue({ 
        success: true, 
        data: mockProjections 
      })

      const result = await service.getAllProjections()
      
      expect(result.success).toBe(true)
      expect(result.data).toEqual(mockProjections)
    })

    it('should return empty array when no projections exist', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ 
        success: true, 
        data: null 
      })

      const result = await service.getAllProjections()
      
      expect(result.success).toBe(true)
      expect(result.data).toEqual([])
    })
  })

  describe('deleteProjectionsForAccount', () => {
    it('should delete projections for specific account', async () => {
      const projectionsToKeep: FinancialProjectionBatch = {
        accountId: '550e8400-e29b-41d4-a716-446655440001',
        projections: [],
      }

      const projectionsToDelete: FinancialProjectionBatch = {
        accountId: '550e8400-e29b-41d4-a716-446655440000',
        projections: [],
      }

      mockLocalStorageManager.getItem.mockReturnValue({ 
        success: true, 
        data: [projectionsToKeep, projectionsToDelete] 
      })
      mockLocalStorageManager.setItem.mockReturnValue({ success: true })

      const result = await service.deleteProjectionsForAccount('550e8400-e29b-41d4-a716-446655440000')
      
      expect(result.success).toBe(true)
      expect(mockLocalStorageManager.setItem).toHaveBeenCalledWith(
        'piggy-bank:projections',
        [projectionsToKeep]
      )
    })

    it('should handle deleting non-existent account projections', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ 
        success: true, 
        data: [] 
      })
      mockLocalStorageManager.setItem.mockReturnValue({ success: true })

      const result = await service.deleteProjectionsForAccount('non-existent-id')
      
      expect(result.success).toBe(true)
      expect(mockLocalStorageManager.setItem).toHaveBeenCalledWith(
        'piggy-bank:projections',
        []
      )
    })
  })

  describe('calculateBudgetAllocation', () => {
    it('should calculate basic budget allocation', async () => {
      const result = await service.calculateBudgetAllocation()
      
      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data!.totalMonthlyIncome).toBe(0)
      expect(result.data!.totalAllocatedSavings).toBe(0)
      expect(result.data!.totalBudgetedSpending).toBe(0)
      expect(result.data!.remainingIncome).toBe(0)
      expect(result.data!.lastCalculated).toBeInstanceOf(Date)
    })
  })

  describe('generateComprehensiveForecast', () => {
    const mockAccounts: PiggyBankAccount[] = [
      {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Savings Account',
        accountType: 'savings',
        currentBalance: 1000,
        monthlyContribution: 100,
        annualGrowthRate: 0.03,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Investment Account',
        accountType: 'investment',
        currentBalance: 5000,
        monthlyContribution: 500,
        annualGrowthRate: 0.07,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ]

    it('should generate comprehensive forecast for all accounts', async () => {
      mockPiggyBankAccountService.getAll.mockResolvedValue({
        success: true,
        data: mockAccounts,
      })

      const result = await service.generateComprehensiveForecast(12)
      
      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data!.totalCurrentBalance).toBe(6000) // 1000 + 5000
      expect(result.data!.totalProjectedBalance).toBeGreaterThan(6000)
      expect(result.data!.totalContributions).toBe(7200) // (100 + 500) * 12
      expect(result.data!.totalGrowth).toBeGreaterThan(0)
      expect(result.data!.accountForecasts).toHaveLength(2)
      
      // Check individual account forecasts
      const savingsforecast = result.data!.accountForecasts[0]
      expect(savingsforecast.account.name).toBe('Savings Account')
      expect(savingsforecast.projections).toHaveLength(12)
      
      const investmentForecast = result.data!.accountForecasts[1]
      expect(investmentForecast.account.name).toBe('Investment Account')
      expect(investmentForecast.projections).toHaveLength(12)
    })

    it('should handle empty accounts list', async () => {
      mockPiggyBankAccountService.getAll.mockResolvedValue({
        success: true,
        data: [],
      })

      const result = await service.generateComprehensiveForecast(6)
      
      expect(result.success).toBe(true)
      expect(result.data!.totalCurrentBalance).toBe(0)
      expect(result.data!.totalProjectedBalance).toBe(0)
      expect(result.data!.totalContributions).toBe(0)
      expect(result.data!.totalGrowth).toBe(0)
      expect(result.data!.accountForecasts).toHaveLength(0)
    })

    it('should handle account service errors', async () => {
      mockPiggyBankAccountService.getAll.mockResolvedValue({
        success: false,
        error: 'Failed to get accounts',
      })

      const result = await service.generateComprehensiveForecast(12)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Failed to get accounts')
    })
  })

  describe('Error Handling', () => {
    it('should handle unexpected errors in compound interest calculation', () => {
      // Create invalid data that passes initial validation but causes calculation error
      const service = FinancialProjectionService.getInstance()
      
      // Spy on Math.pow to force an error
      const originalPow = Math.pow
      vi.spyOn(Math, 'pow').mockImplementation(() => {
        throw new Error('Math calculation error')
      })

      const params: CompoundInterestCalculation = {
        presentValue: 1000,
        monthlyPayment: 100,
        annualRate: 0.06,
        numberOfMonths: 12,
      }

      const result = service.calculateCompoundInterest(params)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Math calculation error')
      
      // Restore original function
      Math.pow = originalPow
    })

    it('should handle non-Error objects thrown', () => {
      const service = FinancialProjectionService.getInstance()
      
      // Spy on Math.pow to force a non-Error throw
      const originalPow = Math.pow
      vi.spyOn(Math, 'pow').mockImplementation(() => {
        throw 'String error'
      })

      const params: CompoundInterestCalculation = {
        presentValue: 1000,
        monthlyPayment: 100,
        annualRate: 0.06,
        numberOfMonths: 12,
      }

      const result = service.calculateCompoundInterest(params)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Unknown error occurred')
      
      // Restore original function
      Math.pow = originalPow
    })
  })
})
