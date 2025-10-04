import { ThemeProvider } from '@mui/material/styles'
import { CssBaseline, Container, Typography, Box, Card, CardContent } from '@mui/material'
import { AccountBalance } from '@mui/icons-material'
import theme from './theme'

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Box
          display="flex"
          flexDirection="column"
          alignItems="center"
          gap={3}
        >
          <Box display="flex" alignItems="center" gap={2}>
            <AccountBalance color="primary" sx={{ fontSize: 40 }} />
            <Typography variant="h1" color="primary" gutterBottom>
              Piggy Bank
            </Typography>
          </Box>
          
          <Typography variant="h2" color="text.secondary" textAlign="center">
            Personal Financial Tracking & Projection Dashboard
          </Typography>
          
          <Card sx={{ maxWidth: 600, width: '100%', mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Welcome to Your Financial Journey! 🐷💰
              </Typography>
              <Typography variant="body1" color="text.secondary">
                This application will help you track your savings, manage piggy bank accounts, 
                project future balances, and visualize your financial progress with beautiful 
                charts and insights.
              </Typography>
            </CardContent>
          </Card>
        </Box>
      </Container>
    </ThemeProvider>
  )
}

export default App
