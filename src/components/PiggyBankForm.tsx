import React, { useState, useEffect } from 'react'
import {
  Box,
  Card,
  CardContent,
  CardActions,
  TextField,
  Button,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Divider,
  useTheme,
  useMediaQuery,
  InputAdornment,
  FormHelperText,
} from '@mui/material'
import {
  Save,
  Cancel,
  AccountBalance,
  TrendingUp,
  AttachMoney,
} from '@mui/icons-material'
import { 
  PiggyBankAccountSchema, 
  PiggyBankAccountCreateSchema,
  type PiggyBankAccount
} from '../schemas/PiggyBankAccount.schema'

export interface PiggyBankFormData {
  name: string
  accountType: 'savings' | 'checking' | 'investment' | 'retirement'
  currentBalance: number
  monthlyContribution: number
  annualGrowthRate: number
}

export interface PiggyBankFormProps {
  /** Initial data for editing (undefined for create mode) */
  initialData?: PiggyBankAccount
  /** Whether the form is in loading state */
  loading?: boolean
  /** Whether the form is in compact mode (for smaller screens) */
  compact?: boolean
  /** Custom title for the form */
  title?: string
  /** Callback when form is submitted with valid data */
  onSubmit?: (data: PiggyBankFormData) => void | Promise<void>
  /** Callback when form is cancelled */
  onCancel?: () => void
  /** Custom error message to display */
  error?: string
  /** Whether to show the cancel button */
  showCancel?: boolean
  /** Custom submit button text */
  submitText?: string
  /** Custom cancel button text */
  cancelText?: string
}

const accountTypeOptions = [
  { value: 'savings', label: 'Savings Account' },
  { value: 'checking', label: 'Checking Account' },
  { value: 'investment', label: 'Investment Account' },
  { value: 'retirement', label: 'Retirement Account' },
] as const

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)
}

const formatPercentage = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 3,
  }).format(value)
}

export const PiggyBankForm: React.FC<PiggyBankFormProps> = ({
  initialData,
  loading = false,
  compact = false,
  title,
  onSubmit,
  onCancel,
  error,
  showCancel = true,
  submitText,
  cancelText = 'Cancel',
}) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const isCompact = compact || isMobile

  const isEditMode = Boolean(initialData)
  const defaultTitle = isEditMode ? 'Edit Account' : 'Create New Account'

  // Form state
  const [formData, setFormData] = useState<PiggyBankFormData>({
    name: initialData?.name || '',
    accountType: (initialData?.accountType as PiggyBankFormData['accountType']) || 'savings',
    currentBalance: initialData?.currentBalance || 0,
    monthlyContribution: initialData?.monthlyContribution || 0,
    annualGrowthRate: initialData?.annualGrowthRate || 0.02,
  })

  // Validation state
  const [errors, setErrors] = useState<Partial<Record<keyof PiggyBankFormData, string>>>({})
  const [touched, setTouched] = useState<Partial<Record<keyof PiggyBankFormData, boolean>>>({})

  // Update form data when initialData changes
  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        accountType: initialData.accountType as PiggyBankFormData['accountType'],
        currentBalance: initialData.currentBalance,
        monthlyContribution: initialData.monthlyContribution,
        annualGrowthRate: initialData.annualGrowthRate,
      })
    }
  }, [initialData])

  // Validate form data
  const validateField = (field: keyof PiggyBankFormData, value: any) => {
    const testData = { ...formData, [field]: value }
    
    try {
      if (isEditMode) {
        PiggyBankAccountSchema.parse({
          ...initialData,
          ...testData,
        })
      } else {
        PiggyBankAccountCreateSchema.parse(testData)
      }
      return null
    } catch (error: any) {
      const fieldError = error.issues?.find((issue: any) => 
        issue.path.includes(field)
      )
      return fieldError?.message || 'Invalid value'
    }
  }

  const handleFieldChange = (field: keyof PiggyBankFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Validate field if it has been touched
    if (touched[field]) {
      const error = validateField(field, value)
      setErrors(prev => ({ ...prev, [field]: error || undefined }))
    }
  }

  const handleFieldBlur = (field: keyof PiggyBankFormData) => {
    setTouched(prev => ({ ...prev, [field]: true }))
    const error = validateField(field, formData[field])
    setErrors(prev => ({ ...prev, [field]: error || undefined }))
  }

  const validateAllFields = (): boolean => {
    const newErrors: Partial<Record<keyof PiggyBankFormData, string>> = {}
    const newTouched: Partial<Record<keyof PiggyBankFormData, boolean>> = {}

    for (const field of Object.keys(formData) as (keyof PiggyBankFormData)[]) {
      newTouched[field] = true
      const error = validateField(field, formData[field])
      if (error) {
        newErrors[field] = error
      }
    }

    setTouched(newTouched)
    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    
    if (!validateAllFields()) {
      return
    }

    if (onSubmit) {
      await onSubmit(formData)
    }
  }

  const handleCancel = () => {
    if (onCancel) {
      onCancel()
    }
  }

  // Calculate projected annual growth
  const projectedAnnualGrowth = formData.currentBalance * formData.annualGrowthRate +
    formData.monthlyContribution * 12

  return (
    <Card
      component="form"
      onSubmit={handleSubmit}
      sx={{
        maxWidth: isCompact ? '100%' : 600,
        width: '100%',
        mx: 'auto',
      }}
    >
      <CardContent sx={{ p: isCompact ? 2 : 3 }}>
        {/* Title */}
        <Typography 
          variant={isCompact ? 'h6' : 'h5'} 
          component="h2" 
          gutterBottom
          sx={{ mb: 3, fontWeight: 600 }}
        >
          {title || defaultTitle}
        </Typography>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Form Fields */}
        <Box display="flex" flexDirection="column" gap={3}>
          {/* Account Name */}
          <TextField
            label="Account Name"
            value={formData.name}
            onChange={(e) => handleFieldChange('name', e.target.value)}
            onBlur={() => handleFieldBlur('name')}
            error={Boolean(errors.name && touched.name)}
            helperText={touched.name ? errors.name : 'Enter a descriptive name for your account'}
            required
            fullWidth
            disabled={loading}
            placeholder="e.g., Emergency Fund, Vacation Savings"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <AccountBalance />
                </InputAdornment>
              ),
            }}
          />

          {/* Account Type */}
          <FormControl 
            fullWidth 
            required 
            error={Boolean(errors.accountType && touched.accountType)}
            disabled={loading}
          >
            <InputLabel>Account Type</InputLabel>
            <Select
              value={formData.accountType}
              label="Account Type"
              onChange={(e) => handleFieldChange('accountType', e.target.value)}
              onBlur={() => handleFieldBlur('accountType')}
            >
              {accountTypeOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
            {touched.accountType && errors.accountType && (
              <FormHelperText>{errors.accountType}</FormHelperText>
            )}
            {!errors.accountType && (
              <FormHelperText>Choose the type of account</FormHelperText>
            )}
          </FormControl>

          {/* Current Balance */}
          <TextField
            label="Current Balance"
            type="number"
            value={formData.currentBalance}
            onChange={(e) => handleFieldChange('currentBalance', Number(e.target.value))}
            onBlur={() => handleFieldBlur('currentBalance')}
            error={Boolean(errors.currentBalance && touched.currentBalance)}
            helperText={
              touched.currentBalance && errors.currentBalance
                ? errors.currentBalance
                : `Current value: ${formatCurrency(formData.currentBalance)}`
            }
            required
            fullWidth
            disabled={loading}
            inputProps={{ min: 0, step: 0.01 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <AttachMoney />
                </InputAdornment>
              ),
            }}
          />

          {/* Monthly Contribution */}
          <TextField
            label="Monthly Contribution"
            type="number"
            value={formData.monthlyContribution}
            onChange={(e) => handleFieldChange('monthlyContribution', Number(e.target.value))}
            onBlur={() => handleFieldBlur('monthlyContribution')}
            error={Boolean(errors.monthlyContribution && touched.monthlyContribution)}
            helperText={
              touched.monthlyContribution && errors.monthlyContribution
                ? errors.monthlyContribution
                : `Monthly amount: ${formatCurrency(formData.monthlyContribution)} (can be negative for withdrawals)`
            }
            required
            fullWidth
            disabled={loading}
            inputProps={{ step: 0.01 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <AttachMoney />
                </InputAdornment>
              ),
            }}
          />

          {/* Annual Growth Rate */}
          <TextField
            label="Annual Growth Rate"
            type="number"
            value={formData.annualGrowthRate}
            onChange={(e) => handleFieldChange('annualGrowthRate', Number(e.target.value))}
            onBlur={() => handleFieldBlur('annualGrowthRate')}
            error={Boolean(errors.annualGrowthRate && touched.annualGrowthRate)}
            helperText={
              touched.annualGrowthRate && errors.annualGrowthRate
                ? errors.annualGrowthRate
                : `Annual rate: ${formatPercentage(formData.annualGrowthRate)} (enter as decimal, e.g., 0.025 for 2.5%)`
            }
            required
            fullWidth
            disabled={loading}
            inputProps={{ min: -1, max: 1, step: 0.001 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <TrendingUp />
                </InputAdornment>
              ),
            }}
          />

          {/* Projection Preview */}
          {projectedAnnualGrowth !== 0 && (
            <>
              <Divider sx={{ my: 1 }} />
              <Box
                sx={{
                  p: 2,
                  bgcolor: projectedAnnualGrowth > 0 ? 'success.50' : 'warning.50',
                  borderRadius: 1,
                  border: 1,
                  borderColor: projectedAnnualGrowth > 0 ? 'success.200' : 'warning.200',
                }}
              >
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Projected Annual Growth
                </Typography>
                <Typography 
                  variant="h6" 
                  color={projectedAnnualGrowth > 0 ? 'success.main' : 'warning.main'}
                  sx={{ fontWeight: 600 }}
                >
                  {formatCurrency(projectedAnnualGrowth)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Based on current balance growth + annual contributions
                </Typography>
              </Box>
            </>
          )}
        </Box>
      </CardContent>

      {/* Actions */}
      <CardActions
        sx={{
          p: isCompact ? 2 : 3,
          pt: 0,
          justifyContent: isCompact ? 'stretch' : 'flex-end',
          flexDirection: isCompact ? 'column' : 'row',
          gap: isCompact ? 1 : 2,
        }}
      >
        {isCompact ? (
          // Mobile: Full-width stacked buttons
          <>
            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={loading}
              startIcon={<Save />}
            >
              {loading ? 'Saving...' : (submitText || (isEditMode ? 'Update Account' : 'Create Account'))}
            </Button>
            {showCancel && (
              <Button
                type="button"
                variant="outlined"
                size="large"
                fullWidth
                disabled={loading}
                onClick={handleCancel}
                startIcon={<Cancel />}
              >
                {cancelText}
              </Button>
            )}
          </>
        ) : (
          // Desktop: Side-by-side buttons
          <>
            {showCancel && (
              <Button
                type="button"
                variant="outlined"
                disabled={loading}
                onClick={handleCancel}
                startIcon={<Cancel />}
              >
                {cancelText}
              </Button>
            )}
            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              startIcon={<Save />}
            >
              {loading ? 'Saving...' : (submitText || (isEditMode ? 'Update Account' : 'Create Account'))}
            </Button>
          </>
        )}
      </CardActions>
    </Card>
  )
}

export default PiggyBankForm
