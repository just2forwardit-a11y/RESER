import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Download, Send, Check, Printer, Mail, Share, FileText, Users, Calendar, MapPin, DollarSign, Building2, Star, Clock } from 'lucide-react'

interface QuoteDetailsProps {
  user: any
}

export default function QuoteDetails({ user }: QuoteDetailsProps) {
  const { id } = useParams()
  const [quoteStatus, setQuoteStatus] = useState('Sent')

  const quote = {
    id: 1,
    quoteNumber: 'QT-2025-001',
    enquiryRef: 'ENQ-2025-001',
    agent: { company: 'Travel World UK', contact: 'John Smith', email: 'info@travelworld.co.uk', phone: '+44 20 7123 4567' },
    guests: [
      { title: 'Mr', firstName: 'James', lastName: 'Wilson', nationality: 'United Kingdom', age: 'Adult' },
      { title: 'Mrs', firstName: 'Emma', lastName: 'Wilson', nationality: 'United Kingdom', age: 'Adult' },
      { title: 'Master', firstName: 'Oliver', lastName: 'Wilson', nationality: 'United Kingdom', age: 'Child' },
      { title: 'Miss', firstName: 'Sophie', lastName: 'Wilson', nationality: 'United Kingdom', age: 'Child' }
    ],
    trip: {
      destination: 'Dubai',
      checkIn: '2025-02-15',
      checkOut: '2025-02-20',
      nights: 5
    },
    items: [
      { category: 'Hotel', name: 'Burj Al Arab - Deluxe Room', supplier: 'Direct Contract', quantity: '2 rooms × 5 nights', unitPrice: 2500, total: 5000, bestPrice: true },
      { category: 'Transfer', name: 'Airport Return Transfer - Private Van', supplier: 'Al Futtaim Transport', quantity: '1 way × 4 pax', unitPrice: 400, total: 400, bestPrice: true },
      { category: 'Visa', name: 'UAE Tourist Visa - 30 Days', supplier: 'AFS Visa Services', quantity: '4 adults × 1 visa', unitPrice: 85, total: 340, bestPrice: false },
      { category: 'Sightseeing', name: 'Dubai City Tour + Desert Safari', supplier: 'Arabian Adventures', quantity: '4 pax', unitPrice: 180, total: 720, bestPrice: true }
    ],
    summary: {
      subtotal: 6460,
      discount: 0,
      tax: 0,
      total: 6460
    },
    createdAt: '2025-01-28',
    validUntil: '2025-02-05',
    currency: 'AED',
    notes: 'All rates are subject to availability at the time of booking. Includes breakfast at hotel.'
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link to="/quotes" className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Quote Details</h1>
            <p className="text-slate-500 mt-1">{quote.quoteNumber}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors">
            <Printer className="w-4 h-4" />
            Print
          </button>
          <button className="flex items-center gap-2 border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors">
            <Download className="w-4 h-4" />
            PDF
          </button>
          {quoteStatus === 'Pending' && (
            <button
              onClick={() => setQuoteStatus('Sent')}
              className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Send className="w-4 h-4" />
              Send Quote
            </button>
          )}
        </div>
      </div>

      {/* Status Banner */}
      <div className={`mb-6 p-4 rounded-xl border ${
        quoteStatus === 'Accepted' ? 'bg-green-50 border-green-200' :
        quoteStatus === 'Sent' ? 'bg-blue-50 border-blue-200' :
        'bg-amber-50 border-amber-200'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${
              quoteStatus === 'Accepted' ? 'bg-green-100' :
              quoteStatus === 'Sent' ? 'bg-blue-100' :
              'bg-amber-100'
            }`}>
              {quoteStatus === 'Accepted' ? <Check className="w-5 h-5 text-green-600" /> :
               quoteStatus === 'Sent' ? <Send className="w-5 h-5 text-blue-600" /> :
               <Clock className="w-5 h-5 text-amber-600" />}
            </div>
            <div>
              <p className="font-semibold text-slate-800">Status: {quoteStatus}</p>
              <p className="text-sm text-slate-600">
                Valid until: <span className="font-medium">February 5, 2025</span>
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <select
              value={quoteStatus}
              onChange={(e) => setQuoteStatus(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
            >
              <option value="Pending">Pending</option>
              <option value="Sent">Sent</option>
              <option value="Accepted">Accepted</option>
              <option value="Rejected">Rejected</option>
              <option value="Expired">Expired</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quote Items */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Quote Items
              </h2>
            </div>
            <div className="divide-y divide-slate-200">
              {quote.items.map((item, idx) => (
                <div key={idx} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                          item.category === 'Hotel' ? 'bg-purple-100 text-purple-700' :
                          item.category === 'Transfer' ? 'bg-blue-100 text-blue-700' :
                          item.category === 'Visa' ? 'bg-green-100 text-green-700' :
                          'bg-amber-100 text-amber-700'
                        }`}>
                          {item.category}
                        </span>
                        {item.bestPrice && (
                          <span className="flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                            <Star className="w-3 h-3 fill-current" />
                            Best Price
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold text-slate-800">{item.name}</h3>
                      <p className="text-sm text-slate-500 mt-1">{item.supplier}</p>
                      <p className="text-sm text-slate-600 mt-1">{item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-500">{quote.currency} {item.unitPrice.toLocaleString()} / unit</p>
                      <p className="text-lg font-semibold text-slate-800">{quote.currency} {item.total.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Trip Details */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Trip Details
              </h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-500">Destination</p>
                    <p className="font-semibold text-slate-800">{quote.trip.destination}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-500">Duration</p>
                    <p className="font-semibold text-slate-800">{quote.trip.nights} Nights</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-500">Check-in</p>
                    <p className="font-semibold text-slate-800">{quote.trip.checkIn}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-500">Check-out</p>
                    <p className="font-semibold text-slate-800">{quote.trip.checkOut}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Guests */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Guests ({quote.guests.length})
              </h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4">
                {quote.guests.map((guest, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 rounded-lg">
                    <p className="font-medium text-slate-800">{guest.title} {guest.firstName} {guest.lastName}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-slate-600">
                      <span>{guest.nationality}</span>
                      <span>•</span>
                      <span>{guest.age}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Price Summary */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Price Summary
              </h2>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Subtotal</span>
                <span className="text-slate-800">{quote.currency} {quote.summary.subtotal.toLocaleString()}</span>
              </div>
              {quote.summary.discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Discount</span>
                  <span className="text-green-600">-{quote.currency} {quote.summary.discount.toLocaleString()}</span>
                </div>
              )}
              {quote.summary.tax > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Tax</span>
                  <span className="text-slate-800">{quote.currency} {quote.summary.tax.toLocaleString()}</span>
                </div>
              )}
              <div className="border-t border-slate-200 pt-3 flex justify-between">
                <span className="font-semibold text-slate-800">Total</span>
                <span className="text-xl font-bold text-amber-600">{quote.currency} {quote.summary.total.toLocaleString()}</span>
              </div>
              <p className="text-xs text-slate-500 text-center mt-4">*Includes all taxes and fees</p>
            </div>
          </div>

          {/* Agent Information */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <Building2 className="w-5 h-5" />
                Agent Information
              </h2>
            </div>
            <div className="p-6 space-y-3">
              <div>
                <p className="text-sm text-slate-500">Company</p>
                <p className="font-medium text-slate-800">{quote.agent.company}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Contact Person</p>
                <p className="font-medium text-slate-800">{quote.agent.contact}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Email</p>
                <p className="font-medium text-slate-800">{quote.agent.email}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Phone</p>
                <p className="font-medium text-slate-800">{quote.agent.phone}</p>
              </div>
              <div className="pt-3 border-t border-slate-200">
                <button className="w-full flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-600 py-2 rounded-lg transition-colors">
                  <Mail className="w-4 h-4" />
                  Send via Email
                </button>
              </div>
            </div>
          </div>

          {/* Notes */}
          {quote.notes && (
            <div className="bg-amber-50 rounded-xl border border-amber-200 p-6">
              <h3 className="font-semibold text-amber-800 mb-2">Notes</h3>
              <p className="text-sm text-amber-700">{quote.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}