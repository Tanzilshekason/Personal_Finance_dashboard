import { useEffect } from 'react'
import { Budget, BudgetCreate } from '../types'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { XMarkIcon } from '@heroicons/react/24/outline'

const budgetSchema = z.object({
  category: z.string().min(1, 'Category is required').max(100, 'Category cannot exceed 100 characters'),
  budget_amount: z.number().min(0.01, 'Budget must be greater than 0'),
})

type BudgetFormValues = z.infer<typeof budgetSchema>
interface BudgetModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: BudgetCreate) => void
  budget?: Budget | null
  isLoading?: boolean
}

const BudgetModal = ({ isOpen, onClose, onSubmit, budget, isLoading }: BudgetModalProps) => {
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors }
  } = useForm<BudgetFormValues>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      category: '',
      budget_amount: 0,
    }
  })

  useEffect(() => {
    if (budget) {
      setValue('category', budget.category)
      setValue('budget_amount', Number(budget.budget_amount))
    } else {
      reset({ category: '', budget_amount: 0 })
    }
  }, [budget, isOpen, setValue, reset])

  if (!isOpen) return null

  const onSubmitForm = (data: BudgetFormValues) => {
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
                {budget ? 'Edit Budget' : 'Set New Budget'}
              </h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-500 transition-colors">
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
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
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Monthly Budget Amount</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-gray-400">$</span>
                  <input
                    type="number"
                    step="0.01"
                    className={`input-field pl-8 ${errors.budget_amount ? 'border-red-500' : ''}`}
                    placeholder="0.00"
                    {...register('budget_amount', { valueAsNumber: true })}
                  />
                </div>
                {errors.budget_amount && <span className="text-xs text-red-500 mt-1 block">{errors.budget_amount.message}</span>}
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
                  {isLoading ? 'Saving...' : (budget ? 'Update Budget' : 'Set Budget')}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BudgetModal
