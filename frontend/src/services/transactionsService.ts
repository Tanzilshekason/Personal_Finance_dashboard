import { api } from './authService'
import { Transaction, TransactionCreate, TransferCreate, PaginatedResponse } from '../types'

const TRANSACTIONS_API = '/api/transactions/'

export const transactionsService = {
  // Get all transactions with optional filtering
  async getTransactions(params?: {
    account?: number
    category?: string
    transaction_type?: 'INCOME' | 'EXPENSE'
    start_date?: string
    end_date?: string
    page?: number
    page_size?: number
  }): Promise<PaginatedResponse<Transaction>> {
    // Only pass params if they are actually our parameters
    const cleanParams = (params && typeof params === 'object' && !('queryKey' in params)) ? params : undefined
    const response = await api.get(TRANSACTIONS_API, { params: cleanParams })
    return response.data
  },

  // Get a single transaction by ID
  async getTransaction(id: number): Promise<Transaction> {
    const response = await api.get(`${TRANSACTIONS_API}${id}/`)
    return response.data
  },

  // Create a new transaction
  async createTransaction(transactionData: TransactionCreate): Promise<Transaction> {
    const response = await api.post(TRANSACTIONS_API, transactionData)
    return response.data
  },

  // Update an existing transaction
  async updateTransaction(id: number, transactionData: Partial<TransactionCreate>): Promise<Transaction> {
    const response = await api.patch(`${TRANSACTIONS_API}${id}/`, transactionData)
    return response.data
  },

  // Delete a transaction
  async deleteTransaction(id: number): Promise<void> {
    await api.delete(`${TRANSACTIONS_API}${id}/`)
  },

  // Transfer between accounts
  async transferFunds(transferData: TransferCreate): Promise<{ message: string }> {
    const response = await api.post(`${TRANSACTIONS_API}transfer/`, transferData)
    return response.data
  },

  // Export transactions as CSV
  async exportTransactions(params?: {
    account?: number
    start_date?: string
    end_date?: string
  }): Promise<Blob> {
    const cleanParams = (params && typeof params === 'object') ? params : undefined
    const response = await api.get(`${TRANSACTIONS_API}export/`, {
      params: cleanParams,
      responseType: 'blob',
    })
    return response.data
  },

  // Import transactions from CSV
  async importTransactions(file: File, accountId: number): Promise<{ imported_count: number; error_count: number; errors: string[] }> {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await api.post(`${TRANSACTIONS_API}import/`, formData, {
      params: { account_id: accountId },
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },
}

export default transactionsService