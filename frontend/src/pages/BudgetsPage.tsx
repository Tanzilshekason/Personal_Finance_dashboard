import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { budgetsService } from '../services/budgetsService'
import { PlusIcon, ChartBarIcon, PencilSquareIcon } from '@heroicons/react/24/outline'
import BudgetModal from '../components/BudgetModal'
import { Budget, BudgetCreate } from '../types'
import toast from 'react-hot-toast'

const BudgetsPage = () => {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedBudget, setSelectedBudget] = useState<Budget | null>(null)

  const { data: budgets, isLoading } = useQuery({
    queryKey: ['budgets'],
    queryFn: budgetsService.getBudgets,
  })

  const createMutation = useMutation({
    mutationFn: (data: BudgetCreate) => budgetsService.createBudget(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] })
      toast.success('Budget set successfully!')
      setIsModalOpen(false)
    },
    onError: (error: any) => toast.error(error.response?.data?.detail || 'Failed to set budget')
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: Partial<BudgetCreate> }) => 
      budgetsService.updateBudget(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] })
      toast.success('Budget updated!')
      setIsModalOpen(false)
    },
    onError: (error: any) => toast.error(error.response?.data?.detail || 'Failed to update budget')
  })

  const handleAddBudget = () => {
    setSelectedBudget(null)
    setIsModalOpen(true)
  }

  const handleEditBudget = (budget: Budget) => {
    setSelectedBudget(budget)
    setIsModalOpen(true)
  }

  const handleSubmit = (data: BudgetCreate) => {
    if (selectedBudget) {
      updateMutation.mutate({ id: selectedBudget.id, data })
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
          <h2 className="text-2xl font-bold text-gray-900">Budgets</h2>
          <p className="text-gray-500">Stay on track with your monthly spending limits.</p>
        </div>
        <button 
          onClick={handleAddBudget}
          className="btn-primary flex items-center"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Create Budget
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {budgets?.map((budget: Budget) => {
          const percentage = Math.min((budget.spent_amount / budget.budget_amount) * 100, 100)
          const isExceeded = budget.alert_exceeded
          const isNearLimit = !isExceeded && percentage > 75
          
          return (
            <div key={budget.id} className="card group hover:shadow-md transition-all duration-200">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{budget.category}</h3>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Monthly Budget</p>
                </div>
                <button 
                  onClick={() => handleEditBudget(budget)}
                  className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                >
                  <PencilSquareIcon className="h-4 w-4" />
                </button>
              </div>
              
              <div className="flex justify-between items-end mb-2">
                <div className="text-sm">
                  <span className="text-2xl font-bold text-gray-900 font-display">${budget.spent_amount.toLocaleString()}</span>
                  <span className="text-gray-400"> / ${budget.budget_amount.toLocaleString()}</span>
                </div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  isExceeded ? 'bg-red-50 text-red-700' : isNearLimit ? 'bg-amber-50 text-amber-700' : 'bg-green-50 text-green-700'
                }`}>
                  {percentage.toFixed(0)}%
                </span>
              </div>
              
              <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 rounded-full ${
                    isExceeded ? 'bg-red-600' : isNearLimit ? 'bg-amber-500' : 'bg-primary-900'
                  }`} 
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
              
              <div className="mt-6 flex justify-between items-center bg-gray-50 -mx-6 -mb-6 px-6 py-3 border-t border-gray-100">
                <p className="text-xs font-medium text-gray-500">
                  {isExceeded ? 
                    <span className="text-red-600 font-bold">Over by ${Math.abs(budget.remaining_amount).toLocaleString()}</span> : 
                    <span>${budget.remaining_amount.toLocaleString()} left</span>
                  }
                </p>
                <div className="h-1.5 w-1.5 rounded-full animate-pulse bg-primary-900"></div>
              </div>
            </div>
          )
        })}
      </div>

      {(!budgets || budgets.length === 0) && (
        <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-gray-200">
          <div className="p-4 bg-gray-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
            <ChartBarIcon className="h-10 w-10 text-gray-400" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">No budgets defined</h3>
          <p className="mt-1 text-gray-500 max-w-xs mx-auto">Set monthly spending limits for categories to stay within your means.</p>
          <div className="mt-8">
            <button 
              onClick={handleAddBudget}
              className="btn-primary inline-flex items-center"
            >
              <PlusIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
              Set First Budget
            </button>
          </div>
        </div>
      )}

      <BudgetModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        budget={selectedBudget}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  )
}

export default BudgetsPage

