# Quickstart: Financial Tracking Dashboard

## User Acceptance Testing Scenarios

### Scenario 1: First-Time User Setup
**Goal**: Verify complete user onboarding and basic functionality

**Steps**:
1. Open application in browser
2. Verify empty state message displays
3. Create first piggy bank account:
   - Name: "Emergency Fund"
   - Type: "Savings"
   - Current Balance: $1,000
   - Monthly Contribution: $200
   - Growth Rate: 2.5%
4. Verify piggy bank displays on dashboard
5. Check projection shows growth over 1 year
6. Add income source:
   - Name: "Main Job"
   - Monthly Amount: $4,000
7. Add spending categories:
   - Housing: $1,500
   - Food: $400
   - Transportation: $300
8. Verify Sankey chart displays income flow

**Expected Results**:
- Dashboard shows 1 piggy bank with current balance
- Projection calculations show correct compound growth
- Sankey chart shows income → savings/spending flow
- Total portfolio value displays correctly

### Scenario 2: Multiple Account Management
**Goal**: Test complex account scenarios

**Setup Data**:
```json
{
  "accounts": [
    {
      "name": "Emergency Fund",
      "type": "High-Yield Savings",
      "currentBalance": 5000,
      "monthlyContribution": 300,
      "annualGrowthRate": 0.045
    },
    {
      "name": "Investment Portfolio",
      "type": "Index Funds",
      "currentBalance": 15000,
      "monthlyContribution": 800,
      "annualGrowthRate": 0.07
    },
    {
      "name": "House Down Payment",
      "type": "Savings",
      "currentBalance": 20000,
      "monthlyContribution": 1000,
      "annualGrowthRate": 0.03
    }
  ]
}
```

**Test Steps**:
1. Import test data via JSON import
2. Verify all 3 accounts display correctly
3. Check 5-year projections for each account
4. Modify one account's contribution amount
5. Verify projections update automatically
6. Test negative monthly flow (withdrawal scenario)
7. Export data and verify JSON structure

**Expected Results**:
- All accounts display with correct balances
- Projections calculate correctly with compound interest
- Total portfolio shows sum of all accounts
- Data export matches expected schema

### Scenario 3: Mobile Responsiveness
**Goal**: Verify mobile-first design works across devices

**Test Devices**:
- Mobile: 375px width (iPhone SE)
- Tablet: 768px width (iPad)
- Desktop: 1200px width

**Test Steps**:
1. Open app on mobile device
2. Verify piggy bank cards stack vertically
3. Test account creation form usability
4. Check Sankey chart responsive behavior
5. Test touch interactions for editing
6. Verify tablet layout uses available space
7. Confirm desktop layout shows optimal use of screen

**Expected Results**:
- UI elements properly sized for touch
- Text remains readable at all sizes
- Charts adapt to screen dimensions
- Navigation works on touch devices

### Scenario 4: Data Import/Export Workflow
**Goal**: Validate complete data portability

**Test Steps**:
1. Create complex financial setup (5+ accounts, income, spending)
2. Export data to JSON file
3. Clear all application data
4. Import previously exported JSON
5. Verify all data restored correctly
6. Test invalid JSON import (should show error)
7. Test partial data import (missing fields)

**Expected Results**:
- Export produces valid JSON with all data
- Import restores complete application state
- Validation catches malformed data
- Error messages guide user to fix issues

### Scenario 5: Long-term Projection Accuracy
**Goal**: Verify financial calculations are mathematically correct

**Test Case**: $10,000 initial, $500 monthly, 6% annual rate
**Time Periods**: 1 year, 5 years, 10 years, 25 years

**Manual Calculation Verification**:
- 1 year: $16,333.85
- 5 years: $44,677.97
- 10 years: $88,894.49
- 25 years: $323,601.48

**Test Steps**:
1. Create account with test parameters
2. Set projection to each time period
3. Compare calculated values with expected results
4. Verify edge cases (0% growth, negative contributions)

**Expected Results**:
- Calculations match mathematical formulas within $0.01
- Edge cases handle gracefully
- UI updates reflect calculation changes immediately

## Performance Benchmarks

### Load Time Targets
- Initial app load: < 3 seconds
- Account creation: < 200ms
- Projection calculation: < 100ms
- Data export/import: < 1 second

### Accessibility Requirements
- Keyboard navigation for all functions
- Screen reader compatibility
- Color contrast ratios meet WCAG 2.1 AA
- Touch targets minimum 44px

## Manual Testing Checklist

- [ ] Dashboard loads with empty state
- [ ] Account creation form validation works
- [ ] Piggy bank visualization displays correctly  
- [ ] Projection calculations are accurate
- [ ] Sankey chart renders properly
- [ ] Mobile layout is touch-friendly
- [ ] Data export produces valid JSON
- [ ] Data import validates and restores state
- [ ] All service functions have 100% test coverage
- [ ] Error handling provides clear feedback
