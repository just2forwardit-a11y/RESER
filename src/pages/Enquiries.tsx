import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Filter, Plus, Eye, Calendar, Users, MoreVertical, FileText } from 'lucide-react'

interface EnquiriesProps {
  user: any
}

export default function Enquiries({ user }: EnquiriesProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const enquiries = [
    { id: 1, reference: 'ENQ-2025-001', agent: 'Travel World UK', agentId: 1, guests: 4, adultCount: 2, childCount: 2, infantCount: 0, checkIn: '2025-02-15', checkOut: '2025-02-20', status: 'Pending', createdAt: '2025-01-28', services: ['Hotel', 'Transfer', 'Visa'], destination: 'Dubai', hasFile: true },
    { id: 2, reference: 'ENQ-2025-002', agent: 'Asian Tours Pvt', agentId: 2, guests: 2, checkIn: '2025-02-20', checkOut: '2025-02-25', status: 'Quoted', createdAt: '2025-01-27', services: ['Hotel', 'Sightseeing'], destination: 'Abu Dhabi' },
    { id: 3, reference: 'ENQ-2025-003', agent: 'Euro Travel Group', agentId: 3, guests: 6, checkIn: '2025-03-01', checkOut: '2025-03-07', status: 'Confirmed', createdAt: '2025-01-26', services: ['Hotel', 'Transfer', 'Visa', 'Tickets'], destination: 'Dubai' },
    { id: 4, reference: 'ENQ-2025-004', agent: 'Global Holidays', agentId: 4, guests: 3, checkIn: '2025-02-18', checkOut: '2025-02-22', status: 'Pending', createdAt: '2025-01-28', services: ['Hotel'], destination: 'Dubai' },
    { id: 5, reference: 'ENQ-2025-005', agent: 'Des Adventures', agentId: 5, guests: 8, checkIn: '2025-03-10', checkOut: '2025-03-17', status: 'Quoted', createdAt: '2025-01-25', services: ['Hotel', 'Transfer', 'Visa', 'Sightseeing'], destination: 'Multiple' },
    { id: 6, reference: 'ENQ-2025-006', agent: 'Travel World UK', agentId: 1, guests: 2, checkIn: '2025-04-01', checkOut: '2025-04-05', status: 'Pending', createdAt: '2025-01-24', services: ['Hotel', 'Transfer'], destination: 'Dubai' },
  ]

  const filteredEnquiries = enquiries.filter(enq => {
    const matchesSearch = enq.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         enq.agent.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         enq.destination.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || enq.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Enquiries</h1>
          <p className="text-slate-500 mt-1">Manage and track all agent enquiries</p>
        </div>
        <Link
          to="/enquiries/new"
          className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
        >
          <Plus className="w-5 h-5" />
          New Enquiry
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search enquiries..."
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
              <option value="Quoted">Quoted</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Enquiries Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Reference</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Agent</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Destination</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Guests</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Check-in</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Services</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredEnquiries.map((enquiry) => (
                <tr key={enquiry.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <span className="font-mono text-sm font-medium text-slate-800">{enquiry.reference}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-200 rounded-lg flex items-center justify-center">
                        <span className="text-sm font-semibold text-slate-600">{enquiry.agent.charAt(0)}</span>
                      </div>
                      <span className="text-sm font-medium text-slate-800">{enquiry.agent}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{enquiry.destination}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Users className="w-4 h-4" />
                      {enquiry.guests}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Calendar className="w-4 h-4" />
                      {enquiry.checkIn}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {enquiry.services.map((service, idx) => (
                        <span key={idx} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-md">
                          {service}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                      enquiry.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                      enquiry.status === 'Quoted' ? 'bg-blue-100 text-blue-700' :
                      enquiry.status === 'Confirmed' ? 'bg-green-100 text-green-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {enquiry.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/enquiries/${enquiry.id}`}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4 text-slate-600" />
                      </Link>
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
        
        {filteredEnquiries.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No enquiries found</p>
          </div>
        )}
      </div>
    </div>
  )
}