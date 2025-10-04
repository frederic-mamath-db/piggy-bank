/**
 * PiggyBankAccount Service - Manages financial accounts with localStorage persistence
 * 
 * This service provides CRUD operations for financial accounts (savings, investment, etc.)
 * using the LocalStorageManager with built-in validation using Zod schemas.
 */

import { localStorageManager, STORAGE_KEYS } from './LocalStorageManager.service'
import {
  PiggyBankAccountSchema,
  PiggyBankAccountCreateSchema,
  PiggyBankAccountUpdateSchema,
  type PiggyBankAccount,
  type PiggyBankAccountCreate,
  type PiggyBankAccountUpdate,
} from '../schemas/PiggyBankAccount.schema'

export interface ServiceResult<T> {
  success: boolean
  data?: T
  error?: string
}

export class PiggyBankAccountService {
  private static instance: PiggyBankAccountService
  private readonly storageKey = STORAGE_KEYS.ACCOUNTS

  private constructor() {}

  /**
   * Get singleton instance
   */
  static getInstance(): PiggyBankAccountService {
    if (!PiggyBankAccountService.instance) {
      PiggyBankAccountService.instance = new PiggyBankAccountService()
    }
    return PiggyBankAccountService.instance
  }

  /**
   * Reset singleton instance (for testing purposes only)
   */
  static resetInstance(): void {
    PiggyBankAccountService.instance = undefined as any
  }

  /**
   * Create a new financial account
   */
  async create(data: PiggyBankAccountCreate): Promise<ServiceResult<PiggyBankAccount>> {
    try {
      // Validate input data
      const validationResult = PiggyBankAccountCreateSchema.safeParse(data)
      if (!validationResult.success) {
        return {
          success: false,
          error: `Validation failed: ${validationResult.error.issues
            .map((issue: any) => `${issue.path.join('.')}: ${issue.message}`)
            .join(', ')}`
        }
      }

      // Generate new account
      const newAccount: PiggyBankAccount = {
        id: crypto.randomUUID(),
        name: validationResult.data.name,
        accountType: validationResult.data.accountType,
        currentBalance: validationResult.data.currentBalance,
        monthlyContribution: validationResult.data.monthlyContribution,
        annualGrowthRate: validationResult.data.annualGrowthRate,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      // Get existing accounts
      const existingAccountsResult = await this.getAll()
      if (!existingAccountsResult.success) {
        return {
          success: false,
          error: existingAccountsResult.error
        }
      }

      const accounts = existingAccountsResult.data || []

      // Check for duplicate names
      if (accounts.some(account => account.name === newAccount.name)) {
        return {
          success: false,
          error: `Account with name "${newAccount.name}" already exists`
        }
      }

      // Add new account
      accounts.push(newAccount)

      // Save to storage
      const saveResult = localStorageManager.setItem(this.storageKey, accounts)
      if (!saveResult.success) {
        return {
          success: false,
          error: `Failed to save account: ${saveResult.error}`
        }
      }

      return {
        success: true,
        data: newAccount
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Get all piggy bank accounts
   */
  async getAll(): Promise<ServiceResult<PiggyBankAccount[]>> {
    try {
      const result = localStorageManager.getItem<PiggyBankAccount[]>(this.storageKey)
      
      if (!result.success) {
        return {
          success: false,
          error: `Failed to retrieve accounts: ${result.error}`
        }
      }

      const accounts = result.data || []

      // Validate each account against schema
      const validatedAccounts: PiggyBankAccount[] = []
      for (const account of accounts) {
        const validationResult = PiggyBankAccountSchema.safeParse(account)
        if (validationResult.success) {
          validatedAccounts.push(validationResult.data)
        } else {
          console.warn(`Invalid account data found and skipped:`, account, validationResult.error)
        }
      }

      return {
        success: true,
        data: validatedAccounts
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Get account by ID
   */
  async getById(id: string): Promise<ServiceResult<PiggyBankAccount | null>> {
    try {
      const allAccountsResult = await this.getAll()
      if (!allAccountsResult.success) {
        return {
          success: false,
          error: allAccountsResult.error
        }
      }

      const account = allAccountsResult.data?.find(acc => acc.id === id) || null

      return {
        success: true,
        data: account
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Update an existing account
   */
  async update(id: string, data: Partial<PiggyBankAccountUpdate>): Promise<ServiceResult<PiggyBankAccount>> {
    try {
      // Prepare update data with id and updatedAt
      const updateData = {
        ...data,
        id,
        updatedAt: new Date(),
      }

      // Validate input data
      const validationResult = PiggyBankAccountUpdateSchema.safeParse(updateData)
      if (!validationResult.success) {
        return {
          success: false,
          error: `Validation failed: ${validationResult.error.issues
            .map((issue: any) => `${issue.path.join('.')}: ${issue.message}`)
            .join(', ')}`
        }
      }

      // Get all accounts
      const allAccountsResult = await this.getAll()
      if (!allAccountsResult.success) {
        return {
          success: false,
          error: allAccountsResult.error
        }
      }

      const accounts = allAccountsResult.data || []
      const accountIndex = accounts.findIndex(acc => acc.id === id)

      if (accountIndex === -1) {
        return {
          success: false,
          error: `Account with ID "${id}" not found`
        }
      }

      // Check for duplicate names if name is being changed
      if (data.name && data.name !== accounts[accountIndex].name) {
        if (accounts.some(account => account.id !== id && account.name === data.name)) {
          return {
            success: false,
            error: `Account with name "${data.name}" already exists`
          }
        }
      }

      // Update account
      const updatedAccount: PiggyBankAccount = {
        ...accounts[accountIndex],
        ...validationResult.data,
        updatedAt: new Date(),
      }

      accounts[accountIndex] = updatedAccount

      // Save to storage
      const saveResult = localStorageManager.setItem(this.storageKey, accounts)
      if (!saveResult.success) {
        return {
          success: false,
          error: `Failed to save updated account: ${saveResult.error}`
        }
      }

      return {
        success: true,
        data: updatedAccount
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Delete an account
   */
  async delete(id: string): Promise<ServiceResult<void>> {
    try {
      // Get all accounts
      const allAccountsResult = await this.getAll()
      if (!allAccountsResult.success) {
        return {
          success: false,
          error: allAccountsResult.error
        }
      }

      const accounts = allAccountsResult.data || []
      const accountIndex = accounts.findIndex(acc => acc.id === id)

      if (accountIndex === -1) {
        return {
          success: false,
          error: `Account with ID "${id}" not found`
        }
      }

      // Remove account
      accounts.splice(accountIndex, 1)

      // Save to storage
      const saveResult = localStorageManager.setItem(this.storageKey, accounts)
      if (!saveResult.success) {
        return {
          success: false,
          error: `Failed to save after deletion: ${saveResult.error}`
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
   * Add amount to account balance
   */
  async addAmount(id: string, amount: number): Promise<ServiceResult<PiggyBankAccount>> {
    try {
      if (amount <= 0) {
        return {
          success: false,
          error: 'Amount must be positive'
        }
      }

      const accountResult = await this.getById(id)
      if (!accountResult.success) {
        return {
          success: false,
          error: accountResult.error
        }
      }

      if (!accountResult.data) {
        return {
          success: false,
          error: `Account with ID "${id}" not found`
        }
      }

      const newCurrentBalance = accountResult.data.currentBalance + amount

      return await this.update(id, { currentBalance: newCurrentBalance })
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Subtract amount from account balance
   */
  async subtractAmount(id: string, amount: number): Promise<ServiceResult<PiggyBankAccount>> {
    try {
      if (amount <= 0) {
        return {
          success: false,
          error: 'Amount must be positive'
        }
      }

      const accountResult = await this.getById(id)
      if (!accountResult.success) {
        return {
          success: false,
          error: accountResult.error
        }
      }

      if (!accountResult.data) {
        return {
          success: false,
          error: `Account with ID "${id}" not found`
        }
      }

      const newCurrentBalance = Math.max(0, accountResult.data.currentBalance - amount)

      return await this.update(id, { currentBalance: newCurrentBalance })
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Get accounts summary statistics
   */
  async getSummary(): Promise<ServiceResult<{
    totalAccounts: number
    totalCurrentBalance: number
    totalMonthlyContributions: number
    averageGrowthRate: number
  }>> {
    try {
      const allAccountsResult = await this.getAll()
      if (!allAccountsResult.success) {
        return {
          success: false,
          error: allAccountsResult.error
        }
      }

      const accounts = allAccountsResult.data || []

      const summary = {
        totalAccounts: accounts.length,
        totalCurrentBalance: accounts.reduce((sum, acc) => sum + acc.currentBalance, 0),
        totalMonthlyContributions: accounts.reduce((sum, acc) => sum + acc.monthlyContribution, 0),
        averageGrowthRate: accounts.length > 0 
          ? accounts.reduce((sum, acc) => sum + acc.annualGrowthRate, 0) / accounts.length
          : 0,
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
}

// Create and export the singleton instance
export const piggyBankAccountService = PiggyBankAccountService.getInstance()
