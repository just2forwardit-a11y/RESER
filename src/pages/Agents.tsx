import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Edit, Trash2, Mail, Phone, Globe, Building2, MoreVertical, MapPin, Calendar } from 'lucide-react'

interface AgentsProps {
  user: any
}

interface AgentSettings {
  assignmentMode: 'single' | 'both'
  singleAssignmentType: 'reservation' | 'sales'
  requireReservationExec: boolean
  requireSalesPerson: boolean
}

const defaultAgentSettings: AgentSettings = {
  assignmentMode: 'both',
  singleAssignmentType: 'reservation',
  requireReservationExec: true,
  requireSalesPerson: false,
}

// Sample team members
const teamMembers = {
  reservationExecs: [
    { id: 1, name: 'Sarah Johnson', email: 'sarah@dubaitours.com' },
    { id: 2, name: 'Ahmed Hassan', email: 'ahmed@dubaitours.com' },
    { id: 3, name: 'Maria Garcia', email: 'maria@dubaitours.com' },
    { id: 4, name: 'James Wilson', email: 'james@dubaitours.com' },
  ],
  salesPersons: [
    { id: 1, name: 'Michael Chen', email: 'michael@dubaitours.com' },
    { id: 2, name: 'Fatima Al-Rashid', email: 'fatima@dubaitours.com' },
    { id: 3, name: 'David Brown', email: 'david@dubaitours.com' },
    { id: 4, name: 'Priya Patel', email: 'priya@dubaitours.com' },
  ],
}

export default function Agents({ user }: AgentsProps) {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [agentSettings, setAgentSettings] = useState<AgentSettings>(defaultAgentSettings)
  const [newAgent, setNewAgent] = useState({
    company: '',
    contact: '',
    email: '',
    phone: '',
    country: '',
    city: '',
    address: '',
    website: '',
    notes: '',
    reservationExec: '',
    salesPerson: '',
  })

  // Load agent settings from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('systemSettings')
    if (stored) {
      const settings = JSON.parse(stored)
      if (settings.agentSettings) {
        setAgentSettings(settings.agentSettings)
      }
    }
  }, [])

  const showReservationExec = agentSettings.assignmentMode === 'both' || agentSettings.singleAssignmentType === 'reservation'
  const showSalesPerson = agentSettings.assignmentMode === 'both' || agentSettings.singleAssignmentType === 'sales'

  const agents = [
    { id: 1, company: 'Travel World UK', contact: 'John Smith', email: 'info@travelworld.co.uk', phone: '+44 20 7123 4567', country: 'United Kingdom', city: 'London', totalBookings: 45, totalRevenue: 'AED 225,000', lastBooking: '2025-01-25', status: 'active' },
    { id: 2, company: 'Asian Tours Pvt', contact: 'Priya Sharma', email: 'bookings@asiantours.com', phone: '+91 98765 43210', country: 'India', city: 'Mumbai', totalBookings: 32, totalRevenue: 'AED 156,000', lastBooking: '2025-01-27', status: 'active' },
    { id: 3, company: 'Euro Travel Group', contact: 'Hans Mueller', email: 'reservations@eurotravel.com', phone: '+49 30 1234 5678', country: 'Germany', city: 'Berlin', totalBookings: 28, totalRevenue: 'AED 134,000', lastBooking: '2025-01-26', status: 'active' },
    { id: 4, company: 'Global Holidays', contact: 'Sarah Johnson', email: 'booking@globalholidays.com', phone: '+61 2 9876 5432', country: 'Australia', city: 'Sydney', totalBookings: 19, totalRevenue: 'AED 89,000', lastBooking: '2025-01-20', status: 'active' },
    { id: 5, company: 'Des Adventures', contact: 'Mike van der Berg', email: 'info@desadventures.com', phone: '+27 11 234 5678', country: 'South Africa', city: 'Johannesburg', totalBookings: 15, totalRevenue: 'AED 72,000', lastBooking: '2025-01-18', status: 'inactive' },
    { id: 6, company: 'New Horizon Tours', contact: 'Chen Wei', email: 'contact@newhorizon.cn', phone: '+86 138 0000 0000', country: 'China', city: 'Beijing', totalBookings: 8, totalRevenue: 'AED 38,000', lastBooking: '2025-01-28', status: 'active' },
  ]

  const filteredAgents = agents.filter(agent => 
    agent.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agent.contact.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agent.country.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Agents</h1>
          <p className="text-slate-500 mt-1">Manage travel agency partners</p>
        </div>
        {user.role !== 'contracting' && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add Agent
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <p className="text-sm text-slate-500 font-medium">Total Agents</p>
          <p className="text-2xl font-bold text-slate-800">{agents.length}</p>
        </div>
        <div className="bg-green-50 rounded-xl border border-green-200 p-5">
          <p className="text-sm text-green-600 font-medium">Active Agents</p>
          <p className="text-2xl font-bold text-green-800">{agents.filter(a => a.status === 'active').length}</p>
        </div>
        <div className="bg-blue-50 rounded-xl border border-blue-200 p-5">
          <p className="text-sm text-blue-600 font-medium">Total Bookings</p>
          <p className="text-2xl font-bold text-blue-800">{agents.reduce((sum, a) => sum + a.totalBookings, 0)}</p>
        </div>
        <div className="bg-amber-50 rounded-xl border border-amber-200 p-5">
          <p className="text-sm text-amber-600 font-medium">Total Revenue</p>
          <p className="text-2xl font-bold text-amber-800">AED 714K</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search agents by company, contact, or country..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
          />
        </div>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAgents.map((agent) => (
          <div key={agent.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800">{agent.company}</h3>
                    <p className="text-sm text-slate-500">{agent.contact}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  agent.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                }`}>
                  {agent.status}
                </span>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail className="w-4 h-4" />
                  <span className="truncate">{agent.email}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone className="w-4 h-4" />
                  <span>{agent.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin className="w-4 h-4" />
                  <span>{agent.city}, {agent.country}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500">Total Bookings</p>
                  <p className="text-lg font-semibold text-slate-800">{agent.totalBookings}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Revenue</p>
                  <p className="text-sm font-semibold text-amber-600">{agent.totalRevenue}</p>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                <Calendar className="w-3 h-3" />
                <span>Last booking: {agent.lastBooking}</span>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              {user.role !== 'contracting' && (
                <>
                  <button className="p-2 hover:bg-white rounded-lg transition-colors" title="View Details">
                    <Globe className="w-4 h-4 text-slate-600" />
                  </button>
                  <button className="p-2 hover:bg-white rounded-lg transition-colors" title="Edit Agent">
                    <Edit className="w-4 h-4 text-slate-600" />
                  </button>
                  <button className="p-2 hover:bg-white rounded-lg transition-colors" title="Delete Agent">
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </>
              )}
              <button className="p-2 hover:bg-white rounded-lg transition-colors" title="More Options">
                <MoreVertical className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredAgents.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 text-center py-12">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">No agents found</p>
        </div>
      )}

      {/* Add Agent Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-xl font-semibold text-slate-800">Add New Agent</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Company Name *</label>
                  <input type="text" className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none" placeholder="e.g., Travel World UK" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Contact Person *</label>
                  <input type="text" className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none" placeholder="Full name" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email *</label>
                  <input type="email" className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none" placeholder="contact@company.com" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
                  <input type="tel" className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none" placeholder="+1 234 567 8900" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Country *</label>
                  <select className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none">
                    <option value="">Select country</option>
                    <option>United Kingdom</option>
                    <option>United States</option>
                    <option>India</option>
                    <option>Germany</option>
                    <option>Australia</option>
                    <option>China</option>
                    <option>South Africa</option>
                    <option>United Arab Emirates</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">City</label>
                  <input type="text" className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none" placeholder="City name" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Address</label>
                <textarea rows={2} className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none" placeholder="Full address" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Website</label>
                <input type="url" className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none" placeholder="https://www.company.com" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Notes</label>
                <textarea rows={2} className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none" placeholder="Any additional notes..." />
              </div>

              {/* Team Assignment Section */}
              <div className="border-t-2 border-purple-200 pt-5 mt-5">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <span className="text-purple-600 font-bold text-sm">👥</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800">Team Assignment</h3>
                    <p className="text-xs text-slate-500">Assign team members to this agent</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  {/* Reservation Exec */}
                  {showReservationExec && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        <span className="flex items-center gap-2">
                          📋 Reservation Exec {agentSettings.requireReservationExec && <span className="text-red-500">*</span>}
                        </span>
                      </label>
                      <select 
                        value={newAgent.reservationExec}
                        onChange={(e) => setNewAgent({...newAgent, reservationExec: e.target.value})}
                        className="w-full px-4 py-2.5 border-2 border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50"
                      >
                        <option value="">Select Reservation Exec</option>
                        {teamMembers.reservationExecs.map(member => (
                          <option key={member.id} value={member.id}>{member.name}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Sales Person */}
                  {showSalesPerson && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        <span className="flex items-center gap-2">
                          💼 Sales Person {agentSettings.requireSalesPerson && <span className="text-red-500">*</span>}
                        </span>
                      </label>
                      <select 
                        value={newAgent.salesPerson}
                        onChange={(e) => setNewAgent({...newAgent, salesPerson: e.target.value})}
                        className="w-full px-4 py-2.5 border-2 border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none bg-green-50"
                      >
                        <option value="">Select Sales Person</option>
                        {teamMembers.salesPersons.map(member => (
                          <option key={member.id} value={member.id}>{member.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Assignment Mode Info */}
                <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <p className="text-xs text-slate-500 flex items-center gap-2">
                    <span className="text-purple-500">ℹ️</span>
                    {agentSettings.assignmentMode === 'single' 
                      ? `Single assignment mode: Only ${agentSettings.singleAssignmentType === 'reservation' ? 'Reservation Exec' : 'Sales Person'} is assigned`
                      : 'Both assignment mode: Assign Reservation Exec and Sales Person to this agent'
                    }
                    <button onClick={() => navigate('/settings')} className="text-purple-600 underline ml-auto hover:text-purple-800">Change in Settings</button>
                  </p>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-slate-200 flex justify-end gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-6 py-2.5 border border-slate-300 rounded-lg hover:bg-slate-50 font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowAddModal(false)}
                className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
              >
                <Plus className="w-5 h-5" />
                Add Agent
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}