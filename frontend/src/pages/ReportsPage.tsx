import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { dashboardService } from '../services/dashboardService'
import { reportsService } from '../services/reportsService'
import { accountsService } from '../services/accountsService'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts'
import { MonthlyCashFlow, NetWorth, FinancialReport, TaxSummary } from '../types'
import toast from 'react-hot-toast'

const COLORS = ['#3B82F6', '#8B5CF6', '#F43F5E', '#F59E0B', '#10B981', '#06B6D4', '#EC4899', '#14B8A6']

const EXPENSE_CATEGORIES = [
  'Food & Dining', 'Shopping', 'Transportation', 'Entertainment',
  'Healthcare', 'Utilities', 'Housing', 'Education', 'Medical',
  'Charity', 'Home Office', 'Personal Care', 'Subscriptions', 'Travel', 'Other',
]

// ─── Helper ───────────────────────────────────────────────────────────────────
const fmt = (n: number | undefined | null) =>
  typeof n === 'number' ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'

const formatDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

// ─── Component ────────────────────────────────────────────────────────────────
const ReportsPage = () => {
  /* ── Trend month selector (for cash-flow / spending / net-worth charts) ── */
  const today = new Date()
  const [selectedMonth, setSelectedMonth] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  )

  /* ── Filter panel state ────────────────────────────────────────────────── */
  const [filterStartDate, setFilterStartDate] = useState('')
  const [filterEndDate, setFilterEndDate] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [filterAccountId, setFilterAccountId] = useState('')

  /* ── Tax year & FY toggle ────────────────────────────────────────────────── */
  const [taxYear, setTaxYear] = useState(new Date().getFullYear())
  const [useFinancialYear, setUseFinancialYear] = useState(false)

  /* ── Export loading states ─────────────────────────────────────────── */
  const [csvLoading, setCsvLoading] = useState(false)
  const [pdfLoading, setPdfLoading] = useState(false)

  // Quick filter helpers
  const applyQuickFilter = (type: 'this-month' | 'last-month' | 'this-year') => {
    const d = new Date()
    let start, end
    if (type === 'this-month') {
      start = new Date(d.getFullYear(), d.getMonth(), 1)
      end = new Date(d.getFullYear(), d.getMonth() + 1, 0)
    } else if (type === 'last-month') {
      start = new Date(d.getFullYear(), d.getMonth() - 1, 1)
      end = new Date(d.getFullYear(), d.getMonth(), 0)
    } else {
      start = new Date(d.getFullYear(), 0, 1)
      end = new Date(d.getFullYear(), 11, 31)
    }
    setFilterStartDate(formatDate(start))
    setFilterEndDate(formatDate(end))
  }



  // ── Queries ────────────────────────────────────────────────────────────
  const { data: accounts } = useQuery({
    queryKey: ['accounts-list'],
    queryFn: () => accountsService.getAccounts(),
  })

  const { data: cashFlow, isLoading: cashFlowLoading } = useQuery<MonthlyCashFlow[]>({
    queryKey: ['monthly-cash-flow', selectedMonth],
    queryFn: () => {
      const [year, month] = selectedMonth.split('-').map(Number)
      const startDate = formatDate(new Date(year, month - 6, 1))
      const endDate = formatDate(new Date(year, month, 0))
      return reportsService.getMonthlyCashFlow({ start_date: startDate, end_date: endDate })
    },
  })

  const { data: categorySpending, isLoading: categoryLoading } = useQuery({
    queryKey: ['category-spending-report', selectedMonth],
    queryFn: () => {
      const [year, month] = selectedMonth.split('-').map(Number)
      return dashboardService.getCategorySpending({ month, year })
    },
  })

  const { data: netWorth, isLoading: netWorthLoading } = useQuery<NetWorth>({
    queryKey: ['net-worth-report', selectedMonth],
    queryFn: () => {
      const [year, month] = selectedMonth.split('-').map(Number)
      const date = formatDate(new Date(year, month, 0))
      return reportsService.getNetWorth({ date })
    },
  })

  // Filtered financial report (respects filter panel)
  const reportParams = {
    ...(filterStartDate && { start_date: filterStartDate }),
    ...(filterEndDate && { end_date: filterEndDate }),
    ...(filterCategory && { category: filterCategory }),
    ...(filterAccountId && { account_id: filterAccountId }),
  }

  const { data: financialReport, isLoading: reportLoading, refetch: refetchReport } = useQuery<FinancialReport>({
    queryKey: ['financial-report', filterStartDate, filterEndDate, filterCategory, filterAccountId],
    queryFn: () => reportsService.getFinancialReport(reportParams),
  })

  // Tax summary query
  const { data: taxSummary, isLoading: taxLoading } = useQuery<TaxSummary>({
    queryKey: ['tax-summary', taxYear, useFinancialYear],
    queryFn: () => reportsService.getTaxSummary({ year: taxYear, use_fy: useFinancialYear }),
  })

  // ── CSV Export handler ─────────────────────────────────────────────────
  const handleExportCSV = async (all = false) => {
    setCsvLoading(true)
    try {
      const params = all ? {} : reportParams
      await reportsService.exportCSV(params)
      toast.success(all ? 'All history exported to CSV' : 'Filtered report exported to CSV')
    } catch (err: any) {
      console.error('CSV export failed', err)
      let msg = 'Failed to export CSV. Please check your connection.'
      
      // If error data is a blob, we need to read it as text
      if (err.response?.data instanceof Blob) {
        const reader = new FileReader()
        reader.onload = () => {
          try {
            const errorObj = JSON.parse(reader.result as string)
            toast.error(errorObj.detail || msg)
          } catch (e) {
            toast.error(msg)
          }
        }
        reader.readAsText(err.response.data)
      } else {
        msg = err.response?.data?.detail || msg
        toast.error(msg)
      }
    } finally {
      setCsvLoading(false)
    }
  }

  // ── PDF Export handler ─────────────────────────────────────────────────
  const handleExportPDF = async () => {
    setPdfLoading(true)
    try {
      await reportsService.exportPDF(reportParams)
      toast.success('PDF report generated successfully')
    } catch (err: any) {
      console.error('PDF export failed', err)
      let msg = 'Failed to generate PDF report.'

      // If error data is a blob, we need to read it as text
      if (err.response?.data instanceof Blob) {
        const reader = new FileReader()
        reader.onload = () => {
          try {
            const errorObj = JSON.parse(reader.result as string)
            toast.error(errorObj.detail || msg)
          } catch (e) {
            toast.error(msg)
          }
        }
        reader.readAsText(err.response.data)
      } else {
        msg = err.response?.data?.detail || msg
        toast.error(msg)
      }
    } finally {
      setPdfLoading(false)
    }
  }

  // ── Derived chart data ─────────────────────────────────────────────────
  const spendingData = categorySpending?.map((item: any) => ({
    name: item.category,
    value: parseFloat(item.amount.toString()),
  })) || []

  const netWorthData = cashFlow?.map((item: MonthlyCashFlow) => ({
    month: item.month,
    amount: item.net,
  })) || []

  const chartsLoading = cashFlowLoading || categoryLoading || netWorthLoading

  // ── Tax year range ─────────────────────────────────────────────────────
  const currentYear = new Date().getFullYear()
  const taxYears = Array.from({ length: 5 }, (_, i) => currentYear - i)

  return (
    <div className="space-y-8 animate-fade-in pb-16">

      {/* ─── Page Header ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Financial Reports</h2>
          <p className="text-gray-500">In-depth analysis with filters, exports, and tax insights.</p>
        </div>

      </div>

      {/* ─── KPI 24: Filter Panel ─────────────────────────────────────── */}
      <div className="card border border-blue-100 bg-gradient-to-br from-blue-50/60 to-white">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-5 rounded-full bg-blue-500"></div>
          <h3 className="text-base font-bold text-gray-900">Report Filters</h3>
          <span className="text-xs text-gray-400 ml-1">Apply to see filtered report &amp; export below</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Date from */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">From Date</label>
            <input
              type="date"
              value={filterStartDate}
              onChange={(e) => setFilterStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 outline-none transition-all bg-white"
            />
          </div>
          {/* Date to */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">To Date</label>
            <input
              type="date"
              value={filterEndDate}
              onChange={(e) => setFilterEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 outline-none transition-all bg-white"
            />
          </div>
          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Category</label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 outline-none transition-all bg-white"
            >
              <option value="">All Categories</option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          {/* Account */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Account</label>
            <select
              value={filterAccountId}
              onChange={(e) => setFilterAccountId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 outline-none transition-all bg-white"
            >
              <option value="">All Accounts</option>
              {accounts?.map((acc) => (
                <option key={acc.id} value={String(acc.id)}>{acc.name}</option>
              ))}
            </select>
          </div>
        </div>
        {/* Action row */}
        <div className="flex flex-wrap items-center justify-between gap-4 mt-6 pt-4 border-t border-blue-100">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mr-1">Quick Select:</span>
            <button onClick={() => applyQuickFilter('this-month')} className="px-3 py-1 bg-white border border-gray-200 rounded-md text-[11px] font-bold text-gray-600 hover:border-blue-300 hover:text-blue-600 transition-all shadow-sm">This Month</button>
            <button onClick={() => applyQuickFilter('last-month')} className="px-3 py-1 bg-white border border-gray-200 rounded-md text-[11px] font-bold text-gray-600 hover:border-blue-300 hover:text-blue-600 transition-all shadow-sm">Last Month</button>
            <button onClick={() => applyQuickFilter('this-year')} className="px-3 py-1 bg-white border border-gray-200 rounded-md text-[11px] font-bold text-gray-600 hover:border-blue-300 hover:text-blue-600 transition-all shadow-sm">This Year</button>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setFilterStartDate('')
                setFilterEndDate('')
                setFilterCategory('')
                setFilterAccountId('')
              }}
              className="px-5 py-2 text-sm font-semibold text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
            >
              Clear
            </button>
            <button
              onClick={() => refetchReport()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold shadow-md hover:bg-blue-700 transition-all active:scale-95"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>

      {/* ─── KPI 23 & 25: Report Summary + CSV Export ────────────────── */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-5 rounded-full bg-indigo-500"></div>
            <h3 className="text-base font-bold text-gray-900">Monthly Expense Report</h3>
            {(filterStartDate || filterEndDate || filterCategory || filterAccountId) && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-bold uppercase tracking-wider">
                Filtered
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {/* KPI 25: Export CSV */}
            <button
              onClick={() => handleExportCSV()}
              disabled={csvLoading}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white text-sm font-bold rounded-lg shadow-sm transition-all active:scale-95"
              title="Export filtered transactions to CSV"
            >
              {csvLoading ? (
                <div className="animate-spin h-4 w-4 border-2 border-white/30 border-t-white rounded-full" />
              ) : (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              )}
              CSV
            </button>

            {/* KPI 23: Export PDF */}
            <button
              onClick={handleExportPDF}
              disabled={pdfLoading}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white text-sm font-bold rounded-lg shadow-sm transition-all active:scale-95"
              title="Generate PDF Report"
            >
              {pdfLoading ? (
                <div className="animate-spin h-4 w-4 border-2 border-white/30 border-t-white rounded-full" />
              ) : (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              )}
              PDF
            </button>

            {/* Export All Data */}
            <button
              onClick={() => handleExportCSV(true)}
              disabled={csvLoading}
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-black disabled:opacity-50 text-white text-sm font-bold rounded-lg shadow-sm transition-all active:scale-95"
              title="Export all-time data to CSV"
            >
              Export All
            </button>
          </div>
        </div>

        {/* Summary stat cards */}
        {reportLoading ? (
          <div className="py-12 flex justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {[
                {
                  label: 'Total Transactions',
                  value: financialReport?.summary.total_transactions?.toLocaleString() ?? '0',
                  color: 'bg-gray-50 border-gray-200 text-gray-800',
                  badge: 'text-gray-500',
                },
                {
                  label: 'Total Income',
                  value: `$${fmt(financialReport?.summary.total_income)}`,
                  color: 'bg-emerald-50 border-emerald-200 text-emerald-700',
                  badge: 'text-emerald-500',
                },
                {
                  label: 'Total Expenses',
                  value: `$${fmt(financialReport?.summary.total_expense)}`,
                  color: 'bg-red-50 border-red-200 text-red-700',
                  badge: 'text-red-500',
                },
                {
                  label: 'Net Flow',
                  value: `$${fmt(financialReport?.summary.net_flow)}`,
                  color: (financialReport?.summary.net_flow ?? 0) >= 0
                    ? 'bg-blue-50 border-blue-200 text-blue-700'
                    : 'bg-orange-50 border-orange-200 text-orange-700',
                  badge: 'text-blue-500',
                },
              ].map((card) => (
                <div key={card.label} className={`p-4 rounded-xl border ${card.color}`}>
                  <p className="text-xs font-bold uppercase tracking-wider opacity-60 mb-1">{card.label}</p>
                  <p className="text-xl font-bold">{card.value}</p>
                </div>
              ))}
            </div>

            {/* Category breakdown table */}
            {(financialReport?.category_breakdown.length ?? 0) > 0 && (
              <div className="mb-6">
                <h4 className="text-sm font-bold text-gray-700 mb-3 uppercase tracking-wider">Expense by Category</h4>
                <div className="space-y-2">
                  {financialReport!.category_breakdown.map((item, idx) => {
                    const total = financialReport!.summary.total_expense || 1
                    const pct = Math.min(100, (item.amount / total) * 100)
                    return (
                      <div key={item.category} className="flex items-center gap-3 text-sm">
                        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                        <span className="w-36 font-medium text-gray-700 truncate">{item.category}</span>
                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: COLORS[idx % COLORS.length] }}></div>
                        </div>
                        <span className="w-10 text-right text-gray-400 text-xs">{pct.toFixed(0)}%</span>
                        <span className="w-24 text-right font-bold text-gray-900">${fmt(item.amount)}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Transaction list */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider">Transactions</h4>
                <span className="text-xs font-bold bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                  {financialReport?.transactions.length ?? 0} shown
                </span>
              </div>
              <div className="overflow-x-auto -mx-6">
                <table className="min-w-full divide-y divide-gray-100 text-sm">
                  <thead className="bg-gray-50 text-gray-500 font-semibold">
                    <tr>
                      <th className="px-6 py-3 text-left uppercase tracking-wider text-xs">Date</th>
                      <th className="px-6 py-3 text-left uppercase tracking-wider text-xs">Description</th>
                      <th className="px-6 py-3 text-left uppercase tracking-wider text-xs">Category</th>
                      <th className="px-6 py-3 text-left uppercase tracking-wider text-xs">Account</th>
                      <th className="px-6 py-3 text-right uppercase tracking-wider text-xs">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {financialReport?.transactions.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-gray-400 italic">
                          No transactions match the applied filters.
                        </td>
                      </tr>
                    )}
                    {financialReport?.transactions.map((t) => (
                      <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-3 whitespace-nowrap text-gray-700">{new Date(t.date).toLocaleDateString()}</td>
                        <td className="px-6 py-3 text-gray-600 max-w-[180px] truncate">{t.description}</td>
                        <td className="px-6 py-3">
                          <span className="px-2 py-0.5 bg-gray-100 rounded text-[10px] font-bold uppercase tracking-wide text-gray-600 border border-gray-200">
                            {t.category}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-gray-500 text-xs">{t.account_name ?? '—'}</td>
                        <td className={`px-6 py-3 text-right font-bold ${t.type === 'INCOME' ? 'text-emerald-600' : 'text-red-500'}`}>
                          {t.type === 'INCOME' ? '+' : '-'}${fmt(t.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ─── Trend Charts ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-8">
        <div className="card">
          <h3 className="text-lg font-bold text-gray-900 mb-6 font-display">Monthly Cash Flow Trend</h3>
          {chartsLoading ? (
            <div className="h-80 flex items-center justify-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500"></div>
            </div>
          ) : (
            <div className="h-80 w-full mb-8">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cashFlow}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <RechartsTooltip
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: any, name: any) => [`$${Number(value).toLocaleString()}`, name === 'income' ? 'Income' : 'Expense']}
                  />
                  <Legend iconType="circle" />
                  <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                  <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Cash flow table */}
          {!chartsLoading && (
            <div className="overflow-x-auto -mx-6">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50 font-semibold text-gray-600 text-xs">
                  <tr>
                    <th className="px-6 py-3 text-left uppercase tracking-wider">Period</th>
                    <th className="px-6 py-3 text-right uppercase tracking-wider">Income</th>
                    <th className="px-6 py-3 text-right uppercase tracking-wider">Expenses</th>
                    <th className="px-6 py-3 text-right uppercase tracking-wider">Net Savings</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {cashFlow?.map((item: MonthlyCashFlow) => (
                    <tr key={item.month} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900">{item.month}</td>
                      <td className="px-6 py-4 text-right text-emerald-600 font-semibold">${fmt(item.income)}</td>
                      <td className="px-6 py-4 text-right text-red-500 font-semibold">${fmt(item.expense)}</td>
                      <td className={`px-6 py-4 text-right font-bold ${item.net >= 0 ? 'text-gray-900' : 'text-red-700'}`}>
                        {item.net >= 0 ? '' : '-'}${fmt(Math.abs(item.net))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Spending + Net Worth side by side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Spending distribution */}
          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Spending Distribution</h3>
            <div className="h-64 w-full">
              {categoryLoading ? (
                <div className="h-full flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={spendingData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {spendingData.map((_: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      formatter={(value: any, name: any) => [`$${Number(value).toLocaleString()}`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="mt-4 space-y-2">
              {spendingData.map((item: any, index: number) => (
                <div key={item.name} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                    <span className="text-gray-600">{item.name}</span>
                  </div>
                  <span className="font-bold text-gray-900">${item.value.toLocaleString()}</span>
                </div>
              ))}
              {!categoryLoading && spendingData.length === 0 && (
                <div className="py-8 text-center text-gray-400 italic text-sm">No spending data for this month.</div>
              )}
            </div>
          </div>

          {/* Net Worth Analysis */}
          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Net Worth Analysis</h3>
            <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
              <div className="p-4 rounded-xl bg-blue-50 text-blue-700 border border-blue-100">
                <p className="text-xs uppercase font-bold opacity-70">Total Assets</p>
                <p className="text-xl font-bold">${fmt(netWorth?.total_assets)}</p>
              </div>
              <div className="p-4 rounded-xl bg-red-50 text-red-700 border border-red-100">
                <p className="text-xs uppercase font-bold opacity-70">Total Liabilities</p>
                <p className="text-xl font-bold">${fmt(netWorth?.total_liabilities)}</p>
              </div>
            </div>
            {netWorthLoading ? (
              <div className="h-48 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : (
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={netWorthData}>
                    <defs>
                      <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0f172a" stopOpacity={0.1} />
                        <stop offset="95%" stopColor="#0f172a" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Area type="monotone" dataKey="amount" stroke="#0f172a" fillOpacity={1} fill="url(#colorNet)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
            <p className="mt-4 text-xs text-center text-gray-400 italic">
              Estimated growth based on monthly net savings.
            </p>
          </div>
        </div>
      </div>

      {/* ─── KPI 26: Tax Summary Report ───────────────────────────────── */}
      <div className="card border border-amber-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-5 rounded-full bg-amber-500"></div>
            <h3 className="text-base font-bold text-gray-900">Tax Summary Report</h3>
          </div>
          <div className="flex items-center gap-3">
            {/* FY Toggle */}
            <div className="flex items-center bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setUseFinancialYear(false)}
                className={`px-3 py-1.5 text-[10px] font-bold rounded-md transition-all ${!useFinancialYear ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Calendar
              </button>
              <button
                onClick={() => setUseFinancialYear(true)}
                className={`px-3 py-1.5 text-[10px] font-bold rounded-md transition-all ${useFinancialYear ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Financial
              </button>
            </div>
            {/* Year selector */}
            <select
              value={taxYear}
              onChange={(e) => setTaxYear(Number(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white focus:ring-2 focus:ring-amber-400 outline-none"
            >
              {taxYears.map((y) => (
                <option key={y} value={y}>{useFinancialYear ? `FY ${y}-${y + 1}` : `Year ${y}`}</option>
              ))}
            </select>
          </div>
        </div>

        {taxLoading ? (
          <div className="py-12 flex justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-amber-400"></div>
          </div>
        ) : taxSummary ? (
          <>
            {/* Main stat cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {[
                { label: 'Total Income', value: `$${fmt(taxSummary.total_income)}`, color: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
                { label: 'Total Expenses', value: `$${fmt(taxSummary.total_expenses)}`, color: 'bg-red-50 border-red-200 text-red-700' },
                { label: 'Deductible Expenses', value: `$${fmt(taxSummary.total_deductible_expenses)}`, color: 'bg-indigo-50 border-indigo-200 text-indigo-700' },
                { label: 'Taxable Income', value: `$${fmt(taxSummary.taxable_income)}`, color: 'bg-amber-50 border-amber-200 text-amber-700' },
              ].map((card) => (
                <div key={card.label} className={`p-4 rounded-xl border ${card.color}`}>
                  <p className="text-xs font-bold uppercase tracking-wider opacity-60 mb-1">{card.label}</p>
                  <p className="text-xl font-bold">{card.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Income breakdown */}
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
                  Income Sources
                  <span className="ml-auto text-gray-400 font-normal normal-case">{taxSummary.income_transactions_count} transactions</span>
                </h4>
                {taxSummary.income_breakdown.length === 0 ? (
                  <p className="text-sm text-gray-400 italic">No income recorded for {taxYear}.</p>
                ) : (
                  <div className="space-y-2">
                    {taxSummary.income_breakdown.map((item, idx) => (
                      <div key={item.category} className="flex items-center justify-between text-sm py-1.5 border-b border-gray-100 last:border-0">
                        <span className="flex items-center gap-2 text-gray-600">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                          {item.category}
                          <span className="text-xs text-gray-400">({item.count})</span>
                        </span>
                        <span className="font-bold text-emerald-700">${fmt(item.amount)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Deductible breakdown */}
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-400 inline-block"></span>
                  Deductible Expenses
                  <span className="ml-auto text-gray-400 font-normal normal-case">{taxSummary.deductible_expenses_count} transactions</span>
                </h4>
                {taxSummary.deductible_breakdown.length === 0 ? (
                  <p className="text-sm text-gray-400 italic">
                    No deductible expenses in {taxYear}.<br />
                    <span className="font-normal text-gray-400">Deductible categories: {taxSummary.deductible_categories.join(', ')}</span>
                  </p>
                ) : (
                  <div className="space-y-2">
                    {taxSummary.deductible_breakdown.map((item, idx) => (
                      <div key={item.category} className="flex items-center justify-between text-sm py-1.5 border-b border-gray-100 last:border-0">
                        <span className="flex items-center gap-2 text-gray-600">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[(idx + 3) % COLORS.length] }}></span>
                          {item.category}
                          <span className="text-xs text-gray-400">({item.count})</span>
                        </span>
                        <span className="font-bold text-indigo-700">${fmt(item.amount)}</span>
                      </div>
                    ))}
                  </div>
                )}
                {/* Deductible categories hint */}
                <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200">
                  <p className="text-xs font-semibold text-amber-700 mb-1">Deductible Categories</p>
                  <div className="flex flex-wrap gap-1">
                    {taxSummary.deductible_categories.map((cat) => (
                      <span key={cat} className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold rounded border border-amber-200">
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Net summary bar */}
            <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-amber-50 to-white border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-1">
                  Estimated Taxable Income ({taxSummary.period_label})
                </p>
                <p className="text-3xl font-bold text-amber-800">${fmt(taxSummary.taxable_income)}</p>
                <p className="text-xs text-gray-400 mt-1">= ${fmt(taxSummary.total_income)} total income − ${fmt(taxSummary.total_deductible_expenses)} deductible expenses</p>
              </div>
              <div className="p-3 rounded-lg border border-amber-200 bg-white max-w-xs">
                <p className="text-[11px] text-amber-700 leading-relaxed">⚠️ {taxSummary.note}</p>
              </div>
            </div>
          </>
        ) : (
          <p className="text-gray-400 italic text-sm py-8 text-center">No tax data available.</p>
        )}
      </div>
    </div>
  )
}

export default ReportsPage
