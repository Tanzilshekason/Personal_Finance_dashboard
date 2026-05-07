import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { transactionsService } from '../services/transactionsService'
import { accountsService } from '../services/accountsService'
import { 
  ArrowDownTrayIcon, 
  ArrowUpTrayIcon, 
  DocumentTextIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline'
import toast from 'react-hot-toast'

const ExportPage = () => {
  const queryClient = useQueryClient()
  const [exportAccountId, setExportAccountId] = useState<string>('')
  const [importAccountId, setImportAccountId] = useState<string>('')
  const [importFile, setImportFile] = useState<File | null>(null)
  const [isExporting, setIsExporting] = useState(false)

  const { data: accounts } = useQuery({
    queryKey: ['accounts'],
    queryFn: accountsService.getAccounts,
  })

  const importMutation = useMutation({
    mutationFn: ({ file, accountId }: { file: File, accountId: number }) => 
      transactionsService.importTransactions(file, accountId),
    onSuccess: (data) => {
      if (data.error_count === 0) {
        toast.success(`Successfully imported ${data.imported_count} transactions!`)
      } else {
        toast.error(`Imported ${data.imported_count} transactions with ${data.error_count} errors.`)
      }
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] })
      setImportFile(null)
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to import transactions.')
    }
  })

  const handleExport = async () => {
    try {
      setIsExporting(true)
      const params = exportAccountId ? { account: parseInt(exportAccountId) } : undefined
      const blob = await transactionsService.exportTransactions(params)
      
      const url = window.URL.createObjectURL(new Blob([blob]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `transactions_${new Date().toISOString().split('T')[0]}.csv`)
      document.body.appendChild(link)
      link.click()
      link.parentNode?.removeChild(link)
      
      toast.success('Export completed successfully!')
    } catch (error) {
      toast.error('Failed to export transactions.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImportFile(e.target.files[0])
    }
  }

  const handleImport = () => {
    if (!importFile) {
      toast.error('Please select a file to import.')
      return
    }
    if (!importAccountId) {
      toast.error('Please select an account for the import.')
      return
    }
    importMutation.mutate({ file: importFile, accountId: parseInt(importAccountId) })
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Data Management</h2>
        <p className="text-gray-500 mt-1">Export your data or bulk import transactions from CSV files.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Export Card */}
        <div className="card">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-primary-50 rounded-lg text-primary-900">
              <ArrowDownTrayIcon className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold">Export Transactions</h3>
          </div>
          
          <p className="text-sm text-gray-600 mb-6">
            Download your financial history in CSV format. You can filter by specific account or export everything.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Filter by Account (Optional)</label>
              <select 
                className="input-field"
                value={exportAccountId}
                onChange={(e) => setExportAccountId(e.target.value)}
              >
                <option value="">All Accounts</option>
                {accounts?.map((acc) => (
                  <option key={acc.id} value={acc.id}>{acc.name}</option>
                ))}
              </select>
            </div>

            <button 
              onClick={handleExport}
              disabled={isExporting}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {isExporting ? 'Preparing File...' : (
                <>
                  <ArrowDownTrayIcon className="h-5 w-5" />
                  Download CSV
                </>
              )}
            </button>
          </div>
        </div>

        {/* Import Card */}
        <div className="card">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-primary-50 rounded-lg text-primary-900">
              <ArrowUpTrayIcon className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold">Bulk Import</h3>
          </div>

          <p className="text-sm text-gray-600 mb-6">
            Upload a CSV file to add multiple transactions at once. Requires choosing a destination account.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Target Account</label>
              <select 
                className="input-field"
                value={importAccountId}
                onChange={(e) => setImportAccountId(e.target.value)}
              >
                <option value="">Select an account...</option>
                {accounts?.map((acc) => (
                  <option key={acc.id} value={acc.id}>{acc.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">CSV File</label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-primary-100 border-dashed rounded-lg hover:border-primary-300 transition-colors cursor-pointer group relative">
                <div className="space-y-1 text-center">
                  <DocumentTextIcon className="mx-auto h-10 w-10 text-gray-300 group-hover:text-primary-400 transition-colors" />
                  <div className="flex text-sm text-gray-600">
                    <label className="relative cursor-pointer rounded-md font-semibold text-primary-900 focus-within:outline-none">
                      <span>{importFile ? importFile.name : 'Upload a file'}</span>
                      <input 
                        type="file" 
                        className="sr-only" 
                        accept=".csv"
                        onChange={handleFileChange}
                      />
                    </label>
                    {!importFile && <p className="pl-1">or drag and drop</p>}
                  </div>
                  <p className="text-xs text-gray-500">CSV files only</p>
                </div>
              </div>
            </div>

            <button 
              onClick={handleImport}
              disabled={importMutation.isPending || !importFile || !importAccountId}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:bg-gray-300 disabled:border-gray-300"
            >
              {importMutation.isPending ? 'Importing...' : (
                <>
                  <ArrowUpTrayIcon className="h-5 w-5" />
                  Start Import
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Info/Guide Section */}
      <div className="bg-white rounded-lg border border-primary-100 p-6">
        <div className="flex items-start gap-4">
          <div className="p-2 bg-blue-50 rounded-full text-blue-600">
            <InformationCircleIcon className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-bold text-gray-900">CSV Import Guide</h4>
            <p className="text-sm text-gray-600 mt-1">
              Your CSV file should include the following columns: <span className="font-mono bg-gray-50 px-1 rounded">date</span>, <span className="font-mono bg-gray-50 px-1 rounded">amount</span>, <span className="font-mono bg-gray-50 px-1 rounded">category</span>, <span className="font-mono bg-gray-50 px-1 rounded">type</span> (INCOME/EXPENSE), and <span className="font-mono bg-gray-50 px-1 rounded">description</span>.
            </p>
            <div className="mt-4 flex flex-wrap gap-4">
              <div className="flex items-center gap-2 text-xs text-gray-500 italic">
                <CheckCircleIcon className="h-4 w-4 text-green-500" />
                Date format: YYYY-MM-DD
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500 italic">
                <CheckCircleIcon className="h-4 w-4 text-green-500" />
                Amounts must be positive
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500 italic">
                <ExclamationCircleIcon className="h-4 w-4 text-amber-500" />
                Headers must match exactly
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ExportPage
