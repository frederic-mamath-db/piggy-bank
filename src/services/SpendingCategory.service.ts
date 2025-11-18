import { localStorageManager, STORAGE_KEYS } from './LocalStorageManager.service'
import {
  SpendingCategoryCreateSchema,
  SpendingCategoryUpdateSchema,
  SpendingCategorySchema,
} from '../schemas/SpendingCategory.schema'
import type {
  SpendingCategory,
  SpendingCategoryCreate,
  SpendingCategoryUpdate,
} from '../schemas/SpendingCategory.schema'

export interface ServiceResult<T> {
  success: boolean
  data?: T
  error?: string
}

export interface SpendingCategorySummary {
  totalCategories: number
  activeCategories: number
  totalBudgeted: number
  totalActual: number
  budgetVariance: number
  categories: SpendingCategory[]
}

/**
 * Service for managing spending categories with full CRUD operations
 * Follows singleton pattern and integrates with LocalStorageManager
 */
export class SpendingCategoryService {
  private static instance: SpendingCategoryService

  private constructor() {}

  /**
   * Get singleton instance
   */
  static getInstance(): SpendingCategoryService {
    if (!SpendingCategoryService.instance) {
      SpendingCategoryService.instance = new SpendingCategoryService()
    }
    return SpendingCategoryService.instance
  }

  /**
   * Reset singleton instance (for testing purposes only)
   */
  static resetInstance(): void {
    SpendingCategoryService.instance = undefined as any
  }

  /**
   * Create a new spending category
   */
  create(data: SpendingCategoryCreate): ServiceResult<SpendingCategory> {
    try {
      // Validate input data
      const validationResult = SpendingCategoryCreateSchema.safeParse(data)
      if (!validationResult.success) {
        return {
          success: false,
          error: `Validation failed: ${validationResult.error.issues
            .map((issue: any) => `${issue.path.join('.')}: ${issue.message}`)
            .join(', ')}`
        }
      }

      // Generate new spending category
      const newSpendingCategory: SpendingCategory = {
        id: crypto.randomUUID(),
        name: validationResult.data.name,
        budgetedAmount: validationResult.data.budgetedAmount,
        actualAmount: validationResult.data.actualAmount,
        color: validationResult.data.color,
        isActive: validationResult.data.isActive ?? true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      // Get existing spending categories
      const existingResult = this.getAll()
      if (!existingResult.success) {
        return {
          success: false,
          error: existingResult.error
        }
      }

      const existingCategories = existingResult.data || []

      // Check for duplicate names
      if (existingCategories.some(category => 
        category.name.toLowerCase() === newSpendingCategory.name.toLowerCase()
      )) {
        return {
          success: false,
          error: 'A spending category with this name already exists'
        }
      }

      // Add to existing categories
      const updatedCategories = [...existingCategories, newSpendingCategory]

      // Store in LocalStorage
      const setResult = localStorageManager.setItem(STORAGE_KEYS.SPENDING_CATEGORIES, updatedCategories)
      if (!setResult.success) {
        return {
          success: false,
          error: setResult.error
        }
      }

      return {
        success: true,
        data: newSpendingCategory
      }

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Get all spending categories
   */
  getAll(): ServiceResult<SpendingCategory[]> {
    try {
      const result = localStorageManager.getItem<SpendingCategory[]>(STORAGE_KEYS.SPENDING_CATEGORIES)
      
      if (!result.success) {
        return {
          success: false,
          error: result.error
        }
      }

      const categories = result.data || []
      
      // Validate each category and filter out invalid ones
      const validCategories = categories.filter((category: any) => {
        const validation = SpendingCategorySchema.safeParse(category)
        return validation.success
      })

      return {
        success: true,
        data: validCategories
      }

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Get only active spending categories
   */
  getActive(): ServiceResult<SpendingCategory[]> {
    try {
      const allResult = this.getAll()
      if (!allResult.success) {
        return allResult
      }

      const activeCategories = (allResult.data || []).filter(category => category.isActive)

      return {
        success: true,
        data: activeCategories
      }

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Get spending category by ID
   */
  getById(id: string): ServiceResult<SpendingCategory | null> {
    try {
      const allResult = this.getAll()
      if (!allResult.success) {
        return {
          success: false,
          error: allResult.error
        }
      }

      const category = (allResult.data || []).find(cat => cat.id === id)

      return {
        success: true,
        data: category || null
      }

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Update an existing spending category
   */
  update(data: SpendingCategoryUpdate): ServiceResult<SpendingCategory> {
    try {
      // Validate input data
      const validationResult = SpendingCategoryUpdateSchema.safeParse(data)
      if (!validationResult.success) {
        return {
          success: false,
          error: `Validation failed: ${validationResult.error.issues
            .map((issue: any) => `${issue.path.join('.')}: ${issue.message}`)
            .join(', ')}`
        }
      }

      // Get all existing categories
      const allResult = this.getAll()
      if (!allResult.success) {
        return {
          success: false,
          error: allResult.error
        }
      }

      const categories = allResult.data || []
      const existingIndex = categories.findIndex(cat => cat.id === data.id)

      if (existingIndex === -1) {
        return {
          success: false,
          error: 'Spending category not found'
        }
      }

      const existingCategory = categories[existingIndex]

      // Check for duplicate names (excluding current category)
      if (data.name && data.name !== existingCategory.name) {
        if (categories.some(cat => 
          cat.id !== data.id && cat.name.toLowerCase() === data.name!.toLowerCase()
        )) {
          return {
            success: false,
            error: 'A spending category with this name already exists'
          }
        }
      }

      // Update the category
      const updatedCategory: SpendingCategory = {
        ...existingCategory,
        ...validationResult.data,
        updatedAt: new Date(),
      }

      // Replace in array
      categories[existingIndex] = updatedCategory

      // Store updated categories
      const setResult = localStorageManager.setItem(STORAGE_KEYS.SPENDING_CATEGORIES, categories)
      if (!setResult.success) {
        return {
          success: false,
          error: setResult.error
        }
      }

      return {
        success: true,
        data: updatedCategory
      }

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Delete a spending category
   */
  delete(id: string): ServiceResult<boolean> {
    try {
      // Get all existing categories
      const allResult = this.getAll()
      if (!allResult.success) {
        return {
          success: false,
          error: allResult.error
        }
      }

      const categories = allResult.data || []
      const existingIndex = categories.findIndex(cat => cat.id === id)

      if (existingIndex === -1) {
        return {
          success: false,
          error: 'Spending category not found'
        }
      }

      // Remove from array
      categories.splice(existingIndex, 1)

      // Store updated categories
      const setResult = localStorageManager.setItem(STORAGE_KEYS.SPENDING_CATEGORIES, categories)
      if (!setResult.success) {
        return {
          success: false,
          error: setResult.error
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
   * Toggle active status of a spending category
   */
  toggleActive(id: string): ServiceResult<SpendingCategory> {
    try {
      const categoryResult = this.getById(id)
      if (!categoryResult.success || !categoryResult.data) {
        return {
          success: false,
          error: 'Spending category not found'
        }
      }

      const updateResult = this.update({
        id: id,
        isActive: !categoryResult.data.isActive,
        updatedAt: new Date(),
      })

      return updateResult

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Update actual amount for a spending category
   */
  updateActualAmount(id: string, actualAmount: number): ServiceResult<SpendingCategory> {
    try {
      if (actualAmount < 0) {
        return {
          success: false,
          error: 'Actual amount must be 0 or greater'
        }
      }

      const updateResult = this.update({
        id: id,
        actualAmount: actualAmount,  
        updatedAt: new Date(),
      })

      return updateResult

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }

  /**
   * Get spending categories summary with budget variance analysis
   */
  getSummary(): ServiceResult<SpendingCategorySummary> {
    try {
      const allResult = this.getAll()
      if (!allResult.success) {
        return {
          success: false,
          error: allResult.error
        }
      }

      const categories = allResult.data || []
      const activeCategories = categories.filter(cat => cat.isActive)

      const totalBudgeted = categories.reduce((sum, cat) => sum + cat.budgetedAmount, 0)
      const totalActual = categories.reduce((sum, cat) => sum + (cat.actualAmount || 0), 0)
      const budgetVariance = totalActual - totalBudgeted

      const summary: SpendingCategorySummary = {
        totalCategories: categories.length,
        activeCategories: activeCategories.length,
        totalBudgeted,
        totalActual,
        budgetVariance,
        categories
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

// Export singleton instance for convenience
export const spendingCategoryService = SpendingCategoryService.getInstance()
