import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
  LocalStorageManager,
  STORAGE_KEYS,
  CURRENT_SCHEMA_VERSION,
} from '../../src/services/LocalStorageManager.service'

// Create a more reliable localStorage mock
const createMockLocalStorage = () => {
  let store: Record<string, string> = {}

  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key]
    }),
    clear: vi.fn(() => {
      store = {}
    }),
    key: vi.fn((index: number) => {
      const keys = Object.keys(store)
      return keys[index] || null
    }),
    get length() {
      return Object.keys(store).length
    },
    // Helper methods for testing
    __getStore: () => store,
    __setStore: (newStore: Record<string, string>) => {
      store = newStore
    },
  }
}

let mockLocalStorage: ReturnType<typeof createMockLocalStorage>

describe('LocalStorageManager', () => {
  let manager: LocalStorageManager

  beforeEach(() => {
    // Create fresh mock for each test
    mockLocalStorage = createMockLocalStorage()
    
    // Set up global localStorage mock
    Object.defineProperty(global, 'localStorage', {
      value: mockLocalStorage,
      writable: true,
      configurable: true,
    })
    
    // Clear mocks
    vi.clearAllMocks()
    
    // Reset singleton instance to get fresh state with new mock
    LocalStorageManager.resetInstance()
    
    // Get fresh instance
    manager = LocalStorageManager.getInstance()
    
    // Clear mocks again after instance creation to avoid tracking constructor calls
    vi.clearAllMocks()
  })

  afterEach(() => {
    LocalStorageManager.resetInstance()
  })

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      const instance1 = LocalStorageManager.getInstance()
      const instance2 = LocalStorageManager.getInstance()
      
      expect(instance1).toBe(instance2)
      // Note: localStorageManager is created at module load time, 
      // so it may be a different instance in test environment
      expect(instance1).toBeInstanceOf(LocalStorageManager)
    })
  })

  describe('Storage Availability', () => {
    it('should detect when localStorage is available', () => {
      expect(manager.isStorageAvailable()).toBe(true)
    })

    it('should handle localStorage unavailability', () => {
      // Mock localStorage to throw error
      const originalSetItem = mockLocalStorage.setItem
      mockLocalStorage.setItem.mockImplementation(() => {
        throw new Error('Storage not available')
      })

      // Reset and create new instance to trigger availability check
      LocalStorageManager.resetInstance()
      const newManager = LocalStorageManager.getInstance()
      expect(newManager.isStorageAvailable()).toBe(false)

      // Restore original implementation and reset for other tests
      mockLocalStorage.setItem = originalSetItem
      LocalStorageManager.resetInstance()
    })
  })

  describe('Basic Storage Operations', () => {
    describe('setItem', () => {
      it('should store simple values', () => {
        const result = manager.setItem('test-key', 'test-value')
        
        expect(result.success).toBe(true)
        expect(mockLocalStorage.setItem).toHaveBeenCalledWith('test-key', '"test-value"')
      })

      it('should store complex objects', () => {
        const testObject = { id: 1, name: 'Test', active: true }
        const result = manager.setItem('test-object', testObject)
        
        expect(result.success).toBe(true)
        expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
          'test-object',
          JSON.stringify(testObject)
        )
      })

      it('should store arrays', () => {
        const testArray = [1, 2, 3, 'test']
        const result = manager.setItem('test-array', testArray)
        
        expect(result.success).toBe(true)
        expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
          'test-array',
          JSON.stringify(testArray)
        )
      })

      it('should handle storage errors', () => {
        mockLocalStorage.setItem.mockImplementation(() => {
          throw new Error('Storage quota exceeded')
        })

        const result = manager.setItem('test-key', 'test-value')
        
        expect(result.success).toBe(false)
        expect(result.error).toBe('Storage quota exceeded')
      })

      it('should handle localStorage unavailability', () => {
        // Create manager with unavailable localStorage
        const newManager = new (LocalStorageManager as any)()
        newManager.isAvailable = false

        const result = newManager.setItem('test-key', 'test-value')
        
        expect(result.success).toBe(false)
        expect(result.error).toBe('localStorage is not available')
      })
    })

    describe('getItem', () => {
      it('should retrieve stored values', () => {
        const testValue = 'test-value'
        mockLocalStorage.__setStore({ 'test-key': JSON.stringify(testValue) })

        const result = manager.getItem<string>('test-key')
        
        expect(result.success).toBe(true)
        expect(result.data).toBe(testValue)
      })

      it('should retrieve complex objects', () => {
        const testObject = { id: 1, name: 'Test', active: true }
        mockLocalStorage.__setStore({ 'test-object': JSON.stringify(testObject) })

        const result = manager.getItem<typeof testObject>('test-object')
        
        expect(result.success).toBe(true)
        expect(result.data).toEqual(testObject)
      })

      it('should return undefined for non-existent keys', () => {
        const result = manager.getItem<string>('non-existent-key')
        
        expect(result.success).toBe(true)
        expect(result.data).toBeUndefined()
      })

      it('should handle JSON parsing errors', () => {
        mockLocalStorage.__setStore({ 'invalid-json': 'invalid json data' })

        const result = manager.getItem<string>('invalid-json')
        
        expect(result.success).toBe(false)
        expect(result.error).toContain('Failed to parse stored data')
      })

      it('should handle localStorage unavailability', () => {
        const newManager = new (LocalStorageManager as any)()
        newManager.isAvailable = false

        const result = newManager.getItem('test-key')
        
        expect(result.success).toBe(false)
        expect(result.error).toBe('localStorage is not available')
      })
    })

    describe('removeItem', () => {
      it('should remove items from storage', () => {
        mockLocalStorage.__setStore({ 'test-key': 'test-value' })

        const result = manager.removeItem('test-key')
        
        expect(result.success).toBe(true)
        expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('test-key')
      })

      it('should handle removal errors', () => {
        mockLocalStorage.removeItem.mockImplementation(() => {
          throw new Error('Remove failed')
        })

        const result = manager.removeItem('test-key')
        
        expect(result.success).toBe(false)
        expect(result.error).toBe('Remove failed')
      })

      it('should handle localStorage unavailability', () => {
        const newManager = new (LocalStorageManager as any)()
        newManager.isAvailable = false

        const result = newManager.removeItem('test-key')
        
        expect(result.success).toBe(false)
        expect(result.error).toBe('localStorage is not available')
      })
    })

    describe('clear', () => {
      it('should clear all storage', () => {
        mockLocalStorage.__setStore({ 'key1': 'value1', 'key2': 'value2' })

        const result = manager.clear()
        
        expect(result.success).toBe(true)
        expect(mockLocalStorage.clear).toHaveBeenCalled()
      })

      it('should handle clear errors', () => {
        mockLocalStorage.clear.mockImplementation(() => {
          throw new Error('Clear failed')
        })

        const result = manager.clear()
        
        expect(result.success).toBe(false)
        expect(result.error).toBe('Clear failed')
      })

      it('should handle localStorage unavailability', () => {
        const newManager = new (LocalStorageManager as any)()
        newManager.isAvailable = false

        const result = newManager.clear()
        
        expect(result.success).toBe(false)
        expect(result.error).toBe('localStorage is not available')
      })
    })
  })

  describe('Advanced Operations', () => {
    describe('getAllKeys', () => {
      it('should return all keys', () => {
        mockLocalStorage.__setStore({ 
          'key1': 'value1', 
          'key2': 'value2', 
          'piggy-bank:accounts': '[]' 
        })

        const result = manager.getAllKeys()
        
        expect(result.success).toBe(true)
        expect(result.data).toEqual(['key1', 'key2', 'piggy-bank:accounts'])
      })

      it('should return empty array when no keys exist', () => {
        const result = manager.getAllKeys()
        
        expect(result.success).toBe(true)
        expect(result.data).toEqual([])
      })

      it('should handle errors', () => {
        // Set up storage with some data to trigger the loop
        mockLocalStorage.__setStore({ 'test': 'value' })
        
        mockLocalStorage.key.mockImplementation(() => {
          throw new Error('Key access failed')
        })

        const result = manager.getAllKeys()
        
        expect(result.success).toBe(false)
        expect(result.error).toBe('Key access failed')
      })
    })

    describe('getStorageInfo', () => {
      it('should return storage usage information', () => {
        mockLocalStorage.__setStore({ 
          'key1': 'value1', // 4 + 6 = 10 bytes (value1 = 6 chars)
          'key2': 'longer-value-here' // 4 + 17 = 21 bytes (longer-value-here = 17 chars)
        })

        const result = manager.getStorageInfo()
        
        expect(result.success).toBe(true)
        expect(result.data).toHaveProperty('used')
        expect(result.data).toHaveProperty('available')
        expect(result.data).toHaveProperty('total')
        expect(result.data!.used).toBe(31) // 10 + 21 = 31 bytes
        expect(result.data!.total).toBe(5 * 1024 * 1024) // 5MB
        expect(result.data!.available).toBe(result.data!.total - result.data!.used)
      })

      it('should handle errors', () => {
        // Set up storage with some data to trigger the loop
        mockLocalStorage.__setStore({ 'test': 'value' })
        
        mockLocalStorage.key.mockImplementation(() => {
          throw new Error('Storage info failed')
        })

        const result = manager.getStorageInfo()
        
        expect(result.success).toBe(false)
        expect(result.error).toBe('Storage info failed')
      })
    })
  })

  describe('Schema Version Management', () => {
    describe('initializeSchemaVersion', () => {
      it('should set initial schema version when none exists', () => {
        const result = manager.initializeSchemaVersion()
        
        expect(result.success).toBe(true)
        expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
          STORAGE_KEYS.SCHEMA_VERSION,
          JSON.stringify(CURRENT_SCHEMA_VERSION)
        )
      })

      it('should not overwrite existing schema version', () => {
        mockLocalStorage.__setStore({ 
          [STORAGE_KEYS.SCHEMA_VERSION]: JSON.stringify('0.9.0') 
        })

        const result = manager.initializeSchemaVersion()
        
        expect(result.success).toBe(true)
        // Should not call setItem again
        expect(mockLocalStorage.setItem).not.toHaveBeenCalled()
      })

      it('should handle get errors', () => {
        mockLocalStorage.getItem.mockImplementation(() => {
          throw new Error('Get failed')
        })

        const result = manager.initializeSchemaVersion()
        
        expect(result.success).toBe(false)
        expect(result.error).toBe('Failed to parse stored data: Get failed')
      })
    })

    describe('getSchemaVersion', () => {
      it('should return current schema version', () => {
        mockLocalStorage.__setStore({ 
          [STORAGE_KEYS.SCHEMA_VERSION]: JSON.stringify('1.0.0') 
        })

        const result = manager.getSchemaVersion()
        
        expect(result.success).toBe(true)
        expect(result.data).toBe('1.0.0')
      })
    })

    describe('updateSchemaVersion', () => {
      it('should update schema version', () => {
        const result = manager.updateSchemaVersion('1.1.0')
        
        expect(result.success).toBe(true)
        expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
          STORAGE_KEYS.SCHEMA_VERSION,
          JSON.stringify('1.1.0')
        )
      })
    })
  })

  describe('Piggy Bank Data Management', () => {
    beforeEach(() => {
      mockLocalStorage.__setStore({
        [STORAGE_KEYS.ACCOUNTS]: JSON.stringify([]),
        [STORAGE_KEYS.INCOME_SOURCES]: JSON.stringify([]),
        [STORAGE_KEYS.SPENDING_CATEGORIES]: JSON.stringify([]),
        [STORAGE_KEYS.SCHEMA_VERSION]: JSON.stringify('1.0.0'),
        'other-key': 'other-value'
      })
    })

    describe('getPiggyBankKeys', () => {
      it('should return only piggy-bank keys', () => {
        const result = manager.getPiggyBankKeys()
        
        expect(result.success).toBe(true)
        expect(result.data).toEqual([
          STORAGE_KEYS.ACCOUNTS,
          STORAGE_KEYS.INCOME_SOURCES,
          STORAGE_KEYS.SPENDING_CATEGORIES,
          STORAGE_KEYS.SCHEMA_VERSION
        ])
      })

      it('should return empty array when no piggy-bank keys exist', () => {
        mockLocalStorage.__setStore({ 'other-key': 'other-value' })

        const result = manager.getPiggyBankKeys()
        
        expect(result.success).toBe(true)
        expect(result.data).toEqual([])
      })
    })

    describe('exportAllData', () => {
      it('should export all piggy-bank data', () => {
        const result = manager.exportAllData()
        
        expect(result.success).toBe(true)
        expect(result.data).toEqual({
          [STORAGE_KEYS.ACCOUNTS]: [],
          [STORAGE_KEYS.INCOME_SOURCES]: [],
          [STORAGE_KEYS.SPENDING_CATEGORIES]: [],
          [STORAGE_KEYS.SCHEMA_VERSION]: '1.0.0'
        })
      })

      it('should handle get keys error', () => {
        mockLocalStorage.key.mockImplementation(() => {
          throw new Error('Keys failed')
        })

        const result = manager.exportAllData()
        
        expect(result.success).toBe(false)
        expect(result.error).toBe('Keys failed')
      })
    })

    describe('importAllData', () => {
      it('should import valid piggy-bank data', () => {
        const importData = {
          [STORAGE_KEYS.ACCOUNTS]: [{ id: '1', name: 'Test Account' }],
          [STORAGE_KEYS.INCOME_SOURCES]: [{ id: '2', name: 'Test Income' }]
        }

        const result = manager.importAllData(importData)
        
        expect(result.success).toBe(true)
        expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
          STORAGE_KEYS.ACCOUNTS,
          JSON.stringify(importData[STORAGE_KEYS.ACCOUNTS])
        )
        expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
          STORAGE_KEYS.INCOME_SOURCES,
          JSON.stringify(importData[STORAGE_KEYS.INCOME_SOURCES])
        )
      })

      it('should reject data with invalid keys', () => {
        const importData = {
          'invalid-key': 'some-value',
          [STORAGE_KEYS.ACCOUNTS]: []
        }

        const result = manager.importAllData(importData)
        
        expect(result.success).toBe(false)
        expect(result.error).toContain('Invalid key: invalid-key')
      })

      it('should handle localStorage unavailability', () => {
        const newManager = new (LocalStorageManager as any)()
        newManager.isAvailable = false

        const result = newManager.importAllData({})
        
        expect(result.success).toBe(false)
        expect(result.error).toBe('localStorage is not available')
      })

      it('should handle set errors', () => {
        mockLocalStorage.setItem.mockImplementation(() => {
          throw new Error('Set failed')
        })

        const importData = { [STORAGE_KEYS.ACCOUNTS]: [] }
        const result = manager.importAllData(importData)
        
        expect(result.success).toBe(false)
        expect(result.error).toBe('Set failed')
      })
    })

    describe('clearPiggyBankData', () => {
      it('should clear all piggy-bank data', () => {
        const result = manager.clearPiggyBankData()
        
        expect(result.success).toBe(true)
        expect(mockLocalStorage.removeItem).toHaveBeenCalledWith(STORAGE_KEYS.ACCOUNTS)
        expect(mockLocalStorage.removeItem).toHaveBeenCalledWith(STORAGE_KEYS.INCOME_SOURCES)
        expect(mockLocalStorage.removeItem).toHaveBeenCalledWith(STORAGE_KEYS.SPENDING_CATEGORIES)
        expect(mockLocalStorage.removeItem).toHaveBeenCalledWith(STORAGE_KEYS.SCHEMA_VERSION)
      })

      it('should handle remove errors', () => {
        mockLocalStorage.removeItem.mockImplementation(() => {
          throw new Error('Remove failed')
        })

        const result = manager.clearPiggyBankData()
        
        expect(result.success).toBe(false)
        expect(result.error).toBe('Remove failed')
      })
    })
  })

  describe('Storage Constants', () => {
    it('should have correct storage keys', () => {
      expect(STORAGE_KEYS.ACCOUNTS).toBe('piggy-bank:accounts')
      expect(STORAGE_KEYS.INCOME_SOURCES).toBe('piggy-bank:income-sources')
      expect(STORAGE_KEYS.SPENDING_CATEGORIES).toBe('piggy-bank:spending-categories')
      expect(STORAGE_KEYS.SCHEMA_VERSION).toBe('piggy-bank:schema-version')
    })

    it('should have current schema version', () => {
      expect(CURRENT_SCHEMA_VERSION).toBe('1.0.0')
    })
  })

  describe('Error Handling Edge Cases', () => {
    it('should handle generic Error objects', () => {
      mockLocalStorage.setItem.mockImplementation(() => {
        throw new Error('Generic error')
      })

      const result = manager.setItem('test', 'value')
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Generic error')
    })

    it('should handle non-Error thrown objects', () => {
      mockLocalStorage.setItem.mockImplementation(() => {
        throw 'String error'
      })

      const result = manager.setItem('test', 'value')
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Failed to store data')
    })

    it('should handle undefined/null thrown objects', () => {
      mockLocalStorage.setItem.mockImplementation(() => {
        throw null
      })

      const result = manager.setItem('test', 'value')
      
      expect(result.success).toBe(false)
      expect(result.error).toBe('Failed to store data')
    })
  })
})
