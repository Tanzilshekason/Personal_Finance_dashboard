import { api } from './authService'
import { Account, AccountCreate, AccountUpdate } from '../types'

const ACCOUNTS_API = '/api/accounts/'

export const accountsService = {
  // Get all accounts for the current user
  async getAccounts(): Promise<Account[]> {
    const response = await api.get(ACCOUNTS_API)
    // Handle both paginated ({results: [...]}) and non-paginated responses
    return response.data.results ?? response.data
  },

  // Get a single account by ID
  async getAccount(id: number): Promise<Account> {
    const response = await api.get(`${ACCOUNTS_API}${id}/`)
    return response.data
  },

  // Create a new account
  async createAccount(accountData: AccountCreate): Promise<Account> {
    const response = await api.post(ACCOUNTS_API, accountData)
    return response.data
  },

  // Update an existing account
  async updateAccount(id: number, accountData: AccountUpdate): Promise<Account> {
    const response = await api.patch(`${ACCOUNTS_API}${id}/`, accountData)
    return response.data
  },

  // Delete an account
  async deleteAccount(id: number): Promise<void> {
    await api.delete(`${ACCOUNTS_API}${id}/`)
  },

  // Get account balance
  async getAccountBalance(id: number): Promise<{ balance: number }> {
    const response = await api.get(`${ACCOUNTS_API}${id}/balance/`)
    return response.data
  },
}

export default accountsService