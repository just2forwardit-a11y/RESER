import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Plus, Mail, MessageCircle, X, Phone,
  Clock, Send, CheckCircle, XCircle, AlertCircle,
  FileText, Calendar, ChevronDown, Bell, RefreshCw,
  Download, Eye, Edit, DollarSign
} from 'lucide-react'
import { bookingNumberService } from '../services/bookingNumberService'

interface Props {
  user: any
}

interface FollowUp {
  id: number
  type: 'email' | 'whatsapp'
  date: string
  time: string
  message: string
  sentBy: string
  status: 'sent' | 'replied' | 'no-response'
}

interface BookingRecord {
  id: number
  reference: string
  agent: string
  agentEmail: string
  agentPhone: string
  guestName: string
  guestEmail: string
  adultCount: number
  childCount: number
  infantCount: number
  checkIn: string
  checkOut: string
  nights: number
  destination: string
  quoteStatus: 'Quoted' | 'Quote Pending' | 'Requote Required'
  quoteAmount: number | null
  quoteNumber: string | null
  validUntil: string | null
  bookingStatus: 'Pending' | 'In Progress' | 'Confirmed' | 'Cancelled' | 'On Hold'
  createdAt: string
  followUps: FollowUp[]
}

const initialBookings: BookingRecord[] = [
  {
    id: 1, reference: 'ENQ-2025-001', agent: 'Travel World UK', agentEmail: 'info@travelworld.uk', agentPhone: '+44 7700 900123',
    guestName: 'James Harrison', guestEmail: 'james@email.com', adultCount: 2, childCount: 2, infantCount: 0,
    checkIn: '2025-02-15', checkOut: '2025-02-20', nights: 5, destination: 'Dubai',
    quoteStatus: 'Quoted', quoteAmount: 4500, quoteNumber: 'QT-2025-001', validUntil: '2025-02-05',
    bookingStatus: 'Pending', createdAt: '2025-01-28',
    followUps: [
      { id: 1, type: 'email', date: '2025-01-29', time: '10:30 AM', message: 'Following up on ENQ-2025-001.', sentBy: 'Sarah (Res Exec)', status: 'replied' }
    ]
  },
  {
    id: 2, reference: 'ENQ-2025-002', agent: 'Asian Tours Pvt', agentEmail: 'bookings@asiantours.com', agentPhone: '+91 98765 43210',
    guestName: 'Priya Sharma', guestEmail: 'priya@email.com', adultCount: 2, childCount: 0, infantCount: 0,
    checkIn: '2025-02-20', checkOut: '2025-02-25', nights: 5, destination: 'Abu Dhabi',
    quoteStatus: 'Quoted', quoteAmount: 2800, quoteNumber: 'QT-2025-002', validUntil: '2025-02-04',
    bookingStatus: 'In Progress', createdAt: '2025-01-27',
    followUps: []
  },
  {
    id: 3, reference: 'ENQ-2025-003', agent: 'Euro Travel Group', agentEmail: 'ops@eurotravel.com', agentPhone: '+39 02 1234 5678',
    guestName: 'Marco Rossi', guestEmail: 'marco@email.com', adultCount: 4, childCount: 2, infantCount: 0,
    checkIn: '2025-03-01', checkOut: '2025-03-07', nights: 6, destination: 'Dubai',
    quoteStatus: 'Quoted', quoteAmount: 8200, quoteNumber: 'QT-2025-003', validUntil: '2025-02-03',
    bookingStatus: 'Confirmed', createdAt: '2025-01-26',
    followUps: [
      { id: 1, type: 'whatsapp', date: '2025-01-27', time: '02:15 PM', message: 'Your Dubai package quote is ready!', sentBy: 'Ahmed (Sales)', status: 'replied' }
    ]
  },
  {
    id: 4, reference: 'ENQ-2025-004', agent: 'Global Holidays', agentEmail: 'res@globalholidays.ae', agentPhone: '+971 4 234 5678',
    guestName: 'Chen Wei', guestEmail: 'chen@email.com', adultCount: 2, childCount: 1, infantCount: 0,
    checkIn: '2025-02-18', checkOut: '2025-02-22', nights: 4, destination: 'Dubai',
    quoteStatus: 'Quote Pending', quoteAmount: null, quoteNumber: null, validUntil: null,
    bookingStatus: 'Pending', createdAt: '2025-01-28',
    followUps: []
  },
  {
    id: 5, reference: 'ENQ-2025-005', agent: 'Des Adventures', agentEmail: 'info@desadventures.com', agentPhone: '+971 50 123 4567',
    guestName: 'Fatima Al Mansoori', guestEmail: 'fatima@email.com', adultCount: 5, childCount: 2, infantCount: 1,
    checkIn: '2025-03-10', checkOut: '2025-03-17', nights: 7, destination: 'Multi-City',
    quoteStatus: 'Requote Required', quoteAmount: 12400, quoteNumber: 'QT-2025-005', validUntil: '2025-02-02',
    bookingStatus: 'Pending', createdAt: '2025-01-25',
    followUps: []
  },
  {
    id: 6, reference: 'ENQ-2025-006', agent: 'Travel World UK', agentEmail: 'info@travelworld.uk', agentPhone: '+44 7700 900123',
    guestName: 'Sarah Connor', guestEmail: 'sarah@email.com', adultCount: 2, childCount: 0, infantCount: 0,
    checkIn: '2025-04-01', checkOut: '2025-04-05', nights: 4, destination: 'Dubai',
    quoteStatus: 'Quoted', quoteAmount: 3200, quoteNumber: 'QT-2025-006', validUntil: '2025-01-27',
    bookingStatus: 'Pending', createdAt: '2025-01-24',
    followUps: []
  },
  {
    id: 7, reference: 'ENQ-2025-007', agent: 'Sunrise Holidays', agentEmail: 'book@sunriseholidays.com', agentPhone: '+971 4 567 8901',
    guestName: 'Ahmed Al Maktoum', guestEmail: 'ahmed@email.com', adultCount: 3, childCount: 1, infantCount: 0,
    checkIn: '2025-03-20', checkOut: '2025-03-25', nights: 5, destination: 'Abu Dhabi',
    quoteStatus: 'Requote Required', quoteAmount: 5600, quoteNumber: 'QT-2025-007', validUntil: '2025-02-10',
    bookingStatus: 'Cancelled', createdAt: '2025-01-23',
    followUps: []
  },
]

const quoteStatusConfig: Record<string, { color: string; bg: string; icon: any }> = {
  'Quote Pending':    { color: 'text-amber-700',  bg: 'bg-amber-50 border-amber-200',   icon: Clock },
  'Quoted':           { color: 'text-green-700',  bg: 'bg-green-50 border-green-200',   icon: CheckCircle },
  'Requote Required': { color: 'text-red-700',    bg: 'bg-red-50 border-red-200',       icon: AlertCircle },
}

const quoteStatusOptions = [
  { value: 'Quote Pending', label: '⏳ Quote Pending' },
  { value: 'Quoted', label: '✅ Quoted' },
  { value: 'Requote Required', label: '🔄 Requote Required' },
]

const followUpStatusConfig: Record<string, { color: string; bg: string; label: string }> = {
  sent:        { color: 'text-blue-700',   bg: 'bg-blue-50',   label: 'Sent' },
  replied:     { color: 'text-green-700',  bg: 'bg-green-50',  label: 'Replied ✓' },
  'no-response': { color: 'text-red-600',  bg: 'bg-red-50',    label: 'No Response' },
}

const EMAIL_TEMPLATES = [
  { label: 'Initial Follow Up', body: `Dear [Agent Name],\n\nHope you are doing well!\n\nI wanted to follow up regarding your enquiry [REF]. We have prepared a quote for your client [Guest Name] and would love to discuss the details.\n\nKindly let us know if you would like to proceed or if you need any amendments.\n\nBest regards,\nDubai Tours Reservations Team` },
  { label: 'Quote Reminder', body: `Dear [Agent Name],\n\nThis is a friendly reminder that the quote [QUOTE#] for [Guest Name] is valid until [Valid Date].\n\nPlease confirm at the earliest to secure the booking.\n\nBest regards,\nDubai Tours Reservations Team` },
  { label: 'Awaiting Confirmation', body: `Dear [Agent Name],\n\nWe are still awaiting your confirmation for the booking of [Guest Name].\n\nPlease note that availability may change. Kindly confirm or let us know if you need any changes.\n\nBest regards,\nDubai Tours Reservations Team` },
  { label: 'Custom Message', body: '' },
]

const WHATSAPP_TEMPLATES = [
  { label: 'Initial Follow Up', body: `Hello [Agent Name] 👋\n\nHope you're doing well! Following up on your enquiry *[REF]* for *[Guest Name]*.\n\nWe have a great deal ready for you! Please reply to proceed or ask any questions.\n\nThanks 🙏\n*Dubai Tours Team*` },
  { label: 'Quote Reminder', body: `Hi [Agent Name] 😊\n\nJust a quick reminder — Quote *[QUOTE#]* for *[Guest Name]* expires on *[Valid Date]*.\n\nKindly confirm to secure the booking! 🏨✈️\n\n*Dubai Tours Team*` },
  { label: 'Awaiting Confirmation', body: `Hello [Agent Name],\n\nWe're still waiting for your confirmation for *[Guest Name]'s* booking.\n\nPlease let us know ASAP to hold the availability! ⏰\n\n*Dubai Tours Team*` },
  { label: 'Custom Message', body: '' },
]

export default function EnquiriesQuotes({ user }: Props) {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [quoteStatusFilter, setQuoteStatusFilter] = useState('all')
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all')
  const [agentFilter, setAgentFilter] = useState('all')
  const [dateFromFilter, setDateFromFilter] = useState('')
  const [dateToFilter, setDateToFilter] = useState('')
  const [destinationFilter, setDestinationFilter] = useState('all')
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  const [bookings, setBookings] = useState<BookingRecord[]>(initialBookings)

  // Confirmation modal state when booking is confirmed
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean
    bookingNumber: string
    reference: string
    guestName: string
    agent: string
  } | null>(null)

  // Follow up modal state
  const [followUpModal, setFollowUpModal] = useState<{
    open: boolean
    type: 'email' | 'whatsapp'
    recordId: number
    agent: string
    agentEmail: string
    agentPhone: string
    reference: string
    guestName: string
  } | null>(null)

  // History modal state
  const [historyModal, setHistoryModal] = useState<{
    open: boolean
    reference: string
    followUps: FollowUp[]
  } | null>(null)

  // Quote detail modal
  const [quoteModal, setQuoteModal] = useState<BookingRecord | null>(null)

  const [followUpMessage, setFollowUpMessage] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState(0)

  // Load booking statuses from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('bookingStatuses')
      if (saved) {
        const statuses = JSON.parse(saved)
        setBookings(prev => prev.map(b => ({
          ...b,
          bookingStatus: statuses[b.reference] || b.bookingStatus
        })))
      }
    } catch {}
  }, [])

  const bookingStatusOptions = [
    { value: 'Pending',     label: '🔵 Pending',     bg: 'bg-blue-50',   text: 'text-blue-700',   border: 'border-blue-200' },
    { value: 'In Progress', label: '🟡 In Progress', bg: 'bg-amber-50',  text: 'text-amber-700',  border: 'border-amber-200' },
    { value: 'Confirmed',   label: '🟢 Confirmed',   bg: 'bg-green-50',  text: 'text-green-700',  border: 'border-green-200' },
    { value: 'Cancelled',   label: '🔴 Cancelled',   bg: 'bg-red-50',    text: 'text-red-700',    border: 'border-red-200' },
    { value: 'On Hold',     label: '🟣 On Hold',     bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  ]

  const getBookingStatusStyle = (status: string) => {
    return bookingStatusOptions.find(o => o.value === status) || bookingStatusOptions[0]
  }

  const updateBookingStatus = (id: number, newStatus: string) => {
    const booking = bookings.find(b => b.id === id)
    if (!booking) return

    // Update state
    setBookings(prev => prev.map(b => 
      b.id === id ? { ...b, bookingStatus: newStatus as any } : b
    ))

    // Save to localStorage
    const savedStatuses = JSON.parse(localStorage.getItem('bookingStatuses') || '{}')
    savedStatuses[booking.reference] = newStatus
    localStorage.setItem('bookingStatuses', JSON.stringify(savedStatuses))

    // If confirmed, generate booking number and show modal
    if (newStatus === 'Confirmed') {
      const bookingNumber = bookingNumberService.generate()
      
      // Save to confirmed bookings
      const confirmedBookings = JSON.parse(localStorage.getItem('confirmedBookings') || '[]')
      const exists = confirmedBookings.find((cb: any) => cb.reference === booking.reference)
      
      if (!exists) {
        confirmedBookings.push({
          ...booking,
          bookingNumber,
          bookingStatus: 'Confirmed',
          confirmedAt: new Date().toISOString()
        })
        localStorage.setItem('confirmedBookings', JSON.stringify(confirmedBookings))
      }

      setConfirmModal({
        open: true,
        bookingNumber: exists?.bookingNumber || bookingNumber,
        reference: booking.reference,
        guestName: booking.guestName,
        agent: booking.agent
      })
    } else {
      // Remove from confirmed bookings if status changed away
      const confirmedBookings = JSON.parse(localStorage.getItem('confirmedBookings') || '[]')
      const filtered = confirmedBookings.filter((cb: any) => cb.reference !== booking.reference)
      localStorage.setItem('confirmedBookings', JSON.stringify(filtered))
    }
  }

  const openFollowUp = (type: 'email' | 'whatsapp', booking: BookingRecord) => {
    setFollowUpModal({
      open: true,
      type,
      recordId: booking.id,
      agent: booking.agent,
      agentEmail: booking.agentEmail,
      agentPhone: booking.agentPhone,
      reference: booking.reference,
      guestName: booking.guestName
    })
    setSelectedTemplate(0)
    const templates = type === 'email' ? EMAIL_TEMPLATES : WHATSAPP_TEMPLATES
    let msg = templates[0].body
    msg = msg.replace('[Agent Name]', booking.agent)
    msg = msg.replace('[REF]', booking.reference)
    msg = msg.replace('[Guest Name]', booking.guestName)
    msg = msg.replace('[QUOTE#]', booking.quoteNumber || '')
    msg = msg.replace('[Valid Date]', booking.validUntil || '')
    setFollowUpMessage(msg)
  }

  const handleTemplateChange = (idx: number) => {
    setSelectedTemplate(idx)
    if (!followUpModal) return
    const templates = followUpModal.type === 'email' ? EMAIL_TEMPLATES : WHATSAPP_TEMPLATES
    let msg = templates[idx].body
    const booking = bookings.find(b => b.id === followUpModal.recordId)
    if (booking) {
      msg = msg.replace('[Agent Name]', booking.agent)
      msg = msg.replace('[REF]', booking.reference)
      msg = msg.replace('[Guest Name]', booking.guestName)
      msg = msg.replace('[QUOTE#]', booking.quoteNumber || '')
      msg = msg.replace('[Valid Date]', booking.validUntil || '')
    }
    setFollowUpMessage(msg)
  }

  const sendFollowUp = () => {
    if (!followUpModal) return
    const booking = bookings.find(b => b.id === followUpModal.recordId)
    if (!booking) return

    if (followUpModal.type === 'email') {
      const subject = `Follow Up: ${booking.reference} - ${booking.guestName}`
      const mailtoLink = `mailto:${booking.agentEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(followUpMessage)}`
      window.open(mailtoLink)
    } else {
      const phone = booking.agentPhone.replace(/[^0-9]/g, '')
      const waLink = `https://wa.me/${phone}?text=${encodeURIComponent(followUpMessage)}`
      window.open(waLink)
    }

    // Add to follow-ups
    const newFollowUp: FollowUp = {
      id: Date.now(),
      type: followUpModal.type,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      message: followUpMessage,
      sentBy: user?.name || 'User',
      status: 'sent'
    }

    setBookings(prev => prev.map(b => 
      b.id === followUpModal.recordId 
        ? { ...b, followUps: [...b.followUps, newFollowUp] }
        : b
    ))

    setFollowUpModal(null)
    setFollowUpMessage('')
  }

  // Get unique agents and destinations for filters
  const uniqueAgents = [...new Set(bookings.map(b => b.agent))]
  const uniqueDestinations = [...new Set(bookings.map(b => b.destination))]

  // Filter bookings
  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = 
      booking.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.agent.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.destination.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesQuoteStatus = quoteStatusFilter === 'all' || booking.quoteStatus === quoteStatusFilter
    const matchesBookingStatus = bookingStatusFilter === 'all' || booking.bookingStatus === bookingStatusFilter
    const matchesAgent = agentFilter === 'all' || booking.agent === agentFilter
    const matchesDestination = destinationFilter === 'all' || booking.destination === destinationFilter
    
    // Date filtering
    let matchesDateRange = true
    if (dateFromFilter) {
      matchesDateRange = matchesDateRange && booking.checkIn >= dateFromFilter
    }
    if (dateToFilter) {
      matchesDateRange = matchesDateRange && booking.checkIn <= dateToFilter
    }
    
    return matchesSearch && matchesQuoteStatus && matchesBookingStatus && matchesAgent && matchesDestination && matchesDateRange
  })

  // Stats
  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.quoteStatus === 'Quote Pending').length,
    quoted: bookings.filter(b => b.quoteStatus === 'Quoted').length,
    requote: bookings.filter(b => b.quoteStatus === 'Requote Required').length,
    confirmed: bookings.filter(b => b.bookingStatus === 'Confirmed').length,
    totalValue: bookings.reduce((sum, b) => sum + (b.quoteAmount || 0), 0),
    needsFollowUp: bookings.filter(b => b.followUps.length === 0 && b.quoteStatus !== 'Quoted').length
  }

  // Update quote status function
  const updateQuoteStatus = (id: number, newStatus: string) => {
    setBookings(prev => prev.map(b => 
      b.id === id ? { ...b, quoteStatus: newStatus as BookingRecord['quoteStatus'] } : b
    ))
  }

  return (
    <div className="p-6 max-w-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Enquiries & Quotes</h1>
          <p className="text-gray-500 text-sm">Manage all bookings in one place</p>
        </div>
        <button
          onClick={() => navigate('/enquiries/new')}
          className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-medium transition-colors"
        >
          <Plus className="w-5 h-5" />
          New Enquiry
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-6">
        <div className="bg-white rounded-lg border p-3 text-center">
          <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
          <p className="text-xs text-gray-500">Total Enquiries</p>
        </div>
        <div className="bg-amber-50 rounded-lg border border-amber-200 p-3 text-center">
          <p className="text-2xl font-bold text-amber-700">{stats.pending}</p>
          <p className="text-xs text-amber-600">Pending Quote</p>
        </div>
        <div className="bg-green-50 rounded-lg border border-green-200 p-3 text-center">
          <p className="text-2xl font-bold text-green-700">{stats.quoted}</p>
          <p className="text-xs text-green-600">Quote Sent</p>
        </div>
        <div className="bg-red-50 rounded-lg border border-red-200 p-3 text-center">
          <p className="text-2xl font-bold text-red-700">{stats.requote}</p>
          <p className="text-xs text-red-600">Requote Required</p>
        </div>
        <div className="bg-emerald-50 rounded-lg border border-emerald-200 p-3 text-center">
          <p className="text-2xl font-bold text-emerald-700">{stats.confirmed}</p>
          <p className="text-xs text-emerald-600">Confirmed</p>
        </div>
        <div className="bg-purple-50 rounded-lg border border-purple-200 p-3 text-center">
          <p className="text-2xl font-bold text-purple-700">AED {stats.totalValue.toLocaleString()}</p>
          <p className="text-xs text-purple-600">Total Value</p>
        </div>
        <div className="bg-red-50 rounded-lg border border-red-200 p-3 text-center">
          <p className="text-2xl font-bold text-red-700">{stats.needsFollowUp}</p>
          <p className="text-xs text-red-600">Needs Follow-up</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border p-4 mb-6">
        {/* Main Filter Row */}
        <div className="flex flex-wrap gap-4 items-center mb-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by reference, agent, guest, destination..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>

          {/* Toggle Advanced Filters */}
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              showAdvancedFilters 
                ? 'bg-amber-100 text-amber-700 border border-amber-300' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            {showAdvancedFilters ? 'Hide Filters' : 'Advanced Filters'}
            {(agentFilter !== 'all' || dateFromFilter || dateToFilter || destinationFilter !== 'all') && (
              <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
            )}
          </button>

          {/* Refresh */}
          <button 
            onClick={() => window.location.reload()}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            title="Refresh"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>

        {/* Advanced Filters Panel */}
        {showAdvancedFilters && (
          <div className="border-t pt-4 mt-3">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              {/* Agent Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Agent</label>
                <select
                  value={agentFilter}
                  onChange={(e) => setAgentFilter(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-amber-500"
                >
                  <option value="all">All Agents</option>
                  {uniqueAgents.map(agent => (
                    <option key={agent} value={agent}>{agent}</option>
                  ))}
                </select>
              </div>

              {/* Destination Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Destination</label>
                <select
                  value={destinationFilter}
                  onChange={(e) => setDestinationFilter(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-amber-500"
                >
                  <option value="all">All Destinations</option>
                  {uniqueDestinations.map(dest => (
                    <option key={dest} value={dest}>{dest}</option>
                  ))}
                </select>
              </div>

              {/* Date From */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Check-in From</label>
                <input
                  type="date"
                  value={dateFromFilter}
                  onChange={(e) => setDateFromFilter(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Date To */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Check-in To</label>
                <input
                  type="date"
                  value={dateToFilter}
                  onChange={(e) => setDateToFilter(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Quote Status Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Quote Status</label>
                <select
                  value={quoteStatusFilter}
                  onChange={(e) => setQuoteStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-amber-500"
                >
                  <option value="all">All</option>
                  <option value="Quote Pending">⏳ Quote Pending</option>
                  <option value="Quoted">✅ Quoted</option>
                  <option value="Requote Required">🔄 Requote Required</option>
                </select>
              </div>

              {/* Booking Status Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Booking Status</label>
                <select
                  value={bookingStatusFilter}
                  onChange={(e) => setBookingStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-amber-500"
                >
                  <option value="all">All</option>
                  <option value="Pending">🔵 Pending</option>
                  <option value="In Progress">🟡 In Progress</option>
                  <option value="Confirmed">🟢 Confirmed</option>
                  <option value="Cancelled">🔴 Cancelled</option>
                  <option value="On Hold">🟣 On Hold</option>
                </select>
              </div>
            </div>

            {/* Active Filters Summary + Clear */}
            <div className="flex items-center justify-between mt-4 pt-3 border-t">
              <div className="flex flex-wrap gap-2">
                {agentFilter !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-700 text-xs rounded-full">
                    Agent: {agentFilter}
                    <button onClick={() => setAgentFilter('all')} className="hover:text-amber-900">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {destinationFilter !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                    Destination: {destinationFilter}
                    <button onClick={() => setDestinationFilter('all')} className="hover:text-blue-900">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {dateFromFilter && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                    From: {dateFromFilter}
                    <button onClick={() => setDateFromFilter('')} className="hover:text-green-900">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {dateToFilter && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                    To: {dateToFilter}
                    <button onClick={() => setDateToFilter('')} className="hover:text-green-900">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {quoteStatusFilter !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
                    Quote: {quoteStatusFilter}
                    <button onClick={() => setQuoteStatusFilter('all')} className="hover:text-purple-900">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {bookingStatusFilter !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-pink-100 text-pink-700 text-xs rounded-full">
                    Booking: {bookingStatusFilter}
                    <button onClick={() => setBookingStatusFilter('all')} className="hover:text-pink-900">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>

              {/* Clear All Filters */}
              {(agentFilter !== 'all' || destinationFilter !== 'all' || dateFromFilter || dateToFilter || quoteStatusFilter !== 'all' || bookingStatusFilter !== 'all') && (
                <button
                  onClick={() => {
                    setAgentFilter('all')
                    setDestinationFilter('all')
                    setDateFromFilter('')
                    setDateToFilter('')
                    setQuoteStatusFilter('all')
                    setBookingStatusFilter('all')
                    setSearchTerm('')
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg text-sm font-medium"
                >
                  <X className="w-4 h-4" />
                  Clear All Filters
                </button>
              )}
            </div>

            {/* Results Count */}
            <div className="mt-3 text-sm text-gray-500">
              Showing <span className="font-semibold text-gray-700">{filteredBookings.length}</span> of <span className="font-semibold text-gray-700">{bookings.length}</span> records
            </div>
          </div>
        )}
      </div>

      {/* Unified Table */}
      <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Ref</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Agent</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Guest</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Pax</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Dates</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Destination</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Quote</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Quote Status</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Follow Up</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Booking Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredBookings.map((booking) => {
                const quoteConfig = quoteStatusConfig[booking.quoteStatus] || quoteStatusConfig.Pending
                const StatusIcon = quoteConfig.icon
                const bookingStyle = getBookingStatusStyle(booking.bookingStatus)

                return (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    {/* Reference */}
                    <td className="px-4 py-3">
                      <span className="font-mono font-semibold text-amber-700 bg-amber-50 px-2 py-1 rounded">
                        {booking.reference}
                      </span>
                    </td>

                    {/* Agent */}
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-800">{booking.agent}</div>
                      <div className="text-xs text-gray-500">{booking.agentEmail}</div>
                    </td>

                    {/* Guest */}
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-800">{booking.guestName}</div>
                      <div className="text-xs text-gray-500">{booking.guestEmail}</div>
                    </td>

                    {/* Pax */}
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {booking.adultCount > 0 && (
                          <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                            {booking.adultCount} Ad
                          </span>
                        )}
                        {booking.childCount > 0 && (
                          <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs font-medium">
                            {booking.childCount} Ch
                          </span>
                        )}
                        {booking.infantCount > 0 && (
                          <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs font-medium">
                            {booking.infantCount} Inf
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Dates */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-gray-700">
                        <Calendar className="w-3 h-3 text-gray-400" />
                        <span>{new Date(booking.checkIn).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</span>
                        <span className="text-gray-400">→</span>
                        <span>{new Date(booking.checkOut).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</span>
                      </div>
                      <div className="text-xs text-gray-500">{booking.nights} nights</div>
                    </td>

                    {/* Destination */}
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">
                        {booking.destination}
                      </span>
                    </td>

                    {/* Quote Amount */}
                    <td className="px-4 py-3">
                      {booking.quoteAmount ? (
                        <div>
                          <div className="font-semibold text-green-700">
                            AED {booking.quoteAmount.toLocaleString()}
                          </div>
                          <div className="text-xs text-gray-500">
                            {booking.quoteNumber}
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => navigate(`/enquiries/new?ref=${booking.reference}`)}
                          className="flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-700 rounded text-xs font-medium hover:bg-amber-200"
                        >
                          <DollarSign className="w-3 h-3" />
                          Generate
                        </button>
                      )}
                    </td>

                    {/* Quote Status - Selectable Dropdown */}
                    <td className="px-4 py-3">
                      <select
                        value={booking.quoteStatus}
                        onChange={(e) => updateQuoteStatus(booking.id, e.target.value)}
                        className={`px-2 py-1 rounded-lg text-xs font-medium border cursor-pointer ${quoteConfig.bg} ${quoteConfig.color}`}
                      >
                        {quoteStatusOptions.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </td>

                    {/* Follow Up */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openFollowUp('email', booking)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                          title="Email Follow Up"
                        >
                          <Mail className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openFollowUp('whatsapp', booking)}
                          className="p-1.5 text-green-600 hover:bg-green-50 rounded"
                          title="WhatsApp Follow Up"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </button>
                        {booking.followUps.length > 0 && (
                          <button
                            onClick={() => setHistoryModal({ open: true, reference: booking.reference, followUps: booking.followUps })}
                            className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs hover:bg-gray-200"
                          >
                            {booking.followUps.length} sent
                          </button>
                        )}
                      </div>
                    </td>

                    {/* Booking Status */}
                    <td className="px-4 py-3">
                      <select
                        value={booking.bookingStatus}
                        onChange={(e) => updateBookingStatus(booking.id, e.target.value)}
                        className={`px-2 py-1 rounded-lg text-xs font-medium border cursor-pointer ${bookingStyle.bg} ${bookingStyle.text} ${bookingStyle.border}`}
                      >
                        {bookingStatusOptions.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {filteredBookings.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No bookings found matching your filters</p>
          </div>
        )}
      </div>

      {/* Footer Stats */}
      <div className="mt-4 flex justify-between items-center text-sm text-gray-600">
        <p>Showing {filteredBookings.length} of {bookings.length} bookings</p>
        <p className="font-medium">
          Total Value: <span className="text-green-700">AED {filteredBookings.reduce((sum, b) => sum + (b.quoteAmount || 0), 0).toLocaleString()}</span>
        </p>
      </div>

      {/* Follow Up Modal */}
      {followUpModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg">
            <div className={`px-6 py-4 border-b flex items-center justify-between ${followUpModal.type === 'email' ? 'bg-blue-50' : 'bg-green-50'}`}>
              <div className="flex items-center gap-3">
                {followUpModal.type === 'email' ? (
                  <Mail className="w-6 h-6 text-blue-600" />
                ) : (
                  <MessageCircle className="w-6 h-6 text-green-600" />
                )}
                <div>
                  <h3 className="font-semibold text-gray-800">
                    {followUpModal.type === 'email' ? 'Email Follow Up' : 'WhatsApp Follow Up'}
                  </h3>
                  <p className="text-sm text-gray-500">{followUpModal.reference}</p>
                </div>
              </div>
              <button onClick={() => setFollowUpModal(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Agent Info */}
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="font-medium text-gray-800">{followUpModal.agent}</p>
                <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                  <span className="flex items-center gap-1">
                    <Mail className="w-3 h-3" /> {followUpModal.agentEmail}
                  </span>
                  <span className="flex items-center gap-1">
                    <Phone className="w-3 h-3" /> {followUpModal.agentPhone}
                  </span>
                </div>
              </div>

              {/* Template Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Template</label>
                <div className="flex flex-wrap gap-2">
                  {(followUpModal.type === 'email' ? EMAIL_TEMPLATES : WHATSAPP_TEMPLATES).map((tmpl, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleTemplateChange(idx)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                        selectedTemplate === idx
                          ? followUpModal.type === 'email' ? 'bg-blue-500 text-white' : 'bg-green-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {tmpl.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                <textarea
                  value={followUpMessage}
                  onChange={(e) => setFollowUpMessage(e.target.value)}
                  rows={8}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t bg-gray-50 flex justify-end gap-3 rounded-b-xl">
              <button
                onClick={() => setFollowUpModal(null)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={sendFollowUp}
                className={`px-6 py-2 rounded-lg font-medium text-white flex items-center gap-2 ${
                  followUpModal.type === 'email' ? 'bg-blue-500 hover:bg-blue-600' : 'bg-green-500 hover:bg-green-600'
                }`}
              >
                <Send className="w-4 h-4" />
                {followUpModal.type === 'email' ? 'Send Email' : 'Send WhatsApp'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="px-6 py-4 border-b flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-800">Follow Up History</h3>
                <p className="text-sm text-gray-500">{historyModal.reference}</p>
              </div>
              <button onClick={() => setHistoryModal(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 max-h-96 overflow-y-auto space-y-3">
              {historyModal.followUps.map((f) => {
                const statusCfg = followUpStatusConfig[f.status]
                return (
                  <div key={f.id} className="border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {f.type === 'email' ? (
                          <Mail className="w-4 h-4 text-blue-500" />
                        ) : (
                          <MessageCircle className="w-4 h-4 text-green-500" />
                        )}
                        <span className="text-sm font-medium">{f.type === 'email' ? 'Email' : 'WhatsApp'}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusCfg.bg} ${statusCfg.color}`}>
                        {statusCfg.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mb-2 line-clamp-2">{f.message}</p>
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>{f.sentBy}</span>
                      <span>{f.date} {f.time}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-green-500 px-6 py-4 text-white text-center">
              <CheckCircle className="w-12 h-12 mx-auto mb-2" />
              <h3 className="text-xl font-bold">Booking Confirmed!</h3>
              <p className="text-green-100 text-sm">Booking number generated</p>
            </div>
            <div className="p-6 text-center">
              <div className="mb-4">
                <p className="text-sm text-gray-500 mb-1">Booking Number</p>
                <p className="text-2xl font-bold text-amber-600 bg-amber-50 px-4 py-2 rounded-lg inline-block">
                  {confirmModal.bookingNumber}
                </p>
              </div>
              <div className="text-sm text-gray-600 space-y-1">
                <p>Enquiry Ref: <span className="font-medium">{confirmModal.reference}</span></p>
                <p>Guest: <span className="font-medium">{confirmModal.guestName}</span></p>
                <p>Agent: <span className="font-medium">{confirmModal.agent}</span></p>
                <p>Confirmed On: <span className="font-medium">{new Date().toLocaleDateString()}</span></p>
              </div>
            </div>
            <div className="px-6 py-4 border-t bg-gray-50 flex gap-3">
              <button
                onClick={() => {
                  setConfirmModal(null)
                  navigate('/confirmed-bookings')
                }}
                className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                View Confirmed Bookings
              </button>
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                Stay Here
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
