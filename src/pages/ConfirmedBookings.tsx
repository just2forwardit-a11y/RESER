import { useState, useEffect } from 'react'
import { CheckCircle, Search, Download, Mail, MessageCircle, Eye, Calendar, Users, MapPin, DollarSign, Phone, Building2, User, X, Printer } from 'lucide-react'

interface ConfirmedBooking {
  id: string
  ref: string
  agent: string
  agentEmail: string
  agentPhone: string
  guest: string
  guestEmail: string
  adults: number
  children: number
  infants: number
  checkIn: string
  checkOut: string
  nights: number
  destination: string
  amount: number
  confirmedOn: string
  services: string[]
  quoteStatus: string
  bookingStatus: string
}

const sampleConfirmedBookings: ConfirmedBooking[] = [
  {
    id: '1',
    ref: 'ENQ-2025-001',
    agent: 'Travel World UK',
    agentEmail: 'bookings@travelworld.co.uk',
    agentPhone: '+44 207 123 4567',
    guest: 'James Harrison',
    guestEmail: 'james.harrison@email.com',
    adults: 2, children: 1, infants: 0,
    checkIn: '2025-02-15', checkOut: '2025-02-22',
    nights: 7,
    destination: 'Dubai',
    amount: 8750,
    confirmedOn: '2025-01-10',
    services: ['HOTEL', 'AIRPORT TRANSFER', 'VISA'],
    quoteStatus: 'Accepted',
    bookingStatus: 'Confirmed'
  },
  {
    id: '2',
    ref: 'ENQ-2025-003',
    agent: 'Emirates Travel Agency',
    agentEmail: 'info@emiratestravel.ae',
    agentPhone: '+971 4 234 5678',
    guest: 'Sarah Chen',
    guestEmail: 'sarah.chen@email.com',
    adults: 4, children: 2, infants: 1,
    checkIn: '2025-03-01', checkOut: '2025-03-08',
    nights: 7,
    destination: 'Abu Dhabi',
    amount: 15200,
    confirmedOn: '2025-01-15',
    services: ['HOTEL', 'AIRPORT TRANSFER', 'ATTRACTIONS', 'VISA'],
    quoteStatus: 'Accepted',
    bookingStatus: 'Confirmed'
  },
  {
    id: '3',
    ref: 'ENQ-2025-005',
    agent: 'Global Tours India',
    agentEmail: 'reservations@globaltours.in',
    agentPhone: '+91 22 4567 8901',
    guest: 'Raj Patel',
    guestEmail: 'raj.patel@email.com',
    adults: 2, children: 0, infants: 0,
    checkIn: '2025-02-20', checkOut: '2025-02-25',
    nights: 5,
    destination: 'Dubai',
    amount: 4500,
    confirmedOn: '2025-01-18',
    services: ['HOTEL', 'OKTB'],
    quoteStatus: 'Accepted',
    bookingStatus: 'Confirmed'
  },
]

const bookingStatusColors: Record<string, string> = {
  'Confirmed': 'bg-green-100 text-green-800 border border-green-200',
  'In Progress': 'bg-amber-100 text-amber-800 border border-amber-200',
  'Pending': 'bg-blue-100 text-blue-800 border border-blue-200',
  'Cancelled': 'bg-red-100 text-red-800 border border-red-200',
  'On Hold': 'bg-purple-100 text-purple-800 border border-purple-200',
}

export default function ConfirmedBookings({ user }: { user: any }) {
  const [bookings, setBookings] = useState<ConfirmedBooking[]>([])
  const [search, setSearch] = useState('')
  const [selectedBooking, setSelectedBooking] = useState<ConfirmedBooking | null>(null)
  const [showEmailModal, setShowEmailModal] = useState(false)
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [activeBooking, setActiveBooking] = useState<ConfirmedBooking | null>(null)
  const [emailMessage, setEmailMessage] = useState('')
  const [whatsappMessage, setWhatsappMessage] = useState('')

  useEffect(() => {
    // Load from localStorage (set by EnquiriesQuotes when status = Confirmed)
    const stored = localStorage.getItem('confirmedBookings')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (parsed.length > 0) {
          setBookings(parsed)
          return
        }
      } catch {}
    }
    // Also check enquiries for confirmed status
    const enquiries = localStorage.getItem('enquiries')
    if (enquiries) {
      try {
        const parsed = JSON.parse(enquiries)
        const confirmed = parsed.filter((e: any) => e.bookingStatus === 'Confirmed')
        if (confirmed.length > 0) {
          setBookings([...sampleConfirmedBookings, ...confirmed])
          return
        }
      } catch {}
    }
    setBookings(sampleConfirmedBookings)
  }, [])

  const filtered = bookings.filter(b =>
    b.ref.toLowerCase().includes(search.toLowerCase()) ||
    b.agent.toLowerCase().includes(search.toLowerCase()) ||
    b.guest.toLowerCase().includes(search.toLowerCase()) ||
    b.destination.toLowerCase().includes(search.toLowerCase())
  )

  const totalRevenue = filtered.reduce((sum, b) => sum + b.amount, 0)
  const thisMonth = filtered.filter(b => new Date(b.confirmedOn).getMonth() === new Date().getMonth()).length

  const openEmail = (booking: ConfirmedBooking) => {
    setActiveBooking(booking)
    setEmailMessage(`Dear ${booking.agent},\n\nWe are pleased to confirm your booking with us.\n\nBooking Reference: ${booking.ref}\nGuest Name: ${booking.guest}\nDestination: ${booking.destination}\nCheck-in: ${booking.checkIn}\nCheck-out: ${booking.checkOut}\nNights: ${booking.nights}\nTotal Amount: AED ${booking.amount.toLocaleString()}\n\nThank you for choosing Dubai Tours. Please do not hesitate to contact us if you need any assistance.\n\nBest regards,\nDubai Tours Reservations Team`)
    setShowEmailModal(true)
  }

  const openWhatsApp = (booking: ConfirmedBooking) => {
    setActiveBooking(booking)
    setWhatsappMessage(`✅ *BOOKING CONFIRMED*\n\nDear ${booking.agent},\n\n🎉 Your booking has been confirmed!\n\n📋 *Ref:* ${booking.ref}\n👤 *Guest:* ${booking.guest}\n📍 *Destination:* ${booking.destination}\n📅 *Check-in:* ${booking.checkIn}\n📅 *Check-out:* ${booking.checkOut}\n🌙 *Nights:* ${booking.nights}\n💰 *Total:* AED ${booking.amount.toLocaleString()}\n\nThank you for booking with Dubai Tours! 🌟`)
    setShowWhatsAppModal(true)
  }

  const openView = (booking: ConfirmedBooking) => {
    setSelectedBooking(booking)
    setShowViewModal(true)
  }

  const sendEmail = () => {
    if (!activeBooking) return
    window.open(`mailto:${activeBooking.agentEmail}?subject=Booking Confirmation - ${activeBooking.ref}&body=${encodeURIComponent(emailMessage)}`)
    setShowEmailModal(false)
  }

  const sendWhatsApp = () => {
    if (!activeBooking) return
    const phone = activeBooking.agentPhone.replace(/[^0-9]/g, '')
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(whatsappMessage)}`)
    setShowWhatsAppModal(false)
  }

  const handleDownload = (booking: ConfirmedBooking) => {
    const content = `BOOKING CONFIRMATION\n${'='.repeat(50)}\n\nBooking Reference: ${booking.ref}\nConfirmed On: ${booking.confirmedOn}\n\nAGENT DETAILS\n${'-'.repeat(30)}\nAgent: ${booking.agent}\nEmail: ${booking.agentEmail}\nPhone: ${booking.agentPhone}\n\nGUEST DETAILS\n${'-'.repeat(30)}\nGuest: ${booking.guest}\nPax: ${booking.adults} Adults, ${booking.children} Children, ${booking.infants} Infants\n\nTRIP DETAILS\n${'-'.repeat(30)}\nDestination: ${booking.destination}\nCheck-in: ${booking.checkIn}\nCheck-out: ${booking.checkOut}\nNights: ${booking.nights}\nServices: ${booking.services.join(', ')}\n\nFINANCIAL\n${'-'.repeat(30)}\nTotal Amount: AED ${booking.amount.toLocaleString()}\n\n${'='.repeat(50)}\nDubai Tours Reservation Portal\nwww.dubaitours.com`
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${booking.ref}-confirmation.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/30">
            <CheckCircle className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Confirmed Bookings</h1>
            <p className="text-sm text-gray-500">All confirmed reservations in one place</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Confirmed</p>
              <p className="text-2xl font-bold text-gray-800">{filtered.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">This Month</p>
              <p className="text-2xl font-bold text-gray-800">{thisMonth}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-800">AED {totalRevenue.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Avg Booking Value</p>
              <p className="text-2xl font-bold text-gray-800">
                AED {filtered.length > 0 ? Math.round(totalRevenue / filtered.length).toLocaleString() : 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by reference, agent, guest or destination..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Booking Ref</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Agent</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Guest</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Pax</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Check In</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Check Out</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Destination</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Amount</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Confirmed On</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={11} className="text-center py-16 text-gray-400">
                    <CheckCircle className="w-12 h-12 mx-auto mb-3 text-gray-200" />
                    <p className="font-medium">No confirmed bookings yet</p>
                    <p className="text-xs mt-1">Bookings confirmed in Enquiries & Quotes will appear here</p>
                  </td>
                </tr>
              ) : (
                filtered.map(booking => (
                  <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                    {/* Booking Ref */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-green-100 rounded-lg flex items-center justify-center">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        </div>
                        <span className="font-bold text-green-700">{booking.ref}</span>
                      </div>
                    </td>

                    {/* Agent */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center text-xs font-bold text-blue-700">
                          {booking.agent.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800 text-xs">{booking.agent}</p>
                          <p className="text-xs text-gray-400">{booking.agentEmail}</p>
                        </div>
                      </div>
                    </td>

                    {/* Guest */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-purple-100 rounded-full flex items-center justify-center text-xs font-bold text-purple-700">
                          {booking.guest.charAt(0)}
                        </div>
                        <p className="font-medium text-gray-800 text-xs">{booking.guest}</p>
                      </div>
                    </td>

                    {/* Pax */}
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-medium">
                          <Users className="w-3 h-3" />{booking.adults}A
                        </span>
                        {booking.children > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-50 text-purple-700 rounded text-xs font-medium">
                            {booking.children}C
                          </span>
                        )}
                        {booking.infants > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-pink-50 text-pink-700 rounded text-xs font-medium">
                            {booking.infants}I
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Check In */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-gray-700 text-xs">
                        <Calendar className="w-3 h-3 text-gray-400" />
                        {booking.checkIn}
                      </div>
                    </td>

                    {/* Check Out */}
                    <td className="px-4 py-3">
                      <div>
                        <div className="flex items-center gap-1 text-gray-700 text-xs">
                          <Calendar className="w-3 h-3 text-gray-400" />
                          {booking.checkOut}
                        </div>
                        <span className="text-xs text-gray-400">{booking.nights} nights</span>
                      </div>
                    </td>

                    {/* Destination */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-gray-700 text-xs">
                        <MapPin className="w-3 h-3 text-gray-400" />
                        {booking.destination}
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="px-4 py-3">
                      <span className="font-bold text-gray-800 text-sm">AED {booking.amount.toLocaleString()}</span>
                    </td>

                    {/* Confirmed On */}
                    <td className="px-4 py-3">
                      <span className="text-xs text-gray-500">{booking.confirmedOn}</span>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${bookingStatusColors[booking.bookingStatus] || 'bg-gray-100 text-gray-700'}`}>
                        ✅ {booking.bookingStatus}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openView(booking)}
                          className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDownload(booking)}
                          className="p-1.5 bg-blue-100 hover:bg-blue-200 rounded-lg text-blue-600 transition-colors"
                          title="Download Confirmation"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => openEmail(booking)}
                          className="p-1.5 bg-amber-100 hover:bg-amber-200 rounded-lg text-amber-600 transition-colors"
                          title="Send Email"
                        >
                          <Mail className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => openWhatsApp(booking)}
                          className="p-1.5 bg-green-100 hover:bg-green-200 rounded-lg text-green-600 transition-colors"
                          title="WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {filtered.length > 0 && (
          <div className="border-t border-gray-100 px-4 py-3 bg-gray-50 flex items-center justify-between">
            <p className="text-xs text-gray-500">{filtered.length} confirmed bookings</p>
            <p className="text-sm font-bold text-gray-800">Total Revenue: AED {totalRevenue.toLocaleString()}</p>
          </div>
        )}
      </div>

      {/* View Modal */}
      {showViewModal && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="bg-green-600 text-white p-6 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="w-6 h-6" />
                    <h2 className="text-xl font-bold">Booking Confirmation</h2>
                  </div>
                  <p className="text-green-100 text-sm">Ref: {selectedBooking.ref}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => window.print()} className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
                    <Printer className="w-5 h-5" />
                  </button>
                  <button onClick={() => setShowViewModal(false)} className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Status Banner */}
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
                <CheckCircle className="w-8 h-8 text-green-600" />
                <div>
                  <p className="font-bold text-green-800">Booking Confirmed</p>
                  <p className="text-sm text-green-600">Confirmed on {selectedBooking.confirmedOn}</p>
                </div>
              </div>

              {/* Agent Details */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-blue-500" /> Agent Details
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500 text-xs">Agent Name</p>
                    <p className="font-semibold text-gray-800">{selectedBooking.agent}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Email</p>
                    <p className="font-semibold text-gray-800">{selectedBooking.agentEmail}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Phone</p>
                    <p className="font-semibold text-gray-800">{selectedBooking.agentPhone}</p>
                  </div>
                </div>
              </div>

              {/* Guest Details */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <User className="w-4 h-4 text-purple-500" /> Guest Details
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500 text-xs">Guest Name</p>
                    <p className="font-semibold text-gray-800">{selectedBooking.guest}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Pax</p>
                    <p className="font-semibold text-gray-800">
                      {selectedBooking.adults} Adults
                      {selectedBooking.children > 0 ? `, ${selectedBooking.children} Children` : ''}
                      {selectedBooking.infants > 0 ? `, ${selectedBooking.infants} Infants` : ''}
                    </p>
                  </div>
                </div>
              </div>

              {/* Trip Details */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-500" /> Trip Details
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500 text-xs">Destination</p>
                    <p className="font-semibold text-gray-800">{selectedBooking.destination}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Nights</p>
                    <p className="font-semibold text-gray-800">{selectedBooking.nights} Nights</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Check In</p>
                    <p className="font-semibold text-gray-800">{selectedBooking.checkIn}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Check Out</p>
                    <p className="font-semibold text-gray-800">{selectedBooking.checkOut}</p>
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-gray-500 text-xs mb-1">Services</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedBooking.services.map(s => (
                      <span key={s} className="px-2 py-1 bg-amber-100 text-amber-700 rounded-lg text-xs font-medium">{s}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Amount */}
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-xs">Total Amount</p>
                    <p className="text-3xl font-bold text-green-700">AED {selectedBooking.amount.toLocaleString()}</p>
                  </div>
                  <DollarSign className="w-12 h-12 text-green-200" />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => handleDownload(selectedBooking)}
                  className="flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors"
                >
                  <Download className="w-4 h-4" /> Download
                </button>
                <button
                  onClick={() => { setShowViewModal(false); openEmail(selectedBooking) }}
                  className="flex items-center justify-center gap-2 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-medium text-sm transition-colors"
                >
                  <Mail className="w-4 h-4" /> Email
                </button>
                <button
                  onClick={() => { setShowViewModal(false); openWhatsApp(selectedBooking) }}
                  className="flex items-center justify-center gap-2 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium text-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" /> WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Email Modal */}
      {showEmailModal && activeBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center">
                  <Mail className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">Send Confirmation Email</h3>
                  <p className="text-xs text-gray-500">To: {activeBooking.agentEmail}</p>
                </div>
              </div>
              <button onClick={() => setShowEmailModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <div className="p-5">
              <div className="mb-3">
                <p className="text-xs font-semibold text-gray-500 mb-1">Subject</p>
                <input
                  type="text"
                  defaultValue={`Booking Confirmation - ${activeBooking.ref}`}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-500 mb-1">Message</p>
                <textarea
                  rows={10}
                  value={emailMessage}
                  onChange={e => setEmailMessage(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
                />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowEmailModal(false)} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl font-medium text-sm hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button onClick={sendEmail} className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2">
                  <Mail className="w-4 h-4" /> Send Email
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Modal */}
      {showWhatsAppModal && activeBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-green-100 rounded-xl flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">Send WhatsApp</h3>
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <Phone className="w-3 h-3" /> {activeBooking.agentPhone}
                  </p>
                </div>
              </div>
              <button onClick={() => setShowWhatsAppModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <div className="p-5">
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-500 mb-1">Message</p>
                <textarea
                  rows={12}
                  value={whatsappMessage}
                  onChange={e => setWhatsappMessage(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 resize-none font-mono"
                />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowWhatsAppModal(false)} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl font-medium text-sm hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button onClick={sendWhatsApp} className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2">
                  <MessageCircle className="w-4 h-4" /> Send WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
