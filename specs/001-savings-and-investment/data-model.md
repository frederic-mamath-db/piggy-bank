# Data Model: Financial Tracking Dashboard

## Core Entities

### PiggyBankAccount
```typescript
interface PiggyBankAccount {
  id: string;                    // UUID for unique identification
  name: string;                  // User-defined account name
  accountType: string;           // User-defined account type
  currentBalance: number;        // Current balance in currency
  monthlyContribution: number;   // Monthly contribution amount
  annualGrowthRate: number;      // Annual percentage rate (e.g., 0.05 for 5%)
  createdAt: Date;              // Account creation timestamp
  updatedAt: Date;              // Last modification timestamp
}
```

**Validation Rules**:
- `id`: Required, UUID format
- `name`: Required, 1-100 characters
- `accountType`: Required, 1-50 characters
- `currentBalance`: Required, >= 0
- `monthlyContribution`: Required, can be negative for withdrawals
- `annualGrowthRate`: Required, >= -1.0 (minimum -100%)
- Dates: ISO 8601 format

**State Transitions**:
- Created → Active (default state)
- Active → Archived (soft delete)
- Balance updates through manual edits or projection calculations

### IncomeSource
```typescript
interface IncomeSource {
  id: string;                    // UUID for unique identification
  name: string;                  // Income source name (e.g., "Salary", "Freelance")
  monthlyAmount: number;         // Monthly income amount
  isActive: boolean;             // Whether this income source is currently active
  createdAt: Date;              // Creation timestamp
  updatedAt: Date;              // Last modification timestamp
}
```

**Validation Rules**:
- `id`: Required, UUID format
- `name`: Required, 1-100 characters
- `monthlyAmount`: Required, > 0
- `isActive`: Required, boolean

### SpendingCategory
```typescript
interface SpendingCategory {
  id: string;                    // UUID for unique identification
  name: string;                  // Category name (e.g., "Housing", "Food", "Entertainment")
  budgetedAmount: number;        // Monthly budgeted amount
  actualAmount: number;          // Actual monthly spending (optional, for tracking)
  color: string;                 // Hex color for Sankey chart visualization
  isActive: boolean;             // Whether this category is currently used
  createdAt: Date;              // Creation timestamp
  updatedAt: Date;              // Last modification timestamp
}
```

**Validation Rules**:
- `id`: Required, UUID format
- `name`: Required, 1-100 characters
- `budgetedAmount`: Required, >= 0
- `actualAmount`: Optional, >= 0 when provided
- `color`: Required, valid hex color format
- `isActive`: Required, boolean

### FinancialProjection
```typescript
interface FinancialProjection {
  accountId: string;             // Reference to PiggyBankAccount.id
  projectionDate: Date;          // Date of the projection
  projectedBalance: number;      // Calculated balance at projection date
  contributionsToDate: number;   // Total contributions up to projection date
  growthToDate: number;          // Total growth/interest earned to date
}
```

**Calculation Logic**:
- Monthly compounding: `FV = PV × (1 + r/12)^n + PMT × [((1 + r/12)^n - 1) / (r/12)]`
- Where: PV = present value, r = annual rate, n = number of months, PMT = monthly payment

### BudgetAllocation
```typescript
interface BudgetAllocation {
  totalMonthlyIncome: number;           // Sum of all active income sources
  totalAllocatedSavings: number;        // Sum of all positive monthly contributions
  totalBudgetedSpending: number;        // Sum of all spending category budgets
  remainingIncome: number;              // Income - savings - spending
  lastCalculated: Date;                 // When allocation was last calculated
}
```

## Relationships

### Data Dependencies
- `FinancialProjection` → `PiggyBankAccount` (one-to-many)
- `BudgetAllocation` references all `IncomeSource` and `SpendingCategory` entities
- Sankey chart visualization connects `IncomeSource` → `BudgetAllocation` → `SpendingCategory`

### LocalStorage Keys
- `piggy-bank:accounts` → Array<PiggyBankAccount>
- `piggy-bank:income-sources` → Array<IncomeSource>
- `piggy-bank:spending-categories` → Array<SpendingCategory>
- `piggy-bank:schema-version` → string (current: "1.0.0")

## Schema Evolution Strategy
- Version field tracks schema changes
- Migration functions handle data upgrades
- Zod schemas validate both current and legacy formats during import
