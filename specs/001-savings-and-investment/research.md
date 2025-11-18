# Research: Financial Tracking Dashboard

## Technical Decisions

### Decision: Sankey Chart Library
**Chosen**: Recharts with custom Sankey diagram components
**Rationale**: Recharts is React-native, TypeScript-friendly, and has good Material UI theme integration. Provides flexible Sankey diagram support with customizable styling.
**Alternatives considered**: D3.js (too complex), Chart.js (limited Sankey support), Victory (less mature Sankey support)

### Decision: Financial Calculations
**Chosen**: Custom JavaScript functions with monthly compounding
**Rationale**: Simple compound interest formula: FV = PV × (1 + r/12)^(n×12) + PMT × [((1 + r/12)^(n×12) - 1) / (r/12)]
**Alternatives considered**: Financial libraries (overkill for basic compound interest)

### Decision: Mobile-First Breakpoints
**Chosen**: Material UI default breakpoints with mobile-first approach
**Rationale**: xs: 0px, sm: 600px, md: 900px, lg: 1200px, xl: 1536px
**Implementation**: All components designed for mobile, then enhanced for larger screens

### Decision: LocalStorage Structure
**Chosen**: Namespaced keys with versioned schema
**Rationale**: 
- `piggy-bank:accounts` - Array of account objects
- `piggy-bank:income-sources` - Array of income source objects  
- `piggy-bank:spending-categories` - Array of spending category objects
- `piggy-bank:schema-version` - Current data schema version
**Alternatives considered**: Single JSON blob (harder to manage), IndexedDB (overkill)

### Decision: Service Layer Architecture
**Chosen**: Component-specific service files (e.g., `PiggyBankAccount.service.ts`)
**Rationale**: Clear separation of concerns, easy to unit test, follows SRP principle
**Testing**: 100% coverage requirement with Vitest for all service functions

### Decision: Zod Schema Strategy
**Chosen**: Central schema definitions with runtime validation on all localStorage operations
**Rationale**: Type safety + runtime validation, easy schema evolution, import/export validation
**Implementation**: Schemas in `src/schemas/` directory, shared between components

## Best Practices Research

### TypeScript Strict Mode Configuration
- Enable all strict flags in tsconfig.json
- Use discriminated unions for complex state types
- Leverage Zod schema inference for TypeScript types

### Material UI Theme Integration
- Custom theme extending default MUI theme
- Consistent spacing using theme.spacing()
- Color palette following financial app conventions (green for positive, red for negative)
- Dark/light mode support

### Testing Strategy
- Component tests: React Testing Library
- Service tests: Vitest with 100% coverage
- Integration tests: User workflows with test data
- Accessibility tests: @testing-library/jest-dom

### Performance Optimization
- React.memo for expensive chart components
- useMemo for complex calculations
- useCallback for event handlers
- Code splitting for chart libraries
