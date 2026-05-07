// User types
export interface User {
  id: number
  email: string
  first_name: string
  last_name: string
  date_joined: string
}

export interface AuthTokens {
  access: string
  refresh: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData extends LoginCredentials {
  first_name: string
  last_name: string
}

// Alias used in RegisterPage
export type RegisterCredentials = RegisterData

// Account types
export interface Account {
  id: number
  name: string
  account_type: 'CASH' | 'BANK' | 'CREDIT'
  balance: number
  currency: string
  created_at: string
  updated_at: string
}

export interface AccountCreate {
  name: string
  account_type: 'CASH' | 'BANK' | 'CREDIT'
  initial_balance?: number
  currency: string
}

export interface AccountUpdate {
  name?: string
  account_type?: 'CASH' | 'BANK' | 'CREDIT'
  currency?: string
}

// Transaction types
export interface Transaction {
  id: number
  amount: number
  category: string
  description: string
  transaction_type: 'INCOME' | 'EXPENSE'
  date: string
  account: number
  account_name?: string
  created_at: string
  updated_at: string
}

export interface TransactionCreate {
  amount: number
  category: string
  description?: string
  transaction_type: 'INCOME' | 'EXPENSE'
  date: string
  account_id: number
}

export interface TransferCreate {
  from_account: number
  to_account: number
  amount: number
  description?: string
  date: string
}

// Budget types
export interface Budget {
  id: number
  category: string
  budget_amount: number
  spent_amount: number
  remaining_amount: number
  alert_exceeded: boolean
  month: number
  year: number
  created_at: string
  updated_at: string
}

export interface BudgetCreate {
  category: string
  budget_amount: number
}

// Dashboard types
export interface DashboardSummary {
  total_balance: number
  monthly_income: number
  monthly_expenses: number
  recent_transactions_count: number
  accounts_count: number
  budget_alerts?: BudgetAlert[]
  net_worth?: {
    assets: number
    liabilities: number
    net_worth: number
    net_position_change: number
  }
  monthly_cash_flow?: MonthlyCashFlow[]
  spending_distribution?: { category: string; amount: number }[]
}

export interface CategorySpending {
  category: string
  amount: number
  transaction_count: number
}

export interface IncomeExpenseTrend {
  month: string
  income: number
  expense: number
  transaction_count: number
}

// Reports types
export interface NetWorth {
  total_assets: number
  total_liabilities: number
  net_worth: number
  cash_balance: number
  total_assets_count: number
  total_liabilities_count: number
}

export interface AssetLiability {
  id: number
  name: string
  amount: number
  type: 'ASSET' | 'LIABILITY'
  description?: string
  created_at: string
  updated_at: string
}

export interface BudgetAlert {
  id: number
  category: string
  budget_amount: number
  spent_amount: number
  remaining_amount: number
  percent_used: number
  status: 'WARNING' | 'DANGER'
}

export interface MonthlyCashFlow {
  month: string
  income: number
  expense: number
  net: number
}

// API Response types
export interface ApiResponse<T> {
  data?: T
  error?: string
  detail?: string
}

export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

// Report types
export interface TaxBreakdownItem {
  category: string
  amount: number
  count: number
}

export interface TaxSummary {
  tax_year: number
  total_income: number
  total_expenses: number
  total_deductible_expenses: number
  taxable_income: number
  income_transactions_count: number
  deductible_expenses_count: number
  deductible_categories: string[]
  income_breakdown: TaxBreakdownItem[]
  deductible_breakdown: TaxBreakdownItem[]
  note: string
}

export interface ReportTransaction {
  id: number
  date: string
  amount: number
  category: string
  description: string
  type: 'INCOME' | 'EXPENSE'
  account_name: string | null
}

export interface CategoryBreakdown {
  category: string
  amount: number
  transaction_count: number
}

export interface FinancialReport {
  summary: {
    total_transactions: number
    total_income: number
    total_expense: number
    net_flow: number
    date_range: { start_date: string | null; end_date: string | null }
    filters: { category: string | null; account_id: string | null }
  }
  transactions: ReportTransaction[]
  category_breakdown: CategoryBreakdown[]
}