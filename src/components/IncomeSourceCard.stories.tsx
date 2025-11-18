import type { Meta, StoryObj } from '@storybook/react'
import { IncomeSourceCard } from './IncomeSourceCard'
import type { IncomeSource } from '../schemas/IncomeSource.schema'

// Sample income source data
const primaryJob: IncomeSource = {
  id: '550e8400-e29b-41d4-a716-446655440010',
  name: 'Software Engineer - TechCorp',
  monthlyAmount: 8500.00,
  isActive: true,
  createdAt: new Date('2024-01-15'),
  updatedAt: new Date('2024-10-01'),
}

const freelanceWork: IncomeSource = {
  id: '550e8400-e29b-41d4-a716-446655440011',
  name: 'Freelance Web Development',
  monthlyAmount: 2200.50,
  isActive: true,
  createdAt: new Date('2024-03-01'),
  updatedAt: new Date('2024-09-15'),
}

const sideHustle: IncomeSource = {
  id: '550e8400-e29b-41d4-a716-446655440012',
  name: 'Online Course Sales',
  monthlyAmount: 450.75,
  isActive: true,
  createdAt: new Date('2024-02-10'),
  updatedAt: new Date('2024-10-01'),
}

const inactiveIncome: IncomeSource = {
  id: '550e8400-e29b-41d4-a716-446655440013',
  name: 'Previous Contract Work',
  monthlyAmount: 1800.00,
  isActive: false,
  createdAt: new Date('2023-12-01'),
  updatedAt: new Date('2024-06-30'),
}

const lowIncomeSource: IncomeSource = {
  id: '550e8400-e29b-41d4-a716-446655440014',
  name: 'Dividend Income',
  monthlyAmount: 125.25,
  isActive: true,
  createdAt: new Date('2024-05-01'),
  updatedAt: new Date('2024-10-01'),
}

const longNameIncome: IncomeSource = {
  id: '550e8400-e29b-41d4-a716-446655440015',
  name: 'Very Long Income Source Name That Should Be Truncated Properly',
  monthlyAmount: 3200.00,
  isActive: true,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-10-01'),
}

const meta: Meta<typeof IncomeSourceCard> = {
  title: 'Components/IncomeSourceCard',
  component: IncomeSourceCard,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'A card component for displaying income source information with mobile-first responsive design.',
      },
    },
  },
  argTypes: {
    incomeSource: {
      description: 'The income source data to display',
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
    incomeSource: primaryJob,
    compact: false,
    showActions: true,
    loading: false,
    elevation: 2,
    onEdit: (incomeSource) => console.log('Edit clicked:', incomeSource.name),
    onDelete: (incomeSource) => console.log('Delete clicked:', incomeSource.name),
    onViewDetails: (incomeSource) => console.log('View details clicked:', incomeSource.name),
    onToggleActive: (incomeSource) => console.log('Toggle active clicked:', incomeSource.name, 'isActive:', incomeSource.isActive),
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

export const Inactive: Story = {
  args: {
    incomeSource: inactiveIncome,
  },
}

export const LowAmount: Story = {
  args: {
    incomeSource: lowIncomeSource,
  },
}

export const LongName: Story = {
  args: {
    incomeSource: longNameIncome,
  },
}

export const HighElevation: Story = {
  args: {
    elevation: 8,
  },
}

// Multiple cards in grid (responsive showcase)
export const ResponsiveGrid: Story = {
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
      <IncomeSourceCard
        incomeSource={primaryJob}
        showActions={true}
        onEdit={(income) => console.log('Primary job edited:', income.name)}
        onDelete={(income) => console.log('Primary job deleted:', income.name)}
        onViewDetails={(income) => console.log('Primary job viewed:', income.name)}
        onToggleActive={(income) => console.log('Primary job toggled:', income.name)}
      />
      <IncomeSourceCard
        incomeSource={freelanceWork}
        showActions={true}
        onEdit={(income) => console.log('Freelance edited:', income.name)}
        onDelete={(income) => console.log('Freelance deleted:', income.name)}
        onViewDetails={(income) => console.log('Freelance viewed:', income.name)}
        onToggleActive={(income) => console.log('Freelance toggled:', income.name)}
      />
      <IncomeSourceCard
        incomeSource={sideHustle}
        showActions={true}
        onEdit={(income) => console.log('Side hustle edited:', income.name)}
        onDelete={(income) => console.log('Side hustle deleted:', income.name)}
        onViewDetails={(income) => console.log('Side hustle viewed:', income.name)}
        onToggleActive={(income) => console.log('Side hustle toggled:', income.name)}
      />
      <IncomeSourceCard
        incomeSource={inactiveIncome}
        showActions={true}
        onEdit={(income) => console.log('Inactive edited:', income.name)}
        onDelete={(income) => console.log('Inactive deleted:', income.name)}
        onViewDetails={(income) => console.log('Inactive viewed:', income.name)}
        onToggleActive={(income) => console.log('Inactive toggled:', income.name)}
      />
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story: 'Demonstrates how multiple income source cards look in a responsive grid layout.',
      },
    },
  },
}

// Different amounts comparison
export const AmountComparison: Story = {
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
      <IncomeSourceCard
        incomeSource={primaryJob}
        showActions={false}
      />
      <IncomeSourceCard
        incomeSource={freelanceWork}
        showActions={false}
      />
      <IncomeSourceCard
        incomeSource={lowIncomeSource}
        showActions={false}
      />
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story: 'Comparison of income sources with different amounts to show visual hierarchy.',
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
      <IncomeSourceCard
        incomeSource={primaryJob}
        showActions={true}
        onToggleActive={(income) => console.log('Active toggled:', income.name)}
      />
      <IncomeSourceCard
        incomeSource={inactiveIncome}
        showActions={true}
        onToggleActive={(income) => console.log('Inactive toggled:', income.name)}
      />
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story: 'Side-by-side comparison of active and inactive income sources.',
      },
    },
  },
}

// Mobile viewport simulation
export const MobileView: Story = {
  args: {
    incomeSource: primaryJob,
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
