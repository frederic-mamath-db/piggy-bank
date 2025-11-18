import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
  IncomeSourceService,
} from '../../src/services/IncomeSource.service'
import { localStorageManager } from '../../src/services/LocalStorageManager.service'
import type { IncomeSource, IncomeSourceCreate } from '../../src/schemas/IncomeSource.schema'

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

describe('IncomeSourceService', () => {
  let service: IncomeSourceService

  const mockIncomeSource: IncomeSource = {
    id: '123e4567-e89b-42d3-a456-426614174000',
    name: 'Salary',
    monthlyAmount: 5000,
    isActive: true,
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-01T00:00:00.000Z'),
  }

  const mockCreateData: IncomeSourceCreate = {
    name: 'Freelance Work',
    monthlyAmount: 1500,
    isActive: true,
  }

  beforeEach(() => {
    // Reset service singleton
    IncomeSourceService.resetInstance()
    service = IncomeSourceService.getInstance()
    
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
    IncomeSourceService.resetInstance()
  })

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      const instance1 = IncomeSourceService.getInstance()
      const instance2 = IncomeSourceService.getInstance()
      
      expect(instance1).toBe(instance2)
      expect(instance1).toBeInstanceOf(IncomeSourceService)
    })
  })

  describe('create', () => {
    it('should create a new income source with valid data', async () => {
      const result = await service.create(mockCreateData)
      
      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data!.name).toBe(mockCreateData.name)
      expect(result.data!.monthlyAmount).toBe(mockCreateData.monthlyAmount)
      expect(result.data!.isActive).toBe(mockCreateData.isActive)
      expect(result.data!.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
      expect(result.data!.createdAt).toBeInstanceOf(Date)
      expect(result.data!.updatedAt).toBeInstanceOf(Date)
      
      expect(mockLocalStorageManager.setItem).toHaveBeenCalledWith('piggy-bank:income-sources', [result.data])
    })

    it('should create income source with default isActive=true when not specified', async () => {
      const createDataWithoutActive = {
        name: 'Side Business',
        monthlyAmount: 800,
      }

      const result = await service.create(createDataWithoutActive)
      
      expect(result.success).toBe(true)
      expect(result.data!.isActive).toBe(true)
    })

    it('should reject invalid input data', async () => {
      const invalidData = {
        name: '', // Invalid: empty name
        monthlyAmount: 1500,
        isActive: true,
      }

      const result = await service.create(invalidData as IncomeSourceCreate)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Validation failed')
      expect(result.error).toContain('name')
    })

    it('should reject negative monthly amount', async () => {
      const invalidData = {
        name: 'Test Source',
        monthlyAmount: -100, // Invalid: negative amount
        isActive: true,
      }

      const result = await service.create(invalidData)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Validation failed')
      expect(result.error).toContain('monthlyAmount')
    })

    it('should reject zero monthly amount', async () => {
      const invalidData = {
        name: 'Test Source',
        monthlyAmount: 0, // Invalid: zero amount
        isActive: true,
      }

      const result = await service.create(invalidData)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Validation failed')
      expect(result.error).toContain('monthlyAmount')
    })

    it('should reject duplicate income source names', async () => {
      // Set up existing income sources
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockIncomeSource],
      })

      const duplicateNameData = {
        ...mockCreateData,
        name: mockIncomeSource.name, // Same name as existing source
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
      expect(result.error).toContain('Failed to save income source')
    })

    it('should handle errors when getting existing sources', async () => {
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
    it('should return all income sources', async () => {
      const sources = [mockIncomeSource]
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: sources,
      })

      const result = await service.getAll()
      
      expect(result.success).toBe(true)
      expect(result.data).toEqual(sources)
      expect(mockLocalStorageManager.getItem).toHaveBeenCalledWith('piggy-bank:income-sources')
    })

    it('should return empty array when no sources exist', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: null,
      })

      const result = await service.getAll()
      
      expect(result.success).toBe(true)
      expect(result.data).toEqual([])
    })

    it('should filter out invalid source data', async () => {
      const sources = [
        mockIncomeSource,
        { id: 'invalid', name: 'Invalid Source' }, // Invalid schema
      ]
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: sources,
      })

      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

      const result = await service.getAll()
      
      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(1)
      expect(result.data).toEqual([mockIncomeSource])
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Invalid income source data found and skipped:'),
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
      expect(result.error).toContain('Failed to retrieve income sources')
    })
  })

  describe('getActive', () => {
    it('should return only active income sources', async () => {
      const sources = [
        mockIncomeSource, // active
        { ...mockIncomeSource, id: '12345678-2222-4222-a222-222222222222', name: 'Inactive Source', isActive: false },
      ]
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: sources,
      })

      const result = await service.getActive()
      
      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(1)
      expect(result.data![0].isActive).toBe(true)
      expect(result.data![0].name).toBe(mockIncomeSource.name)
    })

    it('should return empty array when no active sources exist', async () => {
      const sources = [
        { ...mockIncomeSource, isActive: false },
      ]
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: sources,
      })

      const result = await service.getActive()
      
      expect(result.success).toBe(true)
      expect(result.data).toEqual([])
    })

    it('should handle errors from getAll', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: false,
        error: 'Storage error',
      })

      const result = await service.getActive()
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Storage error')
    })
  })

  describe('getById', () => {
    it('should return income source by id', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockIncomeSource],
      })

      const result = await service.getById(mockIncomeSource.id)
      
      expect(result.success).toBe(true)
      expect(result.data).toEqual(mockIncomeSource)
    })

    it('should return null for non-existent id', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockIncomeSource],
      })

      const result = await service.getById('12345678-1111-4111-a111-111111111111')
      
      expect(result.success).toBe(true)
      expect(result.data).toBeNull()
    })

    it('should handle errors from getAll', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: false,
        error: 'Storage error',
      })

      const result = await service.getById(mockIncomeSource.id)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Storage error')
    })
  })

  describe('update', () => {
    it('should update existing income source', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockIncomeSource],
      })

      const updateData = { monthlyAmount: 6000 }
      const result = await service.update(mockIncomeSource.id, updateData)
      
      expect(result.success).toBe(true)
      expect(result.data!.monthlyAmount).toBe(6000)
      expect(result.data!.updatedAt).toBeInstanceOf(Date)
      expect(mockLocalStorageManager.setItem).toHaveBeenCalled()
    })

    it('should reject invalid update data', async () => {
      const invalidData = { monthlyAmount: -100 } // Invalid: negative amount

      const result = await service.update(mockIncomeSource.id, invalidData)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Validation failed')
    })

    it('should return error for non-existent source', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [],
      })

      const result = await service.update('12345678-1111-4111-a111-111111111111', { monthlyAmount: 1000 })
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('not found')
    })

    it('should reject duplicate names', async () => {
      const source2 = { ...mockIncomeSource, id: '12345678-2222-4222-a222-222222222222', name: 'Different Source' }
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockIncomeSource, source2],
      })

      const result = await service.update(source2.id, { name: mockIncomeSource.name })
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('already exists')
    })

    it('should allow keeping the same name', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockIncomeSource],
      })

      const result = await service.update(mockIncomeSource.id, { name: mockIncomeSource.name })
      
      expect(result.success).toBe(true)
    })

    it('should handle storage errors during update', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockIncomeSource],
      })
      mockLocalStorageManager.setItem.mockReturnValue({
        success: false,
        error: 'Storage full',
      })

      const result = await service.update(mockIncomeSource.id, { monthlyAmount: 6000 })
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Failed to save updated income source')
    })
  })

  describe('delete', () => {
    it('should delete existing income source', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockIncomeSource],
      })

      const result = await service.delete(mockIncomeSource.id)
      
      expect(result.success).toBe(true)
      expect(mockLocalStorageManager.setItem).toHaveBeenCalledWith('piggy-bank:income-sources', [])
    })

    it('should return error for non-existent source', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [],
      })

      const result = await service.delete('12345678-1111-4111-a111-111111111111')
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('not found')
    })

    it('should handle storage errors during deletion', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockIncomeSource],
      })
      mockLocalStorageManager.setItem.mockReturnValue({
        success: false,
        error: 'Storage error',
      })

      const result = await service.delete(mockIncomeSource.id)
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('Failed to save after deletion')
    })
  })

  describe('toggleActive', () => {
    it('should toggle active status from true to false', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [mockIncomeSource], // isActive: true
      })

      const result = await service.toggleActive(mockIncomeSource.id)
      
      expect(result.success).toBe(true)
      expect(result.data!.isActive).toBe(false)
    })

    it('should toggle active status from false to true', async () => {
      const inactiveSource = { ...mockIncomeSource, isActive: false }
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [inactiveSource],
      })

      const result = await service.toggleActive(mockIncomeSource.id)
      
      expect(result.success).toBe(true)
      expect(result.data!.isActive).toBe(true)
    })

    it('should handle non-existent source', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [],
      })

      const result = await service.toggleActive('12345678-1111-4111-a111-111111111111')
      
      expect(result.success).toBe(false)
      expect(result.error).toContain('not found')
    })
  })

  describe('getSummary', () => {
    it('should return income sources summary', async () => {
      const sources = [
        mockIncomeSource, // active, 5000
        { ...mockIncomeSource, id: '12345678-2222-4222-a222-222222222222', name: 'Source 2', monthlyAmount: 3000, isActive: false }, // inactive, 3000
        { ...mockIncomeSource, id: '12345678-3333-4333-a333-333333333333', name: 'Source 3', monthlyAmount: 2000, isActive: true }, // active, 2000
      ]
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: sources,
      })

      const result = await service.getSummary()
      
      expect(result.success).toBe(true)
      expect(result.data!.totalSources).toBe(3)
      expect(result.data!.activeSources).toBe(2)
      expect(result.data!.inactiveSources).toBe(1)
      expect(result.data!.totalMonthlyIncome).toBe(10000) // 5000 + 3000 + 2000
      expect(result.data!.activeMonthlyIncome).toBe(7000) // 5000 + 2000
    })

    it('should handle empty sources list', async () => {
      mockLocalStorageManager.getItem.mockReturnValue({
        success: true,
        data: [],
      })

      const result = await service.getSummary()
      
      expect(result.success).toBe(true)
      expect(result.data!.totalSources).toBe(0)
      expect(result.data!.activeSources).toBe(0)
      expect(result.data!.inactiveSources).toBe(0)
      expect(result.data!.totalMonthlyIncome).toBe(0)
      expect(result.data!.activeMonthlyIncome).toBe(0)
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
