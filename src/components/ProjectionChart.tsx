import React from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  useTheme,
  useMediaQuery,
  Chip,
  Skeleton,
} from '@mui/material'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts'
import type { FinancialProjection } from '../schemas/FinancialProjection.schema'

export interface ProjectionChartProps {
  /** Array of financial projections to display */
  projections: FinancialProjection[]
  /** Chart title */
  title?: string
  /** Chart height in pixels */
  height?: number
  /** Whether to show the area under the line */
  showArea?: boolean
  /** Whether to show grid lines */
  showGrid?: boolean
  /** Whether the chart is in compact mode */
  compact?: boolean
  /** Whether the chart is loading */
  loading?: boolean
  /** Chart color theme */
  colorScheme?: 'primary' | 'success' | 'warning' | 'error'
  /** Whether to show growth information */
  showGrowthInfo?: boolean
}

interface ChartDataPoint {
  date: string
  projectedBalance: number
  contributionsToDate: number
  growthToDate: number
  formattedDate: string
  month: number
}

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

const formatCurrencyDetailed = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

const formatDate = (date: Date, compact = false): string => {
  if (compact) {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      year: '2-digit',
    }).format(date)
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
  }).format(date)
}

const getColorScheme = (theme: any, colorScheme: string) => {
  switch (colorScheme) {
    case 'success':
      return {
        line: theme.palette.success.main,
        area: theme.palette.success.light,
        gradient: `linear-gradient(180deg, ${theme.palette.success.light}40 0%, ${theme.palette.success.light}10 100%)`,
      }
    case 'warning':
      return {
        line: theme.palette.warning.main,
        area: theme.palette.warning.light,
        gradient: `linear-gradient(180deg, ${theme.palette.warning.light}40 0%, ${theme.palette.warning.light}10 100%)`,
      }
    case 'error':
      return {
        line: theme.palette.error.main,
        area: theme.palette.error.light,
        gradient: `linear-gradient(180deg, ${theme.palette.error.light}40 0%, ${theme.palette.error.light}10 100%)`,
      }
    default:
      return {
        line: theme.palette.primary.main,
        area: theme.palette.primary.light,
        gradient: `linear-gradient(180deg, ${theme.palette.primary.light}40 0%, ${theme.palette.primary.light}10 100%)`,
      }
  }
}

export const ProjectionChart: React.FC<ProjectionChartProps> = ({
  projections,
  title = 'Balance Projection',
  height = 300,
  showArea = true,
  showGrid = true,
  compact = false,
  loading = false,
  colorScheme = 'primary',
  showGrowthInfo = true,
}) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const isCompact = compact || isMobile
  
  const colors = getColorScheme(theme, colorScheme)

  // Transform projections data for the chart
  const chartData: ChartDataPoint[] = React.useMemo(() => {
    return projections
      .sort((a, b) => a.projectionDate.getTime() - b.projectionDate.getTime())
      .map((projection, index) => ({
        date: projection.projectionDate.toISOString(),
        projectedBalance: projection.projectedBalance,
        contributionsToDate: projection.contributionsToDate,
        growthToDate: projection.growthToDate,
        formattedDate: formatDate(projection.projectionDate, isCompact),
        month: index,
      }))
  }, [projections, isCompact])

  // Calculate growth statistics
  const growthStats = React.useMemo(() => {
    if (chartData.length === 0) return null
    
    const firstPoint = chartData[0]
    const lastPoint = chartData[chartData.length - 1]
    
    const totalGrowth = lastPoint.projectedBalance - firstPoint.projectedBalance
    const contributionsGrowth = lastPoint.contributionsToDate - firstPoint.contributionsToDate
    const compoundGrowth = lastPoint.growthToDate - firstPoint.growthToDate
    
    return {
      totalGrowth,
      contributionsGrowth,
      compoundGrowth,
      finalBalance: lastPoint.projectedBalance,
      timespan: chartData.length,
    }
  }, [chartData])

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as ChartDataPoint
      return (
        <Card elevation={4} sx={{ p: 1 }}>
          <CardContent sx={{ p: 1, '&:last-child': { pb: 1 } }}>
            <Typography variant="caption" color="text.secondary">
              {data.formattedDate}
            </Typography>
            <Typography variant="body2" fontWeight="bold">
              Balance: {formatCurrencyDetailed(data.projectedBalance)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Contributions: {formatCurrencyDetailed(data.contributionsToDate)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Growth: {formatCurrencyDetailed(data.growthToDate)}
            </Typography>
          </CardContent>
        </Card>
      )
    }
    return null
  }

  if (loading) {
    return (
      <Card>
        <CardContent>
          <Skeleton variant="text" width="40%" height={32} sx={{ mb: 2 }} />
          <Skeleton variant="rectangular" width="100%" height={height} />
        </CardContent>
      </Card>
    )
  }

  if (projections.length === 0) {
    return (
      <Card>
        <CardContent sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            No projection data available
          </Typography>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant={isCompact ? 'h6' : 'h5'} component="h2">
            {title}
          </Typography>
          {showGrowthInfo && growthStats && (
            <Box display="flex" gap={1} flexWrap="wrap">
              <Chip
                size="small"
                label={`Final: ${formatCurrency(growthStats.finalBalance)}`}
                color={colorScheme}
                variant="outlined"
              />
              {!isCompact && (
                <Chip
                  size="small"
                  label={`Growth: ${formatCurrency(growthStats.compoundGrowth)}`}
                  color={growthStats.compoundGrowth >= 0 ? 'success' : 'error'}
                  variant="filled"
                />
              )}
            </Box>
          )}
        </Box>

        {/* Chart */}
        <Box height={height}>
          <ResponsiveContainer width="100%" height="100%">
            {showArea ? (
              <AreaChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={colors.line} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={colors.line} stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                {showGrid && <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />}
                <XAxis 
                  dataKey="formattedDate"
                  stroke={theme.palette.text.secondary}
                  fontSize={isCompact ? 10 : 12}
                  interval={isCompact ? Math.floor(chartData.length / 3) : 'preserveStartEnd'}
                />
                <YAxis 
                  tickFormatter={formatCurrency}
                  stroke={theme.palette.text.secondary}
                  fontSize={isCompact ? 10 : 12}
                  width={isCompact ? 60 : 80}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="projectedBalance"
                  stroke={colors.line}
                  fillOpacity={1}
                  fill="url(#colorBalance)"
                  strokeWidth={2}
                />
              </AreaChart>
            ) : (
              <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                {showGrid && <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />}
                <XAxis 
                  dataKey="formattedDate"
                  stroke={theme.palette.text.secondary}
                  fontSize={isCompact ? 10 : 12}
                  interval={isCompact ? Math.floor(chartData.length / 3) : 'preserveStartEnd'}
                />
                <YAxis 
                  tickFormatter={formatCurrency}
                  stroke={theme.palette.text.secondary}
                  fontSize={isCompact ? 10 : 12}
                  width={isCompact ? 60 : 80}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="projectedBalance"
                  stroke={colors.line}
                  strokeWidth={2}
                  dot={{ fill: colors.line, strokeWidth: 2, r: isCompact ? 3 : 4 }}
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        </Box>

        {/* Growth Statistics - only show in non-compact mode */}
        {!isCompact && showGrowthInfo && growthStats && (
          <Box
            display="flex"
            justifyContent="space-around"
            alignItems="center"
            mt={2}
            pt={2}
            borderTop={1}
            borderColor="divider"
          >
            <Box textAlign="center">
              <Typography variant="caption" color="text.secondary">
                Total Growth
              </Typography>
              <Typography variant="body2" fontWeight="bold">
                {formatCurrency(growthStats.totalGrowth)}
              </Typography>
            </Box>
            <Box textAlign="center">
              <Typography variant="caption" color="text.secondary">
                Contributions
              </Typography>
              <Typography variant="body2" fontWeight="bold" color="primary.main">
                {formatCurrency(growthStats.contributionsGrowth)}
              </Typography>
            </Box>
            <Box textAlign="center">
              <Typography variant="caption" color="text.secondary">
                Compound Growth
              </Typography>
              <Typography 
                variant="body2" 
                fontWeight="bold"
                color={growthStats.compoundGrowth >= 0 ? 'success.main' : 'error.main'}
              >
                {formatCurrency(growthStats.compoundGrowth)}
              </Typography>
            </Box>
            <Box textAlign="center">
              <Typography variant="caption" color="text.secondary">
                Timespan
              </Typography>
              <Typography variant="body2" fontWeight="bold">
                {growthStats.timespan} months
              </Typography>
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

export default ProjectionChart
