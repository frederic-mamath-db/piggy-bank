import React from 'react'
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  Chip,
  IconButton,
  useTheme,
  useMediaQuery,
  LinearProgress,
} from '@mui/material'
import {
  Edit,
  Delete,
  Visibility,
  TrendingUp,
  TrendingDown,
  PauseCircle,
  Warning,
} from '@mui/icons-material'
import type { SpendingCategory } from '../schemas/SpendingCategory.schema'

export interface SpendingCategoryCardProps {
  /** The spending category data to display */
  spendingCategory: SpendingCategory
  /** Whether the card is in compact mode (for smaller screens) */
  compact?: boolean
  /** Whether the card shows actions (edit, delete, view) */
  showActions?: boolean
  /** Callback when edit button is clicked */
  onEdit?: (spendingCategory: SpendingCategory) => void
  /** Callback when delete button is clicked */
  onDelete?: (spendingCategory: SpendingCategory) => void
  /** Callback when view details button is clicked */
  onViewDetails?: (spendingCategory: SpendingCategory) => void
  /** Callback when toggle active status is clicked */
  onToggleActive?: (spendingCategory: SpendingCategory) => void
  /** Whether the card is in a loading state */
  loading?: boolean
  /** Custom elevation for the card */
  elevation?: number
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date)
}

const getBudgetStatus = (budgeted: number, actual?: number) => {
  if (!actual || actual === 0) {
    return { 
      status: 'unused', 
      percentage: 0, 
      chipColor: 'default' as const,
      progressColor: 'primary' as const
    }
  }
  
  const percentage = (actual / budgeted) * 100
  
  if (percentage <= 50) {
    return { 
      status: 'under', 
      percentage, 
      chipColor: 'success' as const,
      progressColor: 'success' as const
    }
  } else if (percentage <= 85) {
    return { 
      status: 'ontrack', 
      percentage, 
      chipColor: 'info' as const,
      progressColor: 'info' as const
    }
  } else if (percentage <= 100) {
    return { 
      status: 'near', 
      percentage, 
      chipColor: 'warning' as const,
      progressColor: 'warning' as const
    }
  } else {
    return { 
      status: 'over', 
      percentage, 
      chipColor: 'error' as const,
      progressColor: 'error' as const
    }
  }
}

const getBudgetStatusLabel = (status: string): string => {
  switch (status) {
    case 'unused':
      return 'Unused'
    case 'under':
      return 'Under Budget'
    case 'ontrack':
      return 'On Track'
    case 'near':
      return 'Near Limit'
    case 'over':
      return 'Over Budget'
    default:
      return 'Unknown'
  }
}

const getBudgetStatusIcon = (status: string) => {
  switch (status) {
    case 'unused':
      return PauseCircle
    case 'under':
    case 'ontrack':
      return TrendingUp
    case 'near':
      return Warning
    case 'over':
      return TrendingDown
    default:
      return undefined
  }
}

export const SpendingCategoryCard: React.FC<SpendingCategoryCardProps> = ({
  spendingCategory,
  compact = false,
  showActions = true,
  onEdit,
  onDelete,
  onViewDetails,
  onToggleActive,
  loading = false,
  elevation = 2,
}) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const isCompact = compact || isMobile

  const budgetStatus = getBudgetStatus(spendingCategory.budgetedAmount, spendingCategory.actualAmount)
  const remainingBudget = spendingCategory.budgetedAmount - (spendingCategory.actualAmount || 0)

  if (loading) {
    return (
      <Card
        elevation={elevation}
        sx={{
          minHeight: isCompact ? 200 : 240,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Loading...
        </Typography>
      </Card>
    )
  }

  return (
    <Card
      elevation={elevation}
      sx={{
        minHeight: isCompact ? 200 : 240,
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
        opacity: spendingCategory.isActive ? 1 : 0.7,
        borderLeft: `4px solid ${spendingCategory.color}`,
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: theme.shadows[elevation + 2],
        },
      }}
    >
      <CardContent sx={{ flexGrow: 1, pb: isCompact ? 1 : 2 }}>
        {/* Header with category name and status */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="flex-start"
          mb={2}
        >
          <Box flex={1} mr={1}>
            <Typography
              variant={isCompact ? 'h6' : 'h5'}
              component="h2"
              gutterBottom
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {spendingCategory.name}
            </Typography>
          </Box>
          <Box display="flex" flexDirection="column" alignItems="flex-end" gap={0.5}>
            <Chip
              size={isCompact ? 'small' : 'medium'}
              label={spendingCategory.isActive ? 'Active' : 'Inactive'}
              color={spendingCategory.isActive ? 'success' : 'default'}
              variant={spendingCategory.isActive ? 'filled' : 'outlined'}
            />
            {spendingCategory.actualAmount !== undefined && (
              <Chip
                size="small"
                label={getBudgetStatusLabel(budgetStatus.status)}
                color={budgetStatus.chipColor}
                variant="outlined"
                icon={React.createElement(getBudgetStatusIcon(budgetStatus.status) || TrendingUp)}
              />
            )}
          </Box>
        </Box>

        {/* Budget amounts */}
        <Box mb={2}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={1}
          >
            <Typography variant="body2" color="text.secondary">
              Budgeted
            </Typography>
            <Typography
              variant={isCompact ? 'h6' : 'h5'}
              fontWeight="bold"
              color="primary.main"
            >
              {formatCurrency(spendingCategory.budgetedAmount)}
            </Typography>
          </Box>
          
          {spendingCategory.actualAmount !== undefined && (
            <>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={1}
              >
                <Typography variant="body2" color="text.secondary">
                  Spent
                </Typography>
                <Typography
                  variant="body1"
                  fontWeight="medium"
                  color={budgetStatus.status === 'over' ? 'error.main' : 'text.primary'}
                >
                  {formatCurrency(spendingCategory.actualAmount)}
                </Typography>
              </Box>
              
              {/* Progress bar */}
              <Box mb={1}>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(budgetStatus.percentage, 100)}
                  color={budgetStatus.progressColor}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
              
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <Typography variant="body2" color="text.secondary">
                  Remaining
                </Typography>
                <Typography
                  variant="body2"
                  fontWeight="medium"
                  color={remainingBudget >= 0 ? 'success.main' : 'error.main'}
                >
                  {formatCurrency(remainingBudget)}
                </Typography>
              </Box>
            </>
          )}
        </Box>

        {/* Dates section - only show in non-compact mode */}
        {!isCompact && (
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mt={2}
            pt={1}
            borderTop={1}
            borderColor="divider"
          >
            <Box>
              <Typography variant="caption" color="text.secondary">
                Created
              </Typography>
              <Typography variant="body2">
                {formatDate(spendingCategory.createdAt)}
              </Typography>
            </Box>
            <Box textAlign="right">
              <Typography variant="caption" color="text.secondary">
                Updated
              </Typography>
              <Typography variant="body2">
                {formatDate(spendingCategory.updatedAt)}
              </Typography>
            </Box>
          </Box>
        )}
      </CardContent>

      {/* Actions */}
      {showActions && (
        <CardActions
          sx={{
            px: 2,
            pb: 1.5,
            justifyContent: isCompact ? 'center' : 'flex-end',
            flexWrap: 'wrap',
            gap: 0.5,
          }}
        >
          {isCompact ? (
            // Mobile: Icon buttons only
            <>
              {onViewDetails && (
                <IconButton
                  size="small"
                  onClick={() => onViewDetails(spendingCategory)}
                  aria-label={`View details for ${spendingCategory.name}`}
                >
                  <Visibility />
                </IconButton>
              )}
              {onToggleActive && (
                <IconButton
                  size="small"
                  onClick={() => onToggleActive(spendingCategory)}
                  aria-label={`Toggle ${spendingCategory.name} active status`}
                  color={spendingCategory.isActive ? 'default' : 'success'}
                >
                  {spendingCategory.isActive ? <PauseCircle /> : <TrendingUp />}
                </IconButton>
              )}
              {onEdit && (
                <IconButton
                  size="small"
                  onClick={() => onEdit(spendingCategory)}
                  aria-label={`Edit ${spendingCategory.name}`}
                >
                  <Edit />
                </IconButton>
              )}
              {onDelete && (
                <IconButton
                  size="small"
                  onClick={() => onDelete(spendingCategory)}
                  aria-label={`Delete ${spendingCategory.name}`}
                  color="error"
                >
                  <Delete />
                </IconButton>
              )}
            </>
          ) : (
            // Desktop: Text buttons
            <>
              {onViewDetails && (
                <Button
                  size="small"
                  startIcon={<Visibility />}
                  onClick={() => onViewDetails(spendingCategory)}
                >
                  View
                </Button>
              )}
              {onToggleActive && (
                <Button
                  size="small"
                  startIcon={spendingCategory.isActive ? <PauseCircle /> : <TrendingUp />}
                  onClick={() => onToggleActive(spendingCategory)}
                  color={spendingCategory.isActive ? 'warning' : 'success'}
                >
                  {spendingCategory.isActive ? 'Deactivate' : 'Activate'}
                </Button>
              )}
              {onEdit && (
                <Button
                  size="small"
                  startIcon={<Edit />}
                  onClick={() => onEdit(spendingCategory)}
                >
                  Edit
                </Button>
              )}
              {onDelete && (
                <Button
                  size="small"
                  startIcon={<Delete />}
                  onClick={() => onDelete(spendingCategory)}
                  color="error"
                >
                  Delete
                </Button>
              )}
            </>
          )}
        </CardActions>
      )}
    </Card>
  )
}

export default SpendingCategoryCard
