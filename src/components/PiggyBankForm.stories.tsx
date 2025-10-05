import type { Meta, StoryObj } from '@storybook/react'
import { PiggyBankForm } from '../components/PiggyBankForm'
import type { PiggyBankAccount } from '../schemas/PiggyBankAccount.schema'

// Sample account data for editing scenarios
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

const investmentAccount: PiggyBankAccount = {
  id: '550e8400-e29b-41d4-a716-446655440001',
  name: 'Stock Portfolio',
  accountType: 'investment',
  currentBalance: 45750.25,
  monthlyContribution: 1000,
  annualGrowthRate: 0.08,
  createdAt: new Date('2023-06-01'),
  updatedAt: new Date('2024-10-01'),
}

const retirementAccount: PiggyBankAccount = {
  id: '550e8400-e29b-41d4-a716-446655440002',
  name: '401(k) Retirement Plan',
  accountType: 'retirement',
  currentBalance: 125000.00,
  monthlyContribution: 800,
  annualGrowthRate: 0.065,
  createdAt: new Date('2020-01-01'),
  updatedAt: new Date('2024-10-01'),
}

const checkingAccount: PiggyBankAccount = {
  id: '550e8400-e29b-41d4-a716-446655440003',
  name: 'Daily Expenses',
  accountType: 'checking',
  currentBalance: 3200.00,
  monthlyContribution: 200,
  annualGrowthRate: 0.001,
  createdAt: new Date('2024-02-01'),
  updatedAt: new Date('2024-10-01'),
}

const meta: Meta<typeof PiggyBankForm> = {
  title: 'Components/PiggyBankForm',
  component: PiggyBankForm,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'A form component for creating and editing PiggyBank accounts with comprehensive validation and mobile-first responsive design.',
      },
    },
  },
  argTypes: {
    initialData: {
      description: 'Initial data for editing (undefined for create mode)',
      control: { type: 'object' },
    },
    loading: {
      description: 'Whether the form is in loading state',
      control: { type: 'boolean' },
    },
    compact: {
      description: 'Whether the form is in compact mode (for smaller screens)',
      control: { type: 'boolean' },
    },
    title: {
      description: 'Custom title for the form',
      control: { type: 'text' },
    },
    error: {
      description: 'Custom error message to display',
      control: { type: 'text' },
    },
    showCancel: {
      description: 'Whether to show the cancel button',
      control: { type: 'boolean' },
    },
    submitText: {
      description: 'Custom submit button text',
      control: { type: 'text' },
    },
    cancelText: {
      description: 'Custom cancel button text',
      control: { type: 'text' },
    },
    onSubmit: {
      description: 'Callback when form is submitted with valid data',
    },
    onCancel: {
      description: 'Callback when form is cancelled',
    },
  },
  args: {
    loading: false,
    compact: false,
    showCancel: true,
    cancelText: 'Cancel',
    onSubmit: (data) => {
      console.log('Form submitted:', data)
      alert(`Form submitted!\nAccount: ${data.name}\nType: ${data.accountType}\nBalance: $${data.currentBalance.toLocaleString()}`)
    },
    onCancel: () => {
      console.log('Form cancelled')
      alert('Form cancelled')
    },
  },
}

export default meta
type Story = StoryObj<typeof PiggyBankForm>

// Basic Create Mode Stories
export const CreateMode: Story = {
  args: {
    initialData: undefined,
  },
}

export const CreateModeCompact: Story = {
  args: {
    initialData: undefined,
    compact: true,
  },
}

export const CreateModeLoading: Story = {
  args: {
    initialData: undefined,
    loading: true,
  },
}

export const CreateModeWithError: Story = {
  args: {
    initialData: undefined,
    error: 'Failed to create account. Please check your connection and try again.',
  },
}

export const CreateModeCustomTitle: Story = {
  args: {
    initialData: undefined,
    title: 'Add New Savings Goal',
    submitText: 'Start Saving',
  },
}

export const CreateModeNoCancel: Story = {
  args: {
    initialData: undefined,
    showCancel: false,
  },
}

// Edit Mode Stories
export const EditMode: Story = {
  args: {
    initialData: sampleAccount,
  },
}

export const EditModeInvestment: Story = {
  args: {
    initialData: investmentAccount,
  },
}

export const EditModeRetirement: Story = {
  args: {
    initialData: retirementAccount,
  },
}

export const EditModeChecking: Story = {
  args: {
    initialData: checkingAccount,
  },
}

export const EditModeCompact: Story = {
  args: {
    initialData: sampleAccount,
    compact: true,
  },
}

export const EditModeLoading: Story = {
  args: {
    initialData: sampleAccount,
    loading: true,
  },
}

export const EditModeWithError: Story = {
  args: {
    initialData: sampleAccount,
    error: 'Failed to update account. The account name might already exist.',
  },
}

export const EditModeCustomButtons: Story = {
  args: {
    initialData: sampleAccount,
    submitText: 'Save Changes',
    cancelText: 'Discard Changes',
  },
}

// Validation Scenarios
export const ValidationDemo: Story = {
  args: {
    initialData: undefined,
    title: 'Form Validation Demo',
  },
  render: (args) => {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ marginBottom: '16px', padding: '16px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
          <h4 style={{ margin: '0 0 8px 0', color: '#333' }}>Try these validation scenarios:</h4>
          <ul style={{ margin: 0, paddingLeft: '20px', color: '#666', fontSize: '14px' }}>
            <li>Leave the account name empty and submit</li>
            <li>Enter a negative current balance</li>
            <li>Set annual growth rate above 100% (1.0) or below -100% (-1.0)</li>
            <li>Try entering very large numbers</li>
          </ul>
        </div>
        <PiggyBankForm {...args} />
      </div>
    )
  },
}

// Special Data Scenarios
export const HighValueAccount: Story = {
  args: {
    initialData: {
      ...investmentAccount,
      currentBalance: 1250000.99,
      monthlyContribution: 10000,
      annualGrowthRate: 0.12,
      name: 'High-Value Investment Portfolio',
    },
  },
}

export const NegativeGrowthAccount: Story = {
  args: {
    initialData: {
      ...sampleAccount,
      annualGrowthRate: -0.05,
      monthlyContribution: -150,
      name: 'Declining Asset Account',
    },
  },
}

export const ZeroContributionAccount: Story = {
  args: {
    initialData: {
      ...sampleAccount,
      monthlyContribution: 0,
      name: 'Static Balance Account',
    },
  },
}

export const LowBalanceAccount: Story = {
  args: {
    initialData: {
      ...sampleAccount,
      currentBalance: 25.50,
      monthlyContribution: 10,
      annualGrowthRate: 0.001,
      name: 'Starting Small',
    },
  },
}

// Responsive Views
export const MobileView: Story = {
  args: {
    initialData: sampleAccount,
  },
  parameters: {
    viewport: {
      defaultViewport: 'mobile1',
    },
  },
}

export const TabletView: Story = {
  args: {
    initialData: sampleAccount,
  },
  parameters: {
    viewport: {
      defaultViewport: 'tablet',
    },
  },
}

export const DesktopView: Story = {
  args: {
    initialData: sampleAccount,
  },
  parameters: {
    viewport: {
      defaultViewport: 'desktop',
    },
  },
}

// Interactive Examples
export const InteractiveCreateExample: Story = {
  args: {
    initialData: undefined,
    title: 'Create Your Savings Goal',
  },
  render: (args) => {
    return (
      <div style={{ maxWidth: '500px', margin: '0 auto' }}>
        <PiggyBankForm
          {...args}
          onSubmit={async (data) => {
            console.log('Creating account:', data)
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000))
            alert(`✅ Account "${data.name}" created successfully!\n\nType: ${data.accountType}\nBalance: $${data.currentBalance.toLocaleString()}\nMonthly: $${data.monthlyContribution.toLocaleString()}\nGrowth Rate: ${(data.annualGrowthRate * 100).toFixed(2)}%`)
          }}
          onCancel={() => {
            if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
              alert('Account creation cancelled')
            }
          }}
        />
      </div>
    )
  },
}

export const InteractiveEditExample: Story = {
  args: {
    initialData: sampleAccount,
    title: 'Edit Account Details',
  },
  render: (args) => {
    return (
      <div style={{ maxWidth: '500px', margin: '0 auto' }}>
        <PiggyBankForm
          {...args}
          onSubmit={async (data) => {
            console.log('Updating account:', data)
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500))
            alert(`✅ Account "${data.name}" updated successfully!\n\nNew Balance: $${data.currentBalance.toLocaleString()}\nNew Monthly: $${data.monthlyContribution.toLocaleString()}\nNew Growth Rate: ${(data.annualGrowthRate * 100).toFixed(2)}%`)
          }}
          onCancel={() => {
            if (confirm('Discard all changes?')) {
              alert('Changes discarded')
            }
          }}
        />
      </div>
    )
  },
}

// Error Handling
export const NetworkErrorScenario: Story = {
  args: {
    initialData: sampleAccount,
    error: 'Network error: Unable to connect to server. Please check your internet connection.',
  },
}

export const ValidationErrorScenario: Story = {
  args: {
    initialData: sampleAccount,
    error: 'Validation failed: Account name must be unique.',
  },
}

export const ServerErrorScenario: Story = {
  args: {
    initialData: sampleAccount,
    error: 'Server error: Something went wrong on our end. Please try again later.',
  },
}

// Form State Scenarios
export const FormWithPrefillDemo: Story = {
  render: (args) => {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', maxWidth: '1200px', margin: '0 auto' }}>
        <div>
          <h3 style={{ marginTop: 0 }}>Create Mode</h3>
          <PiggyBankForm
            {...args}
            initialData={undefined}
            title="New Account"
            onSubmit={(data) => console.log('Create:', data)}
            onCancel={() => console.log('Create cancelled')}
          />
        </div>
        <div>
          <h3 style={{ marginTop: 0 }}>Edit Mode</h3>
          <PiggyBankForm
            {...args}
            initialData={sampleAccount}
            title="Edit Account"
            onSubmit={(data) => console.log('Update:', data)}
            onCancel={() => console.log('Edit cancelled')}
          />
        </div>
      </div>
    )
  },
}

// Dark Mode
export const DarkMode: Story = {
  args: {
    initialData: sampleAccount,
  },
  parameters: {
    backgrounds: { default: 'dark' },
  },
}

// Accessibility Test
export const AccessibilityTest: Story = {
  args: {
    initialData: undefined,
    title: 'Accessibility Test Form',
  },
  parameters: {
    a11y: {
      element: '[data-testid="piggy-bank-form"]',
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
          {
            id: 'label-content-name-mismatch',
            enabled: true,
          },
        ],
      },
    },
  },
}
