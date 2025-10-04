# Feature Specification: Personal Financial Tracking & Projection Dashboard

**Feature Branch**: `001-savings-and-investment`  
**Created**: 2025-10-04  
**Status**: Draft  
**Input**: User description: "i want to build an application to provide visibility on my savings, investments and have a projection of how much i will have based on a given estimation per accounts. Each piggy bank will represent an account. Each piggy bank will have a monthly input flow. There will also be a sankey chart to represent the total earning, the budget splits and the brackets of spendings."

## Clarifications

### Session 2025-10-04
- Q: What should be the default projection timeframe and what are the minimum/maximum limits users can set? → A: Default timeframe min: 1 year, max: 25 years
- Q: Are there different types of piggy bank accounts that should have different characteristics or behaviors? → A: User-defined account types with custom growth rate settings
- Q: How should the system calculate growth projections for accounts? → A: Simple percentage with monthly compounding

## User Scenarios & Testing

### Primary User Story
As a person managing my personal finances, I want to visualize my savings and investment accounts as piggy banks, track their monthly contributions, and see projections of future balances so that I can make informed financial decisions and stay motivated to reach my financial goals.

### Acceptance Scenarios
1. **Given** I have no piggy banks created, **When** I create my first piggy bank for my savings account with a $500 monthly contribution, **Then** I can see the piggy bank displayed with current balance and projected growth
2. **Given** I have multiple piggy banks, **When** I view the dashboard, **Then** I can see all my accounts as visual piggy banks with their current balances and monthly flows
3. **Given** I have set up my income and spending categories, **When** I view the Sankey chart, **Then** I can see the flow from total earnings to budget allocations to spending brackets
4. **Given** I want to see my financial future, **When** I set projection parameters, **Then** I can see estimated account balances over time

### Edge Cases
- What happens when a piggy bank has a negative monthly flow (withdrawals)?
- How does the system handle irregular or variable monthly contributions?
- What occurs when projection parameters result in unrealistic future values?
- How are deleted piggy banks handled in historical projections?

## Requirements

### Functional Requirements
- **FR-001**: System MUST allow users to create, edit and delete piggy bank accounts
- **FR-002**: System MUST allow users to set monthly input flow amounts for each piggy bank
- **FR-003**: System MUST display current balance for each piggy bank account
- **FR-004**: System MUST calculate and display projected future balances based on monthly contributions
- **FR-005**: System MUST provide a visual Sankey chart showing financial flow from earnings to spending
- **FR-006**: System MUST allow users to define income sources and amounts
- **FR-007**: System MUST allow users to categorize and track spending brackets
- **FR-008**: System MUST allow users to set budget allocations across different categories
- **FR-009**: System MUST persist all financial data in browser localStorage
- **FR-010**: System MUST provide JSON export functionality for all financial data
- **FR-011**: System MUST provide JSON import functionality with data validation
- **FR-012**: System MUST calculate total portfolio value across all piggy banks
- **FR-013**: System MUST allow users to set projection timeframes with minimum 1 year and maximum 25 years
- **FR-014**: System MUST allow users to create custom account types with user-defined names and growth rate settings
- **FR-015**: System MUST calculate account projections using annual percentage rates with monthly compounding

### Key Entities
- **Piggy Bank Account**: Represents a financial account with name, current balance, monthly contribution amount, account type, and growth rate estimation
- **Income Source**: Represents sources of money with name and monthly amount
- **Spending Category**: Represents spending brackets with name, allocated budget amount, and actual spending tracking
- **Financial Projection**: Calculated future balances based on current state and contribution patterns
- **Budget Allocation**: The distribution of income across different spending categories and savings goals

---

## Review & Acceptance Checklist
*GATE: Automated checks run during main() execution*

### Content Quality
- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

### Requirement Completeness
- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous  
- [x] Success criteria are measurable
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

---

## Execution Status

- [x] User description parsed
- [x] Key concepts extracted
- [x] Ambiguities marked
- [x] User scenarios defined
- [x] Requirements generated
- [x] Entities identified
- [x] Review checklist passed
