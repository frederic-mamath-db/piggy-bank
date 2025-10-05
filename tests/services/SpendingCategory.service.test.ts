import { describe, it, expect, beforeEach, vi } from 'vitest'
import { SpendingCategoryService } from '../../src/services/SpendingCategory.service'
import { localStorageManager } from '../../src/services/LocalStorageManager.service'
import type { SpendingCategory, SpendingCategoryCreate, SpendingCategoryUpdate } from '../../src/schemas/SpendingCategory.schema'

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

describe('SpendingCategoryService', () => {
  let service: SpendingCategoryService

  beforeEach(() => {
    // Reset singleton instance
    SpendingCategoryService.resetInstance()
    
    // Get fresh instance
    service = SpendingCategoryService.getInstance()
    
    // Reset all mocks
    vi.clearAllMocks()
  })

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      const instance1 = SpendingCategoryService.getInstance()
      const instance2 = SpendingCategoryService.getInstance()
      expect(instance1).toBe(instance2)
    })
  })

  describe('create', () => {
    it('should create a new spending category with valid data', async () => {
      const createData: SpendingCategoryCreate = {
        name: 'Groceries',
        budgetedAmount: 500,
        actualAmount: 0,
        color: '#FF6B6B',
        isActive: true,
      }

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [] })
      mockLocalStorageManager.setItem.mockReturnValue({ success: true })

      const result = service.create(createData)

      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data!.name).toBe('Groceries')
      expect(result.data!.budgetedAmount).toBe(500)
      expect(result.data!.actualAmount).toBe(0)
      expect(result.data!.color).toBe('#FF6B6B')
      expect(result.data!.isActive).toBe(true)
      expect(result.data!.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
      expect(result.data!.createdAt).toBeInstanceOf(Date)
      expect(result.data!.updatedAt).toBeInstanceOf(Date)
      
      expect(mockLocalStorageManager.setItem).toHaveBeenCalledWith('piggy-bank:spending-categories', [result.data])
    })

    it('should create spending category with default isActive=true when not specified', async () => {
      const createDataWithoutActive = {
        name: 'Entertainment',
        budgetedAmount: 200,
        color: '#45B7D1',
        // isActive is intentionally omitted to test default behavior
      } as SpendingCategoryCreate

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [] })
      mockLocalStorageManager.setItem.mockReturnValue({ success: true })

      const result = service.create(createDataWithoutActive)
      
      expect(result.success).toBe(true)
      expect(result.data!.isActive).toBe(true)
    })

    it('should handle optional actualAmount field', async () => {
      const createDataWithoutActual = {
        name: 'Transportation',
        budgetedAmount: 300,
        color: '#96CEB4',
        isActive: true,
      }

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [] })
      mockLocalStorageManager.setItem.mockReturnValue({ success: true })

      const result = service.create(createDataWithoutActual)
      
      expect(result.success).toBe(true)
      expect(result.data!.actualAmount).toBeUndefined()
    })

    it('should reject invalid input data', async () => {
      const invalidData = {
        name: '', // Empty name
        budgetedAmount: 500,
        color: '#FF6B6B',
      }

      const result = service.create(invalidData as SpendingCategoryCreate)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Validation failed')
    })

    it('should reject negative budgeted amount', async () => {
      const invalidData = {
        name: 'Test Category',
        budgetedAmount: -100,
        color: '#FF6B6B',
      }

      const result = service.create(invalidData as SpendingCategoryCreate)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Validation failed')
    })

    it('should reject invalid color format', async () => {
      const invalidData = {
        name: 'Test Category',
        budgetedAmount: 500,
        color: 'red', // Invalid hex color
      }

      const result = service.create(invalidData as SpendingCategoryCreate)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Validation failed')
    })

    it('should reject duplicate spending category names', async () => {
      const existingCategory: SpendingCategory = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Groceries',
        budgetedAmount: 400,
        color: '#FF6B6B',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const createData: SpendingCategoryCreate = {
        name: 'Groceries', // Duplicate name
        budgetedAmount: 500,
        color: '#4ECDC4',
      }

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [existingCategory] })

      const result = service.create(createData)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('A spending category with this name already exists')
    })

    it('should handle case-insensitive duplicate names', async () => {
      const existingCategory: SpendingCategory = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'groceries',
        budgetedAmount: 400,
        color: '#FF6B6B',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const createData: SpendingCategoryCreate = {
        name: 'GROCERIES', // Different case
        budgetedAmount: 500,
        color: '#4ECDC4',
      }

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [existingCategory] })

      const result = service.create(createData)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('A spending category with this name already exists')
    })

    it('should handle storage errors during creation', async () => {
      const createData: SpendingCategoryCreate = {
        name: 'Test Category',
        budgetedAmount: 500,
        color: '#FF6B6B',
      }

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [] })
      mockLocalStorageManager.setItem.mockReturnValue({ success: false, error: 'Storage error' })

      const result = service.create(createData)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Storage error')
    })

    it('should handle errors when getting existing categories', async () => {
      const createData: SpendingCategoryCreate = {
        name: 'Test Category',
        budgetedAmount: 500,
        color: '#FF6B6B',
      }

      mockLocalStorageManager.getItem.mockReturnValue({ success: false, error: 'Get error' })

      const result = service.create(createData)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Get error')
    })
  })

  describe('getAll', () => {
    it('should return all spending categories', async () => {
      const mockCategories: SpendingCategory[] = [
        {
          id: '550e8400-e29b-41d4-a716-446655440000',
          name: 'Groceries',
          budgetedAmount: 500,
          actualAmount: 450,
          color: '#FF6B6B',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          name: 'Transportation',
          budgetedAmount: 300,
          color: '#4ECDC4',
          isActive: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ]

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: mockCategories })

      const result = service.getAll()
      
      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(2)
      expect(result.data![0].name).toBe('Groceries')
      expect(result.data![1].name).toBe('Transportation')
    })

    it('should return empty array when no categories exist', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: null })

      const result = service.getAll()
      
      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(0)
    })

    it('should filter out invalid category data', async () => {
      const mixedData = [
        {
          id: '550e8400-e29b-41d4-a716-446655440000',
          name: 'Valid Category',
          budgetedAmount: 500,
          color: '#FF6B6B',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'invalid-uuid',
          name: 'Invalid Category',
          budgetedAmount: 300,
          color: '#4ECDC4',
          isActive: true,
        },
        null,
        undefined,
        {
          name: 'Missing Required Fields',
        }
      ]

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: mixedData })

      const result = service.getAll()
      
      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(1)
      expect(result.data![0].name).toBe('Valid Category')
    })

    it('should handle storage errors', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ success: false, error: 'Storage error' })

      const result = service.getAll()
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Storage error')
    })
  })

  describe('getActive', () => {
    it('should return only active spending categories', async () => {
      const mockCategories: SpendingCategory[] = [
        {
          id: '550e8400-e29b-41d4-a716-446655440000',
          name: 'Active Category',
          budgetedAmount: 500,
          color: '#FF6B6B',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          name: 'Inactive Category',
          budgetedAmount: 300,
          color: '#4ECDC4',
          isActive: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ]

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: mockCategories })

      const result = service.getActive()
      
      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(1)
      expect(result.data![0].name).toBe('Active Category')
      expect(result.data![0].isActive).toBe(true)
    })

    it('should return empty array when no active categories exist', async () => {
      const mockCategories: SpendingCategory[] = [
        {
          id: '550e8400-e29b-41d4-a716-446655440000',
          name: 'Inactive Category',
          budgetedAmount: 500,
          color: '#FF6B6B',
          isActive: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ]

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: mockCategories })

      const result = service.getActive()
      
      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(0)
    })

    it('should handle errors from getAll', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ success: false, error: 'Storage error' })

      const result = service.getActive()
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Storage error')
    })
  })

  describe('getById', () => {
    it('should return spending category by id', async () => {
      const mockCategory: SpendingCategory = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Test Category',
        budgetedAmount: 500,
        color: '#FF6B6B',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [mockCategory] })

      const result = service.getById('550e8400-e29b-41d4-a716-446655440000')
      
      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data!.id).toBe('550e8400-e29b-41d4-a716-446655440000')
      expect(result.data!.name).toBe('Test Category')
    })

    it('should return null for non-existent id', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [] })

      const result = service.getById('non-existent-id')
      
      expect(result.success).toBe(true)
      expect(result.data).toBeNull()
    })

    it('should handle errors from getAll', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ success: false, error: 'Storage error' })

      const result = service.getById('some-id')
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Storage error')
    })
  })

  describe('update', () => {
    const existingCategory: SpendingCategory = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Original Category',
      budgetedAmount: 500,
      actualAmount: 450,
      color: '#FF6B6B',
      isActive: true,
      createdAt: new Date('2023-01-01'),
      updatedAt: new Date('2023-01-01'),
    }

    it('should update existing spending category', async () => {
      const updateData: SpendingCategoryUpdate = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Updated Category',
        budgetedAmount: 600,
        updatedAt: new Date(),
      }

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [existingCategory] })
      mockLocalStorageManager.setItem.mockReturnValue({ success: true })

      const result = service.update(updateData)
      
      expect(result.success).toBe(true)
      expect(result.data!.name).toBe('Updated Category')
      expect(result.data!.budgetedAmount).toBe(600)
      expect(result.data!.actualAmount).toBe(450) // Should preserve existing value
      expect(result.data!.updatedAt).toBeInstanceOf(Date)
      
      expect(mockLocalStorageManager.setItem).toHaveBeenCalledWith(
        'piggy-bank:spending-categories',
        [result.data]
      )
    })

    it('should reject invalid update data', async () => {
      const invalidUpdate = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        budgetedAmount: -100, // Invalid negative amount
        updatedAt: new Date(),
      }

      const result = service.update(invalidUpdate as SpendingCategoryUpdate)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Validation failed')
    })

    it('should return error for non-existent category', async () => {
      const updateData: SpendingCategoryUpdate = {
        id: '550e8400-e29b-41d4-a716-446655440999', // Valid UUID but non-existent
        name: 'Updated Category',     
        updatedAt: new Date(),
      }

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [] })

      const result = service.update(updateData)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Spending category not found')
    })

    it('should reject duplicate names', async () => {
      const anotherCategory: SpendingCategory = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Another Category',
        budgetedAmount: 300,
        color: '#4ECDC4',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const updateData: SpendingCategoryUpdate = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Another Category', // Duplicate name
        updatedAt: new Date(),
      }

      mockLocalStorageManager.getItem.mockReturnValue({ 
        success: true, 
        data: [existingCategory, anotherCategory] 
      })

      const result = service.update(updateData)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('A spending category with this name already exists')
    })

    it('should allow keeping the same name', async () => {
      const updateData: SpendingCategoryUpdate = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Original Category', // Same name
        budgetedAmount: 600,
        updatedAt: new Date(),
      }

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [existingCategory] })
      mockLocalStorageManager.setItem.mockReturnValue({ success: true })

      const result = service.update(updateData)
      
      expect(result.success).toBe(true)
      expect(result.data!.name).toBe('Original Category')
    })

    it('should handle storage errors during update', async () => {
      const updateData: SpendingCategoryUpdate = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Updated Category',
        updatedAt: new Date(),
      }

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [existingCategory] })
      mockLocalStorageManager.setItem.mockReturnValue({ success: false, error: 'Storage error' })

      const result = service.update(updateData)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Storage error')
    })
  })

  describe('delete', () => {
    const existingCategory: SpendingCategory = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Test Category',
      budgetedAmount: 500,
      color: '#FF6B6B',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    it('should delete existing spending category', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [existingCategory] })
      mockLocalStorageManager.setItem.mockReturnValue({ success: true })

      const result = service.delete('550e8400-e29b-41d4-a716-446655440000')
      
      expect(result.success).toBe(true)
      expect(result.data).toBe(true)
      
      expect(mockLocalStorageManager.setItem).toHaveBeenCalledWith('piggy-bank:spending-categories', [])
    })

    it('should return error for non-existent category', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [] })

      const result = service.delete('non-existent-id')
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Spending category not found')
    })

    it('should handle storage errors during deletion', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [existingCategory] })
      mockLocalStorageManager.setItem.mockReturnValue({ success: false, error: 'Storage error' })

      const result = service.delete('550e8400-e29b-41d4-a716-446655440000')
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Storage error')
    })
  })

  describe('toggleActive', () => {
    it('should toggle active status from true to false', async () => {
      const activeCategory: SpendingCategory = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Test Category',
        budgetedAmount: 500,
        color: '#FF6B6B',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [activeCategory] })
      mockLocalStorageManager.setItem.mockReturnValue({ success: true })

      const result = service.toggleActive('550e8400-e29b-41d4-a716-446655440000')
      
      expect(result.success).toBe(true)
      expect(result.data!.isActive).toBe(false)
    })

    it('should toggle active status from false to true', async () => {
      const inactiveCategory: SpendingCategory = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Test Category',
        budgetedAmount: 500,
        color: '#FF6B6B',
        isActive: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [inactiveCategory] })
      mockLocalStorageManager.setItem.mockReturnValue({ success: true })

      const result = service.toggleActive('550e8400-e29b-41d4-a716-446655440000')
      
      expect(result.success).toBe(true)
      expect(result.data!.isActive).toBe(true)
    })

    it('should handle non-existent category', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [] })

      const result = service.toggleActive('non-existent-id')
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Spending category not found')
    })
  })

  describe('updateActualAmount', () => {
    const existingCategory: SpendingCategory = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Test Category',
      budgetedAmount: 500,
      actualAmount: 200,
      color: '#FF6B6B',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    it('should update actual amount for existing category', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [existingCategory] })
      mockLocalStorageManager.setItem.mockReturnValue({ success: true })

      const result = service.updateActualAmount('550e8400-e29b-41d4-a716-446655440000', 350)
      
      expect(result.success).toBe(true)
      expect(result.data!.actualAmount).toBe(350)
    })

    it('should reject negative actual amounts', async () => {
      const result = service.updateActualAmount('550e8400-e29b-41d4-a716-446655440000', -100)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Actual amount must be 0 or greater')
    })

    it('should accept zero actual amount', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [existingCategory] })
      mockLocalStorageManager.setItem.mockReturnValue({ success: true })

      const result = service.updateActualAmount('550e8400-e29b-41d4-a716-446655440000', 0)
      
      expect(result.success).toBe(true)
      expect(result.data!.actualAmount).toBe(0)
    })
  })

  describe('getSummary', () => {
    it('should return spending categories summary', async () => {
      const mockCategories: SpendingCategory[] = [
        {
          id: '550e8400-e29b-41d4-a716-446655440000',
          name: 'Groceries',
          budgetedAmount: 500,
          actualAmount: 450,
          color: '#FF6B6B',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          name: 'Transportation',
          budgetedAmount: 300,
          actualAmount: 320,
          color: '#4ECDC4',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440002',
          name: 'Entertainment',
          budgetedAmount: 200,
          color: '#45B7D1',
          isActive: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ]

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: mockCategories })

      const result = service.getSummary()
      
      expect(result.success).toBe(true)
      expect(result.data!.totalCategories).toBe(3)
      expect(result.data!.activeCategories).toBe(2)
      expect(result.data!.totalBudgeted).toBe(1000) // 500 + 300 + 200
      expect(result.data!.totalActual).toBe(770) // 450 + 320 + 0
      expect(result.data!.budgetVariance).toBe(-230) // 770 - 1000 (under budget)
      expect(result.data!.categories).toHaveLength(3)
    })

    it('should handle empty categories list', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: [] })

      const result = service.getSummary()
      
      expect(result.success).toBe(true)
      expect(result.data!.totalCategories).toBe(0)
      expect(result.data!.activeCategories).toBe(0)
      expect(result.data!.totalBudgeted).toBe(0)
      expect(result.data!.totalActual).toBe(0)
      expect(result.data!.budgetVariance).toBe(0)
      expect(result.data!.categories).toHaveLength(0)
    })

    it('should handle categories without actualAmount', async () => {
      const mockCategories: SpendingCategory[] = [
        {
          id: '550e8400-e29b-41d4-a716-446655440000',
          name: 'Test Category',
          budgetedAmount: 500,
          color: '#FF6B6B',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ]

      mockLocalStorageManager.getItem.mockReturnValue({ success: true, data: mockCategories })

      const result = service.getSummary()
      
      expect(result.success).toBe(true)
      expect(result.data!.totalBudgeted).toBe(500)
      expect(result.data!.totalActual).toBe(0) // Should handle undefined actualAmount
      expect(result.data!.budgetVariance).toBe(-500)
    })

    it('should handle storage errors', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({ success: false, error: 'Storage error' })

      const result = service.getSummary()
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Storage error')
    })
  })

  describe('Error Handling', () => {
    it('should handle unexpected errors in create', async () => {
      const createData: SpendingCategoryCreate = {
        name: 'Test Category',
        budgetedAmount: 500,
        color: '#FF6B6B',
      }

      mockLocalStorageManager.getItem.mockImplementation(() => {
        throw new Error('Unexpected error')
      })

      const result = service.create(createData)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Unexpected error')
    })

    it('should handle non-Error objects thrown', async () => {
      const createData: SpendingCategoryCreate = {
        name: 'Test Category',
        budgetedAmount: 500,
        color: '#FF6B6B',
      }

      mockLocalStorageManager.getItem.mockImplementation(() => {
        throw 'String error'
      })

      const result = service.create(createData)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Unknown error occurred')
    })
  })
})
