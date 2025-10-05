/**
 * IncomeSource Service - Manages income sources with localStorage persistence
 * 
 * This service provides CRUD operations for income sources using the LocalStorageManager
 * with built-in validation using Zod schemas.
 */

import { localStorageManager, STORAGE_KEYS } from './LocalStorageManager.service'
import {
  IncomeSourceSchema,
  IncomeSourceCreateSchema,
  IncomeSourceUpdateSchema,
  type IncomeSource,
  type IncomeSourceCreate,
  type IncomeSourceUpdate,
} from '../schemas/IncomeSource.schema'

export interface ServiceResult<T> {
  success: boolean
  data?: T
  error?: string
}

export class IncomeSourceService {
  private static instance: IncomeSourceService
  private readonly storageKey = STORAGE_KEYS.INCOME_SOURCES

  private constructor() {}

  /**
   * Get singleton instance
   */
  static getInstance(): IncomeSourceService {
    if (!IncomeSourceService.instance) {
      IncomeSourceService.instance = new IncomeSourceService()
    }
    return IncomeSourceService.instance
  }

  /**
   * Reset singleton instance (for testing purposes only)
   */
  static resetInstance(): void {
    IncomeSourceService.instance = undefined as any
  }

  /**
   * Create a new income source
   */
  async create(data: IncomeSourceCreate): Promise<ServiceResult<IncomeSource>> {
    try {
      // Validate input data
      const validationResult = IncomeSourceCreateSchema.safeParse(data)
      if (!validationResult.success) {
        return {
          success: false,
          error: `Validation failed: ${validationResult.error.issues
            .map((issue: any) => `${issue.path.join('.')}: ${issue.message}`)
            .join(', ')}`
        }
      }

      // Generate new income source
      const newIncomeSource: IncomeSource = {
        id: crypto.randomUUID(),
        name: validationResult.data.name,
        monthlyAmount: validationResult.data.monthlyAmount,
        isActive: validationResult.data.isActive ?? true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      // Get existing income sources
      const existingResult = await this.getAll()
      if (!existingResult.success) {
        return {
          success: false,
          error: existingResult.error
        }
      }

      const incomeSources = existingResult.data || []

      // Check for duplicate names
      if (incomeSources.some(source => source.name === newIncomeSource.name)) {
        return {
          success: false,
          error: `Income source with name "${newIncomeSource.name}" already exists`
        }
      }

      // Add new income source
      incomeSources.push(newIncomeSource)

      // Save to storage
      const saveResult = localStorageManager.setItem(this.storageKey, incomeSources)
      if (!saveResult.success) {
        return {
          success: false,
          error: `Failed to save income source: ${saveResult.error}`
        }
      }

      return {
        success: true,
        data: newIncomeSource
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Get all income sources
   */
  async getAll(): Promise<ServiceResult<IncomeSource[]>> {
    try {
      const result = localStorageManager.getItem<IncomeSource[]>(this.storageKey)
      
      if (!result.success) {
        return {
          success: false,
          error: `Failed to retrieve income sources: ${result.error}`
        }
      }

      const incomeSources = result.data || []

      // Validate each income source against schema
      const validatedSources: IncomeSource[] = []
      for (const source of incomeSources) {
        const validationResult = IncomeSourceSchema.safeParse(source)
        if (validationResult.success) {
          validatedSources.push(validationResult.data)
        } else {
          console.warn(`Invalid income source data found and skipped:`, source, validationResult.error)
        }
      }

      return {
        success: true,
        data: validatedSources
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Get active income sources only
   */
  async getActive(): Promise<ServiceResult<IncomeSource[]>> {
    try {
      const allResult = await this.getAll()
      if (!allResult.success) {
        return {
          success: false,
          error: allResult.error
        }
      }

      const activeSources = allResult.data?.filter(source => source.isActive) || []

      return {
        success: true,
        data: activeSources
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Get income source by ID
   */
  async getById(id: string): Promise<ServiceResult<IncomeSource | null>> {
    try {
      const allResult = await this.getAll()
      if (!allResult.success) {
        return {
          success: false,
          error: allResult.error
        }
      }

      const source = allResult.data?.find(src => src.id === id) || null

      return {
        success: true,
        data: source
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Update an existing income source
   */
  async update(id: string, data: Partial<IncomeSourceUpdate>): Promise<ServiceResult<IncomeSource>> {
    try {
      // Prepare update data with id and updatedAt
      const updateData = {
        ...data,
        id,
        updatedAt: new Date(),
      }

      // Validate input data
      const validationResult = IncomeSourceUpdateSchema.safeParse(updateData)
      if (!validationResult.success) {
        return {
          success: false,
          error: `Validation failed: ${validationResult.error.issues
            .map((issue: any) => `${issue.path.join('.')}: ${issue.message}`)
            .join(', ')}`
        }
      }

      // Get all income sources
      const allResult = await this.getAll()
      if (!allResult.success) {
        return {
          success: false,
          error: allResult.error
        }
      }

      const incomeSources = allResult.data || []
      const sourceIndex = incomeSources.findIndex(src => src.id === id)

      if (sourceIndex === -1) {
        return {
          success: false,
          error: `Income source with ID "${id}" not found`
        }
      }

      // Check for duplicate names if name is being changed
      if (data.name && data.name !== incomeSources[sourceIndex].name) {
        if (incomeSources.some(source => source.id !== id && source.name === data.name)) {
          return {
            success: false,
            error: `Income source with name "${data.name}" already exists`
          }
        }
      }

      // Update income source
      const updatedSource: IncomeSource = {
        ...incomeSources[sourceIndex],
        ...validationResult.data,
        updatedAt: new Date(),
      }

      incomeSources[sourceIndex] = updatedSource

      // Save to storage
      const saveResult = localStorageManager.setItem(this.storageKey, incomeSources)
      if (!saveResult.success) {
        return {
          success: false,
          error: `Failed to save updated income source: ${saveResult.error}`
        }
      }

      return {
        success: true,
        data: updatedSource
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Delete an income source
   */
  async delete(id: string): Promise<ServiceResult<void>> {
    try {
      // Get all income sources
      const allResult = await this.getAll()
      if (!allResult.success) {
        return {
          success: false,
          error: allResult.error
        }
      }

      const incomeSources = allResult.data || []
      const sourceIndex = incomeSources.findIndex(src => src.id === id)

      if (sourceIndex === -1) {
        return {
          success: false,
          error: `Income source with ID "${id}" not found`
        }
      }

      // Remove income source
      incomeSources.splice(sourceIndex, 1)

      // Save to storage
      const saveResult = localStorageManager.setItem(this.storageKey, incomeSources)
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
   * Toggle active status of an income source
   */
  async toggleActive(id: string): Promise<ServiceResult<IncomeSource>> {
    try {
      const sourceResult = await this.getById(id)
      if (!sourceResult.success) {
        return {
          success: false,
          error: sourceResult.error
        }
      }

      if (!sourceResult.data) {
        return {
          success: false,
          error: `Income source with ID "${id}" not found`
        }
      }

      return await this.update(id, { isActive: !sourceResult.data.isActive })
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Get income sources summary statistics
   */
  async getSummary(): Promise<ServiceResult<{
    totalSources: number
    activeSources: number
    inactiveSources: number
    totalMonthlyIncome: number
    activeMonthlyIncome: number
  }>> {
    try {
      const allResult = await this.getAll()
      if (!allResult.success) {
        return {
          success: false,
          error: allResult.error
        }
      }

      const sources = allResult.data || []
      const activeSources = sources.filter(src => src.isActive)
      const inactiveSources = sources.filter(src => !src.isActive)

      const summary = {
        totalSources: sources.length,
        activeSources: activeSources.length,
        inactiveSources: inactiveSources.length,
        totalMonthlyIncome: sources.reduce((sum, src) => sum + src.monthlyAmount, 0),
        activeMonthlyIncome: activeSources.reduce((sum, src) => sum + src.monthlyAmount, 0),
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
export const incomeSourceService = IncomeSourceService.getInstance()
