import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { accountsService } from '../services/accountsService'
import { PlusIcon, BanknotesIcon, PencilSquareIcon } from '@heroicons/react/24/outline'
import AccountModal from '../components/AccountModal'
import { Account, AccountCreate } from '../types'
import toast from 'react-hot-toast'

const AccountsPage = () => {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null)

  const { data: accounts, isLoading } = useQuery({
    queryKey: ['accounts'],
    queryFn: accountsService.getAccounts,
  })

  const createMutation = useMutation({
    mutationFn: (data: AccountCreate) => accountsService.createAccount(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] })
      toast.success('Account created successfully!')
      setIsModalOpen(false)
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to create account.')
    }
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: Partial<AccountCreate> }) => 
      accountsService.updateAccount(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
      toast.success('Account updated successfully!')
      setIsModalOpen(false)
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to update account.')
    }
  })

  const handleAddAccount = () => {
    setSelectedAccount(null)
    setIsModalOpen(true)
  }

  const handleEditAccount = (account: Account) => {
    setSelectedAccount(account)
    setIsModalOpen(true)
  }

  const handleSubmit = (data: AccountCreate) => {
    if (selectedAccount) {
      updateMutation.mutate({ id: selectedAccount.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-900"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Your Accounts</h2>
          <p className="text-gray-500">Manage your bank accounts, cards, and cash.</p>
        </div>
        <button 
          onClick={handleAddAccount}
          className="btn-primary flex items-center"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Add Account
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {accounts?.map((account: Account) => (
          <div key={account.id} className="card group hover:shadow-md transition-all duration-200 border-l-4 border-l-primary-900">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-primary-50 rounded-xl text-primary-900">
                <BanknotesIcon className="h-6 w-6" />
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleEditAccount(account)}
                  className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                >
                  <PencilSquareIcon className="h-4 w-4" />
                </button>
                <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full ${
                  account.balance >= 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                }`}>
                  {account.account_type}
                </span>
              </div>
            </div>
            <h3 className="text-lg font-bold text-gray-900">{account.name}</h3>
            <p className="text-3xl font-bold text-gray-900 mt-2 font-display">
              ${account.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </p>
            <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between text-xs text-gray-500">
              <span className="flex items-center">
                Refreshed {new Date(account.updated_at).toLocaleDateString()}
              </span>
              <span className="font-bold">{account.currency}</span>
            </div>
          </div>
        ))}
      </div>
      
      {(!accounts || accounts.length === 0) && (
        <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-gray-200">
          <div className="p-4 bg-gray-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
            <BanknotesIcon className="h-10 w-10 text-gray-400" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">No accounts found</h3>
          <p className="mt-1 text-gray-500 max-w-xs mx-auto">Track your balances across all your financial institutions in one place.</p>
          <div className="mt-8">
            <button 
              onClick={handleAddAccount}
              className="btn-primary inline-flex items-center"
            >
              <PlusIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
              Get Started
            </button>
          </div>
        </div>
      )}

      <AccountModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        account={selectedAccount}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  )
}

export default AccountsPage

