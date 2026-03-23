import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Filter, Send, Download, Eye, MoreVertical, CheckCircle, Clock, FileText } from 'lucide-react'

interface QuotesProps {
  user: any
}

export default function Quotes({ user }: QuotesProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const quotes = [
    { id: 1, quoteNumber: 'QT-2025-001', enquiryRef: 'ENQ-2025-001', agent: 'Travel World UK', totalAmount: 4500, currency: 'AED', status: 'Sent', createdAt: '2025-01-28', validUntil: '2025-02-05', responseRate: 'Best Price', services: ['Hotel', 'Transfer', 'Visa'] },
    { id: 2, quoteNumber: 'QT-2025-002', enquiryRef: 'ENQ-2025-002', agent: 'Asian Tours Pvt', totalAmount: 2800, currency: 'AED', status: 'Accepted', createdAt: '2025-01-27', validUntil: '2025-02-04', responseRate: 'Best Price', services: ['Hotel', 'Sightseeing'] },
    { id: 3, quoteNumber: 'QT-2025-003', enquiryRef: 'ENQ-2025-003', agent: 'Euro Travel Group', totalAmount: 8200, currency: 'AED', status: 'Accepted', createdAt: '2025-01-26', validUntil: '2025-02-03', responseRate: 'Best Price', services: ['Hotel', 'Transfer', 'Visa', 'Tickets'] },
    { id: 4, quoteNumber: 'QT-2025-004', enquiryRef: 'ENQ-2025-004', agent: 'Global Holidays', totalAmount: 3600, currency: 'AED', status: 'Pending', createdAt: '2025-01-28', validUntil: '2025-02-06', responseRate: 'Best Price', services: ['Hotel'] },
    { id: 5, quoteNumber: 'QT-2025-005', enquiryRef: 'ENQ-2025-005', agent: 'Des Adventures', totalAmount: 12400, currency: 'AED', status: 'Sent', createdAt: '2025-01-25', validUntil: '2025-02-02', responseRate: 'Best Price', services: ['Hotel', 'Transfer', 'Visa', 'Sightseeing'] },
    { id: 6, quoteNumber: 'QT-2025-006', enquiryRef: 'ENQ-2025-006', agent: 'Travel World UK', totalAmount: 3200, currency: 'AED', status: 'Expired', createdAt: '2025-01-20', validUntil: '2025-01-27', responseRate: 'Best Price', services: ['Hotel', 'Transfer'] },
  ]

  const filteredQuotes = quotes.filter(quote => {
    const matchesSearch = quote.quoteNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quote.agent.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quote.enquiryRef.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || quote.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Quotes</h1>
          <p className="text-slate-500 mt-1">Manage generated quotes for agents</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <p className="text-sm text-slate-500 font-medium">Total Quotes</p>
          <p className="text-2xl font-bold text-slate-800">{quotes.length}</p>
        </div>
        <div className="bg-blue-50 rounded-xl border border-blue-200 p-5">
          <p className="text-sm text-blue-600 font-medium">Pending</p>
          <p className="text-2xl font-bold text-blue-800">{quotes.filter(q => q.status === 'Pending' || q.status === 'Sent').length}</p>
        </div>
        <div className="bg-green-50 rounded-xl border border-green-200 p-5">
          <p className="text-sm text-green-600 font-medium">Accepted</p>
          <p className="text-2xl font-bold text-green-800">{quotes.filter(q => q.status === 'Accepted').length}</p>
        </div>
        <div className="bg-amber-50 rounded-xl border border-amber-200 p-5">
          <p className="text-sm text-amber-600 font-medium">Total Value</p>
          <p className="text-2xl font-bold text-amber-800">AED {quotes.reduce((sum, q) => sum + q.totalAmount, 0).toLocaleString()}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search quotes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
            >
              <option value="all">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Sent">Sent</option>
              <option value="Accepted">Accepted</option>
              <option value="Rejected">Rejected</option>
              <option value="Expired">Expired</option>
            </select>
          </div>
        </div>
      </div>

      {/* Quotes Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Quote #</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Enquiry</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Agent</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Amount</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Source</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Valid Until</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredQuotes.map((quote) => (
                <tr key={quote.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <span className="font-mono text-sm font-medium text-slate-800">{quote.quoteNumber}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-mono text-sm text-slate-600">{quote.enquiryRef}</span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-800">{quote.agent}</td>
                  <td className="px-6 py-4">
                    <span className="text-lg font-semibold text-slate-800">{quote.currency} {quote.totalAmount.toLocaleString()}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">
                      {quote.responseRate}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{quote.validUntil}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                      quote.status === 'Accepted' ? 'bg-green-100 text-green-700' :
                      quote.status === 'Sent' || quote.status === 'Pending' ? 'bg-blue-100 text-blue-700' :
                      quote.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      {quote.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/quotes/${quote.id}`}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                        title="View Quote"
                      >
                        <Eye className="w-4 h-4 text-slate-600" />
                      </Link>
                      <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors" title="Download PDF">
                        <Download className="w-4 h-4 text-slate-600" />
                      </button>
                      {quote.status === 'Pending' && (
                        <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors" title="Send to Agent">
                          <Send className="w-4 h-4 text-slate-600" />
                        </button>
                      )}
                      <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors" title="More Options">
                        <MoreVertical className="w-4 h-4 text-slate-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredQuotes.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No quotes found</p>
          </div>
        )}
      </div>
    </div>
  )
}