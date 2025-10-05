# Tasks: Personal Financial Tracking & Projection Dashboard

**Input**: Design documents from `/specs/001-savings-and-investment/`
**Prerequisites**: plan.md (required), research.md, data-model.md, quickstart.md

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **React + Vite app**: `src/`, `tests/` at repository root
- **Components**: `src/components/` and `src/features/[feature]/components/`
- **Services**: `src/services/` with `*.service.ts` naming convention
- **Schemas**: Zod validation schemas in `src/schemas/`
- **Storage**: localStorage utilities in `src/storage/`
- **Theme**: Material UI theme files in `src/theme/`

## Phase 3.1: Project Setup & Environment
- [X] T001 Install Node.js, npm, and nvm in development environment
- [X] T002 Create React + Vite project with TypeScript template
- [X] T003 Install core dependencies: React 18+, Material UI v5+, Zod for validation
- [X] T004 [P] Configure TypeScript strict mode in tsconfig.json
- [X] T005 [P] Configure ESLint and Prettier for code quality
- [X] T006 [P] Set up Vitest testing framework with React Testing Library
- [X] T007 Create basic project folder structure per implementation plan
- [X] T008 [P] Create simple "Hello World" page with Material UI theme integration

## Phase 3.2: Foundation & Schemas (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These schemas and tests MUST be written and MUST PASS before ANY implementation**
- [X] T009 [P] Create PiggyBankAccount Zod schema in src/schemas/PiggyBankAccount.schema.ts
- [X] T010 [P] Create IncomeSource Zod schema in src/schemas/IncomeSource.schema.ts
- [X] T011 [P] Create SpendingCategory Zod schema in src/schemas/SpendingCategory.schema.ts
- [X] T012 [P] Create FinancialProjection Zod schema in src/schemas/FinancialProjection.schema.ts
- [X] T013 [P] Unit tests for all Zod schemas in tests/schemas/
- [X] T014 [P] Create Material UI theme configuration in src/theme/index.ts
- [X] T015 Material UI theme provider setup in src/App.tsx

## Phase 3.3: Service Layer (ONLY after schemas are complete)
**100% Unit Test Coverage Required for ALL Service Functions**
- [X] T016 [P] LocalStorageManager service in src/services/LocalStorageManager.service.ts
- [X] T017 [P] PiggyBankAccount service in src/services/PiggyBankAccount.service.ts
- [X] T018 [P] IncomeSource service in src/services/IncomeSource.service.ts
- [X] T019 [P] SpendingCategory service in src/services/SpendingCategory.service.ts
- [X] T020 FinancialProjection service with compound interest calculations in src/services/FinancialProjection.service.ts
- [🔄] T021 DataPortability service for JSON import/export in src/services/DataPortability.service.ts (Implementation complete, tests need fixes)
- [X] T022 [P] Unit tests for LocalStorageManager service (100% coverage)
- [X] T023 [P] Unit tests for PiggyBankAccount service (100% coverage)
- [X] T024 [P] Unit tests for IncomeSource service (100% coverage)
- [X] T025 [P] Unit tests for SpendingCategory service (100% coverage)
- [X] T026 [P] Unit tests for FinancialProjection service (100% coverage)
- [X] T027 [P] Unit tests for DataPortability service (100% coverage)

## Phase 3.4: Core Components (Mobile-First) with Storybook
- [X] T028 Install and configure Storybook for React with Material UI support
- [X] T029 [P] PiggyBankCard component (mobile-first) in src/components/PiggyBankCard.tsx
- [X] T030 [P] PiggyBankForm component for create/edit in src/components/PiggyBankForm.tsx
- [X] T031 [P] IncomeSourceCard component in src/components/IncomeSourceCard.tsx
- [X] T032 [P] SpendingCategoryCard component in src/components/SpendingCategoryCard.tsx
- [X] T033 ProjectionChart component for balance projections in src/components/ProjectionChart.tsx
- [X] T034 [P] Storybook story for PiggyBankCard with multiple states and responsive views
- [X] T035 [P] Storybook story for PiggyBankForm with form validation scenarios
- [X] T036 [P] Storybook story for IncomeSourceCard with various data states
- [X] T037 [P] Storybook story for SpendingCategoryCard with budget variance scenarios
- [X] T038 [P] Storybook story for ProjectionChart with different projection data

## Phase 3.5: Main Dashboard & Features
- [ ] T039 Dashboard page component in src/features/dashboard/Dashboard.tsx
- [ ] T040 AccountsManagement feature in src/features/accounts/AccountsManagement.tsx
- [ ] T041 ProjectionsView feature in src/features/projections/ProjectionsView.tsx
- [ ] T042 BudgetOverview feature in src/features/budget/BudgetOverview.tsx
- [ ] T043 [P] Custom hooks for account management in src/hooks/useAccounts.ts
- [ ] T044 [P] Custom hooks for projections in src/hooks/useProjections.ts
- [ ] T045 [P] Custom hooks for budget data in src/hooks/useBudget.ts

## Phase 3.6: Sankey Chart Visualization
- [ ] T046 Install and configure Recharts library
- [ ] T047 SankeyChart component for income/spending flow in src/components/SankeyChart.tsx
- [ ] T048 SankeyChart data transformation utilities
- [ ] T049 Integration of SankeyChart into BudgetOverview feature
- [ ] T050 [P] Storybook story for SankeyChart with mock data and interactive controls

## Phase 3.7: Data Import/Export Features
- [ ] T051 [P] ImportExportDialog component in src/components/ImportExportDialog.tsx
- [ ] T052 JSON file download functionality with proper naming
- [ ] T053 JSON file upload with validation and error handling
- [ ] T054 Data migration utilities for schema version changes
- [ ] T055 [P] Storybook story for ImportExportDialog with various states

## Phase 3.8: Mobile Responsiveness & Polish
- [ ] T056 [P] Responsive breakpoint testing for all components using Storybook viewport addon
- [ ] T057 [P] Mobile touch interaction optimization
- [ ] T058 [P] Desktop layout enhancements and multi-column layouts
- [ ] T059 [P] Accessibility audit and ARIA attributes implementation
- [ ] T060 [P] Performance optimization with React.memo, useMemo, useCallback
- [ ] T061 Error boundary implementation in src/components/ErrorBoundary.tsx
- [ ] T062 Loading states and skeleton components for better UX
- [ ] T063 [P] Bundle size analysis and optimization

## Dependencies
- Setup (T001-T008) before everything else
- Schemas (T009-T015) before services and components
- T009 blocks T016, T017 (services depend on schemas)
- T016 blocks T017-T021 (services depend on storage manager)
- Services (T016-T027) before components (T028-T037)
- Components before features (T038-T044)
- Core features before Sankey visualization (T045-T049)
- All core functionality before import/export (T050-T054)
- Polish and optimization last (T055-T062)

## Parallel Execution Examples
```
# Setup Phase - Run together:
Task: "Configure TypeScript strict mode in tsconfig.json"
Task: "Configure ESLint and Prettier for code quality"
Task: "Set up Vitest testing framework with React Testing Library"
Task: "Create simple Hello World page with Material UI theme integration"

# Schema Phase - All schemas can be created in parallel:
Task: "Create PiggyBankAccount Zod schema in src/schemas/PiggyBankAccount.schema.ts"
Task: "Create IncomeSource Zod schema in src/schemas/IncomeSource.schema.ts"
Task: "Create SpendingCategory Zod schema in src/schemas/SpendingCategory.schema.ts"
Task: "Create FinancialProjection Zod schema in src/schemas/FinancialProjection.schema.ts"

# Service Testing - All service tests can run in parallel:
Task: "Unit tests for LocalStorageManager service (100% coverage)"
Task: "Unit tests for PiggyBankAccount service (100% coverage)"
Task: "Unit tests for IncomeSource service (100% coverage)"
Task: "Unit tests for SpendingCategory service (100% coverage)"
```

## Notes
- [P] tasks = different files, no dependencies between them
- All service functions MUST have 100% unit test coverage with Vitest
- Mobile-first approach: design for mobile, enhance for desktop
- Follow constitutional principles: human-readable code, functional programming, TypeScript strict mode
- Material UI theme-first styling - no direct CSS classes
- All data stored in localStorage with Zod validation

## Validation Checklist
*GATE: Checked before marking complete*

- [ ] All entities have corresponding Zod schemas
- [ ] All services have 100% unit test coverage
- [ ] All components are mobile-first responsive
- [ ] All data operations include localStorage integration
- [ ] Export/import functionality implemented for all data
- [ ] No direct CSS styling (MUI theme only)
- [ ] All components are pure functions
- [ ] TypeScript strict mode compilation passes
- [ ] Compound interest calculations are mathematically accurate

---
*Based on Implementation Plan v1.0 - See plan.md for technical details*
