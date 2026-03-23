import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Send, Check, FileText, Users, Calendar, MapPin, Building2, Star, Clock, Plus, Loader2, Bolt, ArrowRight } from 'lucide-react'
import { findBestRates, serviceTypes } from '../services/data'

interface EnquiryDetailsProps {
  user: any
}

export default function EnquiryDetails({ user }: EnquiryDetailsProps) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [isGeneratingQuote, setIsGeneratingQuote] = useState(false)

  const enquiry = {
    id: 1,
    reference: 'ENQ-2025-001',
    agent: { company: 'Travel World UK', contact: 'John Smith', email: 'info@travelworld.co.uk', phone: '+44 20 7123 4567', country: 'United Kingdom' },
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
    services: ['Hotel', 'Transfer', 'Visa'],
    requirements: {
      hotel: '4-star hotel near Burj Khalifa, 2 rooms required (1 double, 1 twin)',
      transfer: 'Airport pickup and drop-off, private vehicle for 4 passengers',
      specialRequests: 'Guests celebrate anniversary during stay, would like special arrangement if possible'
    },
    status: 'Pending',
    createdAt: '2025-01-28',
    priority: 'Normal',
    assignedTo: 'Sale Operator 1'
  }

  const rateComparison = [
    { category: 'Hotel', itemName: 'Burj Al Arab', supplier: 'Direct Contract', rate: 2500, rating: 5, isBest: true },
    { category: 'Hotel', itemName: 'Atlantis The Palm', supplier: 'Hotel Portal API', rate: 2200, rating: 4.5, isBest: false },
    { category: 'Hotel', itemName: 'Jumeirah Beach Hotel', supplier: 'Excel Sheet 2025', rate: 1800, rating: 4, isBest: false },
    { category: 'Transfer', itemName: 'Private Van Airport Return', supplier: 'Al Futtaim Transport', rate: 400, rating: 4.5, isBest: true },
    { category: 'Transfer', itemName: 'Sedan Airport Return', supplier: 'Excel Sheet 2025', rate: 350, rating: 4, isBest: false },
    { category: 'Visa', itemName: 'UAE Tourist Visa 30 Days', supplier: 'AFS Visa Services', rate: 85, rating: 5, isBest: true },
  ]

  const handleGenerateQuote = () => {
    setIsGeneratingQuote(true)
    // Simulate quote generation
    setTimeout(() => {
      setIsGeneratingQuote(false)
      navigate(`/quotes/1`)
    }, 2000)
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link to="/enquiries" className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Enquiry Details</h1>
            <p className="text-slate-500 mt-1">{enquiry.reference}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-4 py-2 rounded-lg font-medium ${
            enquiry.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
            enquiry.status === 'Quoted' ? 'bg-blue-100 text-blue-700' :
            enquiry.status === 'Confirmed' ? 'bg-green-100 text-green-700' :
            'bg-slate-100 text-slate-600'
          }`}>
            {enquiry.status}
          </span>
          {enquiry.status === 'Pending' && (
            <button
              onClick={handleGenerateQuote}
              disabled={isGeneratingQuote}
              className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 disabled:bg-slate-300 text-white px-6 py-2.5 rounded-lg transition-colors"
            >
              {isGeneratingQuote ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Generate Quote
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Rate Analysis Banner */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl p-6 text-white mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-lg">
              <Star className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Best Price Engine Active</h2>
              <p className="text-white/90 mt-1">Automatically compared rates from 3 sources for best prices</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold">-18%</p>
            <p className="text-white/90 text-sm">Best savings achieved</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Rate Comparison */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500" />
                Rate Comparison (Best Prices Selected)
              </h2>
              <p className="text-sm text-slate-500 mt-1">Rates automatically analyzed from multiple sources</p>
            </div>
            <div className="divide-y divide-slate-200">
              {rateComparison.map((item, idx) => (
                <div key={idx} className="p-6 hover:bg-slate-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                          item.category === 'Hotel' ? 'bg-purple-100 text-purple-700' :
                          item.category === 'Transfer' ? 'bg-blue-100 text-blue-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {item.category}
                        </span>
                        {item.isBest && (
                          <span className="flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                            <Check className="w-3 h-3" />
                            Best Price Selected
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold text-slate-800">{item.itemName}</h3>
                      <p className="text-sm text-slate-500 mt-1">{item.supplier}</p>
                      <div className="flex items-center gap-1 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-4 h-4 ${i < item.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                        ))}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-2xl font-bold ${item.isBest ? 'text-green-600' : 'text-slate-600'}`}>
                        AED {item.rate.toLocaleString()}
                      </p>
                      {item.isBest && (
                        <p className="text-xs text-green-600 font-medium mt-1">Lowest rate</p>
                      )}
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
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-500">Destination</p>
                    <p className="font-semibold text-slate-800">{enquiry.trip.destination}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-500">Check-in</p>
                    <p className="font-semibold text-slate-800">{enquiry.trip.checkIn}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-500">Check-out</p>
                    <p className="font-semibold text-slate-800">{enquiry.trip.checkOut}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-500">Duration</p>
                    <p className="font-semibold text-slate-800">{enquiry.trip.nights} Nights</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-200">
                <h3 className="font-semibold text-slate-800 mb-3">Service Requirements</h3>
                <div className="space-y-3">
                  {enquiry.requirements.hotel && (
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <p className="text-sm font-medium text-purple-800">🏨 Hotel</p>
                      <p className="text-sm text-purple-700 mt-1">{enquiry.requirements.hotel}</p>
                    </div>
                  )}
                  {enquiry.requirements.transfer && (
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm font-medium text-blue-800">🚗 Transfer</p>
                      <p className="text-sm text-blue-700 mt-1">{enquiry.requirements.transfer}</p>
                    </div>
                  )}
                  {enquiry.requirements.specialRequests && (
                    <div className="p-3 bg-amber-50 rounded-lg">
                      <p className="text-sm font-medium text-amber-800">⭐ Special Requests</p>
                      <p className="text-sm text-amber-700 mt-1">{enquiry.requirements.specialRequests}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Guests */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Guests ({enquiry.guests.length})
              </h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4">
                {enquiry.guests.map((guest, idx) => (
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
                <p className="font-medium text-slate-800">{enquiry.agent.company}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Contact Person</p>
                <p className="font-medium text-slate-800">{enquiry.agent.contact}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Email</p>
                <p className="font-medium text-slate-800">{enquiry.agent.email}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Phone</p>
                <p className="font-medium text-slate-800">{enquiry.agent.phone}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Country</p>
                <p className="font-medium text-slate-800">{enquiry.agent.country}</p>
              </div>
            </div>
          </div>

          {/* Enquiry Summary */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Enquiry Summary
              </h2>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">Reference</span>
                <span className="font-mono text-sm text-slate-800">{enquiry.reference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">Status</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  enquiry.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                  enquiry.status === 'Quoted' ? 'bg-blue-100 text-blue-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {enquiry.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">Priority</span>
                <span className="text-sm text-slate-800">{enquiry.priority}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">Created</span>
                <span className="text-sm text-slate-800">{enquiry.createdAt}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">Assigned To</span>
                <span className="text-sm text-slate-800">{enquiry.assignedTo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">Services</span>
                <div className="flex gap-1">
                  {enquiry.services.map((s, i) => (
                    <span key={i} className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded">{s}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-amber-50 rounded-xl border border-amber-200 p-6">
            <h3 className="font-semibold text-amber-800 mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <button className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white py-2.5 rounded-lg transition-colors">
                <Send className="w-4 h-4" />
                Generate Quote
              </button>
              <button className="w-full flex items-center justify-center gap-2 border border-amber-500 text-amber-700 hover:bg-amber-100 py-2.5 rounded-lg transition-colors">
                <Plus className="w-4 h-4" />
                Add Services
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}