import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'

// Mock the components that App imports
vi.mock('../components/Layout', () => ({
  default: () => <div data-testid="layout">Layout Component</div>
}))

vi.mock('../pages/LoginPage', () => ({
  default: () => <div data-testid="login-page">Login Page</div>
}))

vi.mock('../pages/RegisterPage', () => ({
  default: () => <div data-testid="register-page">Register Page</div>
}))

vi.mock('../pages/DashboardPage', () => ({
  default: () => <div data-testid="dashboard-page">Dashboard Page</div>
}))

vi.mock('../pages/AccountsPage', () => ({
  default: () => <div data-testid="accounts-page">Accounts Page</div>
}))

vi.mock('../pages/TransactionsPage', () => ({
  default: () => <div data-testid="transactions-page">Transactions Page</div>
}))

vi.mock('../pages/BudgetsPage', () => ({
  default: () => <div data-testid="budgets-page">Budgets Page</div>
}))

vi.mock('../pages/ReportsPage', () => ({
  default: () => <div data-testid="reports-page">Reports Page</div>
}))

vi.mock('../pages/NotFoundPage', () => ({
  default: () => <div data-testid="not-found-page">Not Found Page</div>
}))

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    isAuthenticated: false,
    isLoading: false,
    user: null,
    login: vi.fn(),
    logout: vi.fn(),
    register: vi.fn(),
  })
}))

describe('App', () => {
  it('renders login page for unauthenticated users', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>
    )
    
    expect(screen.getByTestId('login-page')).toBeInTheDocument()
  })

  it('redirects to dashboard when accessing root path', () => {
    // Mock authenticated user
    vi.mocked(require('../hooks/useAuth').useAuth).mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { id: 1, email: 'test@example.com' },
      login: vi.fn(),
      logout: vi.fn(),
      register: vi.fn(),
    })

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    )
    
    // Should redirect to dashboard and show layout
    expect(screen.getByTestId('layout')).toBeInTheDocument()
  })

  it('shows loading spinner when auth is loading', () => {
    vi.mocked(require('../hooks/useAuth').useAuth).mockReturnValue({
      isAuthenticated: false,
      isLoading: true,
      user: null,
      login: vi.fn(),
      logout: vi.fn(),
      register: vi.fn(),
    })

    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    )
    
    expect(screen.getByRole('status')).toBeInTheDocument()
  })
})