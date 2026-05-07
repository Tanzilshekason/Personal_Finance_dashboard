import { useEffect } from 'react'
import { Transaction, TransactionCreate, Account } from '../types'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { XMarkIcon } from '@heroicons/react/24/outline'

const transactionSchema = z.object({
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  category: z.string().min(1, 'Category is required').max(100),
  description: z.string().max(500, 'Description too long').optional(),
  transaction_type: z.enum(['EXPENSE', 'INCOME']),
  date: z.string().min(1, 'Date is required'),
  account_id: z.number().min(1, 'Account is required'),
})

type TransactionFormValues = z.infer<typeof transactionSchema>
interface TransactionModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: TransactionCreate) => void
  accounts: Account[]
  transaction?: Transaction | null
  isLoading?: boolean
}

const TransactionModal = ({ isOpen, onClose, onSubmit, accounts, transaction, isLoading }: TransactionModalProps) => {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors }
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      amount: 0,
      category: '',
      description: '',
      transaction_type: 'EXPENSE',
      date: new Date().toISOString().split('T')[0],
      account_id: accounts[0]?.id || 0,
    }
  })

  // Watch for UI changes that depend on form state
  const transactionType = watch('transaction_type')

  useEffect(() => {
    if (transaction) {
      setValue('amount', Number(transaction.amount))
      setValue('category', transaction.category)
      setValue('description', transaction.description || '')
      setValue('transaction_type', transaction.transaction_type)
      setValue('date', transaction.date)
      setValue('account_id', transaction.account)
    } else {
      reset({
        amount: 0,
        category: '',
        description: '',
        transaction_type: 'EXPENSE',
        date: new Date().toISOString().split('T')[0],
        account_id: accounts[0]?.id || 0,
      })
    }
  }, [transaction, isOpen, accounts, setValue, reset])

  if (!isOpen) return null

  const onSubmitForm = (data: TransactionFormValues) => {
    onSubmit(data)
  }

  const categories = [
    'Food & Dining',
    'Shopping',
    'Transportation',
    'Bills & Utilities',
    'Entertainment',
    'Health & Wellness',
    'Personal Care',
    'Education',
    'Salary',
    'Investment',
    'Other'
  ]

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" onClick={onClose}>
          <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen"></span>&#8203;

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full animate-scale-in">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">
                {transaction ? 'Edit Transaction' : 'Add Transaction'}
              </h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-500 transition-colors">
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
              <div className="flex bg-gray-100 p-1 rounded-lg mb-6">
                <button
                  type="button"
                  className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${
                    transactionType === 'EXPENSE' ? 'bg-white text-red-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setValue('transaction_type', 'EXPENSE')}
                >
                  Expense
                </button>
                <button
                  type="button"
                  className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${
                    transactionType === 'INCOME' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setValue('transaction_type', 'INCOME')}
                >
                  Income
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Amount</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-gray-400">$</span>
                    <input
                      type="number"
                      step="0.01"
                      className={`input-field pl-8 ${errors.amount ? 'border-red-500' : ''}`}
                      placeholder="0.00"
                      {...register('amount', { valueAsNumber: true })}
                    />
                  </div>
                  {errors.amount && <span className="text-xs text-red-500 mt-1 block">{errors.amount.message}</span>}
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Date</label>
                  <input
                    type="date"
                    className={`input-field ${errors.date ? 'border-red-500' : ''}`}
                    {...register('date')}
                  />
                  {errors.date && <span className="text-xs text-red-500 mt-1 block">{errors.date.message}</span>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Account</label>
                <select
                  className={`input-field ${errors.account_id ? 'border-red-500' : ''}`}
                  {...register('account_id', { valueAsNumber: true })}
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>{acc.name} (${acc.balance.toLocaleString()})</option>
                  ))}
                </select>
                {errors.account_id && <span className="text-xs text-red-500 mt-1 block">{errors.account_id.message}</span>}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Category</label>
                <select
                  className={`input-field ${errors.category ? 'border-red-500' : ''}`}
                  {...register('category')}
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                {errors.category && <span className="text-xs text-red-500 mt-1 block">{errors.category.message}</span>}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Description</label>
                <textarea
                  className={`input-field min-h-[100px] ${errors.description ? 'border-red-500' : ''}`}
                  placeholder="What was this for?"
                  {...register('description')}
                />
                {errors.description && <span className="text-xs text-red-500 mt-1 block">{errors.description.message}</span>}
              </div>

              <div className="mt-8 pt-4 border-t border-gray-100 flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary flex-1 disabled:opacity-50"
                >
                  {isLoading ? 'Saving...' : (transaction ? 'Update' : 'Add Transaction')}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TransactionModal
