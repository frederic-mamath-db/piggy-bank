<!--
Sync Impact Report:
- Version change: 1.0.0 → 1.1.0
- Added principles: VI. Local Storage-First Data, VII. Data Portability & Validation
- Modified sections: Technology Stack (added Zod), Development Standards (added data handling)
- Templates requiring updates: ✅ updated templates/plan-template.md, templates/tasks-template.md
- Follow-up TODOs: None
-->

# Piggy Bank Constitution

## Core Principles

### I. Human-Readable Code (NON-NEGOTIABLE)
Code MUST prioritize human comprehension over clever optimization. Every function, component, and module MUST have clear, self-documenting names that express intent. Avoid abbreviations, acronyms, and cryptic variable names. Comments MUST explain "why" not "what" when the code is not immediately obvious.

**Rationale**: Maintainability and team collaboration depend on code that can be understood by any developer, including future team members and the original author months later.

### II. Functional Programming First
All components MUST be implemented as pure functions when possible. Side effects MUST be isolated and clearly marked. Use immutable data structures and avoid direct state mutations. Prefer composition over inheritance and higher-order functions over classes.

**Rationale**: Functional programming reduces bugs, improves testability, and makes reasoning about code behavior more predictable and reliable.

### III. TypeScript Strict Mode (NON-NEGOTIABLE)
All TypeScript code MUST compile with strict mode enabled. No `any` types without explicit justification. Every function signature MUST have complete type annotations. Use discriminated unions for complex state modeling.

**Rationale**: Type safety catches errors at compile time, provides better IDE support, and serves as living documentation of the code's intended behavior.

### IV. Material UI Theme-First Styling
All styling MUST be handled through Material UI's theme system. Direct CSS classes and inline styles are prohibited except for unavoidable edge cases. Use theme tokens for colors, spacing, typography, and breakpoints. Custom components MUST integrate with the theme system.

**Rationale**: Consistent design system ensures visual coherence, enables easy theme switching, and provides built-in accessibility features.

### V. Component Purity and Testability
React components MUST be pure functions that render predictably based on their props. Business logic MUST be extracted into custom hooks or utility functions. Every component MUST be testable in isolation with minimal mocking.

**Rationale**: Pure components are easier to understand, test, and debug. Separating concerns makes the codebase more maintainable and components more reusable.

### VI. Local Storage-First Data (NON-NEGOTIABLE)
All application data MUST be stored exclusively in browser localStorage. No external databases, cloud storage, or server-side persistence allowed. Data MUST be structured as JSON and organized with clear namespacing to avoid conflicts.

**Rationale**: Local storage ensures user privacy, eliminates server dependencies, enables offline functionality, and gives users complete control over their data.

### VII. Data Portability & Validation (NON-NEGOTIABLE)
All data MUST be exportable to JSON files and importable from JSON files. Every data structure MUST have corresponding Zod schemas for runtime validation. Import operations MUST validate data integrity before acceptance.

**Rationale**: Data portability prevents vendor lock-in, enables data backup and migration, and Zod validation ensures data consistency and prevents corruption from manual edits or version mismatches.

## Technology Stack

**Frontend Framework**: React 18+ with functional components only
**Build Tool**: Vite for development and production builds  
**Language**: TypeScript with strict mode enabled
**UI Library**: Material UI (MUI) v5+ with theme system
**Data Storage**: Browser localStorage exclusively (no external databases)
**Data Validation**: Zod for runtime schema validation and type inference
**State Management**: React Context API and custom hooks (no external libraries unless justified)
**Testing**: Vitest for unit tests, React Testing Library for component tests
**Code Quality**: ESLint with TypeScript rules, Prettier for formatting

## Development Standards

**File Organization**: Group by feature, not by file type. Each feature folder contains components, hooks, types, and tests.
**Import Structure**: Use absolute imports with path aliases. Group imports: external libraries, internal modules, relative imports.
**Data Handling**: All data operations MUST include JSON export/import functionality. Every data model MUST have Zod schema validation. Use clear localStorage keys with app namespace prefix.
**Error Handling**: Use error boundaries for React errors. Implement proper TypeScript error types. Handle async errors with proper try-catch patterns.
**Performance**: Use React.memo judiciously. Prefer useMemo and useCallback only when needed. Profile before optimizing.
**Accessibility**: All interactive elements MUST be keyboard accessible. Use semantic HTML. Follow WCAG 2.1 AA guidelines.

## Governance

Constitution supersedes all other development practices and style guides. All code reviews MUST verify compliance with these principles. Violations require explicit justification and architectural review.

Amendments to this constitution require:
1. Written proposal with rationale
2. Team consensus (unanimous for NON-NEGOTIABLE principles)
3. Update to all dependent templates and documentation
4. Migration plan for existing code

**Version**: 1.1.0 | **Ratified**: 2025-10-04 | **Last Amended**: 2025-10-04