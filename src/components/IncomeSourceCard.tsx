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
} from '@mui/material'
import {
  Edit,
  Delete,
  Visibility,
  TrendingUp,
  PauseCircle,
} from '@mui/icons-material'
import type { IncomeSource } from '../schemas/IncomeSource.schema'

export interface IncomeSourceCardProps {
  /** The income source data to display */
  incomeSource: IncomeSource
  /** Whether the card is in compact mode (for smaller screens) */
  compact?: boolean
  /** Whether the card shows actions (edit, delete, view) */
  showActions?: boolean
  /** Callback when edit button is clicked */
  onEdit?: (incomeSource: IncomeSource) => void
  /** Callback when delete button is clicked */
  onDelete?: (incomeSource: IncomeSource) => void
  /** Callback when view details button is clicked */
  onViewDetails?: (incomeSource: IncomeSource) => void
  /** Callback when toggle active status is clicked */
  onToggleActive?: (incomeSource: IncomeSource) => void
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

export const IncomeSourceCard: React.FC<IncomeSourceCardProps> = ({
  incomeSource,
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

  // Calculate annual income
  const annualAmount = incomeSource.monthlyAmount * 12

  if (loading) {
    return (
      <Card
        elevation={elevation}
        sx={{
          minHeight: isCompact ? 180 : 220,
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
        minHeight: isCompact ? 180 : 220,
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
        opacity: incomeSource.isActive ? 1 : 0.7,
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: theme.shadows[elevation + 2],
        },
      }}
    >
      <CardContent sx={{ flexGrow: 1, pb: isCompact ? 1 : 2 }}>
        {/* Header with income source name and status */}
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
              {incomeSource.name}
            </Typography>
          </Box>
          <Chip
            size={isCompact ? 'small' : 'medium'}
            label={incomeSource.isActive ? 'Active' : 'Inactive'}
            color={incomeSource.isActive ? 'success' : 'default'}
            variant={incomeSource.isActive ? 'filled' : 'outlined'}
            icon={incomeSource.isActive ? <TrendingUp /> : <PauseCircle />}
          />
        </Box>

        {/* Monthly and Annual amounts */}
        <Box mb={2}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={1}
          >
            <Typography variant="body2" color="text.secondary">
              Monthly Income
            </Typography>
            <Typography
              variant={isCompact ? 'h6' : 'h5'}
              fontWeight="bold"
              color="primary.main"
            >
              {formatCurrency(incomeSource.monthlyAmount)}
            </Typography>
          </Box>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography variant="body2" color="text.secondary">
              Annual Projection
            </Typography>
            <Typography
              variant="body1"
              fontWeight="medium"
              color="text.primary"
            >
              {formatCurrency(annualAmount)}
            </Typography>
          </Box>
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
                {formatDate(incomeSource.createdAt)}
              </Typography>
            </Box>
            <Box textAlign="right">
              <Typography variant="caption" color="text.secondary">
                Updated
              </Typography>
              <Typography variant="body2">
                {formatDate(incomeSource.updatedAt)}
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
                  onClick={() => onViewDetails(incomeSource)}
                  aria-label={`View details for ${incomeSource.name}`}
                >
                  <Visibility />
                </IconButton>
              )}
              {onToggleActive && (
                <IconButton
                  size="small"
                  onClick={() => onToggleActive(incomeSource)}
                  aria-label={`Toggle ${incomeSource.name} active status`}
                  color={incomeSource.isActive ? 'default' : 'success'}
                >
                  {incomeSource.isActive ? <PauseCircle /> : <TrendingUp />}
                </IconButton>
              )}
              {onEdit && (
                <IconButton
                  size="small"
                  onClick={() => onEdit(incomeSource)}
                  aria-label={`Edit ${incomeSource.name}`}
                >
                  <Edit />
                </IconButton>
              )}
              {onDelete && (
                <IconButton
                  size="small"
                  onClick={() => onDelete(incomeSource)}
                  aria-label={`Delete ${incomeSource.name}`}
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
                  onClick={() => onViewDetails(incomeSource)}
                >
                  View
                </Button>
              )}
              {onToggleActive && (
                <Button
                  size="small"
                  startIcon={incomeSource.isActive ? <PauseCircle /> : <TrendingUp />}
                  onClick={() => onToggleActive(incomeSource)}
                  color={incomeSource.isActive ? 'warning' : 'success'}
                >
                  {incomeSource.isActive ? 'Deactivate' : 'Activate'}
                </Button>
              )}
              {onEdit && (
                <Button
                  size="small"
                  startIcon={<Edit />}
                  onClick={() => onEdit(incomeSource)}
                >
                  Edit
                </Button>
              )}
              {onDelete && (
                <Button
                  size="small"
                  startIcon={<Delete />}
                  onClick={() => onDelete(incomeSource)}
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

export default IncomeSourceCard
