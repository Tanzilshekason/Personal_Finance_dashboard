import { api } from './authService'
import { Budget, BudgetCreate } from '../types'

const BUDGETS_API = '/api/budgets/'

export const budgetsService = {
  // Get all budgets for current month (or specified month/year)
  async getBudgets(params?: { month?: number; year?: number }): Promise<Budget[]> {
    // Only pass params if they're actual budget params (not React Query context)
    const cleanParams = (params && typeof params === 'object' && ('month' in params || 'year' in params))
      ? params
      : undefined
    const response = await api.get(BUDGETS_API, { params: cleanParams })
    // Handle both paginated ({results: [...]}) and non-paginated responses
    return response.data.results ?? response.data
  },

  // Get a single budget by ID
  async getBudget(id: number): Promise<Budget> {
    const response = await api.get(`${BUDGETS_API}${id}/`)
    return response.data
  },

  // Create a new budget
  async createBudget(budgetData: BudgetCreate): Promise<Budget> {
    const response = await api.post(BUDGETS_API, budgetData)
    return response.data
  },

  // Update an existing budget
  async updateBudget(id: number, budgetData: Partial<BudgetCreate>): Promise<Budget> {
    const response = await api.patch(`${BUDGETS_API}${id}/`, budgetData)
    return response.data
  },

  // Delete a budget
  async deleteBudget(id: number): Promise<void> {
    await api.delete(`${BUDGETS_API}${id}/`)
  },

  // Get budgets that have exceeded their limits (alerts)
  async getBudgetAlerts(): Promise<Budget[]> {
    const response = await api.get(`${BUDGETS_API}alerts/`)
    return response.data.results ?? response.data
  },
}

export default budgetsService