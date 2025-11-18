import type { Meta, StoryObj } from '@storybook/react'
import { SpendingCategoryCard } from './SpendingCategoryCard'
import type { SpendingCategory } from '../schemas/SpendingCategory.schema'

// Sample spending category data
const housingCategory: SpendingCategory = {
  id: '550e8400-e29b-41d4-a716-446655440020',
  name: 'Housing & Rent',
  budgetedAmount: 2500.00,
  actualAmount: 2500.00,
  color: '#FF6B6B',
  isActive: true,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-10-01'),
}

const foodCategory: SpendingCategory = {
  id: '550e8400-e29b-41d4-a716-446655440021',
  name: 'Food & Dining',
  budgetedAmount: 800.00,
  actualAmount: 650.75,
  color: '#4ECDC4',
  isActive: true,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-10-01'),
}

const transportationCategory: SpendingCategory = {
  id: '550e8400-e29b-41d4-a716-446655440022',
  name: 'Transportation',
  budgetedAmount: 600.00,
  actualAmount: 720.50,
  color: '#45B7D1',
  isActive: true,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-10-01'),
}

const entertainmentCategory: SpendingCategory = {
  id: '550e8400-e29b-41d4-a716-446655440023',
  name: 'Entertainment',
  budgetedAmount: 300.00,
  actualAmount: 275.25,
  color: '#96CEB4',
  isActive: true,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-10-01'),
}

const shoppingCategory: SpendingCategory = {
  id: '550e8400-e29b-41d4-a716-446655440024',
  name: 'Shopping & Personal',
  budgetedAmount: 400.00,
  actualAmount: 380.00,
  color: '#FFEAA7',
  isActive: true,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-10-01'),
}

const unusedCategory: SpendingCategory = {
  id: '550e8400-e29b-41d4-a716-446655440025',
  name: 'Emergency Fund',
  budgetedAmount: 500.00,
  actualAmount: 0,
  color: '#DDA0DD',
  isActive: true,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-10-01'),
}

const inactiveCategory: SpendingCategory = {
  id: '550e8400-e29b-41d4-a716-446655440026',
  name: 'Gym Membership (Cancelled)',
  budgetedAmount: 80.00,
  actualAmount: 40.00,
  color: '#BB8FCE',
  isActive: false,
  createdAt: new Date('2023-12-01'),
  updatedAt: new Date('2024-06-15'),
}

const longNameCategory: SpendingCategory = {
  id: '550e8400-e29b-41d4-a716-446655440027',
  name: 'Very Long Category Name That Should Be Truncated Properly',
  budgetedAmount: 150.00,
  actualAmount: 125.50,
  color: '#F7DC6F',
  isActive: true,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-10-01'),
}

const overBudgetCategory: SpendingCategory = {
  id: '550e8400-e29b-41d4-a716-446655440028',
  name: 'Medical & Healthcare',
  budgetedAmount: 200.00,
  actualAmount: 350.75,
  color: '#FFA07A',
  isActive: true,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-10-01'),
}

const nearBudgetCategory: SpendingCategory = {
  id: '550e8400-e29b-41d4-a716-446655440029',
  name: 'Utilities',
  budgetedAmount: 250.00,
  actualAmount: 235.00,
  color: '#98D8C8',
  isActive: true,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-10-01'),
}

const meta: Meta<typeof SpendingCategoryCard> = {
  title: 'Components/SpendingCategoryCard',
  component: SpendingCategoryCard,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'A card component for displaying spending category information with budget tracking, mobile-first responsive design, and visual budget status indicators.',
      },
    },
  },
  argTypes: {
    spendingCategory: {
      description: 'The spending category data to display',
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
      control: { type: 'range', min: 0, max: 24 },
    },
    onEdit: {
      description: 'Callback when edit button is clicked',
    },
    onDelete: {
      description: 'Callback when delete button is clicked',
    },
    onViewDetails: {
      description: 'Callback when view details button is clicked',
    },
    onToggleActive: {
      description: 'Callback when toggle active status is clicked',
    },
  },
  args: {
    spendingCategory: housingCategory,
    compact: false,
    showActions: true,
    loading: false,
    elevation: 2,
    onEdit: (category) => console.log('Edit clicked:', category.name),
    onDelete: (category) => console.log('Delete clicked:', category.name),
    onViewDetails: (category) => console.log('View details clicked:', category.name),
    onToggleActive: (category) => console.log('Toggle active clicked:', category.name, 'isActive:', category.isActive),
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '400px', margin: '0 auto' }}>
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof meta>

// Basic Stories
export const Default: Story = {}

export const Compact: Story = {
  args: {
    compact: true,
  },
}

export const WithoutActions: Story = {
  args: {
    showActions: false,
  },
}

export const Loading: Story = {
  args: {
    loading: true,
  },
}

// Budget Status Stories
export const UnderBudget: Story = {
  args: {
    spendingCategory: foodCategory,
  },
  parameters: {
    docs: {
      description: {
        story: 'Shows a category that is under budget (spent less than 50% of budget).',
      },
    },
  },
}

export const OnTrack: Story = {
  args: {
    spendingCategory: entertainmentCategory,
  },
  parameters: {
    docs: {
      description: {
        story: 'Shows a category that is on track (spent 50-85% of budget).',
      },
    },
  },
}

export const NearBudget: Story = {
  args: {
    spendingCategory: nearBudgetCategory,
  },
  parameters: {
    docs: {
      description: {
        story: 'Shows a category that is near budget limit (spent 85-100% of budget).',
      },
    },
  },
}

export const OverBudget: Story = {
  args: {
    spendingCategory: overBudgetCategory,
  },
  parameters: {
    docs: {
      description: {
        story: 'Shows a category that is over budget (spent more than 100% of budget).',
      },
    },
  },
}

export const UnusedBudget: Story = {
  args: {
    spendingCategory: unusedCategory,
  },
  parameters: {
    docs: {
      description: {
        story: 'Shows a category with no spending yet (actualAmount is 0).',
      },
    },
  },
}

export const Inactive: Story = {
  args: {
    spendingCategory: inactiveCategory,
  },
  parameters: {
    docs: {
      description: {
        story: 'Shows an inactive spending category with reduced opacity.',
      },
    },
  },
}

export const LongName: Story = {
  args: {
    spendingCategory: longNameCategory,
  },
  parameters: {
    docs: {
      description: {
        story: 'Tests text truncation for categories with very long names.',
      },
    },
  },
}

export const HighElevation: Story = {
  args: {
    elevation: 8,
  },
}

// Budget Variance Scenarios
export const BudgetVarianceComparison: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '16px',
        padding: '16px',
        maxWidth: '100%',
      }}
    >
      <SpendingCategoryCard
        spendingCategory={foodCategory}
        showActions={false}
      />
      <SpendingCategoryCard
        spendingCategory={nearBudgetCategory}
        showActions={false}
      />
      <SpendingCategoryCard
        spendingCategory={overBudgetCategory}
        showActions={false}
      />
      <SpendingCategoryCard
        spendingCategory={unusedCategory}
        showActions={false}
      />
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story: 'Comparison of spending categories with different budget variance scenarios.',
      },
    },
  },
}

// Color Variety Showcase
export const ColorVariety: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '16px',
        padding: '16px',
        maxWidth: '100%',
      }}
    >
      <SpendingCategoryCard
        spendingCategory={housingCategory}
        showActions={false}
      />
      <SpendingCategoryCard
        spendingCategory={foodCategory}
        showActions={false}
      />
      <SpendingCategoryCard
        spendingCategory={transportationCategory}
        showActions={false}
      />
      <SpendingCategoryCard
        spendingCategory={entertainmentCategory}
        showActions={false}
      />
      <SpendingCategoryCard
        spendingCategory={shoppingCategory}
        showActions={false}
      />
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story: 'Showcase of different spending categories with various colors and left border indicators.',
      },
    },
  },
}

// Interactive Actions Grid
export const InteractiveGrid: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '16px',
        padding: '16px',
        maxWidth: '100%',
      }}
    >
      <SpendingCategoryCard
        spendingCategory={housingCategory}
        showActions={true}
        onEdit={(category) => console.log('Housing edited:', category.name)}
        onDelete={(category) => console.log('Housing deleted:', category.name)}
        onViewDetails={(category) => console.log('Housing viewed:', category.name)}
        onToggleActive={(category) => console.log('Housing toggled:', category.name)}
      />
      <SpendingCategoryCard
        spendingCategory={overBudgetCategory}
        showActions={true}
        onEdit={(category) => console.log('Medical edited:', category.name)}
        onDelete={(category) => console.log('Medical deleted:', category.name)}
        onViewDetails={(category) => console.log('Medical viewed:', category.name)}
        onToggleActive={(category) => console.log('Medical toggled:', category.name)}
      />
      <SpendingCategoryCard
        spendingCategory={unusedCategory}
        showActions={true}
        onEdit={(category) => console.log('Emergency edited:', category.name)}
        onDelete={(category) => console.log('Emergency deleted:', category.name)}
        onViewDetails={(category) => console.log('Emergency viewed:', category.name)}
        onToggleActive={(category) => console.log('Emergency toggled:', category.name)}
      />
      <SpendingCategoryCard
        spendingCategory={inactiveCategory}
        showActions={true}
        onEdit={(category) => console.log('Inactive edited:', category.name)}
        onDelete={(category) => console.log('Inactive deleted:', category.name)}
        onViewDetails={(category) => console.log('Inactive viewed:', category.name)}
        onToggleActive={(category) => console.log('Inactive toggled:', category.name)}
      />
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story: 'Interactive grid showing different budget scenarios with full action capabilities.',
      },
    },
  },
}

// Active vs Inactive comparison
export const ActiveInactiveComparison: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '16px',
        padding: '16px',
        maxWidth: '100%',
      }}
    >
      <SpendingCategoryCard
        spendingCategory={foodCategory}
        showActions={true}
        onToggleActive={(category) => console.log('Active toggled:', category.name)}
      />
      <SpendingCategoryCard
        spendingCategory={inactiveCategory}
        showActions={true}
        onToggleActive={(category) => console.log('Inactive toggled:', category.name)}
      />
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story: 'Side-by-side comparison of active and inactive spending categories.',
      },
    },
  },
}

// Mobile viewport simulation
export const MobileView: Story = {
  args: {
    spendingCategory: transportationCategory,
    showActions: true,
  },
  parameters: {
    viewport: {
      defaultViewport: 'mobile1',
    },
    docs: {
      description: {
        story: 'How the card appears on mobile devices with compact layout and icon-only actions.',
      },
    },
  },
}

// Progress Bar States
export const ProgressBarStates: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '16px',
        padding: '16px',
        maxWidth: '100%',
      }}
    >
      <SpendingCategoryCard
        spendingCategory={{
          ...housingCategory,
          name: '25% Used',
          budgetedAmount: 1000,
          actualAmount: 250,
        }}
        showActions={false}
      />
      <SpendingCategoryCard
        spendingCategory={{
          ...foodCategory,
          name: '50% Used',
          budgetedAmount: 1000,
          actualAmount: 500,
        }}
        showActions={false}
      />
      <SpendingCategoryCard
        spendingCategory={{
          ...entertainmentCategory,
          name: '75% Used',
          budgetedAmount: 1000,
          actualAmount: 750,
        }}
        showActions={false}
      />
      <SpendingCategoryCard
        spendingCategory={{
          ...nearBudgetCategory,
          name: '95% Used',
          budgetedAmount: 1000,
          actualAmount: 950,
        }}
        showActions={false}
      />
      <SpendingCategoryCard
        spendingCategory={{
          ...overBudgetCategory,
          name: '120% Used',
          budgetedAmount: 1000,
          actualAmount: 1200,
        }}
        showActions={false}
      />
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story: 'Demonstrates different progress bar states and colors based on budget usage percentage.',
      },
    },
  },
}
