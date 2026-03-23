import { Link, useLocation } from 'react-router-dom'
import { DollarSign, UserCircle, LogOut, Building2, Plane, BarChart3, PlusCircle, FileText, CheckCircle, Settings } from 'lucide-react'

interface SidebarProps {
  user: any
  onLogout: () => void
}

export default function Sidebar({ user, onLogout }: SidebarProps) {
  const location = useLocation()

  const menuItems = [
    { path: '/bookings', icon: FileText, label: 'Enquiries & Quotes', roles: ['admin', 'operator', 'reservation exec', 'tl', 'sales', 'sales tl'], exact: false },
    { path: '/confirmed-bookings', icon: CheckCircle, label: 'Confirmed Bookings', roles: ['admin', 'operator', 'reservation exec', 'tl', 'sales', 'sales tl'], exact: false, highlight: true },
    { path: '/rates', icon: DollarSign, label: 'Rate Management', roles: ['admin', 'contracting', 'operator'] },
    { path: '/agents', icon: Building2, label: 'Agents', roles: ['admin', 'operator', 'sales', 'sales tl', 'tl'] },
    { path: '/reports', icon: BarChart3, label: 'Reports', roles: ['admin', 'operator', 'tl', 'sales tl'] },
    { path: '/users', icon: UserCircle, label: 'User Management', roles: ['admin'] },
    { path: '/settings', icon: Settings, label: 'Settings', roles: ['admin'] },
  ]

  const roleColors: Record<string, string> = {
    admin: 'text-amber-400',
    operator: 'text-blue-400',
    contracting: 'text-green-400',
  }

  const roleBg: Record<string, string> = {
    admin: 'bg-amber-500/20 border-amber-500/30',
    operator: 'bg-blue-500/20 border-blue-500/30',
    contracting: 'bg-green-500/20 border-green-500/30',
  }

  const isNewEnquiryActive = location.pathname === '/enquiries/new'

  return (
    <div className="w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white fixed h-full flex flex-col z-50 shadow-2xl">

      {/* Logo */}
      <div className="p-5 border-b border-slate-700/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30">
            <Plane className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-base leading-tight text-white">Dubai Tours</h1>
            <p className="text-xs text-slate-400">Reservation Portal</p>
          </div>
        </div>
      </div>

      {/* NEW ENQUIRY - Primary CTA Button */}
      {(user?.role === 'admin' || user?.role === 'operator') && (
        <div className="px-4 pt-4 pb-2">
          <Link
            to="/enquiries/new"
            className={`flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl font-bold text-sm transition-all shadow-lg ${
              isNewEnquiryActive
                ? 'bg-amber-400 text-slate-900 shadow-amber-400/40 scale-[0.98]'
                : 'bg-amber-500 hover:bg-amber-400 text-white shadow-amber-500/30 hover:shadow-amber-400/40 hover:scale-[1.02]'
            }`}
          >
            <PlusCircle className="w-5 h-5" />
            <span>NEW ENQUIRY</span>
          </Link>
        </div>
      )}

      {/* Divider */}
      <div className="px-4 py-2">
        <div className="border-t border-slate-700/60" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 overflow-y-auto">
        <p className="text-xs text-slate-500 uppercase font-semibold mb-3 px-2 tracking-wider">Navigation</p>
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isVisible = item.roles.includes(user?.role)
            if (!isVisible) return null

            const isActive = item.exact
              ? location.pathname === item.path
              : location.pathname === item.path ||
                (item.path !== '/' && location.pathname.startsWith(item.path))

            const isHighlight = (item as any).highlight

            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all text-sm font-medium ${
                    isActive
                      ? isHighlight
                        ? 'bg-green-600/90 text-white shadow-sm border border-green-500/40'
                        : 'bg-slate-600/80 text-white shadow-sm border border-slate-500/40'
                      : isHighlight
                        ? 'text-green-400 hover:bg-green-600/20 hover:text-green-300 border border-green-500/20'
                        : 'text-slate-400 hover:bg-slate-700/60 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive && isHighlight ? 'text-white' : isHighlight ? 'text-green-400' : isActive ? 'text-amber-400' : ''}`} />
                  <span>{item.label}</span>
                  {isActive && (
                    <span className={`ml-auto w-1.5 h-1.5 rounded-full ${isHighlight ? 'bg-white' : 'bg-amber-400'}`} />
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* User Info + Logout */}
      <div className="p-4 border-t border-slate-700/60">
        <div className={`rounded-xl p-3 mb-3 border ${roleBg[user?.role] || 'bg-slate-800/80 border-slate-700'}`}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-amber-500 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-md shadow-amber-500/30">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-white text-sm truncate">{user?.name || 'User'}</p>
              <p className={`text-xs capitalize font-semibold ${roleColors[user?.role] || 'text-slate-400'}`}>
                {user?.role || 'user'}
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center gap-3 px-4 py-2.5 w-full rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all text-sm font-medium"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  )
}
