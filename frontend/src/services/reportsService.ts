import { api } from './authService'
import { NetWorth, AssetLiability, BudgetAlert, MonthlyCashFlow, FinancialReport, TaxSummary } from '../types'

const REPORTS_API = '/api/reports'

export const reportsService = {
  // Get net worth calculation
  async getNetWorth(params?: { date?: string }): Promise<NetWorth> {
    const response = await api.get(`${REPORTS_API}/net-worth/`, { params })
    return response.data
  },

  // Get all assets and liabilities
  async getAssetsLiabilities(): Promise<AssetLiability[]> {
    const response = await api.get(`${REPORTS_API}/assets-liabilities/`)
    return response.data
  },

  // Get a single asset/liability by ID
  async getAssetLiability(id: number): Promise<AssetLiability> {
    const response = await api.get(`${REPORTS_API}/assets-liabilities/${id}/`)
    return response.data
  },

  // Create a new asset/liability
  async createAssetLiability(data: {
    name: string
    amount: number
    type: 'ASSET' | 'LIABILITY'
    description?: string
  }): Promise<AssetLiability> {
    const response = await api.post(`${REPORTS_API}/assets-liabilities/`, data)
    return response.data
  },

  // Update an existing asset/liability
  async updateAssetLiability(id: number, data: Partial<{
    name: string
    amount: number
    type: 'ASSET' | 'LIABILITY'
    description?: string
  }>): Promise<AssetLiability> {
    const response = await api.patch(`${REPORTS_API}/assets-liabilities/${id}/`, data)
    return response.data
  },

  // Delete an asset/liability
  async deleteAssetLiability(id: number): Promise<void> {
    await api.delete(`${REPORTS_API}/assets-liabilities/${id}/`)
  },

  // Get filtered financial report (JSON)
  async getFinancialReport(params?: {
    start_date?: string
    end_date?: string
    category?: string
    account_id?: string
  }): Promise<FinancialReport> {
    const response = await api.get(`${REPORTS_API}/financial-report/`, { params })
    return response.data
  },

  // Export transactions as CSV and trigger browser download
  async exportCSV(params?: {
    start_date?: string
    end_date?: string
    category?: string
    account_id?: string
  }): Promise<void> {
    const response = await api.get(`${REPORTS_API}/financial-report/`, {
      params: { ...params, export: 'csv' },
      responseType: 'blob',
    })
    const blob = new Blob([response.data], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    const sd = params?.start_date || 'all'
    const ed = params?.end_date || 'all'
    link.setAttribute('download', `transactions_${sd}_${ed}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  },

  // Export transactions as PDF and trigger browser download
  async exportPDF(params?: {
    start_date?: string
    end_date?: string
    category?: string
    account_id?: string
  }): Promise<void> {
    const response = await api.get(`${REPORTS_API}/financial-report/`, {
      params: { ...params, export: 'pdf' },
      responseType: 'blob',
    })
    const blob = new Blob([response.data], { type: 'application/pdf' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    const sd = params?.start_date || 'all'
    const ed = params?.end_date || 'all'
    link.setAttribute('download', `financial_report_${sd}_${ed}.pdf`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  },

  // Get tax summary for the year
  async getTaxSummary(params?: { year?: number; use_fy?: boolean }): Promise<TaxSummary> {
    const response = await api.get(`${REPORTS_API}/tax-summary/`, { params })
    return response.data
  },

  // Get budget alerts
  async getBudgetAlerts(): Promise<BudgetAlert[]> {
    const response = await api.get(`${REPORTS_API}/budget-alerts/`)
    return response.data
  },

  // Get monthly cash flow analysis
  async getMonthlyCashFlow(params?: { start_date?: string; end_date?: string }): Promise<MonthlyCashFlow[]> {
    const response = await api.get(`${REPORTS_API}/monthly-cash-flow/`, { params })
    return response.data
  },
}

export default reportsService