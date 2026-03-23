import { LayoutDashboard, FileText, Send, Users, Building2, TrendingUp, DollarSign, Clock } from 'lucide-react'

interface DashboardProps {
  user: any
}

export default function Dashboard({ user }: DashboardProps) {
  const stats = [
    { label: 'Pending Enquiries', value: '24', icon: FileText, color: 'bg-blue-500', change: '+12%' },
    { label: 'Quotes Sent Today', value: '18', icon: Send, color: 'bg-green-500', change: '+8%' },
    { label: 'Total Agents', value: '156', icon: Building2, color: 'bg-purple-500', change: '+5%' },
    { label: 'Active Guests', value: '432', icon: Users, color: 'bg-amber-500', change: '+15%' },
  ]

  const recentEnquiries = [
    { id: 1, agent: 'Travel World UK', guests: 4, checkIn: '2025-02-15', status: 'Pending', amount: 'AED 4,500' },
    { id: 2, agent: 'Asian Tours Pvt', guests: 2, checkIn: '2025-02-20', status: 'Quoted', amount: 'AED 2,800' },
    { id: 3, agent: 'Euro Travel Group', guests: 6, checkIn: '2025-03-01', status: 'Confirmed', amount: 'AED 8,200' },
    { id: 4, agent: 'Global Holidays', guests: 3, checkIn: '2025-02-18', status: 'Pending', amount: 'AED 3,600' },
    { id: 5, agent: 'Des Adventures', guests: 8, checkIn: '2025-03-10', status: 'Quoted', amount: 'AED 12,400' },
  ]

  const recentActivity = [
    { id: 1, action: 'New enquiry received', agent: 'Travel World UK', time: '5 min ago', type: 'enquiry' },
    { id: 2, action: 'Quote generated', agent: 'Asian Tours Pvt', time: '15 min ago', type: 'quote' },
    { id: 3, action: 'Rate updated', item: 'Burj Al Arab', time: '1 hour ago', type: 'rate' },
    { id: 4, action: 'Agent registered', agent: 'New Horizon Tours', time: '2 hours ago', type: 'agent' },
    { id: 5, action: 'Booking confirmed', agent: 'Euro Travel Group', time: '3 hours ago', type: 'booking' },
  ]

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 mt-1">Welcome back, {user.name}!</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
                  <p className="text-3xl font-bold text-slate-800 mt-2">{stat.value}</p>
                  <p className="text-green-500 text-sm mt-1 flex items-center gap-1">
                    <TrendingUp className="w-4 h-4" />
                    {stat.change} from last month
                  </p>
                </div>
                <div className={`${stat.color} p-4 rounded-xl`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Enquiries */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-xl font-semibold text-slate-800">Recent Enquiries</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Agent</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Guests</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Check-in</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {recentEnquiries.map((enquiry) => (
                  <tr key={enquiry.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm font-medium text-slate-800">{enquiry.agent}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{enquiry.guests}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{enquiry.checkIn}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        enquiry.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                        enquiry.status === 'Quoted' ? 'bg-blue-100 text-blue-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {enquiry.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-800">{enquiry.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-xl font-semibold text-slate-800">Recent Activity</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${
                    activity.type === 'enquiry' ? 'bg-blue-100' :
                    activity.type === 'quote' ? 'bg-green-100' :
                    activity.type === 'rate' ? 'bg-amber-100' :
                    activity.type === 'agent' ? 'bg-purple-100' :
                    'bg-slate-100'
                  }`}>
                    <Clock className="w-4 h-4 text-slate-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-800">{activity.action}</p>
                    <p className="text-xs text-slate-500">{activity.agent || activity.item}</p>
                    <p className="text-xs text-slate-400 mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl p-6 text-white">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="bg-white/20 hover:bg-white/30 backdrop-blur rounded-lg p-4 flex flex-col items-center gap-2 transition-colors">
            <FileText className="w-6 h-6" />
            <span className="text-sm font-medium">New Enquiry</span>
          </button>
          <button className="bg-white/20 hover:bg-white/30 backdrop-blur rounded-lg p-4 flex flex-col items-center gap-2 transition-colors">
            <Send className="w-6 h-6" />
            <span className="text-sm font-medium">Generate Quote</span>
          </button>
          <button className="bg-white/20 hover:bg-white/30 backdrop-blur rounded-lg p-4 flex flex-col items-center gap-2 transition-colors">
            <DollarSign className="w-6 h-6" />
            <span className="text-sm font-medium">Update Rates</span>
          </button>
          <button className="bg-white/20 hover:bg-white/30 backdrop-blur rounded-lg p-4 flex flex-col items-center gap-2 transition-colors">
            <Building2 className="w-6 h-6" />
            <span className="text-sm font-medium">Add Agent</span>
          </button>
        </div>
      </div>
    </div>
  )
}