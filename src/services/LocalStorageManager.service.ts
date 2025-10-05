/**
 * LocalStorageManager - Core service for managing localStorage operations
 * 
 * This service provides a centralized way to interact with localStorage
 * with built-in error handling, validation, and type safety.
 */

export interface StorageResult<T> {
  success: boolean
  data?: T
  error?: string
}

export interface StorageKeys {
  ACCOUNTS: 'piggy-bank:accounts'
  INCOME_SOURCES: 'piggy-bank:income-sources'
  SPENDING_CATEGORIES: 'piggy-bank:spending-categories'
  PROJECTIONS: 'piggy-bank:projections'
  SCHEMA_VERSION: 'piggy-bank:schema-version'
}

export const STORAGE_KEYS: StorageKeys = {
  ACCOUNTS: 'piggy-bank:accounts',
  INCOME_SOURCES: 'piggy-bank:income-sources',
  SPENDING_CATEGORIES: 'piggy-bank:spending-categories',
  PROJECTIONS: 'piggy-bank:projections',
  SCHEMA_VERSION: 'piggy-bank:schema-version',
} as const

export const CURRENT_SCHEMA_VERSION = '1.0.0'

export class LocalStorageManager {
  private static instance: LocalStorageManager
  private isAvailable: boolean

  private constructor() {
    this.isAvailable = this.checkAvailability()
  }

  /**
   * Get singleton instance of LocalStorageManager
   */
  static getInstance(): LocalStorageManager {
    if (!LocalStorageManager.instance) {
      LocalStorageManager.instance = new LocalStorageManager()
    }
    return LocalStorageManager.instance
  }

  /**
   * Reset singleton instance (for testing purposes only)
   */
  static resetInstance(): void {
    LocalStorageManager.instance = undefined as any
  }

  /**
   * Check if localStorage is available
   */
  private checkAvailability(): boolean {
    try {
      const testKey = '__localStorage_test__'
      localStorage.setItem(testKey, 'test')
      localStorage.removeItem(testKey)
      return true
    } catch {
      return false
    }
  }

  /**
   * Check if localStorage is available
   */
  isStorageAvailable(): boolean {
    return this.isAvailable
  }

  /**
   * Get item from localStorage with error handling
   */
  getItem<T>(key: string): StorageResult<T> {
    if (!this.isAvailable) {
      return {
        success: false,
        error: 'localStorage is not available'
      }
    }

    try {
      const item = localStorage.getItem(key)
      if (item === null) {
        return {
          success: true,
          data: undefined
        }
      }

      const parsedData = JSON.parse(item) as T
      return {
        success: true,
        data: parsedData
      }
    } catch (error) {
      return {
        success: false,
        error: `Failed to parse stored data: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }
  }

  /**
   * Set item in localStorage with error handling
   */
  setItem<T>(key: string, value: T): StorageResult<void> {
    if (!this.isAvailable) {
      return {
        success: false,
        error: 'localStorage is not available'
      }
    }

    try {
      const serializedValue = JSON.stringify(value)
      localStorage.setItem(key, serializedValue)
      return {
        success: true
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to store data'
      }
    }
  }

  /**
   * Remove item from localStorage
   */
  removeItem(key: string): StorageResult<void> {
    if (!this.isAvailable) {
      return {
        success: false,
        error: 'localStorage is not available'
      }
    }

    try {
      localStorage.removeItem(key)
      return {
        success: true
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to remove item'
      }
    }
  }

  /**
   * Clear all items from localStorage
   */
  clear(): StorageResult<void> {
    if (!this.isAvailable) {
      return {
        success: false,
        error: 'localStorage is not available'
      }
    }

    try {
      localStorage.clear()
      return {
        success: true
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to clear storage'
      }
    }
  }

  /**
   * Get all keys from localStorage
   */
  getAllKeys(): StorageResult<string[]> {
    if (!this.isAvailable) {
      return {
        success: false,
        error: 'localStorage is not available'
      }
    }

    try {
      const keys: string[] = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key) {
          keys.push(key)
        }
      }
      return {
        success: true,
        data: keys
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get keys'
      }
    }
  }

  /**
   * Get storage usage information
   */
  getStorageInfo(): StorageResult<{ used: number; available: number; total: number }> {
    if (!this.isAvailable) {
      return {
        success: false,
        error: 'localStorage is not available'
      }
    }

    try {
      let used = 0
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key) {
          const value = localStorage.getItem(key)
          if (value) {
            used += key.length + value.length
          }
        }
      }

      // Most browsers have a 5-10MB limit for localStorage
      // We'll estimate 5MB as a conservative default
      const total = 5 * 1024 * 1024 // 5MB in bytes
      const available = total - used

      return {
        success: true,
        data: {
          used,
          available,
          total
        }
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get storage info'
      }
    }
  }

  /**
   * Initialize schema version if not present
   */
  initializeSchemaVersion(): StorageResult<void> {
    const versionResult = this.getItem<string>(STORAGE_KEYS.SCHEMA_VERSION)
    
    if (!versionResult.success) {
      return {
        success: false,
        error: versionResult.error
      }
    }

    if (!versionResult.data) {
      return this.setItem(STORAGE_KEYS.SCHEMA_VERSION, CURRENT_SCHEMA_VERSION)
    }

    return { success: true }
  }

  /**
   * Get current schema version
   */
  getSchemaVersion(): StorageResult<string> {
    return this.getItem<string>(STORAGE_KEYS.SCHEMA_VERSION)
  }

  /**
   * Update schema version
   */
  updateSchemaVersion(version: string): StorageResult<void> {
    return this.setItem(STORAGE_KEYS.SCHEMA_VERSION, version)
  }

  /**
   * Get all piggy-bank related keys
   */
  getPiggyBankKeys(): StorageResult<string[]> {
    const allKeysResult = this.getAllKeys()
    
    if (!allKeysResult.success || !allKeysResult.data) {
      return allKeysResult
    }

    const piggyBankKeys = allKeysResult.data.filter(key => key.startsWith('piggy-bank:'))
    
    return {
      success: true,
      data: piggyBankKeys
    }
  }

  /**
   * Export all piggy-bank data
   */
  exportAllData(): StorageResult<Record<string, unknown>> {
    const keysResult = this.getPiggyBankKeys()
    
    if (!keysResult.success || !keysResult.data) {
      return {
        success: false,
        error: keysResult.error || 'Failed to get piggy-bank keys'
      }
    }

    try {
      const exportData: Record<string, unknown> = {}
      
      for (const key of keysResult.data) {
        const itemResult = this.getItem<unknown>(key)
        if (itemResult.success && itemResult.data !== undefined) {
          exportData[key] = itemResult.data
        }
      }

      return {
        success: true,
        data: exportData
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to export data'
      }
    }
  }

  /**
   * Import all piggy-bank data
   */
  importAllData(data: Record<string, unknown>): StorageResult<void> {
    if (!this.isAvailable) {
      return {
        success: false,
        error: 'localStorage is not available'
      }
    }

    try {
      // Validate that all keys are piggy-bank keys
      for (const key of Object.keys(data)) {
        if (!key.startsWith('piggy-bank:')) {
          return {
            success: false,
            error: `Invalid key: ${key}. All keys must start with 'piggy-bank:'`
          }
        }
      }

      // Import all data
      for (const [key, value] of Object.entries(data)) {
        const setResult = this.setItem(key, value)
        if (!setResult.success) {
          return setResult
        }
      }

      return {
        success: true
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to import data'
      }
    }
  }

  /**
   * Clear all piggy-bank data
   */
  clearPiggyBankData(): StorageResult<void> {
    const keysResult = this.getPiggyBankKeys()
    
    if (!keysResult.success || !keysResult.data) {
      return {
        success: false,
        error: keysResult.error || 'Failed to get piggy-bank keys'
      }
    }

    try {
      for (const key of keysResult.data) {
        const removeResult = this.removeItem(key)
        if (!removeResult.success) {
          return removeResult
        }
      }

      return {
        success: true
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to clear piggy-bank data'
      }
    }
  }
}

// Create and export the singleton instance
export const localStorageManager = LocalStorageManager.getInstance()
