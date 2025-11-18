import type { Meta, StoryObj } from '@storybook/react'
import { ProjectionChart } from './ProjectionChart'
import type { FinancialProjection } from '../schemas/FinancialProjection.schema'

// Helper function to generate sample projection data
const generateProjections = (
  accountId: string,
  startBalance: number,
  monthlyContribution: number,
  annualGrowthRate: number,
  months: number,
  startDate = new Date('2024-01-01')
): FinancialProjection[] => {
  const projections: FinancialProjection[] = []
  let currentBalance = startBalance
  let totalContributions = 0
  let totalGrowth = 0
  
  for (let i = 0; i <= months; i++) {
    const projectionDate = new Date(startDate)
    projectionDate.setMonth(startDate.getMonth() + i)
    
    if (i > 0) {
      // Add monthly contribution
      currentBalance += monthlyContribution
      totalContributions += monthlyContribution
      
      // Apply monthly growth
      const monthlyGrowthRate = annualGrowthRate / 12
      const growth = currentBalance * monthlyGrowthRate
      currentBalance += growth
      totalGrowth += growth
    }
    
    projections.push({
      accountId,
      projectionDate,
      projectedBalance: Math.max(0, currentBalance),
      contributionsToDate: totalContributions,
      growthToDate: totalGrowth,
    })
  }
  
  return projections
}

// Sample projection data sets
const savingsProjections = generateProjections(
  '550e8400-e29b-41d4-a716-446655440000',
  10000, // Starting balance
  500,   // Monthly contribution
  0.025, // 2.5% annual growth
  24     // 2 years
)

const investmentProjections = generateProjections(
  '550e8400-e29b-41d4-a716-446655440001',
  25000, // Starting balance
  1000,  // Monthly contribution
  0.08,  // 8% annual growth
  60     // 5 years
)

const retirementProjections = generateProjections(
  '550e8400-e29b-41d4-a716-446655440002',
  100000, // Starting balance
  800,    // Monthly contribution
  0.065,  // 6.5% annual growth
  120     // 10 years
)

const shortTermProjections = generateProjections(
  '550e8400-e29b-41d4-a716-446655440003',
  5000,  // Starting balance
  250,   // Monthly contribution
  0.01,  // 1% annual growth
  12     // 1 year
)

const volatileProjections = generateProjections(
  '550e8400-e29b-41d4-a716-446655440004',
  15000, // Starting balance
  300,   // Monthly contribution
  -0.02, // -2% annual growth (market downturn)
  18     // 1.5 years
)

const lowGrowthProjections = generateProjections(
  '550e8400-e29b-41d4-a716-446655440005',
  50000, // Starting balance
  100,   // Monthly contribution
  0.005, // 0.5% annual growth
  36     // 3 years
)

const aggressiveGrowthProjections = generateProjections(
  '550e8400-e29b-41d4-a716-446655440006',
  5000,  // Starting balance
  1500,  // Monthly contribution
  0.12,  // 12% annual growth
  48     // 4 years
)

const meta: Meta<typeof ProjectionChart> = {
  title: 'Components/ProjectionChart',
  component: ProjectionChart,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'A chart component for displaying financial projections with balance growth over time, featuring customizable appearance and mobile-first responsive design.',
      },
    },
  },
  argTypes: {
    projections: {
      description: 'Array of financial projections to display',
      control: { type: 'object' },
    },
    title: {
      description: 'Chart title',
      control: { type: 'text' },
    },
    height: {
      description: 'Chart height in pixels',
      control: { type: 'range', min: 200, max: 600, step: 50 },
    },
    showArea: {
      description: 'Whether to show the area under the line',
      control: { type: 'boolean' },
    },
    showGrid: {
      description: 'Whether to show grid lines',
      control: { type: 'boolean' },
    },
    compact: {
      description: 'Whether the chart is in compact mode',
      control: { type: 'boolean' },
    },
    loading: {
      description: 'Whether the chart is loading',
      control: { type: 'boolean' },
    },
    colorScheme: {
      description: 'Chart color theme',
      control: { type: 'select' },
      options: ['primary', 'success', 'warning', 'error'],
    },
    showGrowthInfo: {
      description: 'Whether to show growth information',
      control: { type: 'boolean' },
    },
  },
  args: {
    projections: savingsProjections,
    title: 'Balance Projection',
    height: 300,
    showArea: true,
    showGrid: true,
    compact: false,
    loading: false,
    colorScheme: 'primary',
    showGrowthInfo: true,
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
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
    height: 250,
  },
}

export const LineOnly: Story = {
  args: {
    showArea: false,
    title: 'Line Chart View',
  },
}

export const NoGrid: Story = {
  args: {
    showGrid: false,
    title: 'Clean View (No Grid)',
  },
}

export const Loading: Story = {
  args: {
    loading: true,
  },
}

export const NoData: Story = {
  args: {
    projections: [],
    title: 'No Data Available',
  },
}

// Color Scheme Stories
export const SuccessTheme: Story = {
  args: {
    colorScheme: 'success',
    title: 'Savings Account Growth',
    projections: savingsProjections,
  },
}

export const WarningTheme: Story = {
  args: {
    colorScheme: 'warning',
    title: 'Moderate Growth Account',
    projections: lowGrowthProjections,
  },
}

export const ErrorTheme: Story = {
  args: {
    colorScheme: 'error',
    title: 'Volatile Investment Account',
    projections: volatileProjections,
  },
}

// Different Projection Scenarios
export const InvestmentGrowth: Story = {
  args: {
    projections: investmentProjections,
    title: 'Investment Portfolio (5 Years)',
    colorScheme: 'success',
    height: 350,
  },
}

export const RetirementPlanning: Story = {
  args: {
    projections: retirementProjections,
    title: '401(k) Retirement Projection (10 Years)',
    height: 400,
  },
}

export const ShortTermSavings: Story = {
  args: {
    projections: shortTermProjections,
    title: 'Emergency Fund (1 Year)',
    colorScheme: 'success',
    height: 250,
  },
}

export const AggressiveGrowth: Story = {
  args: {
    projections: aggressiveGrowthProjections,
    title: 'High-Growth Investment (4 Years)',
    colorScheme: 'warning',
    height: 350,
  },
}

export const MarketDownturn: Story = {
  args: {
    projections: volatileProjections,
    title: 'Market Downturn Scenario',
    colorScheme: 'error',
    showGrowthInfo: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Shows how a portfolio might perform during negative market conditions.',
      },
    },
  },
}

// Responsive and Layout Stories
export const ResponsiveComparison: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <ProjectionChart
          projections={savingsProjections}
          title="Desktop View"
          height={250}
          showArea={true}
          compact={false}
        />
        <ProjectionChart
          projections={savingsProjections}
          title="Mobile View"
          height={250}
          showArea={true}
          compact={true}
        />
      </div>
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story: 'Side-by-side comparison of desktop and mobile chart layouts.',
      },
    },
  },
}

export const MultipleScenarios: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: '20px',
        padding: '20px',
      }}
    >
      <ProjectionChart
        projections={savingsProjections}
        title="Conservative Savings"
        colorScheme="success"
        height={300}
      />
      <ProjectionChart
        projections={investmentProjections}
        title="Balanced Investment"
        colorScheme="primary"
        height={300}
      />
      <ProjectionChart
        projections={aggressiveGrowthProjections}
        title="Aggressive Growth"
        colorScheme="warning"
        height={300}
      />
      <ProjectionChart
        projections={volatileProjections}
        title="Market Volatility"
        colorScheme="error"
        height={300}
      />
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story: 'Multiple projection scenarios with different growth patterns and color schemes.',
      },
    },
  },
}

export const DifferentTimeframes: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
        gap: '20px',
        padding: '20px',
      }}
    >
      <ProjectionChart
        projections={shortTermProjections}
        title="1 Year Projection"
        height={280}
        showArea={false}
      />
      <ProjectionChart
        projections={savingsProjections}
        title="2 Year Projection"
        height={280}
      />
      <ProjectionChart
        projections={investmentProjections}
        title="5 Year Projection"
        height={280}
      />
      <ProjectionChart
        projections={retirementProjections}
        title="10 Year Projection"
        height={280}
        compact={true}
      />
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story: 'Comparison of different projection timeframes from 1 year to 10 years.',
      },
    },
  },
}

// Feature Showcase
export const FeatureShowcase: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <ProjectionChart
          projections={investmentProjections}
          title="With Area Fill"
          showArea={true}
          showGrid={true}
          height={250}
        />
        <ProjectionChart
          projections={investmentProjections}
          title="Line Only"
          showArea={false}
          showGrid={true}
          height={250}
        />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <ProjectionChart
          projections={investmentProjections}
          title="With Grid"
          showGrid={true}
          height={250}
        />
        <ProjectionChart
          projections={investmentProjections}
          title="Without Grid"
          showGrid={false}
          height={250}
        />
      </div>
    </div>
  ),
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story: 'Showcase of different visual features: area fill vs line, grid vs no grid.',
      },
    },
  },
}

// Mobile viewport simulation
export const MobileView: Story = {
  args: {
    projections: investmentProjections,
    title: 'Mobile Investment Projection',
    compact: true,
    height: 250,
  },
  parameters: {
    viewport: {
      defaultViewport: 'mobile1',
    },
    docs: {
      description: {
        story: 'How the chart appears on mobile devices with compact layout and optimized spacing.',
      },
    },
  },
}

// Growth Statistics Focus
export const GrowthStatsFocus: Story = {
  args: {
    projections: retirementProjections,
    title: 'Retirement Growth Analysis',
    showGrowthInfo: true,
    height: 350,
  },
  parameters: {
    docs: {
      description: {
        story: 'Emphasizes the growth statistics panel showing total growth, contributions, and compound growth.',
      },
    },
  },
}

export const MinimalView: Story = {
  args: {
    projections: savingsProjections,
    title: 'Minimal Chart',
    showGrowthInfo: false,
    showGrid: false,
    showArea: false,
    height: 200,
  },
  parameters: {
    docs: {
      description: {
        story: 'Minimal chart view with only essential elements for clean, simple display.',
      },
    },
  },
}
