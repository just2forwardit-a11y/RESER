import { useState, useEffect } from 'react'
import { BarChart3, TrendingUp, Users, FileText, DollarSign, Download, Filter, Star, Award, Target, UserCheck, Shield, Briefcase } from 'lucide-react'
import { enquiriesDb, agentsDb, guestsDb } from '../lib/db'

interface ReportsProps {
  user: any
}

export default function Reports({ user }: ReportsProps) {
  const [activeReport, setActiveReport] = useState('overview')
  const [dateRange, setDateRange] = useState('thisMonth')
  const [guestSearch, setGuestSearch] = useState('')
  const [guestNationality, setGuestNationality] = useState('all')
  const [stats, setStats] = useState({ totalEnquiries: 0, totalQuotes: 0, accepted: 0, rejected: 0, pending: 0, totalAgents: 0, totalGuests: 0, totalRevenue: 0, conversionRate: 0, avgResponseTime: 'N/A' })
  const [monthlyData, setMonthlyData] = useState<any[]>([])
  const [agentPerformance, setAgentPerformance] = useState<any[]>([])
  const [serviceStats] = useState<any[]>([])
  const [rolePerformance] = useState<any[]>([])
  const [guests, setGuests] = useState<any[]>([])

  useEffect(() => {
    Promise.all([enquiriesDb.getAll(), agentsDb.getAll(), guestsDb.getAll()])
      .then(([enquiries, agents, guestList]) => {
        const confirmed = enquiries.filter(e => e.status === 'Confirmed').length
        const cancelled = enquiries.filter(e => e.status === 'Cancelled').length
        const pending = enquiries.filter(e => !e.status || e.status === 'Pending').length
        const convRate = enquiries.length > 0 ? Math.round((confirmed / enquiries.length) * 100) : 0
        setStats({ totalEnquiries: enquiries.length, totalQuotes: enquiries.length, accepted: confirmed, rejected: cancelled, pending, totalAgents: agents.length, totalGuests: guestList.length, totalRevenue: 0, conversionRate: convRate, avgResponseTime: 'N/A' })

        const now = new Date()
        const months: Record<string, any> = {}
        for (let i = 5; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
          const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
          months[key] = { month: d.toLocaleString('en', { month: 'short' }), enquiries: 0, quotes: 0, accepted: 0, revenue: 0 }
        }
        enquiries.forEach(e => {
          const key = (e.created_at || '').substring(0, 7)
          if (months[key]) { months[key].enquiries++; months[key].quotes++; if (e.status === 'Confirmed') months[key].accepted++ }
        })
        setMonthlyData(Object.values(months))

        const agentMap: Record<string, any> = {}
        enquiries.forEach(e => {
          const name = e.agent_name || 'Unknown'
          if (!agentMap[name]) agentMap[name] = { name, enquiries: 0, accepted: 0, revenue: 0, flag: '🏢' }
          agentMap[name].enquiries++
          if (e.status === 'Confirmed') agentMap[name].accepted++
        })
        setAgentPerformance(Object.values(agentMap).sort((a, b) => b.enquiries - a.enquiries).slice(0, 6))

        setGuests(guestList.map(g => ({ id: g.id, name: `${g.first_name} ${g.last_name}`, email: g.email || '', nationality: g.nationality || '', flag: '🌍', passport: g.passport_number || '', phone: g.phone || '', bookings: g.total_bookings || 0, totalSpent: 0, lastVisit: g.last_visit || null, status: 'Active', repeat: (g.total_bookings || 0) > 1 })))
      })
  }, [])

  const maxRevenue = monthlyData.length > 0 ? Math.max(...monthlyData.map(d => d.revenue), 1) : 1
  const maxEnq = monthlyData.length > 0 ? Math.max(...monthlyData.map(d => d.enquiries), 1) : 1

  const reportTabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'revenue', label: 'Revenue', icon: DollarSign },
    { id: 'agents', label: 'Agent Performance', icon: Users },
    { id: 'services', label: 'Services', icon: FileText },
    { id: 'monthly', label: 'Monthly Trend', icon: TrendingUp },
    { id: 'guests', label: 'Guests', icon: UserCheck },
    { id: 'roleperformance', label: 'Role Performance', icon: Award },
  ]

  const statusColor: Record<string, string> = {
    Accepted: 'bg-green-100 text-green-700',
    Sent: 'bg-blue-100 text-blue-700',
    Pending: 'bg-amber-100 text-amber-700',
    Rejected: 'bg-red-100 text-red-700',
  }

  const getRatingColor = (rating: number) => {
    if (rating >= 90) return 'text-green-600'
    if (rating >= 75) return 'text-amber-600'
    return 'text-red-600'
  }

  const getRatingBg = (rating: number) => {
    if (rating >= 90) return 'bg-green-100'
    if (rating >= 75) return 'bg-amber-100'
    return 'bg-red-100'
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-amber-500" />
            Reports
          </h1>
          <p className="text-slate-500 text-sm mt-1">Business analytics & performance insights</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={dateRange}
              onChange={e => setDateRange(e.target.value)}
              className="text-sm text-gray-700 outline-none bg-transparent"
            >
              <option value="today">Today</option>
              <option value="thisWeek">This Week</option>
              <option value="thisMonth">This Month</option>
              <option value="lastMonth">Last Month</option>
              <option value="thisYear">This Year</option>
            </select>
          </div>
          <button className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Report Type Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {reportTabs.map(tab => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveReport(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
                activeReport === tab.id
                  ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* OVERVIEW */}
      {activeReport === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-gray-500 font-medium">Total Enquiries</p>
                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <p className="text-3xl font-bold text-slate-800">{stats.totalEnquiries}</p>
              <p className="text-xs text-green-600 mt-1 font-medium">↑ 12% vs last month</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-gray-500 font-medium">Quotes Generated</p>
                <div className="w-9 h-9 bg-purple-100 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-purple-600" />
                </div>
              </div>
              <p className="text-3xl font-bold text-slate-800">{stats.totalQuotes}</p>
              <p className="text-xs text-green-600 mt-1 font-medium">↑ 8% vs last month</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-gray-500 font-medium">Conversion Rate</p>
                <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
              </div>
              <p className="text-3xl font-bold text-slate-800">{stats.conversionRate}%</p>
              <p className="text-xs text-green-600 mt-1 font-medium">↑ 4.2% vs last month</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-gray-500 font-medium">Total Revenue</p>
                <div className="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-amber-600" />
                </div>
              </div>
              <p className="text-3xl font-bold text-slate-800">AED {(stats.totalRevenue / 1000).toFixed(0)}K</p>
              <p className="text-xs text-green-600 mt-1 font-medium">↑ 18% vs last month</p>
            </div>
          </div>

          {/* Monthly Bar Chart */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <h3 className="font-bold text-slate-700 mb-4">Monthly Enquiries vs Quotes</h3>
            <div className="flex items-end gap-4 h-40">
              {monthlyData.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex items-end gap-1 h-32">
                    <div className="flex-1 bg-blue-400 rounded-t" style={{ height: `${(d.enquiries / maxEnq) * 100}%` }} title={`Enquiries: ${d.enquiries}`} />
                    <div className="flex-1 bg-amber-400 rounded-t" style={{ height: `${(d.quotes / maxEnq) * 100}%` }} title={`Quotes: ${d.quotes}`} />
                  </div>
                  <span className="text-xs text-gray-500">{d.month}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-4 mt-2">
              <div className="flex items-center gap-1"><div className="w-3 h-3 bg-blue-400 rounded" /><span className="text-xs text-gray-500">Enquiries</span></div>
              <div className="flex items-center gap-1"><div className="w-3 h-3 bg-amber-400 rounded" /><span className="text-xs text-gray-500">Quotes</span></div>
            </div>
          </div>

          {/* Recent Quotes */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-slate-700">Recent Quotes</h3>
            </div>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Reference</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Agent</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Amount</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Status</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentQuotes.map((q, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-6 py-3 text-sm font-mono text-blue-600">{q.ref}</td>
                    <td className="px-6 py-3 text-sm text-gray-700">{q.agent}</td>
                    <td className="px-6 py-3 text-sm font-semibold text-slate-800">AED {q.amount.toLocaleString()}</td>
                    <td className="px-6 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor[q.status]}`}>{q.status}</span></td>
                    <td className="px-6 py-3 text-sm text-gray-500">{q.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REVENUE */}
      {activeReport === 'revenue' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Revenue', value: `AED ${(stats.totalRevenue / 1000).toFixed(0)}K`, sub: '↑ 18%', color: 'bg-amber-100', icon: DollarSign, iconColor: 'text-amber-600' },
              { label: 'Avg Per Quote', value: 'AED 13,237', sub: '↑ 5%', color: 'bg-green-100', icon: TrendingUp, iconColor: 'text-green-600' },
              { label: 'Accepted Quotes', value: stats.accepted, sub: 'This period', color: 'bg-blue-100', icon: BarChart3, iconColor: 'text-blue-600' },
              { label: 'Rejected Revenue', value: 'AED 48K', sub: 'Lost opportunities', color: 'bg-red-100', icon: FileText, iconColor: 'text-red-600' },
            ].map((card, i) => {
              const Icon = card.icon
              return (
                <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm text-gray-500 font-medium">{card.label}</p>
                    <div className={`w-9 h-9 ${card.color} rounded-lg flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${card.iconColor}`} />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{card.value}</p>
                  <p className="text-xs text-green-600 mt-1 font-medium">{card.sub}</p>
                </div>
              )
            })}
          </div>

          {/* Revenue Bar Chart */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <h3 className="font-bold text-slate-700 mb-4">Monthly Revenue (AED)</h3>
            <div className="flex items-end gap-4 h-48">
              {monthlyData.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs text-gray-500 font-medium">{(d.revenue / 1000).toFixed(0)}K</span>
                  <div className="w-full bg-amber-400 rounded-t hover:bg-amber-500 transition-colors" style={{ height: `${(d.revenue / maxRevenue) * 160}px` }} />
                  <span className="text-xs text-gray-500">{d.month}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Revenue by Service */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <h3 className="font-bold text-slate-700 mb-4">Revenue by Service</h3>
            <div className="space-y-4">
              {serviceStats.map((s, i) => (
                <div key={i} className="flex items-center gap-4">
                  <span className="w-36 text-sm text-gray-600 font-medium">{s.name}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-3">
                    <div className={`${s.color} rounded-full h-3 transition-all`} style={{ width: `${s.pct}%` }} />
                  </div>
                  <span className="w-28 text-sm font-semibold text-slate-700 text-right">AED {(s.revenue / 1000).toFixed(0)}K</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* AGENT PERFORMANCE */}
      {activeReport === 'agents' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-slate-700">Agent Performance Ranking</h3>
            </div>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Rank</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Agent</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Enquiries</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Accepted</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Conversion</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {agentPerformance.map((a, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${i === 0 ? 'bg-amber-100 text-amber-700' : i === 1 ? 'bg-gray-100 text-gray-600' : i === 2 ? 'bg-orange-100 text-orange-700' : 'bg-gray-50 text-gray-500'}`}>
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span>{a.flag}</span>
                        <span className="text-sm font-medium text-slate-700">{a.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{a.enquiries}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{a.accepted}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-100 rounded-full h-2">
                          <div className="bg-green-500 rounded-full h-2" style={{ width: `${Math.round((a.accepted / a.enquiries) * 100)}%` }} />
                        </div>
                        <span className="text-sm font-medium text-green-600">{Math.round((a.accepted / a.enquiries) * 100)}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-800">AED {(a.revenue / 1000).toFixed(0)}K</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SERVICES */}
      {activeReport === 'services' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <h3 className="font-bold text-slate-700 mb-4">Service Popularity</h3>
            <div className="space-y-5">
              {serviceStats.map((s, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{s.name}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-gray-500">{s.count} bookings</span>
                      <span className="text-sm font-semibold text-slate-700">AED {(s.revenue / 1000).toFixed(0)}K</span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-4">
                    <div className={`${s.color} rounded-full h-4 transition-all flex items-center justify-end pr-2`} style={{ width: `${s.pct}%` }}>
                      <span className="text-xs text-white font-bold">{s.pct}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MONTHLY TREND */}
      {activeReport === 'monthly' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-slate-700">Monthly Trend Report</h3>
            </div>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Month</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Enquiries</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Quotes</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Accepted</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Conversion</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {monthlyData.map((d, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-6 py-3 text-sm font-semibold text-slate-700">{d.month} 2024</td>
                    <td className="px-6 py-3 text-sm text-gray-600">{d.enquiries}</td>
                    <td className="px-6 py-3 text-sm text-gray-600">{d.quotes}</td>
                    <td className="px-6 py-3 text-sm text-gray-600">{d.accepted}</td>
                    <td className="px-6 py-3 text-sm font-medium text-green-600">{Math.round((d.accepted / d.quotes) * 100)}%</td>
                    <td className="px-6 py-3 text-sm font-semibold text-slate-800">AED {d.revenue.toLocaleString()}</td>
                  </tr>
                ))}
                <tr className="bg-amber-50 border-t-2 border-amber-200">
                  <td className="px-6 py-3 text-sm font-bold text-slate-800">TOTAL</td>
                  <td className="px-6 py-3 text-sm font-bold text-slate-800">{monthlyData.reduce((s, d) => s + d.enquiries, 0)}</td>
                  <td className="px-6 py-3 text-sm font-bold text-slate-800">{monthlyData.reduce((s, d) => s + d.quotes, 0)}</td>
                  <td className="px-6 py-3 text-sm font-bold text-slate-800">{monthlyData.reduce((s, d) => s + d.accepted, 0)}</td>
                  <td className="px-6 py-3 text-sm font-bold text-green-700">71%</td>
                  <td className="px-6 py-3 text-sm font-bold text-slate-800">AED {monthlyData.reduce((s, d) => s + d.revenue, 0).toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* GUESTS */}
      {activeReport === 'guests' && (
        <div className="space-y-6">
          {/* Guest Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Guests', value: guests.length, icon: Users, color: 'bg-blue-100', iconColor: 'text-blue-600', sub: '↑ 14% vs last month' },
              { label: 'Repeat Guests', value: guests.filter(g => g.repeat).length, icon: Star, color: 'bg-amber-100', iconColor: 'text-amber-600', sub: `${Math.round((guests.filter(g => g.repeat).length / guests.length) * 100)}% repeat rate` },
              { label: 'Active Guests', value: guests.filter(g => g.status === 'Active').length, icon: UserCheck, color: 'bg-green-100', iconColor: 'text-green-600', sub: 'Currently active' },
              { label: 'Avg Booking Value', value: `AED ${Math.round(guests.reduce((s, g) => s + g.totalSpent, 0) / guests.length).toLocaleString()}`, icon: DollarSign, color: 'bg-purple-100', iconColor: 'text-purple-600', sub: 'Per guest' },
            ].map((card, i) => {
              const Icon = card.icon
              return (
                <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm text-gray-500 font-medium">{card.label}</p>
                    <div className={`w-9 h-9 ${card.color} rounded-lg flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${card.iconColor}`} />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{card.value}</p>
                  <p className="text-xs text-green-600 mt-1 font-medium">{card.sub}</p>
                </div>
              )
            })}
          </div>

          {/* Search & Filter */}
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Search by name, nationality or passport..."
              value={guestSearch}
              onChange={e => setGuestSearch(e.target.value)}
              className="flex-1 border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <select
              value={guestNationality}
              onChange={e => setGuestNationality(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              {nationalities.map(n => (
                <option key={n} value={n}>{n === 'all' ? 'All Nationalities' : n}</option>
              ))}
            </select>
          </div>

          {/* Guest Table */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Guest</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Nationality</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Passport</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Contact</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Bookings</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Total Spent</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Last Visit</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredGuests.map(g => (
                  <tr key={g.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                          {g.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-slate-800">{g.name}</p>
                            {g.repeat && <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-medium">⭐ Repeat</span>}
                          </div>
                          <p className="text-xs text-gray-400">{g.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span>{g.flag}</span>
                        <span className="text-sm text-gray-600">{g.nationality}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-mono text-gray-600">{g.passport.slice(0, 3)}***{g.passport.slice(-3)}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{g.phone}</td>
                    <td className="px-6 py-4">
                      <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded-full">{g.bookings}</span>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-800">AED {g.totalSpent.toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{g.lastVisit}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${g.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {g.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredGuests.length === 0 && (
              <div className="py-12 text-center text-gray-400 text-sm">No guests found</div>
            )}
          </div>
        </div>
      )}

      {/* ROLE PERFORMANCE */}
      {activeReport === 'roleperformance' && (
        <div className="space-y-6">
          {/* Summary Stats */}
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {rolePerformance.map((r, i) => {
              const Icon = r.icon
              return (
                <div key={i} className={`bg-white rounded-xl border ${r.borderColor} p-4 shadow-sm text-center`}>
                  <div className={`w-10 h-10 ${r.lightColor} rounded-xl flex items-center justify-center mx-auto mb-2`}>
                    <Icon className={`w-5 h-5 ${r.textColor}`} />
                  </div>
                  <p className={`text-xs font-bold ${r.textColor} mb-1`}>{r.role}</p>
                  <p className="text-lg font-bold text-slate-800">{r.users.length}</p>
                  <p className="text-xs text-gray-400">users</p>
                </div>
              )
            })}
          </div>

          {/* Role Performance Cards */}
          {rolePerformance.map((roleGroup, ri) => {
            const Icon = roleGroup.icon
            return (
              <div key={ri} className={`bg-white rounded-xl border ${roleGroup.borderColor} shadow-sm overflow-hidden`}>
                {/* Role Header */}
                <div className={`${roleGroup.lightColor} px-6 py-4 border-b ${roleGroup.borderColor} flex items-center justify-between`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 ${roleGroup.color} rounded-xl flex items-center justify-center`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className={`font-bold text-base ${roleGroup.textColor}`}>{roleGroup.role}</h3>
                      <p className="text-xs text-gray-500">{roleGroup.users.length} user{roleGroup.users.length > 1 ? 's' : ''}</p>
                    </div>
                  </div>
                  {/* Role Totals */}
                  <div className="flex items-center gap-6">
                    {roleGroup.role === 'CONTRACTING TEAM' ? (
                      <>
                        <div className="text-center">
                          <p className="text-lg font-bold text-slate-800">{roleGroup.totals.ratesUpdated}</p>
                          <p className="text-xs text-gray-500">Rates Updated</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-slate-800">{roleGroup.totals.sourcesManaged}</p>
                          <p className="text-xs text-gray-500">Sources Managed</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="text-center">
                          <p className="text-lg font-bold text-slate-800">{roleGroup.totals.enquiries}</p>
                          <p className="text-xs text-gray-500">Enquiries</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-slate-800">{roleGroup.totals.quotes}</p>
                          <p className="text-xs text-gray-500">Quotes</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-green-600">{roleGroup.totals.conversion}%</p>
                          <p className="text-xs text-gray-500">Conversion</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-slate-800">AED {(roleGroup.totals.revenue / 1000).toFixed(0)}K</p>
                          <p className="text-xs text-gray-500">Revenue</p>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* User Table */}
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Name</th>
                      {roleGroup.role === 'CONTRACTING TEAM' ? (
                        <>
                          <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Rates Updated</th>
                          <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Sources Managed</th>
                          <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Performance Score</th>
                        </>
                      ) : (
                        <>
                          <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Enquiries</th>
                          <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Quotes</th>
                          <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Accepted</th>
                          <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Avg Response</th>
                          <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Revenue</th>
                          <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Score</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {roleGroup.users.map((u, ui) => (
                      <tr key={ui} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 ${roleGroup.color} rounded-full flex items-center justify-center text-white font-bold text-sm`}>
                              {u.name.charAt(0)}
                            </div>
                            <span className="text-sm font-medium text-slate-700">{u.name}</span>
                          </div>
                        </td>
                        {roleGroup.role === 'CONTRACTING TEAM' ? (
                          <>
                            <td className="px-6 py-4">
                              <span className="bg-purple-100 text-purple-700 text-sm font-bold px-2 py-1 rounded-full">{(u as any).ratesUpdated}</span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="bg-blue-100 text-blue-700 text-sm font-bold px-2 py-1 rounded-full">{(u as any).sourcesManaged}</span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <div className="w-24 bg-gray-100 rounded-full h-2">
                                  <div className={`rounded-full h-2 ${u.rating >= 90 ? 'bg-green-500' : u.rating >= 75 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${u.rating}%` }} />
                                </div>
                                <span className={`text-sm font-bold ${getRatingColor(u.rating)} ${getRatingBg(u.rating)} px-2 py-0.5 rounded-full`}>{u.rating}</span>
                              </div>
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="px-6 py-4 text-sm text-gray-600">{u.enquiries}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{u.quotes}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{u.accepted}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{u.avgResponse}</td>
                            <td className="px-6 py-4 text-sm font-semibold text-slate-800">AED {u.revenue.toLocaleString()}</td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <div className="w-16 bg-gray-100 rounded-full h-2">
                                  <div className={`rounded-full h-2 ${u.rating >= 90 ? 'bg-green-500' : u.rating >= 75 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${u.rating}%` }} />
                                </div>
                                <span className={`text-xs font-bold ${getRatingColor(u.rating)} ${getRatingBg(u.rating)} px-2 py-0.5 rounded-full`}>{u.rating}</span>
                              </div>
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
