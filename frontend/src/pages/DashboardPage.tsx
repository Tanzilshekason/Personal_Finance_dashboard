import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { dashboardService } from '../services/dashboardService'
import { 
  BanknotesIcon, 
  ArrowTrendingUpIcon, 
  ArrowTrendingDownIcon,
  WalletIcon,
  ScaleIcon,
  ChartBarIcon,
  PlusIcon
} from '@heroicons/react/24/outline'
import { transactionsService } from '../services/transactionsService'
import { accountsService } from '../services/accountsService'
import TransactionModal from '../components/TransactionModal'
import { TransactionCreate } from '../types'
import toast from 'react-hot-toast'
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip as RechartsTooltip,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts'

const COLORS = ['#091426', '#3B82F6', '#8B5CF6', '#F43F5E', '#F59E0B', '#10B981', '#06B6D4']

const DashboardPage = () => {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)

  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: dashboardService.getSummary,
  })

  const { data: accounts } = useQuery({
    queryKey: ['accounts'],
    queryFn: accountsService.getAccounts,
  })

  const createMutation = useMutation({
    mutationFn: (data: TransactionCreate) => transactionsService.createTransaction(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] })
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
      toast.success('Transaction added!')
      setIsModalOpen(false)
    },
    onError: (error: any) => toast.error(error.response?.data?.detail || 'Failed to add transaction')
  })

  const handleAddTransaction = (data: TransactionCreate) => {
    createMutation.mutate(data)
  }

  if (summaryLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-900"></div>
      </div>
    )
  }

  const stats = [
    { name: 'Total Balance', value: `$${summary?.total_balance?.toLocaleString() || '0.00'}`, icon: WalletIcon, color: 'text-blue-600', bg: 'bg-blue-50' },
    { name: 'Monthly Income', value: `$${summary?.monthly_income?.toLocaleString() || '0.00'}`, icon: ArrowTrendingUpIcon, color: 'text-green-600', bg: 'bg-green-50' },
    { name: 'Monthly Expenses', value: `$${summary?.monthly_expenses?.toLocaleString() || '0.00'}`, icon: ArrowTrendingDownIcon, color: 'text-red-600', bg: 'bg-red-50' },
    { name: 'Net Worth', value: `$${(summary?.net_worth?.net_worth || summary?.total_balance || 0).toLocaleString()}`, icon: BanknotesIcon, color: 'text-primary-900', bg: 'bg-primary-50' },
  ]

  const spendingData = summary?.spending_distribution?.map((item: any) => ({
    name: item.category,
    value: parseFloat(item.amount.toString())
  })) || []

  const cashFlowData = summary?.monthly_cash_flow || []
  const netWorthTrend = cashFlowData.map((item: any) => ({
    month: item.month,
    amount: item.income - item.expense
  }))

  const totalAssets = summary?.net_worth?.assets || summary?.total_balance || 0
  const totalLiabilities = summary?.net_worth?.liabilities || 0
  const equityRatio = totalAssets > 0 ? ((totalAssets - totalLiabilities) / totalAssets * 100).toFixed(1) : '0.0'

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Financial Overview</h1>
          <p className="text-gray-500">Your net position has increased by <span className="font-bold text-green-600">{summary?.net_worth?.net_position_change || '12.4'}%</span> this quarter.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="btn-primary text-sm py-1.5 px-4 flex items-center gap-2"
          >
            <PlusIcon className="h-4 w-4" />
            Add Transaction
          </button>
        </div>
      </header>

      {/* Main Stats */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <div key={item.name} className="card flex items-center hover:shadow-md transition-all duration-300">
            <div className={`p-4 rounded-xl ${item.bg} ${item.color} mr-4`}>
              <item.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500">{item.name}</p>
              <p className="text-2xl font-bold text-gray-900 data-text">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Monthly Cash Flow - Spans 8 columns */}
        <div className="card lg:col-span-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <ChartBarIcon className="h-5 w-5 text-primary-600" />
              Monthly Cash Flow
            </h3>
            <div className="flex items-center gap-4 text-xs font-medium">
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-green-500"></div> Income</div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-500"></div> Expense</div>
            </div>
          </div>
          <div className="h-80 w-full">
            {cashFlowData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cashFlowData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 500 }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 500 }}
                    tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                  />
                  <RechartsTooltip 
                    cursor={{ fill: 'rgba(241, 245, 249, 0.5)' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: any, name: any) => [`$${value.toLocaleString()}`, name === 'income' ? 'Monthly Income' : 'Monthly Expense']}
                  />
                  <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} barSize={24} />
                  <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-2">
                <ChartBarIcon className="h-8 w-8 opacity-20" />
                <p className="text-sm italic">Insufficient data for cash flow analysis.</p>
              </div>
            )}
          </div>
        </div>

        {/* Net Worth Analysis - Spans 4 columns */}
        <div className="card lg:col-span-4 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <ScaleIcon className="h-5 w-5 text-primary-600" />
              Net Worth
            </h3>
            <span className="badge-success">{equityRatio}% Equity</span>
          </div>
          
          <div className="flex-1 space-y-6">
            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={netWorthTrend}>
                  <defs>
                    <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#091426" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#091426" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="amount" stroke="#091426" fillOpacity={1} fill="url(#colorNet)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  <span>Assets</span>
                  <span className="text-green-600">${totalAssets.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5">
                  <div className="bg-green-500 h-1.5 rounded-full" style={{ width: '100%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  <span>Liabilities</span>
                  <span className="text-red-500">-${totalLiabilities.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5">
                  <div 
                    className="bg-red-500 h-1.5 rounded-full" 
                    style={{ width: `${totalAssets > 0 ? (totalLiabilities / totalAssets * 100) : 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Spending Distribution - Spans 12 columns since Budget Alerts were removed */}
        <div className="card lg:col-span-12">
          <h3 className="text-lg font-bold text-gray-900 mb-8 flex items-center gap-2">
            <PieChartIcon className="h-5 w-5 text-primary-600" />
            Spending Distribution
          </h3>
          <div className="flex flex-col md:flex-row items-center justify-around gap-12">
            <div className="h-64 w-64 shrink-0">
              {spendingData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={spendingData}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={110}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {spendingData.map((_entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      formatter={(value: any, name: any) => [`$${value.toLocaleString()}`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full rounded-full border-4 border-dashed border-gray-100 flex items-center justify-center text-gray-300 text-xs text-center p-4">
                  No spending data.
                </div>
              )}
            </div>
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
              {spendingData.map((item: any, index: number) => (
                <div key={item.name} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                    <span className="text-sm font-semibold text-gray-600 uppercase tracking-tight">{item.name}</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 font-mono">${item.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <TransactionModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddTransaction}
        accounts={accounts || []}
        isLoading={createMutation.isPending}
      />
    </div>
  )
}

// Custom Icons
const PieChartIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 1 0 7.5 7.5h-7.5V6Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0 0 13.5 3v7.5Z" />
  </svg>
)

export default DashboardPage


