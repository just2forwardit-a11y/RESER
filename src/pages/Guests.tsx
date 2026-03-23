import { useState } from 'react'
import { Search, Filter, Users, Calendar, Globe, Mail, MoreVertical, Eye, Edit, Download } from 'lucide-react'

interface GuestsProps {
  user: any
}

export default function Guests({ user }: GuestsProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [nationalityFilter, setNationalityFilter] = useState('all')

  const guests = [
    { id: 1, firstName: 'James', lastName: 'Wilson', nationality: 'United Kingdom', email: 'james.wilson@email.com', phone: '+44 7700 900123', dateOfBirth: '1985-03-15', passportNumber: 'GB1234567', passportExpiry: '2030-03-15', totalBookings: 3, agent: 'Travel World UK', lastVisit: '2024-12-10' },
    { id: 2, firstName: 'Priya', lastName: 'Sharma', nationality: 'India', email: 'priya.s@email.com', phone: '+91 98765 43210', dateOfBirth: '1990-07-22', passportNumber: 'IN987654321', passportExpiry: '2029-07-22', totalBookings: 2, agent: 'Asian Tours Pvt', lastVisit: '2024-11-20' },
    { id: 3, firstName: 'Hans', lastName: 'Mueller', nationality: 'Germany', email: 'hans.m@email.com', phone: '+49 170 1234567', dateOfBirth: '1978-11-08', passportNumber: 'DE4567890', passportExpiry: '2028-11-08', totalBookings: 4, agent: 'Euro Travel Group', lastVisit: '2025-01-15' },
    { id: 4, firstName: 'Sarah', lastName: 'Johnson', nationality: 'Australia', email: 'sarah.j@email.com', phone: '+61 400 123 456', dateOfBirth: '1992-05-30', passportNumber: 'AU789012345', passportExpiry: '2032-05-30', totalBookings: 1, agent: 'Global Holidays', lastVisit: null },
    { id: 5, firstName: 'Ahmed', lastName: 'Al-Farsi', nationality: 'Saudi Arabia', email: 'ahmed.f@email.com', phone: '+966 50 123 4567', dateOfBirth: '1988-09-12', passportNumber: 'SA9876543', passportExpiry: '2027-09-12', totalBookings: 5, agent: 'Des Adventures', lastVisit: '2025-01-05' },
    { id: 6, firstName: 'Chen', lastName: 'Wei', nationality: 'China', email: 'chen.wei@email.com', phone: '+86 138 0000 1111', dateOfBirth: '1995-02-28', passportNumber: 'CN12345678', passportExpiry: '2030-02-28', totalBookings: 1, agent: 'New Horizon Tours', lastVisit: '2024-10-15' },
  ]

  const nationalities = ['all', ...Array.from(new Set(guests.map(g => g.nationality)))]

  const filteredGuests = guests.filter(guest => {
    const matchesSearch = guest.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         guest.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         guest.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         guest.passportNumber.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesNationality = nationalityFilter === 'all' || guest.nationality === nationalityFilter
    return matchesSearch && matchesNationality
  })

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Guests</h1>
          <p className="text-slate-500 mt-1">Manage guest information and history</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Total Guests</p>
              <p className="text-2xl font-bold text-slate-800">{guests.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <Globe className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Countries</p>
              <p className="text-2xl font-bold text-slate-800">{new Set(guests.map(g => g.nationality)).size}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-amber-100 rounded-lg">
              <Calendar className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Total Bookings</p>
              <p className="text-2xl font-bold text-slate-800">{guests.reduce((sum, g) => sum + g.totalBookings, 0)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Repeat Guests</p>
              <p className="text-2xl font-bold text-slate-800">{guests.filter(g => g.totalBookings > 1).length}</p>
            </div>
          </div>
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
                placeholder="Search guests by name, email, or passport..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-slate-400" />
            <select
              value={nationalityFilter}
              onChange={(e) => setNationalityFilter(e.target.value)}
              className="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
            >
              {nationalities.map(nat => (
                <option key={nat} value={nat}>
                  {nat === 'all' ? 'All Nationalities' : nat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Guests Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Guest Name</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Nationality</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Contact</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Passport</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Bookings</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Agent</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Last Visit</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredGuests.map((guest) => (
                <tr key={guest.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
                        <span className="text-sm font-semibold text-slate-600">
                          {guest.firstName.charAt(0)}{guest.lastName.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{guest.firstName} {guest.lastName}</p>
                        <p className="text-xs text-slate-500">{guest.dateOfBirth}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{guest.nationality}</td>
                  <td className="px-6 py-4">
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Mail className="w-4 h-4" />
                        <span className="truncate max-w-[150px]">{guest.email}</span>
                      </div>
                      <p className="text-slate-500">{guest.phone}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-mono text-sm text-slate-800">{guest.passportNumber}</p>
                      <p className="text-xs text-slate-500">Exp: {guest.passportExpiry}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-semibold text-slate-800">{guest.totalBookings}</span>
                    {guest.totalBookings > 1 && (
                      <span className="ml-2 text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">Repeat</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{guest.agent}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{guest.lastVisit || 'Never'}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors" title="View Guest">
                        <Eye className="w-4 h-4 text-slate-600" />
                      </button>
                      <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors" title="Edit Guest">
                        <Edit className="w-4 h-4 text-slate-600" />
                      </button>
                      <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors" title="Download History">
                        <Download className="w-4 h-4 text-slate-600" />
                      </button>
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

        {filteredGuests.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No guests found</p>
          </div>
        )}
      </div>
    </div>
  )
}