import { localStorageManager, STORAGE_KEYS } from './LocalStorageManager.service'
import { PiggyBankAccountService } from './PiggyBankAccount.service'
import { IncomeSourceService } from './IncomeSource.service'
import { SpendingCategoryService } from './SpendingCategory.service'
import { FinancialProjectionService } from './FinancialProjection.service'
import {
  PiggyBankAccountSchema,
  type PiggyBankAccount,
} from '../schemas/PiggyBankAccount.schema'
import {
  IncomeSourceSchema,
  type IncomeSource,
} from '../schemas/IncomeSource.schema'
import {
  SpendingCategorySchema,
  type SpendingCategory,
} from '../schemas/SpendingCategory.schema'
import {
  FinancialProjectionBatchSchema,
  type FinancialProjectionBatch,
} from '../schemas/FinancialProjection.schema'

export interface ServiceResult<T> {
  success: boolean
  data?: T
  error?: string
}

export interface PiggyBankExportData {
  version: string
  exportDate: string
  accounts: PiggyBankAccount[]
  incomeSources: IncomeSource[]
  spendingCategories: SpendingCategory[]
  projections: FinancialProjectionBatch[]
}

export interface ImportSummary {
  accountsImported: number
  incomeSourcesImported: number
  spendingCategoriesImported: number
  projectionsImported: number
  errors: string[]
  warnings: string[]
}

/**
 * Service for data portability - import/export functionality
 * Handles JSON import/export of all application data
 */
export class DataPortabilityService {
  private static instance: DataPortabilityService
  private readonly EXPORT_VERSION = '1.0.0'

  private constructor() {}

  /**
   * Get singleton instance
   */
  static getInstance(): DataPortabilityService {
    if (!DataPortabilityService.instance) {
      DataPortabilityService.instance = new DataPortabilityService()
    }
    return DataPortabilityService.instance
  }

  /**
   * Reset singleton instance (for testing purposes only)
   */
  static resetInstance(): void {
    DataPortabilityService.instance = undefined as any
  }

  /**
   * Export all application data to JSON
   */
  async exportAllData(): Promise<ServiceResult<PiggyBankExportData>> {
    try {
      // Get all data from services using singleton pattern
      const piggyBankAccountService = PiggyBankAccountService.getInstance()
      const accountsResult = await piggyBankAccountService.getAll()
      if (!accountsResult.success) {
        return {
          success: false,
          error: `Failed to export PiggyBank accounts: ${accountsResult.error}`
        }
      }

      const incomeSourceService = IncomeSourceService.getInstance()
      const incomeSourcesResult = await incomeSourceService.getAll()
      if (!incomeSourcesResult.success) {
        return {
          success: false,
          error: `Failed to export income sources: ${incomeSourcesResult.error}`
        }
      }

      const spendingCategoryService = SpendingCategoryService.getInstance()
      const spendingCategoriesResult = spendingCategoryService.getAll()
      if (!spendingCategoriesResult.success) {
        return {
          success: false,
          error: `Failed to export spending categories: ${spendingCategoriesResult.error}`
        }
      }

      const financialProjectionService = FinancialProjectionService.getInstance()
      const projectionsResult = await financialProjectionService.getAllProjections()
      if (!projectionsResult.success) {
        return {
          success: false,
          error: `Failed to export projections: ${projectionsResult.error}`
        }
      }

      const exportData: PiggyBankExportData = {
        version: this.EXPORT_VERSION,
        exportDate: new Date().toISOString(),
        accounts: accountsResult.data || [],
        incomeSources: incomeSourcesResult.data || [],
        spendingCategories: spendingCategoriesResult.data || [],
        projections: projectionsResult.data || [],
      }

      return {
        success: true,
        data: exportData
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Export data to JSON string
   */
  async exportToJson(): Promise<ServiceResult<string>> {
    try {
      const exportResult = await this.exportAllData()
      if (!exportResult.success) {
        return {
          success: false,
          error: exportResult.error
        }
      }

      const jsonString = JSON.stringify(exportResult.data, null, 2)
      
      return {
        success: true,
        data: jsonString
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Download data as JSON file
   */
  async downloadAsFile(filename?: string): Promise<ServiceResult<void>> {
    try {
      const jsonResult = await this.exportToJson()
      if (!jsonResult.success) {
        return jsonResult as ServiceResult<void>
      }

      const blob = new Blob([jsonResult.data!], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      
      const link = document.createElement('a')
      link.href = url
      link.download = filename || `piggy-bank-export-${new Date().toISOString().split('T')[0]}.json`
      
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      URL.revokeObjectURL(url)

      return {
        success: true
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Import data from JSON string
   */
  async importFromJson(jsonString: string, options: {
    clearExisting?: boolean
    validateOnly?: boolean
  } = {}): Promise<ServiceResult<ImportSummary>> {
    try {
      // Parse JSON
      let importData: PiggyBankExportData
      try {
        importData = JSON.parse(jsonString)
      } catch (parseError) {
        return {
          success: false,
          error: 'Invalid JSON format'
        }
      }

      // Validate structure
      if (!importData.version || !importData.exportDate) {
        return {
          success: false,
          error: 'Invalid export format - missing version or export date'
        }
      }

      const summary: ImportSummary = {
        accountsImported: 0,
        incomeSourcesImported: 0,
        spendingCategoriesImported: 0,
        projectionsImported: 0,
        errors: [],
        warnings: [],
      }

      // Validate data using schemas
      const validAccounts: PiggyBankAccount[] = []
      const validIncomeSources: IncomeSource[] = []
      const validSpendingCategories: SpendingCategory[] = []  
      const validProjections: FinancialProjectionBatch[] = []

      // Validate accounts
      if (importData.accounts && Array.isArray(importData.accounts)) {
        for (const account of importData.accounts) {
          const validation = PiggyBankAccountSchema.safeParse(account)
          if (validation.success) {
            validAccounts.push(validation.data)
          } else {
            summary.errors.push(`Invalid account data: ${validation.error.message}`)
          }
        }
      }

      // Validate income sources
      if (importData.incomeSources && Array.isArray(importData.incomeSources)) {
        for (const incomeSource of importData.incomeSources) {
          const validation = IncomeSourceSchema.safeParse(incomeSource)
          if (validation.success) {
            validIncomeSources.push(validation.data)
          } else {
            summary.errors.push(`Invalid income source data: ${validation.error.message}`)
          }
        }
      }

      // Validate spending categories
      if (importData.spendingCategories && Array.isArray(importData.spendingCategories)) {
        for (const category of importData.spendingCategories) {
          const validation = SpendingCategorySchema.safeParse(category)
          if (validation.success) {
            validSpendingCategories.push(validation.data)
          } else {
            summary.errors.push(`Invalid spending category data: ${validation.error.message}`)
          }
        }
      }

      // Validate projections
      if (importData.projections && Array.isArray(importData.projections)) {
        for (const projection of importData.projections) {
          const validation = FinancialProjectionBatchSchema.safeParse(projection)
          if (validation.success) {
            validProjections.push(validation.data)
          } else {
            summary.errors.push(`Invalid projection data: ${validation.error.message}`)
          }
        }
      }

      // If validation only, return summary
      if (options.validateOnly) {
        summary.accountsImported = validAccounts.length
        summary.incomeSourcesImported = validIncomeSources.length
        summary.spendingCategoriesImported = validSpendingCategories.length
        summary.projectionsImported = validProjections.length
        
        return {
          success: true,
          data: summary
        }
      }

      // Clear existing data if requested
      if (options.clearExisting) {
        const clearResult = await this.clearAllData()
        if (!clearResult.success) {
          return {
            success: false,
            error: `Failed to clear existing data: ${clearResult.error}`
          }
        }
        summary.warnings.push('All existing data was cleared before import')
      }

      // Import data
      const spendingCategoryService = SpendingCategoryService.getInstance()
      const piggyBankAccountService = PiggyBankAccountService.getInstance()
      const incomeSourceService = IncomeSourceService.getInstance()
      const financialProjectionService = FinancialProjectionService.getInstance()

      // Import accounts
      for (const account of validAccounts) {
        const result = await piggyBankAccountService.create({
          name: account.name,
          accountType: account.accountType,
          currentBalance: account.currentBalance,
          monthlyContribution: account.monthlyContribution,
          annualGrowthRate: account.annualGrowthRate,
        })
        
        if (result.success) {
          summary.accountsImported++
        } else {
          summary.errors.push(`Failed to import account "${account.name}": ${result.error}`)
        }
      }

      // Import income sources
      for (const incomeSource of validIncomeSources) {
        const result = await incomeSourceService.create({
          name: incomeSource.name,
          monthlyAmount: incomeSource.monthlyAmount,
          isActive: incomeSource.isActive,
        })
        
        if (result.success) {
          summary.incomeSourcesImported++
        } else {
          summary.errors.push(`Failed to import income source "${incomeSource.name}": ${result.error}`)
        }
      }

      // Import spending categories
      for (const category of validSpendingCategories) {
        const result = await spendingCategoryService.create({
          name: category.name,
          budgetedAmount: category.budgetedAmount,
          actualAmount: category.actualAmount,
          color: category.color,
          isActive: category.isActive,
        })
        
        if (result.success) {
          summary.spendingCategoriesImported++
        } else {
          summary.errors.push(`Failed to import spending category "${category.name}": ${result.error}`)
        }
      }

      // Import projections
      for (const projection of validProjections) {
        const result = await financialProjectionService.saveProjections(projection)
        
        if (result.success) {
          summary.projectionsImported++
        } else {
          summary.errors.push(`Failed to import projections for account "${projection.accountId}": ${result.error}`)
        }
      }

      return {
        success: true,
        data: summary
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Import data from uploaded file
   */
  async importFromFile(file: File, options: {
    clearExisting?: boolean
    validateOnly?: boolean
  } = {}): Promise<ServiceResult<ImportSummary>> {
    try {
      // Validate file type
      if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
        return {
          success: false,
          error: 'Invalid file type. Please select a JSON file.'
        }
      }

      // Read file content
      const fileContent = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = (e) => resolve(e.target?.result as string)
        reader.onerror = () => reject(new Error('Failed to read file'))
        reader.readAsText(file)
      })

      return await this.importFromJson(fileContent, options)
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Clear all application data
   */
  async clearAllData(): Promise<ServiceResult<void>> {
    try {
      // Clear each storage key
      const clearResults = [
        localStorageManager.removeItem(STORAGE_KEYS.ACCOUNTS),
        localStorageManager.removeItem(STORAGE_KEYS.INCOME_SOURCES),
        localStorageManager.removeItem(STORAGE_KEYS.SPENDING_CATEGORIES),
        localStorageManager.removeItem(STORAGE_KEYS.PROJECTIONS),
      ]

      // Check for any failures
      const failures = clearResults.filter(result => !result.success)
      if (failures.length > 0) {
        return {
          success: false,
          error: `Failed to clear some data: ${failures.map(f => f.error).join(', ')}`
        }
      }

      return {
        success: true
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Get data storage summary
   */
  async getDataSummary(): Promise<ServiceResult<{
    totalAccounts: number
    totalIncomeSources: number
    totalSpendingCategories: number
    totalProjections: number
    storageUsed: string
    lastExportDate?: string
  }>> {
    try {
      const piggyBankAccountService = PiggyBankAccountService.getInstance()
      const incomeSourceService = IncomeSourceService.getInstance()
      const spendingCategoryService = SpendingCategoryService.getInstance()
      const financialProjectionService = FinancialProjectionService.getInstance()
      
      const accountsResult = await piggyBankAccountService.getAll()
      const incomeSourcesResult = await incomeSourceService.getAll()
      const spendingCategoriesResult = spendingCategoryService.getAll()
      const projectionsResult = await financialProjectionService.getAllProjections()

      const storageInfo = localStorageManager.getStorageInfo()

      return {
        success: true,
        data: {
          totalAccounts: accountsResult.success ? (accountsResult.data?.length || 0) : 0,
          totalIncomeSources: incomeSourcesResult.success ? (incomeSourcesResult.data?.length || 0) : 0,
          totalSpendingCategories: spendingCategoriesResult.success ? (spendingCategoriesResult.data?.length || 0) : 0,
          totalProjections: projectionsResult.success ? (projectionsResult.data?.length || 0) : 0,
          storageUsed: storageInfo.success ? `${storageInfo.data?.used || 0} bytes` : 'Unknown',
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

// Export singleton instance for convenience
export const dataPortabilityService = DataPortabilityService.getInstance()
