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
  AccountBalance,
  TrendingUp,
  Edit,
  Delete,
  Visibility,
} from '@mui/icons-material'
import type { PiggyBankAccount } from '../schemas/PiggyBankAccount.schema'

export interface PiggyBankCardProps {
  /** The PiggyBank account data to display */
  account: PiggyBankAccount
  /** Whether the card is in compact mode (for smaller screens) */
  compact?: boolean
  /** Whether the card shows actions (edit, delete, view) */
  showActions?: boolean
  /** Callback when edit button is clicked */
  onEdit?: (account: PiggyBankAccount) => void
  /** Callback when delete button is clicked */
  onDelete?: (account: PiggyBankAccount) => void
  /** Callback when view details button is clicked */
  onViewDetails?: (account: PiggyBankAccount) => void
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

const formatPercentage = (rate: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(rate)
}

const getAccountTypeColor = (accountType: string) => {
  switch (accountType) {
    case 'savings':
      return 'success'
    case 'checking':
      return 'primary'
    case 'investment':
      return 'secondary'
    case 'retirement':
      return 'warning'
    default:
      return 'default'
  }
}

const getAccountTypeLabel = (accountType: string): string => {
  switch (accountType) {
    case 'savings':
      return 'Savings'
    case 'checking':
      return 'Checking'
    case 'investment':
      return 'Investment'
    case 'retirement':
      return 'Retirement'
    default:
      return 'Account'
  }
}

export const PiggyBankCard: React.FC<PiggyBankCardProps> = ({
  account,
  compact = false,
  showActions = true,
  onEdit,
  onDelete,
  onViewDetails,
  loading = false,
  elevation = 2,
}) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const isCompact = compact || isMobile

  // Calculate projected annual growth
  const projectedAnnualGrowth = account.currentBalance * account.annualGrowthRate +
    account.monthlyContribution * 12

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
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: theme.shadows[elevation + 2],
        },
      }}
    >
      <CardContent sx={{ flexGrow: 1, pb: isCompact ? 1 : 2 }}>
        {/* Header with account name and type */}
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
                fontWeight: 600,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {account.name}
            </Typography>
          </Box>
          <Chip
            label={getAccountTypeLabel(account.accountType)}
            color={getAccountTypeColor(account.accountType) as any}
            size="small"
            variant="outlined"
          />
        </Box>

        {/* Current Balance */}
        <Box display="flex" alignItems="center" mb={2}>
          <AccountBalance
            color="primary"
            sx={{ mr: 1, fontSize: isCompact ? 20 : 24 }}
          />
          <Box>
            <Typography variant="body2" color="text.secondary">
              Current Balance
            </Typography>
            <Typography
              variant={isCompact ? 'h6' : 'h5'}
              component="div"
              sx={{ fontWeight: 600, color: 'primary.main' }}
            >
              {formatCurrency(account.currentBalance)}
            </Typography>
          </Box>
        </Box>

        {/* Monthly Contribution and Growth Rate */}
        <Box
          display="flex"
          justifyContent="space-between"
          flexDirection={isCompact ? 'column' : 'row'}
          gap={isCompact ? 1 : 2}
        >
          <Box flex={1}>
            <Typography variant="body2" color="text.secondary">
              Monthly Contribution
            </Typography>
            <Typography variant="body1" fontWeight={500}>
              {formatCurrency(account.monthlyContribution)}
            </Typography>
          </Box>
          <Box flex={1}>
            <Typography variant="body2" color="text.secondary">
              Annual Growth Rate
            </Typography>
            <Box display="flex" alignItems="center">
              <TrendingUp
                sx={{
                  fontSize: 16,
                  mr: 0.5,
                  color: account.annualGrowthRate >= 0 ? 'success.main' : 'error.main'
                }}
              />
              <Typography
                variant="body1"
                fontWeight={500}
                color={account.annualGrowthRate >= 0 ? 'success.main' : 'error.main'}
              >
                {formatPercentage(account.annualGrowthRate)}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Projected Annual Growth (if positive) */}
        {projectedAnnualGrowth > 0 && (
          <Box mt={2}>
            <Typography variant="body2" color="text.secondary">
              Projected Annual Growth
            </Typography>
            <Typography
              variant="body1"
              fontWeight={500}
              color="success.main"
            >
              {formatCurrency(projectedAnnualGrowth)}
            </Typography>
          </Box>
        )}
      </CardContent>

      {/* Actions */}
      {showActions && (
        <CardActions
          sx={{
            justifyContent: isCompact ? 'center' : 'flex-end',
            pt: 0,
            pb: 1,
            px: 2,
          }}
        >
          {isCompact ? (
            // Mobile: Icon buttons only
            <Box display="flex" gap={1}>
              {onViewDetails && (
                <IconButton
                  size="small"
                  onClick={() => onViewDetails(account)}
                  aria-label={`View details for ${account.name}`}
                >
                  <Visibility />
                </IconButton>
              )}
              {onEdit && (
                <IconButton
                  size="small"
                  onClick={() => onEdit(account)}
                  aria-label={`Edit ${account.name}`}
                >
                  <Edit />
                </IconButton>
              )}
              {onDelete && (
                <IconButton
                  size="small"
                  onClick={() => onDelete(account)}
                  color="error"
                  aria-label={`Delete ${account.name}`}
                >
                  <Delete />
                </IconButton>
              )}
            </Box>
          ) : (
            // Desktop: Text buttons
            <Box display="flex" gap={1}>
              {onViewDetails && (
                <Button
                  size="small"
                  onClick={() => onViewDetails(account)}
                >
                  View Details
                </Button>
              )}
              {onEdit && (
                <Button
                  size="small"
                  onClick={() => onEdit(account)}
                >
                  Edit
                </Button>
              )}
              {onDelete && (
                <Button
                  size="small"
                  color="error"
                  onClick={() => onDelete(account)}
                >
                  Delete
                </Button>
              )}
            </Box>
          )}
        </CardActions>
      )}
    </Card>
  )
}

export default PiggyBankCard
