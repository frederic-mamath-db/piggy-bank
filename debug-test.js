import { describe, it, expect, beforeEach, vi } from 'vitest'
import { SpendingCategoryService } from './src/services/SpendingCategory.service.js'
import { localStorageManager } from './src/services/LocalStorageManager.service.js'

// Mock LocalStorageManager module
vi.mock('./src/services/LocalStorageManager.service.js', () => ({
  localStorageManager: {
    getItem: vi.fn(),
    setItem: vi.fn(),
  },
  STORAGE_KEYS: {
    SPENDING_CATEGORIES: 'piggy-bank:spending-categories',
  },
}))

const mockLocalStorageManager = vi.mocked(localStorageManager)

describe('Debug Test', () => {
  it('should check mocking works', async () => {
    mockLocalStorageManager.getItem.mockResolvedValue({ success: true, data: [] })
    
    const result = localStorageManager.getItem('test')
    console.log('Mock result:', await result)
    
    expect(mockLocalStorageManager.getItem).toHaveBeenCalled()
  })
})
