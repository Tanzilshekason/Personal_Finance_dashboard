import { useEffect } from 'react'
import { Account, AccountCreate } from '../types'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { XMarkIcon } from '@heroicons/react/24/outline'

const accountSchema = z.object({
  name: z.string().min(1, 'Account name is required').max(100, 'Account name cannot exceed 100 characters'),
  account_type: z.enum(['BANK', 'CASH', 'CREDIT']),
  currency: z.string().min(1, 'Currency is required'),
  initial_balance: z.number().min(0, 'Initial balance cannot be negative'),
})

type AccountFormValues = z.infer<typeof accountSchema>
interface AccountModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: AccountCreate) => void
  account?: Account | null
  isLoading?: boolean
}

const AccountModal = ({ isOpen, onClose, onSubmit, account, isLoading }: AccountModalProps) => {
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors }
  } = useForm<AccountFormValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      name: '',
      account_type: 'BANK',
      currency: 'USD',
      initial_balance: 0,
    }
  })

  useEffect(() => {
    if (account) {
      setValue('name', account.name)
      setValue('account_type', account.account_type as 'BANK' | 'CASH' | 'CREDIT')
      setValue('currency', account.currency)
      setValue('initial_balance', Number(account.balance))
    } else {
      reset({
        name: '',
        account_type: 'BANK',
        currency: 'USD',
        initial_balance: 0,
      })
    }
  }, [account, isOpen, setValue, reset])

  if (!isOpen) return null

  const onSubmitForm = (data: AccountFormValues) => {
    onSubmit(data)
  }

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
                {account ? 'Edit Account' : 'Add New Account'}
              </h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-500 transition-colors">
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Account Name</label>
                <input
                  type="text"
                  className={`input-field ${errors.name ? 'border-red-500' : ''}`}
                  placeholder="e.g. Main Savings, Pocket Cash"
                  {...register('name')}
                />
                {errors.name && <span className="text-xs text-red-500 mt-1 block">{errors.name.message}</span>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Account Type</label>
                  <select
                    className={`input-field ${errors.account_type ? 'border-red-500' : ''}`}
                    {...register('account_type')}
                  >
                    <option value="BANK">Bank Account</option>
                    <option value="CASH">Cash</option>
                    <option value="CREDIT">Credit Card</option>
                  </select>
                  {errors.account_type && <span className="text-xs text-red-500 mt-1 block">{errors.account_type.message}</span>}
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Currency</label>
                  <select
                    className={`input-field ${errors.currency ? 'border-red-500' : ''}`}
                    {...register('currency')}
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="INR">INR (₹)</option>
                  </select>
                  {errors.currency && <span className="text-xs text-red-500 mt-1 block">{errors.currency.message}</span>}
                </div>
              </div>

              {!account && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Initial Balance</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-gray-400">$</span>
                    <input
                      type="number"
                      step="0.01"
                      className={`input-field pl-8 ${errors.initial_balance ? 'border-red-500' : ''}`}
                      placeholder="0.00"
                      {...register('initial_balance', { valueAsNumber: true })}
                    />
                  </div>
                  {errors.initial_balance && <span className="text-xs text-red-500 mt-1 block">{errors.initial_balance.message}</span>}
                </div>
              )}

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
                  {isLoading ? 'Saving...' : (account ? 'Update Account' : 'Create Account')}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AccountModal
