
# Implementation Plan: Personal Financial Tracking & Projection Dashboard

**Branch**: `001-savings-and-investment` | **Date**: 2025-10-04 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-savings-and-investment/spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → If not found: ERROR "No feature spec at {path}"
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → Detect Project Type from file system structure or context (web=frontend+backend, mobile=app+api)
   → Set Structure Decision based on project type
3. Fill the Constitution Check section based on the content of the constitution document.
4. Evaluate Constitution Check section below
   → If violations exist: Document in Complexity Tracking
   → If no justification possible: ERROR "Simplify approach first"
   → Update Progress Tracking: Initial Constitution Check
5. Execute Phase 0 → research.md
   → If NEEDS CLARIFICATION remain: ERROR "Resolve unknowns"
6. Execute Phase 1 → contracts, data-model.md, quickstart.md, agent-specific template file (e.g., `CLAUDE.md` for Claude Code, `.github/copilot-instructions.md` for GitHub Copilot, `GEMINI.md` for Gemini CLI, `QWEN.md` for Qwen Code, or `AGENTS.md` for all other agents).
7. Re-evaluate Constitution Check section
   → If new violations: Refactor design, return to Phase 1
   → Update Progress Tracking: Post-Design Constitution Check
8. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
9. STOP - Ready for /tasks command
```

**IMPORTANT**: The /plan command STOPS at step 7. Phases 2-4 are executed by other commands:
- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary
Personal financial tracking dashboard with visual piggy bank accounts, monthly contribution tracking, balance projections with compound interest, and Sankey chart visualization for income/spending flow. Mobile-first responsive design using React + TypeScript + Material UI with localStorage persistence and full JSON import/export capabilities.

## Technical Context
**Language/Version**: TypeScript 5.0+ with strict mode enabled  
**Primary Dependencies**: React 18+, Material UI v5+, Vite 4+, Zod for validation  
**Storage**: Browser localStorage exclusively (no external databases or APIs)  
**Testing**: Vitest, React Testing Library, @testing-library/jest-dom  
**Target Platform**: Modern web browsers (Chrome 90+, Firefox 88+, Safari 14+)
**Project Type**: web - React frontend application  
**Performance Goals**: <3s initial load, <100ms UI interactions, mobile-first responsive design
**Constraints**: Mobile-first development, offline-capable, 100% unit test coverage for service functions  
**Scale/Scope**: Personal finance app, ~15 components, 5 main features (accounts, projections, Sankey, import/export)

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Human-Readable Code**: All naming conventions MUST be self-documenting. No abbreviations or cryptic names.
**Functional Programming**: Components and logic MUST be implemented as pure functions with isolated side effects.
**TypeScript Strict Mode**: All code MUST compile with strict TypeScript. No `any` types without justification.
**Material UI Theme-First**: All styling MUST use MUI theme system. No direct CSS classes except edge cases.
**Component Purity**: React components MUST be pure functions. Business logic extracted to hooks/utilities.
**Local Storage-First**: All data MUST be stored in localStorage only. No external databases or server storage.
**Data Portability**: All data MUST support JSON export/import with Zod schema validation.

## Project Structure

### Documentation (this feature)
```
specs/[###-feature]/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., features/dashboard, components/common). The delivered plan must
  not include Option labels.
-->
```
# React + Vite Application Structure
src/
├── components/          # Reusable UI components
│   ├── common/         # Shared components (Button, Input, etc.)
│   └── [feature]/      # Feature-specific components
├── features/           # Feature modules (organized by domain)
│   └── [feature-name]/
│       ├── components/ # Feature components
│       ├── hooks/      # Custom hooks
│       ├── types/      # TypeScript types
│       └── utils/      # Feature utilities
├── hooks/              # Global custom hooks
├── schemas/            # Zod validation schemas
├── storage/            # localStorage utilities and data management
├── theme/              # Material UI theme configuration
├── types/              # Global TypeScript types
├── utils/              # Global utility functions
└── App.tsx             # Root application component

tests/
├── components/         # Component tests
├── features/           # Feature tests
├── integration/        # Integration tests
├── utils/              # Utility tests
└── setup.ts            # Test configuration

```

**Structure Decision**: React + Vite application using feature-based organization with Material UI theme system. Components are organized by domain with clear separation between shared and feature-specific code.

## Phase 0: Outline & Research
1. **Extract unknowns from Technical Context** above:
   - For each NEEDS CLARIFICATION → research task
   - For each dependency → best practices task
   - For each integration → patterns task

2. **Generate and dispatch research agents**:
   ```
   For each unknown in Technical Context:
     Task: "Research {unknown} for {feature context}"
   For each technology choice:
     Task: "Find best practices for {tech} in {domain}"
   ```

3. **Consolidate findings** in `research.md` using format:
   - Decision: [what was chosen]
   - Rationale: [why chosen]
   - Alternatives considered: [what else evaluated]

**Output**: research.md with all NEEDS CLARIFICATION resolved

## Phase 1: Design & Contracts
*Prerequisites: research.md complete*

1. **Extract entities from feature spec** → `data-model.md`:
   - Entity name, fields, relationships
   - Validation rules from requirements
   - State transitions if applicable

2. **Generate API contracts** from functional requirements:
   - For each user action → endpoint
   - Use standard REST/GraphQL patterns
   - Output OpenAPI/GraphQL schema to `/contracts/`

3. **Generate contract tests** from contracts:
   - One test file per endpoint
   - Assert request/response schemas
   - Tests must fail (no implementation yet)

4. **Extract test scenarios** from user stories:
   - Each story → integration test scenario
   - Quickstart test = story validation steps

5. **Update agent file incrementally** (O(1) operation):
   - Run `.specify/scripts/bash/update-agent-context.sh copilot`
     **IMPORTANT**: Execute it exactly as specified above. Do not add or remove any arguments.
   - If exists: Add only NEW tech from current plan
   - Preserve manual additions between markers
   - Update recent changes (keep last 3)
   - Keep under 150 lines for token efficiency
   - Output to repository root

**Output**: data-model.md, /contracts/*, failing tests, quickstart.md, agent-specific file

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:
- Mobile-first incremental development approach
- Service-driven architecture with 100% test coverage requirement
- Each entity (PiggyBankAccount, IncomeSource, SpendingCategory) → Zod schema + service + tests
- Components developed mobile-first, then enhanced for larger screens
- Sankey chart integration as final visualization layer

**Ordering Strategy**:
1. **Setup**: Vite + React + TypeScript + MUI project structure
2. **Schemas**: Zod validation schemas for all entities  
3. **Services**: localStorage services with 100% unit test coverage
4. **Core Components**: Mobile-first piggy bank cards, forms
5. **Calculations**: Financial projection service with compound interest
6. **Visualization**: Sankey chart integration with Recharts
7. **Import/Export**: JSON data portability features
8. **Polish**: Responsive enhancements, accessibility, performance

**Service Layer Focus**:
- `PiggyBankAccount.service.ts` - CRUD operations with validation
- `FinancialProjection.service.ts` - Compound interest calculations  
- `DataPortability.service.ts` - Import/export with Zod validation
- `LocalStorageManager.service.ts` - Centralized storage operations

**Estimated Output**: 30-35 numbered, ordered tasks in tasks.md

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, performance validation)

## Complexity Tracking
*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |


## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command)
- [x] Phase 1: Design complete (/plan command)
- [x] Phase 2: Task planning complete (/plan command - describe approach only)
- [x] Phase 3: Tasks generated (/tasks command)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS
- [x] Post-Design Constitution Check: PASS
- [x] All NEEDS CLARIFICATION resolved
- [ ] Complexity deviations documented

---
*Based on Constitution v1.1.0 - See `/memory/constitution.md`*
