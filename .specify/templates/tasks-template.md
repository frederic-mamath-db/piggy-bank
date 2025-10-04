# Tasks: [FEATURE NAME]

**Input**: Design documents from `/specs/[###-feature-name]/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → If not found: ERROR "No implementation plan found"
   → Extract: tech stack, libraries, structure
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
   → contracts/: Each file → contract test task
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests
   → Core: models, services, CLI commands
   → Integration: DB, middleware, logging
   → Polish: unit tests, performance, docs
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have tests?
   → All entities have models?
   → All endpoints implemented?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **React + Vite app**: `src/`, `tests/` at repository root
- **Components**: `src/components/[feature]/` or `src/features/[feature]/components/`
- **Hooks**: `src/hooks/` or `src/features/[feature]/hooks/`
- **Types**: `src/types/` or `src/features/[feature]/types/`
- **Schemas**: Zod validation schemas in `src/schemas/`
- **Storage**: localStorage utilities in `src/storage/`
- **Theme**: Material UI theme files in `src/theme/`

## Phase 3.1: Setup
- [ ] T001 Create React + Vite project structure per implementation plan
- [ ] T002 Initialize TypeScript project with React, MUI, Vite, and Zod dependencies
- [ ] T003 [P] Configure ESLint, Prettier, and TypeScript strict mode

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [ ] T004 [P] Component test for UserCard in tests/components/UserCard.test.tsx
- [ ] T005 [P] Component test for UserForm in tests/components/UserForm.test.tsx
- [ ] T006 [P] Hook test for useUserData in tests/hooks/useUserData.test.ts
- [ ] T007 [P] Integration test for user workflow in tests/integration/user-workflow.test.tsx

## Phase 3.3: Core Implementation (ONLY after tests are failing)
- [ ] T008 [P] User Zod schema in src/schemas/user.ts  
- [ ] T009 [P] User types (inferred from Zod) in src/types/user.ts
- [ ] T010 [P] localStorage utilities in src/storage/localStorage.ts
- [ ] T011 [P] useUserData hook in src/hooks/useUserData.ts
- [ ] T012 [P] UserCard component in src/components/UserCard.tsx
- [ ] T013 UserForm component in src/components/UserForm.tsx
- [ ] T014 User feature page with export/import in src/features/users/UserPage.tsx
- [ ] T015 JSON export/import utilities in src/utils/dataPortability.ts
- [ ] T016 Error handling and user feedback components

## Phase 3.4: Integration
- [ ] T017 Material UI theme configuration in src/theme/index.ts
- [ ] T018 React Router setup and navigation components
- [ ] T019 Global error boundary in src/components/ErrorBoundary.tsx
- [ ] T020 Context providers and state management integration
- [ ] T021 Data validation middleware for localStorage operations

## Phase 3.5: Polish
- [ ] T022 [P] Unit tests for localStorage utilities in tests/storage/localStorage.test.ts
- [ ] T023 [P] Unit tests for Zod schemas in tests/schemas/user.test.ts
- [ ] T024 [P] Integration tests for data export/import in tests/utils/dataPortability.test.ts
- [ ] T025 Performance optimization (React.memo, useMemo, useCallback)
- [ ] T026 [P] Update component documentation and Storybook stories
- [ ] T027 Accessibility audit and ARIA attributes
- [ ] T028 Bundle size analysis and optimization

## Dependencies
- Tests (T004-T007) before implementation (T008-T016)
- T008 blocks T009 (types depend on schemas)
- T010 blocks T011 (hooks depend on storage utilities)
- T017 blocks T014 (components need theme)
- Implementation before polish (T022-T028)

## Parallel Example
```
# Launch T004-T007 together:
Task: "Component test for UserCard in tests/components/UserCard.test.tsx"
Task: "Component test for UserForm in tests/components/UserForm.test.tsx"
Task: "Hook test for useUserData in tests/hooks/useUserData.test.ts"
Task: "Integration test for user workflow in tests/integration/user-workflow.test.tsx"
```

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing
- Commit after each task
- Follow functional programming and MUI theme principles
- Avoid: vague tasks, same file conflicts, direct CSS styling

## Task Generation Rules
*Applied during main() execution*

1. **From Component Specifications**:
   - Each component → component test task [P]
   - Each component → implementation task
   
2. **From Data Model**:
   - Each entity → Zod schema task [P]
   - Each entity → TypeScript types task [P] (inferred from Zod)
   - Each entity → localStorage utility task [P]
   - Each entity → custom hook task [P]
   
3. **From User Stories**:
   - Each story → integration test [P]
   - Each feature → page/container component

4. **Ordering**:
   - Setup → Tests → Schemas → Types → Storage → Hooks → Components → Pages → Polish
   - Dependencies block parallel execution
   - Schemas before types (Zod schemas define TypeScript types)
   - Storage utilities before hooks (hooks depend on localStorage)

## Validation Checklist
*GATE: Checked by main() before returning*

- [ ] All components have corresponding tests
- [ ] All entities have TypeScript types
- [ ] All tests come before implementation
- [ ] Parallel tasks truly independent
- [ ] Each task specifies exact file path
- [ ] No direct CSS styling (MUI theme only)
- [ ] All components are pure functions
- [ ] All data models have Zod schemas
- [ ] All data operations include localStorage integration
- [ ] Export/import functionality implemented for all data
- [ ] No task modifies same file as another [P] task