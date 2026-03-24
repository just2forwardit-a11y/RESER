import { settingsDb } from '../lib/db'
import { useState, useEffect } from 'react'
import { Settings as SettingsIcon, Hash, TrendingUp, Receipt, RotateCcw, CheckCircle, Plus, Trash2, Save, Users } from 'lucide-react'

interface SettingsProps { user?: any }

const defaultSettings = {
  bookingNumber: {
    customFormat: 'ENQ-2025-001',
    prefix: 'ENQ',
    separator: '-',
    includeYear: true,
    yearFormat: 'YYYY',
    includeMonth: false,
    sequenceStart: 1,
    paddingDigits: 3,
    resetAnnually: true,
    currentCounter: 1,
  },
  agentSettings: {
    assignmentMode: 'both', // 'single' or 'both'
    singleAssignmentType: 'reservation', // 'reservation' or 'sales'
    requireReservationExec: true,
    requireSalesPerson: false,
  },
  markup: {
    type: 'percentage',
    applyPer: 'service',
    preferredDiscount: 5,
    roundTo: 1,
    services: [
      { id: 'hotel', name: 'Hotel', icon: '🏨', enabled: true, value: 15 },
      { id: 'airport', name: 'Airport Transfer', icon: '✈️', enabled: true, value: 20 },
      { id: 'attractions', name: 'Attractions', icon: '🎢', enabled: true, value: 25 },
      { id: 'visa', name: 'Visa', icon: '🛂', enabled: true, value: 10 },
      { id: 'oktb', name: 'OKTB', icon: '🏝️', enabled: true, value: 15 },
      { id: 'transfers', name: 'Transfers Only', icon: '🚗', enabled: true, value: 20 },
      { id: 'tickets', name: 'Tickets Only', icon: '🎫', enabled: true, value: 25 },
    ],
  },
  tax: {
    enabled: true,
    type: 'VAT',
    rate: 5,
    registrationNo: 'TRN-100234567890003',
    inclusive: false,
    showOnQuote: true,
    label: 'VAT (5%)',
  },
}

export default function Settings({ user }: SettingsProps) {
  const [activeTab, setActiveTab] = useState<'booking' | 'agent' | 'markup' | 'tax'>('booking')
  const [settings, setSettings] = useState(defaultSettings)
  const [saved, setSaved] = useState(false)
  const [newService, setNewService] = useState({ name: '', icon: '⭐', value: 20 })

  useEffect(() => {
    settingsDb.get('systemSettings').then(stored => {
      if (stored) setSettings(stored)
    })
  }, [])

  const save = (updated: typeof settings) => {
    setSettings(updated)
    settingsDb.set('systemSettings', updated)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const reset = () => {
    save(defaultSettings)
  }

  const sep = settings.bookingNumber.separator
  const yr = settings.bookingNumber.includeYear
    ? (settings.bookingNumber.yearFormat === 'YY'
        ? new Date().getFullYear().toString().slice(-2)
        : new Date().getFullYear().toString())
    : ''
  const mo = settings.bookingNumber.includeMonth
    ? String(new Date().getMonth() + 1).padStart(2, '0')
    : ''
  const seq = (n: number) => String(n).padStart(settings.bookingNumber.paddingDigits, '0')

  const buildRef = (n: number) => {
    const parts = [settings.bookingNumber.prefix]
    if (yr) parts.push(yr)
    if (mo) parts.push(mo)
    parts.push(seq(n))
    return parts.join(sep)
  }

  const bookingPreview = buildRef(settings.bookingNumber.sequenceStart)

  const tabs = [
    { id: 'booking', label: 'Booking Number', icon: Hash, color: 'blue' },
    { id: 'agent', label: 'Agent Assignment', icon: Users, color: 'purple' },
    { id: 'markup', label: 'Auto Markup', icon: TrendingUp, color: 'green' },
    { id: 'tax', label: 'VAT / GST', icon: Receipt, color: 'orange' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center shadow-lg">
            <SettingsIcon className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
            <p className="text-sm text-gray-500">Configure system rules and parameters</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {saved && (
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-lg text-sm font-medium">
              <CheckCircle className="w-4 h-4" />
              Settings Saved!
            </div>
          )}
          <button onClick={reset} className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-100 text-sm font-medium">
            <RotateCcw className="w-4 h-4" />
            Reset Defaults
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 bg-white rounded-xl p-2 shadow-sm border border-gray-200">
        {tabs.map(tab => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          const colors: Record<string, string> = {
            blue: 'bg-blue-600 text-white shadow-blue-200',
            purple: 'bg-purple-600 text-white shadow-purple-200',
            green: 'bg-green-600 text-white shadow-green-200',
            orange: 'bg-orange-600 text-white shadow-orange-200',
          }
          const textColors: Record<string, string> = {
            blue: 'text-blue-600',
            purple: 'text-purple-600',
            green: 'text-green-600',
            orange: 'text-orange-600',
          }
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 flex-1 py-3 px-4 rounded-lg text-sm font-semibold transition-all ${
                isActive ? `${colors[tab.color]} shadow-lg` : `text-gray-500 hover:bg-gray-50 hover:${textColors[tab.color]}`
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* ─── TAB 1: BOOKING NUMBER ─── */}
      {activeTab === 'booking' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-blue-600 px-6 py-4">
            <h2 className="text-white font-bold text-lg flex items-center gap-2"><Hash className="w-5 h-5" /> Booking Number Configuration</h2>
            <p className="text-blue-100 text-sm mt-1">Define the format for booking reference numbers — supports any combination of alphabets & numbers</p>
          </div>
          <div className="p-6 space-y-6">

            {/* Live Preview Banner */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-center shadow-lg">
              <p className="text-blue-200 text-xs font-semibold uppercase tracking-widest mb-2">Live Preview</p>
              <div className="text-5xl font-black text-white font-mono tracking-widest drop-shadow">{bookingPreview}</div>
              <div className="flex justify-center gap-6 mt-4 text-blue-200 text-xs">
                <span>Next: <strong className="text-white font-mono">{buildRef(settings.bookingNumber.sequenceStart + 1)}</strong></span>
                <span>Counter: <strong className="text-white">{settings.bookingNumber.currentCounter}</strong></span>
              </div>
            </div>

            {/* Quick Presets */}
            <div>
              <p className="text-sm font-bold text-gray-700 mb-3">⚡ Quick Presets</p>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: 'ENQ-2025-001', prefix: 'ENQ', sep: '-', year: true, yf: 'YYYY', month: false, pad: 3, start: 1 },
                  { label: 'BK25-001', prefix: 'BK', sep: '', year: true, yf: 'YY', month: false, pad: 3, start: 1 },
                  { label: 'TOUR-2025-0001', prefix: 'TOUR', sep: '-', year: true, yf: 'YYYY', month: false, pad: 4, start: 1 },
                  { label: 'RES25-01-001', prefix: 'RES', sep: '-', year: true, yf: 'YY', month: true, pad: 3, start: 1 },
                ].map(p => (
                  <button key={p.label}
                    onClick={() => save({ ...settings, bookingNumber: { ...settings.bookingNumber, prefix: p.prefix, separator: p.sep, includeYear: p.year, yearFormat: p.yf, includeMonth: p.month, paddingDigits: p.pad, sequenceStart: p.start } })}
                    className="border-2 border-blue-200 hover:border-blue-500 hover:bg-blue-50 rounded-lg p-3 text-center transition-all group">
                    <div className="font-mono font-bold text-blue-700 text-sm group-hover:text-blue-900">{p.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Format Builder */}
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                <p className="text-sm font-bold text-gray-700">🔧 Format Builder — Alphabet + Numeric Combinations</p>
                <p className="text-xs text-gray-400 mt-0.5">Mix any letters and numbers in your prefix, add year, month, and sequence</p>
              </div>
              <div className="p-5 grid grid-cols-2 gap-5">

                {/* Prefix */}
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Prefix <span className="text-blue-500">(Letters + Numbers)</span></label>
                  <input
                    type="text"
                    value={settings.bookingNumber.prefix}
                    onChange={e => save({ ...settings, bookingNumber: { ...settings.bookingNumber, prefix: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') } })}
                    className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 font-mono text-2xl font-black text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-blue-700 tracking-widest"
                    placeholder="ENQ"
                    maxLength={8}
                  />
                  <div className="flex flex-wrap gap-1 mt-2">
                    {['ENQ','BK','TOUR','RES','DXB','TRS','REF','BOOK','HTRS','PKG'].map(p => (
                      <button key={p} onClick={() => save({ ...settings, bookingNumber: { ...settings.bookingNumber, prefix: p } })}
                        className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 px-2 py-1 rounded font-mono font-bold border border-blue-200">
                        {p}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Only A–Z and 0–9 allowed. Max 8 characters.</p>
                </div>

                {/* Separator */}
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Separator</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { val: '-', label: 'Dash (-)' },
                      { val: '_', label: 'Underscore (_)' },
                      { val: '.', label: 'Dot (.)' },
                      { val: '', label: 'None' },
                    ].map(s => (
                      <button key={s.val} onClick={() => save({ ...settings, bookingNumber: { ...settings.bookingNumber, separator: s.val } })}
                        className={`py-3 rounded-lg border-2 font-mono font-bold text-sm transition-all ${settings.bookingNumber.separator === s.val ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-500 hover:border-blue-300'}`}>
                        <div className="text-lg">{s.val || '∅'}</div>
                        <div className="text-xs mt-1 font-normal">{s.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Include Year */}
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Year in Reference</label>
                  <div className="flex gap-3">
                    <label className={`flex-1 flex items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all ${settings.bookingNumber.includeYear ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>
                      <input type="radio" checked={settings.bookingNumber.includeYear} onChange={() => save({ ...settings, bookingNumber: { ...settings.bookingNumber, includeYear: true } })} className="text-blue-600" />
                      <span className="text-sm font-semibold text-gray-700">Include Year</span>
                    </label>
                    <label className={`flex-1 flex items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all ${!settings.bookingNumber.includeYear ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>
                      <input type="radio" checked={!settings.bookingNumber.includeYear} onChange={() => save({ ...settings, bookingNumber: { ...settings.bookingNumber, includeYear: false } })} className="text-blue-600" />
                      <span className="text-sm font-semibold text-gray-700">No Year</span>
                    </label>
                  </div>
                  {settings.bookingNumber.includeYear && (
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => save({ ...settings, bookingNumber: { ...settings.bookingNumber, yearFormat: 'YYYY' } })}
                        className={`flex-1 py-2 rounded-lg border-2 text-sm font-mono font-bold transition-all ${settings.bookingNumber.yearFormat === 'YYYY' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-500'}`}>
                        YYYY ({new Date().getFullYear()})
                      </button>
                      <button onClick={() => save({ ...settings, bookingNumber: { ...settings.bookingNumber, yearFormat: 'YY' } })}
                        className={`flex-1 py-2 rounded-lg border-2 text-sm font-mono font-bold transition-all ${settings.bookingNumber.yearFormat === 'YY' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-500'}`}>
                        YY ({new Date().getFullYear().toString().slice(-2)})
                      </button>
                    </div>
                  )}
                </div>

                {/* Include Month */}
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Month in Reference</label>
                  <div className="flex gap-3">
                    <label className={`flex-1 flex items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all ${settings.bookingNumber.includeMonth ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>
                      <input type="radio" checked={settings.bookingNumber.includeMonth} onChange={() => save({ ...settings, bookingNumber: { ...settings.bookingNumber, includeMonth: true } })} className="text-blue-600" />
                      <span className="text-sm font-semibold text-gray-700">Include Month</span>
                    </label>
                    <label className={`flex-1 flex items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all ${!settings.bookingNumber.includeMonth ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>
                      <input type="radio" checked={!settings.bookingNumber.includeMonth} onChange={() => save({ ...settings, bookingNumber: { ...settings.bookingNumber, includeMonth: false } })} className="text-blue-600" />
                      <span className="text-sm font-semibold text-gray-700">No Month</span>
                    </label>
                  </div>
                </div>

                {/* Sequence Start */}
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Starting Number</label>
                  <input
                    type="number"
                    value={settings.bookingNumber.sequenceStart}
                    onChange={e => save({ ...settings, bookingNumber: { ...settings.bookingNumber, sequenceStart: parseInt(e.target.value) || 1 } })}
                    className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 font-mono text-2xl font-black text-center focus:ring-2 focus:ring-blue-500 text-blue-700"
                    min={1}
                  />
                  <p className="text-xs text-gray-400 mt-1">Where the numeric sequence begins</p>
                </div>

                {/* Padding */}
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Number Padding</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { val: 2, ex: '01' },
                      { val: 3, ex: '001' },
                      { val: 4, ex: '0001' },
                      { val: 5, ex: '00001' },
                    ].map(p => (
                      <button key={p.val} onClick={() => save({ ...settings, bookingNumber: { ...settings.bookingNumber, paddingDigits: p.val } })}
                        className={`py-3 rounded-lg border-2 font-mono font-bold text-sm transition-all ${settings.bookingNumber.paddingDigits === p.val ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-500 hover:border-blue-300'}`}>
                        <div className="text-base">{p.ex}</div>
                        <div className="text-xs mt-1 font-normal">{p.val} digits</div>
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            </div>

            {/* Sequence Preview */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <p className="text-sm font-bold text-gray-700 mb-3">📋 Generated Sequence Preview:</p>
              <div className="flex gap-2 flex-wrap">
                {[0,1,2,3,4,5,6,7,8,9].map(n => (
                  <span key={n} className={`font-mono px-3 py-2 rounded-lg text-sm font-bold shadow-sm border ${n === 0 ? 'bg-blue-600 text-white border-blue-600 text-base' : 'bg-white border-gray-200 text-blue-700'}`}>
                    {buildRef(settings.bookingNumber.sequenceStart + n)}
                  </span>
                ))}
                <span className="font-mono bg-white border border-gray-200 px-3 py-2 rounded-lg text-gray-400 font-bold text-sm">...</span>
              </div>
              <div className="flex gap-6 mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                  <span className="text-xs text-gray-500">Current (first booking)</span>
                </div>
                <div className="text-xs text-gray-400">Reset Annually: <strong>{settings.bookingNumber.resetAnnually ? 'Yes' : 'No'}</strong></div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={settings.bookingNumber.resetAnnually}
                    onChange={e => save({ ...settings, bookingNumber: { ...settings.bookingNumber, resetAnnually: e.target.checked } })}
                    className="w-4 h-4 text-blue-600 rounded" />
                  <span className="text-xs text-gray-600 font-medium">Auto-reset counter each January</span>
                </label>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ─── TAB 2: AGENT ASSIGNMENT ─── */}
      {activeTab === 'agent' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-purple-600 px-6 py-4">
            <h2 className="text-white font-bold text-lg flex items-center gap-2"><Users className="w-5 h-5" /> Agent Assignment Settings</h2>
            <p className="text-purple-100 text-sm mt-1">Configure how reservation executives and sales persons are assigned to agents</p>
          </div>
          <div className="p-6 space-y-6">

            {/* Assignment Mode */}
            <div className="bg-purple-50 rounded-xl p-5 border border-purple-200">
              <label className="block text-sm font-bold text-purple-800 mb-4">Assignment Mode</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => save({ ...settings, agentSettings: { ...settings.agentSettings, assignmentMode: 'single' } })}
                  className={`p-5 rounded-xl border-2 text-left transition-all ${
                    settings.agentSettings?.assignmentMode === 'single' 
                      ? 'border-purple-500 bg-purple-100 shadow-md' 
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      settings.agentSettings?.assignmentMode === 'single' ? 'border-purple-600 bg-purple-600' : 'border-gray-300'
                    }`}>
                      {settings.agentSettings?.assignmentMode === 'single' && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                    <span className="font-bold text-gray-800">Single Assignment</span>
                  </div>
                  <p className="text-sm text-gray-600 ml-8">Assign only ONE person (either Reservation Exec OR Sales Person) per agent</p>
                </button>

                <button
                  onClick={() => save({ ...settings, agentSettings: { ...settings.agentSettings, assignmentMode: 'both' } })}
                  className={`p-5 rounded-xl border-2 text-left transition-all ${
                    settings.agentSettings?.assignmentMode === 'both' 
                      ? 'border-purple-500 bg-purple-100 shadow-md' 
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      settings.agentSettings?.assignmentMode === 'both' ? 'border-purple-600 bg-purple-600' : 'border-gray-300'
                    }`}>
                      {settings.agentSettings?.assignmentMode === 'both' && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                    <span className="font-bold text-gray-800">Both Assignments</span>
                  </div>
                  <p className="text-sm text-gray-600 ml-8">Assign BOTH Reservation Exec AND Sales Person to each agent</p>
                </button>
              </div>
            </div>

            {/* Single Assignment Type (only if single mode) */}
            {settings.agentSettings?.assignmentMode === 'single' && (
              <div className="bg-amber-50 rounded-xl p-5 border border-amber-200">
                <label className="block text-sm font-bold text-amber-800 mb-4">Which Role to Assign?</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => save({ ...settings, agentSettings: { ...settings.agentSettings, singleAssignmentType: 'reservation' } })}
                    className={`p-4 rounded-xl border-2 flex items-center gap-4 transition-all ${
                      settings.agentSettings?.singleAssignmentType === 'reservation' 
                        ? 'border-amber-500 bg-amber-100 shadow-md' 
                        : 'border-gray-200 hover:border-amber-300'
                    }`}
                  >
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">📋</span>
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-gray-800">Reservation Exec</div>
                      <div className="text-xs text-gray-500">Handles bookings & reservations</div>
                    </div>
                  </button>

                  <button
                    onClick={() => save({ ...settings, agentSettings: { ...settings.agentSettings, singleAssignmentType: 'sales' } })}
                    className={`p-4 rounded-xl border-2 flex items-center gap-4 transition-all ${
                      settings.agentSettings?.singleAssignmentType === 'sales' 
                        ? 'border-amber-500 bg-amber-100 shadow-md' 
                        : 'border-gray-200 hover:border-amber-300'
                    }`}
                  >
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">💼</span>
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-gray-800">Sales Person</div>
                      <div className="text-xs text-gray-500">Handles sales & client relations</div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* Required Fields (only if both mode) */}
            {settings.agentSettings?.assignmentMode === 'both' && (
              <div className="bg-blue-50 rounded-xl p-5 border border-blue-200">
                <label className="block text-sm font-bold text-blue-800 mb-4">Required Fields</label>
                <div className="space-y-4">
                  <label className="flex items-center justify-between p-4 bg-white rounded-xl border border-blue-100 cursor-pointer hover:shadow-sm transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <span className="text-2xl">📋</span>
                      </div>
                      <div>
                        <div className="font-bold text-gray-800">Reservation Exec</div>
                        <div className="text-xs text-gray-500">Must assign a reservation executive to each agent</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-medium ${settings.agentSettings?.requireReservationExec ? 'text-green-600' : 'text-gray-400'}`}>
                        {settings.agentSettings?.requireReservationExec ? 'Required' : 'Optional'}
                      </span>
                      <div className={`relative w-14 h-7 rounded-full transition-colors cursor-pointer ${
                        settings.agentSettings?.requireReservationExec ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                        onClick={() => save({ ...settings, agentSettings: { ...settings.agentSettings, requireReservationExec: !settings.agentSettings?.requireReservationExec } })}
                      >
                        <div className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-md transition-all ${
                          settings.agentSettings?.requireReservationExec ? 'right-1' : 'left-1'
                        }`}></div>
                      </div>
                    </div>
                  </label>

                  <label className="flex items-center justify-between p-4 bg-white rounded-xl border border-blue-100 cursor-pointer hover:shadow-sm transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <span className="text-2xl">💼</span>
                      </div>
                      <div>
                        <div className="font-bold text-gray-800">Sales Person</div>
                        <div className="text-xs text-gray-500">Must assign a sales person to each agent</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-medium ${settings.agentSettings?.requireSalesPerson ? 'text-green-600' : 'text-gray-400'}`}>
                        {settings.agentSettings?.requireSalesPerson ? 'Required' : 'Optional'}
                      </span>
                      <div className={`relative w-14 h-7 rounded-full transition-colors cursor-pointer ${
                        settings.agentSettings?.requireSalesPerson ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                        onClick={() => save({ ...settings, agentSettings: { ...settings.agentSettings, requireSalesPerson: !settings.agentSettings?.requireSalesPerson } })}
                      >
                        <div className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-md transition-all ${
                          settings.agentSettings?.requireSalesPerson ? 'right-1' : 'left-1'
                        }`}></div>
                      </div>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* Preview */}
            <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
              <p className="text-sm font-bold text-gray-700 mb-4">📋 Preview: Add Agent Form Will Show</p>
              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Company Name *</label>
                    <div className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-400">Travel World UK</div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Contact Person *</label>
                    <div className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-400">John Smith</div>
                  </div>
                </div>

                <div className="mt-5 pt-5 border-t-2 border-purple-200">
                  <p className="text-xs font-bold uppercase text-purple-600 mb-4">Team Assignment</p>
                  <div className="grid grid-cols-2 gap-6">
                    {(settings.agentSettings?.assignmentMode === 'both' || settings.agentSettings?.singleAssignmentType === 'reservation') && (
                      <div className="animate-pulse">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          📋 Reservation Exec {settings.agentSettings?.requireReservationExec ? '*' : ''}
                        </label>
                        <div className="w-full px-4 py-3 border-2 border-blue-300 rounded-lg bg-blue-50 text-blue-600 font-medium">
                          Select Reservation Exec ▼
                        </div>
                      </div>
                    )}
                    {(settings.agentSettings?.assignmentMode === 'both' || settings.agentSettings?.singleAssignmentType === 'sales') && (
                      <div className="animate-pulse">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          💼 Sales Person {settings.agentSettings?.requireSalesPerson ? '*' : ''}
                        </label>
                        <div className="w-full px-4 py-3 border-2 border-green-300 rounded-lg bg-green-50 text-green-600 font-medium">
                          Select Sales Person ▼
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ─── TAB 3: AUTO MARKUP ─── */}
      {activeTab === 'markup' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-green-600 px-6 py-4">
            <h2 className="text-white font-bold text-lg flex items-center gap-2"><TrendingUp className="w-5 h-5" /> Auto Markup Configuration</h2>
            <p className="text-green-100 text-sm mt-1">Automatic markup applied per service when generating quotes</p>
          </div>
          <div className="p-6 space-y-6">

            {/* Global Settings */}
            <div className="grid grid-cols-3 gap-4 bg-green-50 rounded-xl p-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Markup Type</label>
                <select value={settings.markup.type}
                  onChange={e => save({ ...settings, markup: { ...settings.markup, type: e.target.value } })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500">
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (AED)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Apply Markup Per</label>
                <select value={settings.markup.applyPer}
                  onChange={e => save({ ...settings, markup: { ...settings.markup, applyPer: e.target.value } })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500">
                  <option value="service">Per Service</option>
                  <option value="total">Total Package</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Round To Nearest</label>
                <select value={settings.markup.roundTo}
                  onChange={e => save({ ...settings, markup: { ...settings.markup, roundTo: parseInt(e.target.value) } })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500">
                  <option value={1}>AED 1</option>
                  <option value={5}>AED 5</option>
                  <option value={10}>AED 10</option>
                  <option value={50}>AED 50</option>
                </select>
              </div>
            </div>

            {/* Per Service Markup */}
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-3">Markup Per Service:</p>
              <div className="space-y-3">
                {settings.markup.services.map((svc, idx) => (
                  <div key={svc.id} className="flex items-center gap-4 bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
                    <span className="text-2xl w-8 text-center">{svc.icon}</span>
                    <span className="font-semibold text-gray-800 flex-1">{svc.name}</span>

                    {/* Enabled toggle */}
                    <button
                      onClick={() => {
                        const updated = [...settings.markup.services]
                        updated[idx] = { ...updated[idx], enabled: !updated[idx].enabled }
                        save({ ...settings, markup: { ...settings.markup, services: updated } })
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${svc.enabled ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}
                    >
                      {svc.enabled ? 'ON' : 'OFF'}
                    </button>

                    {/* Markup value */}
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={svc.value}
                        min={0}
                        max={100}
                        onChange={e => {
                          const updated = [...settings.markup.services]
                          updated[idx] = { ...updated[idx], value: parseInt(e.target.value) }
                          save({ ...settings, markup: { ...settings.markup, services: updated } })
                        }}
                        disabled={!svc.enabled}
                        className="w-20 border border-gray-300 rounded-lg px-3 py-2 text-center font-bold focus:ring-2 focus:ring-green-500 disabled:opacity-40"
                      />
                      <span className="text-gray-500 font-medium">{settings.markup.type === 'percentage' ? '%' : 'AED'}</span>
                    </div>

                    {/* Example calc */}
                    {svc.enabled && (
                      <div className="text-xs text-green-700 bg-green-50 px-3 py-1 rounded-lg font-mono whitespace-nowrap">
                        350 → {settings.markup.type === 'percentage'
                          ? Math.round((350 * (1 + svc.value / 100)) / settings.markup.roundTo) * settings.markup.roundTo
                          : 350 + svc.value
                        } AED
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Preferred Supplier Discount */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-6">
              <div className="flex-1">
                <label className="block text-sm font-semibold text-gray-700 mb-1">⭐ Preferred Supplier Discount</label>
                <p className="text-xs text-gray-500">Additional discount when using preferred suppliers</p>
              </div>
              <div className="flex items-center gap-2">
                <input type="number" value={settings.markup.preferredDiscount} min={0} max={50}
                  onChange={e => save({ ...settings, markup: { ...settings.markup, preferredDiscount: parseInt(e.target.value) } })}
                  className="w-20 border border-gray-300 rounded-lg px-3 py-2 text-center font-bold focus:ring-2 focus:ring-amber-500" />
                <span className="text-gray-500 font-medium">%</span>
              </div>
            </div>

            {/* Add Custom Service Markup */}
            <div className="border-2 border-dashed border-green-200 rounded-xl p-4">
              <p className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2"><Plus className="w-4 h-4 text-green-600" /> Add Custom Service Markup</p>
              <div className="flex gap-3">
                <input type="text" placeholder="Service name" value={newService.name}
                  onChange={e => setNewService({ ...newService, name: e.target.value })}
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500" />
                <input type="text" placeholder="Icon" value={newService.icon} maxLength={2}
                  onChange={e => setNewService({ ...newService, icon: e.target.value })}
                  className="w-16 border border-gray-300 rounded-lg px-3 py-2 text-center text-lg focus:ring-2 focus:ring-green-500" />
                <input type="number" placeholder="%" value={newService.value} min={0} max={100}
                  onChange={e => setNewService({ ...newService, value: parseInt(e.target.value) })}
                  className="w-20 border border-gray-300 rounded-lg px-3 py-2 text-center font-bold focus:ring-2 focus:ring-green-500" />
                <button
                  onClick={() => {
                    if (!newService.name.trim()) return
                    const updated = [...settings.markup.services, { id: Date.now().toString(), ...newService, enabled: true }]
                    save({ ...settings, markup: { ...settings.markup, services: updated } })
                    setNewService({ name: '', icon: '⭐', value: 20 })
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 4: VAT / GST ─── */}
      {activeTab === 'tax' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-orange-600 px-6 py-4">
            <h2 className="text-white font-bold text-lg flex items-center gap-2"><Receipt className="w-5 h-5" /> VAT / GST Configuration</h2>
            <p className="text-orange-100 text-sm mt-1">Tax settings applied to all quotes and invoices</p>
          </div>
          <div className="p-6 space-y-6">

            {/* Enable Toggle */}
            <div className="flex items-center justify-between bg-orange-50 rounded-xl p-5 border border-orange-200">
              <div>
                <p className="font-bold text-gray-800 text-lg">Enable Tax</p>
                <p className="text-sm text-gray-500">Apply tax to all generated quotes</p>
              </div>
              <button
                onClick={() => save({ ...settings, tax: { ...settings.tax, enabled: !settings.tax.enabled } })}
                className={`relative w-16 h-8 rounded-full transition-all duration-300 ${settings.tax.enabled ? 'bg-orange-500' : 'bg-gray-300'}`}
              >
                <div className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow transition-all duration-300 ${settings.tax.enabled ? 'left-9' : 'left-1'}`} />
              </button>
            </div>

            <div className={`grid grid-cols-2 gap-6 ${!settings.tax.enabled ? 'opacity-40 pointer-events-none' : ''}`}>
              {/* Tax Type */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Tax Type</label>
                <select value={settings.tax.type}
                  onChange={e => save({ ...settings, tax: { ...settings.tax, type: e.target.value } })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-orange-500">
                  <option value="VAT">VAT (Value Added Tax)</option>
                  <option value="GST">GST (Goods & Services Tax)</option>
                  <option value="Sales Tax">Sales Tax</option>
                  <option value="Tourism Tax">Tourism Tax</option>
                  <option value="None">None</option>
                </select>
              </div>

              {/* Tax Rate */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Tax Rate (%)</label>
                <div className="flex items-center gap-3">
                  <input type="number" value={settings.tax.rate} min={0} max={100} step={0.5}
                    onChange={e => {
                      const rate = parseFloat(e.target.value)
                      save({ ...settings, tax: { ...settings.tax, rate, label: `${settings.tax.type} (${rate}%)` } })
                    }}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 text-xl font-bold text-center focus:ring-2 focus:ring-orange-500" />
                  <span className="text-2xl font-bold text-gray-500">%</span>
                </div>
              </div>

              {/* TRN */}
              <div className="col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Tax Registration Number (TRN)</label>
                <input type="text" value={settings.tax.registrationNo}
                  onChange={e => save({ ...settings, tax: { ...settings.tax, registrationNo: e.target.value } })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 font-mono focus:ring-2 focus:ring-orange-500"
                  placeholder="TRN-100234567890003" />
                <p className="text-xs text-gray-400 mt-1">This will appear on all quotes and invoices</p>
              </div>

              {/* Label */}
              <div className="col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Tax Label (shown on quotes)</label>
                <input type="text" value={settings.tax.label}
                  onChange={e => save({ ...settings, tax: { ...settings.tax, label: e.target.value } })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-orange-500"
                  placeholder="VAT (5%)" />
              </div>

              {/* Toggles */}
              <div className="col-span-2 grid grid-cols-2 gap-4">
                <div className="flex items-center justify-between bg-gray-50 rounded-xl p-4 border border-gray-200">
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">Tax Inclusive Pricing</p>
                    <p className="text-xs text-gray-500">Rates already include tax</p>
                  </div>
                  <button
                    onClick={() => save({ ...settings, tax: { ...settings.tax, inclusive: !settings.tax.inclusive } })}
                    className={`relative w-12 h-6 rounded-full transition-all ${settings.tax.inclusive ? 'bg-orange-500' : 'bg-gray-300'}`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${settings.tax.inclusive ? 'left-6' : 'left-0.5'}`} />
                  </button>
                </div>
                <div className="flex items-center justify-between bg-gray-50 rounded-xl p-4 border border-gray-200">
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">Show Tax on Quote</p>
                    <p className="text-xs text-gray-500">Display tax breakdown on quotes</p>
                  </div>
                  <button
                    onClick={() => save({ ...settings, tax: { ...settings.tax, showOnQuote: !settings.tax.showOnQuote } })}
                    className={`relative w-12 h-6 rounded-full transition-all ${settings.tax.showOnQuote ? 'bg-orange-500' : 'bg-gray-300'}`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${settings.tax.showOnQuote ? 'left-6' : 'left-0.5'}`} />
                  </button>
                </div>
              </div>

              {/* Tax Preview */}
              <div className="col-span-2 bg-orange-50 border border-orange-200 rounded-xl p-5">
                <p className="text-sm font-semibold text-orange-800 mb-3">📊 Tax Calculation Preview:</p>
                <div className="space-y-2 font-mono text-sm">
                  <div className="flex justify-between text-gray-700">
                    <span>Base Rate:</span><span className="font-bold">AED 1,000.00</span>
                  </div>
                  <div className="flex justify-between text-orange-700">
                    <span>{settings.tax.label}:</span>
                    <span className="font-bold">AED {(1000 * settings.tax.rate / 100).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-900 font-bold text-base border-t border-orange-200 pt-2">
                    <span>Total:</span>
                    <span>AED {(1000 + 1000 * settings.tax.rate / 100).toFixed(2)}</span>
                  </div>
                </div>
                <p className="text-xs text-orange-600 mt-2">
                  {settings.tax.registrationNo && `TRN: ${settings.tax.registrationNo}`}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Save Button */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={() => save(settings)}
          className="flex items-center gap-2 px-8 py-3 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-700 shadow-lg text-sm"
        >
          <Save className="w-4 h-4" />
          Save All Settings
        </button>
      </div>
    </div>
  )
}
