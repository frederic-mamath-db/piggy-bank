import type { Meta, StoryObj } from '@storybook/react'
import { action } from '@storybook/addon-actions'
import { PiggyBankCard } from '../components/PiggyBankCard'
import type { PiggyBankAccount } from '../schemas/PiggyBankAccount.schema'

// Sample account data
const sampleAccount: PiggyBankAccount = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'Emergency Fund',
  accountType: 'savings',
  currentBalance: 12500.75,
  monthlyContribution: 500,
  annualGrowthRate: 0.025,
  createdAt: new Date('2024-01-15'),
  updatedAt: new Date('2024-10-01'),
}

const checkingAccount: PiggyBankAccount = {
  id: '550e8400-e29b-41d4-a716-446655440001',
  name: 'Daily Spending',
  accountType: 'checking',
  currentBalance: 3200.00,
  monthlyContribution: 200,
  annualGrowthRate: 0.001,
  createdAt: new Date('2024-02-01'),
  updatedAt: new Date('2024-10-01'),
}

const investmentAccount: PiggyBankAccount = {
  id: '550e8400-e29b-41d4-a716-446655440002',
  name: 'Stock Portfolio',
  accountType: 'investment',
  currentBalance: 45750.25,
  monthlyContribution: 1000,
  annualGrowthRate: 0.08,
  createdAt: new Date('2023-06-01'),
  updatedAt: new Date('2024-10-01'),
}

const retirementAccount: PiggyBankAccount = {
  id: '550e8400-e29b-41d4-a716-446655440003',
  name: '401(k) Retirement Plan',
  accountType: 'retirement',
  currentBalance: 125000.00,
  monthlyContribution: 800,
  annualGrowthRate: 0.065,
  createdAt: new Date('2020-01-01'),
  updatedAt: new Date('2024-10-01'),
}

const negativeGrowthAccount: PiggyBankAccount = {
  id: '550e8400-e29b-41d4-a716-446655440004',
  name: 'Volatile Investment',
  accountType: 'investment',
  currentBalance: 8200.50,
  monthlyContribution: 300,
  annualGrowthRate: -0.05,
  createdAt: new Date('2024-03-01'),
  updatedAt: new Date('2024-10-01'),
}

const longNameAccount: PiggyBankAccount = {
  id: '550e8400-e29b-41d4-a716-446655440005',
  name: 'Very Long Account Name That Should Be Truncated Properly',
  accountType: 'savings',
  currentBalance: 5000.00,
  monthlyContribution: 250,
  annualGrowthRate: 0.03,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-10-01'),
}

const meta: Meta<typeof PiggyBankCard> = {
  title: 'Components/PiggyBankCard',
  component: PiggyBankCard,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'A card component for displaying PiggyBank account information with mobile-first responsive design.',
      },
    },
  },
  argTypes: {
    account: {
      description: 'The PiggyBank account data to display',
      control: { type: 'object' },
    },
    compact: {
      description: 'Whether the card is in compact mode (for smaller screens)',
      control: { type: 'boolean' },
    },
    showActions: {
      description: 'Whether the card shows actions (edit, delete, view)',
      control: { type: 'boolean' },
    },
    loading: {
      description: 'Whether the card is in a loading state',
      control: { type: 'boolean' },
    },
    elevation: {
      description: 'Custom elevation for the card',
      control: { type: 'range', min: 0, max: 24, step: 1 },
    },
    onEdit: {
      description: 'Callback when edit button is clicked',
      action: 'edit',
    },
    onDelete: {
      description: 'Callback when delete button is clicked',
      action: 'delete',
    },
    onViewDetails: {
      description: 'Callback when view details button is clicked',
      action: 'view details',
    },
  },
  args: {
    account: sampleAccount,
    compact: false,
    showActions: true,
    loading: false,
    elevation: 2,
    onEdit: action('edit'),
    onDelete: action('delete'),
    onViewDetails: action('view details'),
  },
}

export default meta
type Story = StoryObj<typeof PiggyBankCard>

// Basic Stories
export const Default: Story = {}

export const Compact: Story = {
  args: {
    compact: true,
  },
}

export const Loading: Story = {
  args: {
    loading: true,
  },
}

export const NoActions: Story = {
  args: {
    showActions: false,
  },
}

export const HighElevation: Story = {
  args: {
    elevation: 8,
  },
}

// Account Type Variations
export const CheckingAccount: Story = {
  args: {
    account: checkingAccount,
  },
}

export const InvestmentAccount: Story = {
  args: {
    account: investmentAccount,
  },
}

export const RetirementAccount: Story = {
  args: {
    account: retirementAccount,
  },
}

// Special Cases
export const NegativeGrowthRate: Story = {
  args: {
    account: negativeGrowthAccount,
  },
}

export const LongAccountName: Story = {
  args: {
    account: longNameAccount,
  },
}

export const LowBalance: Story = {
  args: {
    account: {
      ...sampleAccount,
      currentBalance: 25.50,
      monthlyContribution: 10,
    },
  },
}

export const HighBalance: Story = {
  args: {
    account: {
      ...investmentAccount,
      currentBalance: 1250000.99,
      monthlyContribution: 5000,
    },
  },
}

export const ZeroContribution: Story = {
  args: {
    account: {
      ...sampleAccount,
      monthlyContribution: 0,
    },
  },
}

export const NegativeContribution: Story = {
  args: {
    account: {
      ...sampleAccount,
      monthlyContribution: -150,
      name: 'Withdrawal Account',
    },
  },
}

// Responsive Views
export const MobileView: Story = {
  parameters: {
    viewport: {
      defaultViewport: 'mobile1',
    },
  },
}

export const TabletView: Story = {
  parameters: {
    viewport: {
      defaultViewport: 'tablet',
    },
  },
}

export const DesktopView: Story = {
  parameters: {
    viewport: {
      defaultViewport: 'desktop',
    },
  },
}

// Grid Layout Examples
export const GridLayout: Story = {
  render: (args) => (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '16px',
      padding: '16px'
    }}>
      <PiggyBankCard {...args} account={sampleAccount} />
      <PiggyBankCard {...args} account={checkingAccount} />
      <PiggyBankCard {...args} account={investmentAccount} />
      <PiggyBankCard {...args} account={retirementAccount} />
    </div>
  ),
}

export const CompactGridLayout: Story = {
  args: {
    compact: true,
  },
  render: (args) => (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
      gap: '12px',
      padding: '12px'
    }}>
      <PiggyBankCard {...args} account={sampleAccount} />
      <PiggyBankCard {...args} account={checkingAccount} />
      <PiggyBankCard {...args} account={investmentAccount} />
      <PiggyBankCard {...args} account={retirementAccount} />
      <PiggyBankCard {...args} account={negativeGrowthAccount} />
      <PiggyBankCard {...args} account={longNameAccount} />
    </div>
  ),
}

// Interactive Examples
export const InteractiveExample: Story = {
  render: (args) => {
    return (
      <div style={{ maxWidth: '400px', margin: '0 auto' }}>
        <PiggyBankCard
          {...args}
          onEdit={(account) => {
            alert(`Edit clicked for: ${account.name}`)
          }}
          onDelete={(account) => {
            if (confirm(`Are you sure you want to delete ${account.name}?`)) {
              alert(`Deleted: ${account.name}`)
            }
          }}
          onViewDetails={(account) => {
            alert(`View details for: ${account.name}\\nBalance: $${account.currentBalance.toLocaleString()}`)
          }}
        />
      </div>
    )
  },
}

// Dark Mode
export const DarkMode: Story = {
  parameters: {
    backgrounds: { default: 'dark' },
  },
}

// Accessibility Test
export const AccessibilityTest: Story = {
  args: {
    account: {
      ...sampleAccount,
      name: 'Accessibility Test Account',
    },
  },
  parameters: {
    a11y: {
      element: '[data-testid="piggy-bank-card"]',
      config: {
        rules: [
          {
            id: 'color-contrast',
            enabled: true,
          },
          {
            id: 'keyboard-navigation',
            enabled: true,
          },
        ],
      },
    },
  },
}
