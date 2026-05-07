import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { transactionsService } from '../services/transactionsService'
import { accountsService } from '../services/accountsService'
import { 
  PlusIcon, 
  ArrowUpIcon, 
  ArrowDownIcon,
  FunnelIcon,
  ArrowDownTrayIcon,
  PencilSquareIcon,
  TrashIcon
} from '@heroicons/react/24/outline'
import TransactionModal from '../components/TransactionModal'
import { Transaction, TransactionCreate } from '../types'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const TransactionsPage = () => {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)
  const [filters, setFilters] = useState({
    page: 1,
    page_size: 10
  })

  const { data: transactions, isLoading } = useQuery({
    queryKey: ['transactions', filters],
    queryFn: () => transactionsService.getTransactions(filters),
  })

  const { data: accounts } = useQuery({
    queryKey: ['accounts'],
    queryFn: accountsService.getAccounts,
  })

  const createMutation = useMutation({
    mutationFn: (data: TransactionCreate) => transactionsService.createTransaction(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] })
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
      toast.success('Transaction added!')
      setIsModalOpen(false)
    },
    onError: (error: any) => toast.error(error.response?.data?.detail || 'Failed to add transaction')
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: Partial<TransactionCreate> }) => 
      transactionsService.updateTransaction(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] })
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
      toast.success('Transaction updated!')
      setIsModalOpen(false)
    },
    onError: (error: any) => toast.error(error.response?.data?.detail || 'Failed to update transaction')
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => transactionsService.deleteTransaction(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] })
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
      toast.success('Transaction deleted')
    },
    onError: (error: any) => toast.error('Failed to delete transaction')
  })

  const handleAddTransaction = () => {
    setSelectedTransaction(null)
    setIsModalOpen(true)
  }

  const handleEditTransaction = (tx: Transaction) => {
    setSelectedTransaction(tx)
    setIsModalOpen(true)
  }

  const handleDeleteTransaction = (id: number) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleSubmit = (data: TransactionCreate) => {
    if (selectedTransaction) {
      updateMutation.mutate({ id: selectedTransaction.id, data })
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Transactions</h2>
          <p className="text-gray-500">A detailed list of all your financial activities.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">

          <button 
            onClick={handleAddTransaction}
            className="btn-primary flex-1 sm:flex-none flex items-center justify-center gap-2"
          >
            <PlusIcon className="h-5 w-5" />
            Add Transaction
          </button>
        </div>
      </div>

      <div className="card overflow-hidden !p-0">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center text-sm font-bold text-gray-500 uppercase tracking-wider">
            <FunnelIcon className="h-4 w-4 mr-2" />
            History
          </div>
          <div className="text-xs text-gray-400">
            Showing {transactions?.results?.length || 0} of {transactions?.count || 0} transactions
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
            <thead>
              <tr className="bg-white">
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Date</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Category</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Description</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-widest">Amount</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-50">
              {transactions?.results?.map((tx: Transaction) => (
                <tr key={tx.id} className="hover:bg-gray-50/80 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                    {format(new Date(tx.date), 'MMM dd, yyyy')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-primary-50 text-primary-900 border border-primary-100">
                      {tx.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                    {tx.description || <span className="text-gray-300 italic">No description</span>}
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm text-right font-bold font-display ${tx.transaction_type === 'INCOME' ? 'text-green-600' : 'text-red-600'}`}>
                    <div className="flex items-center justify-end gap-1">
                      {tx.transaction_type === 'INCOME' ? '+' : '-'}
                      ${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      {tx.transaction_type === 'INCOME' ? 
                        <ArrowUpIcon className="h-3 w-3" /> : 
                        <ArrowDownIcon className="h-3 w-3" />
                      }
                    </div>
                    <div className="text-[10px] font-medium text-gray-400 uppercase tracking-tighter">
                      {tx.account_name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end gap-2 transition-opacity">
                      <button 
                        onClick={() => handleEditTransaction(tx)}
                        className="p-1.5 text-gray-400 hover:text-primary-900 hover:bg-primary-50 rounded-lg transition-colors"
                      >
                        <PencilSquareIcon className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteTransaction(tx.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {(!transactions?.results || transactions.results.length === 0) && (
            <div className="text-center py-20 bg-white">
              <div className="p-4 bg-gray-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <FunnelIcon className="h-8 w-8 text-gray-300" />
              </div>
              <h3 className="text-gray-900 font-bold">No transactions found</h3>
              <p className="text-gray-500 text-sm mt-1">Start tracking your spending by adding a transaction.</p>
              <button 
                onClick={handleAddTransaction}
                className="mt-6 btn-primary inline-flex items-center"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Add First Transaction
              </button>
            </div>
          )}
        </div>

        {/* Pagination */}
        {transactions && transactions.count > filters.page_size && (
          <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
            <button 
              disabled={filters.page === 1}
              onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
              className="btn-secondary py-1 text-xs disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
              Page {filters.page} of {Math.ceil(transactions.count / filters.page_size)}
            </span>
            <button 
              disabled={filters.page >= Math.ceil(transactions.count / filters.page_size)}
              onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
              className="btn-secondary py-1 text-xs disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>

      <TransactionModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        accounts={accounts || []}
        transaction={selectedTransaction}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  )
}

export default TransactionsPage

