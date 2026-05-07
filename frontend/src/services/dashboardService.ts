import { api } from './authService'
import { DashboardSummary, CategorySpending, IncomeExpenseTrend } from '../types'

const DASHBOARD_API = '/api/dashboard'

export const dashboardService = {
  // Get dashboard summary
  async getSummary(): Promise<DashboardSummary> {
    const response = await api.get(`${DASHBOARD_API}/summary/`)
    return response.data
  },

  // Get category-wise spending for current month
  async getCategorySpending(params?: {
    month?: number
    year?: number
    limit?: number
  }): Promise<CategorySpending[]> {
    const response = await api.get(`${DASHBOARD_API}/category-spending/`, { params })
    return response.data
  },

  // Get income/expense trend for the last 6 months
  async getIncomeExpenseTrend(params?: {
    months?: number
  }): Promise<IncomeExpenseTrend[]> {
    const response = await api.get(`${DASHBOARD_API}/income-expense-trend/`, { params })
    return response.data
  },
}

export default dashboardService