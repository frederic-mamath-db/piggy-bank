import { localStorageManager, STORAGE_KEYS } from './LocalStorageManager.service'
import { piggyBankAccountService } from './PiggyBankAccount.service'
import {
  FinancialProjectionBatchSchema,
  ProjectionParametersSchema,
  CompoundInterestCalculationSchema,
} from '../schemas/FinancialProjection.schema'
import type {
  FinancialProjection,
  FinancialProjectionBatch,
  ProjectionParameters,
  CompoundInterestCalculation,
  BudgetAllocation,
} from '../schemas/FinancialProjection.schema'
import type { PiggyBankAccount } from '../schemas/PiggyBankAccount.schema'

export interface ServiceResult<T> {
  success: boolean
  data?: T
  error?: string
}

/**
 * Service for financial projections and compound interest calculations
 * Handles projection calculations, storage, and budget allocations
 */
export class FinancialProjectionService {
  private static instance: FinancialProjectionService

  private constructor() {}

  /**
   * Get singleton instance
   */
  static getInstance(): FinancialProjectionService {
    if (!FinancialProjectionService.instance) {
      FinancialProjectionService.instance = new FinancialProjectionService()
    }
    return FinancialProjectionService.instance
  }

  /**
   * Reset singleton instance (for testing purposes only)
   */
  static resetInstance(): void {
    FinancialProjectionService.instance = undefined as any
  }

  /**
   * Calculate compound interest using the formula:
   * FV = PV × (1 + r/12)^n + PMT × [((1 + r/12)^n - 1) / (r/12)]
   */
  calculateCompoundInterest(params: CompoundInterestCalculation): ServiceResult<number> {
    try {
      // Validate input parameters
      const validationResult = CompoundInterestCalculationSchema.safeParse(params)
      if (!validationResult.success) {
        return {
          success: false,
          error: `Validation failed: ${validationResult.error.issues
            .map((issue: any) => `${issue.path.join('.')}: ${issue.message}`)
            .join(', ')}`
        }
      }

      const { presentValue, monthlyPayment, annualRate, numberOfMonths } = validationResult.data

      // Handle edge case of 0 months
      if (numberOfMonths === 0) {
        return {
          success: true,
          data: presentValue
        }
      }

      // Handle edge case of 0% interest rate
      if (annualRate === 0) {
        const futureValue = presentValue + (monthlyPayment * numberOfMonths)
        return {
          success: true,
          data: Math.max(0, futureValue) // Ensure non-negative result
        }
      }

      // Convert annual rate to monthly rate
      const monthlyRate = annualRate / 12

      // Calculate compound interest
      const compoundFactor = Math.pow(1 + monthlyRate, numberOfMonths)
      
      // FV = PV × (1 + r)^n + PMT × [((1 + r)^n - 1) / r]
      const presentValueGrowth = presentValue * compoundFactor
      
      let paymentGrowth = 0
      if (monthlyPayment !== 0) {
        paymentGrowth = monthlyPayment * ((compoundFactor - 1) / monthlyRate)
      }

      const futureValue = presentValueGrowth + paymentGrowth

      return {
        success: true,
        data: Math.max(0, futureValue) // Ensure non-negative result
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Generate financial projections for an account
   */
  async generateProjections(accountId: string, params: ProjectionParameters): Promise<ServiceResult<FinancialProjectionBatch>> {
    try {
      // Validate input parameters
      const validationResult = ProjectionParametersSchema.safeParse(params)
      if (!validationResult.success) {
        return {
          success: false,
          error: `Validation failed: ${validationResult.error.issues
            .map((issue: any) => `${issue.path.join('.')}: ${issue.message}`)
            .join(', ')}`
        }
      }

      // Verify account exists
      const accountResult = await piggyBankAccountService.getById(accountId)
      if (!accountResult.success || !accountResult.data) {
        return {
          success: false,
          error: 'Account not found'
        }
      }

      const { currentBalance, monthlyContribution, annualGrowthRate, projectionMonths, startDate } = validationResult.data
      const projections: FinancialProjection[] = []

      let runningBalance = currentBalance
      let totalContributions = 0
      let totalGrowth = 0

      for (let month = 1; month <= projectionMonths; month++) {
        // Calculate projection for this month
        const monthlyGrowth = runningBalance * (annualGrowthRate / 12)
        runningBalance += monthlyGrowth + monthlyContribution

        // Ensure balance doesn't go negative
        runningBalance = Math.max(0, runningBalance)

        totalContributions += monthlyContribution
        totalGrowth += monthlyGrowth

        // Create projection date
        const projectionDate = new Date(startDate)
        projectionDate.setMonth(projectionDate.getMonth() + month)

        const projection: FinancialProjection = {
          accountId,
          projectionDate,
          projectedBalance: Math.round(runningBalance * 100) / 100, // Round to 2 decimal places
          contributionsToDate: Math.round(totalContributions * 100) / 100,
          growthToDate: Math.round(totalGrowth * 100) / 100,
        }

        projections.push(projection)
      }

      const batch: FinancialProjectionBatch = {
        accountId,
        projections,
      }

      return {
        success: true,
        data: batch
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Save projections to storage
   */
  async saveProjections(batch: FinancialProjectionBatch): Promise<ServiceResult<boolean>> {
    try {
      // Validate batch
      const validationResult = FinancialProjectionBatchSchema.safeParse(batch)
      if (!validationResult.success) {
        return {
          success: false,
          error: `Validation failed: ${validationResult.error.issues
            .map((issue: any) => `${issue.path.join('.')}: ${issue.message}`)
            .join(', ')}`
        }
      }

      // Get existing projections
      const existingResult = localStorageManager.getItem<FinancialProjectionBatch[]>(STORAGE_KEYS.PROJECTIONS)
      if (!existingResult.success) {
        return {
          success: false,
          error: existingResult.error
        }
      }

      const projections = existingResult.data || []

      // Remove any existing projections for this account
      const filteredProjections = projections.filter(p => p.accountId !== batch.accountId)
      
      // Add new projections
      filteredProjections.push(validationResult.data)

      // Save back to storage
      const saveResult = localStorageManager.setItem(STORAGE_KEYS.PROJECTIONS, filteredProjections)
      if (!saveResult.success) {
        return {
          success: false,
          error: saveResult.error
        }
      }

      return {
        success: true,
        data: true
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Get projections for a specific account
   */
  async getProjectionsForAccount(accountId: string): Promise<ServiceResult<FinancialProjectionBatch | null>> {
    try {
      const result = localStorageManager.getItem<FinancialProjectionBatch[]>(STORAGE_KEYS.PROJECTIONS)
      if (!result.success) {
        return {
          success: false,
          error: result.error
        }
      }

      const projections = result.data || []
      const accountProjections = projections.find(p => p.accountId === accountId)

      return {
        success: true,
        data: accountProjections || null
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Get all projections
   */
  async getAllProjections(): Promise<ServiceResult<FinancialProjectionBatch[]>> {
    try {
      const result = localStorageManager.getItem<FinancialProjectionBatch[]>(STORAGE_KEYS.PROJECTIONS)
      if (!result.success) {
        return {
          success: false,
          error: result.error
        }
      }

      return {
        success: true,
        data: result.data || []
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Delete projections for a specific account
   */
  async deleteProjectionsForAccount(accountId: string): Promise<ServiceResult<boolean>> {
    try {
      const result = localStorageManager.getItem<FinancialProjectionBatch[]>(STORAGE_KEYS.PROJECTIONS)
      if (!result.success) {
        return {
          success: false,
          error: result.error
        }
      }

      const projections = result.data || []
      const filteredProjections = projections.filter(p => p.accountId !== accountId)

      const saveResult = localStorageManager.setItem(STORAGE_KEYS.PROJECTIONS, filteredProjections)
      if (!saveResult.success) {
        return {
          success: false,
          error: saveResult.error
        }
      }

      return {
        success: true,
        data: true
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Calculate budget allocation from all income and spending
   */
  async calculateBudgetAllocation(): Promise<ServiceResult<BudgetAllocation>> {
    try {
      // This would integrate with IncomeSource and SpendingCategory services
      // For now, provide a basic implementation that can be extended

      const allocation: BudgetAllocation = {
        totalMonthlyIncome: 0,
        totalAllocatedSavings: 0,
        totalBudgetedSpending: 0,
        remainingIncome: 0,
        lastCalculated: new Date(),
      }

      // Calculate remaining income
      allocation.remainingIncome = allocation.totalMonthlyIncome - allocation.totalAllocatedSavings - allocation.totalBudgetedSpending

      return {
        success: true,
        data: allocation
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Generate a comprehensive financial forecast for all accounts
   */
  async generateComprehensiveForecast(months: number = 12): Promise<ServiceResult<{
    totalCurrentBalance: number
    totalProjectedBalance: number
    totalContributions: number
    totalGrowth: number
    accountForecasts: Array<{
      account: PiggyBankAccount
      projections: FinancialProjection[]
    }>
  }>> {
    try {
      // Get all accounts
      const accountsResult = await piggyBankAccountService.getAll()
      if (!accountsResult.success) {
        return {
          success: false,
          error: accountsResult.error
        }
      }

      const accounts = accountsResult.data || []
      const accountForecasts = []
      let totalCurrentBalance = 0
      let totalProjectedBalance = 0
      let totalContributions = 0
      let totalGrowth = 0

      for (const account of accounts) {
        totalCurrentBalance += account.currentBalance

        // Generate projections for this account
        const projectionParams: ProjectionParameters = {
          currentBalance: account.currentBalance,
          monthlyContribution: account.monthlyContribution,
          annualGrowthRate: account.annualGrowthRate,
          projectionMonths: months,
          startDate: new Date(),
        }

        const projectionsResult = await this.generateProjections(account.id, projectionParams)
        if (projectionsResult.success && projectionsResult.data) {
          const projections = projectionsResult.data.projections
          const lastProjection = projections[projections.length - 1]

          if (lastProjection) {
            totalProjectedBalance += lastProjection.projectedBalance
            totalContributions += lastProjection.contributionsToDate
            totalGrowth += lastProjection.growthToDate
          }

          accountForecasts.push({
            account,
            projections,
          })
        }
      }

      return {
        success: true,
        data: {
          totalCurrentBalance,
          totalProjectedBalance,
          totalContributions,
          totalGrowth,
          accountForecasts,
        }
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }
}

// Create and export the singleton instance
export const financialProjectionService = FinancialProjectionService.getInstance()
