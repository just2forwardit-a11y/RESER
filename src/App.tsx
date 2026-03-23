import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import EnquiriesQuotes from './pages/EnquiriesQuotes'
import NewEnquiry from './pages/NewEnquiry'
import RateManagement from './pages/RateManagement'
import Agents from './pages/Agents'
import Users from './pages/Users'
import Login from './pages/Login'
import QuoteDetails from './pages/QuoteDetails'
import EnquiryDetails from './pages/EnquiryDetails'
import Reports from './pages/Reports'
import ConfirmedBookings from './pages/ConfirmedBookings'
import Settings from './pages/Settings'

function AppContent() {
  const [user, setUser] = useState<any>(null)
  const location = useLocation()

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
  }, [])

  const handleLogin = (userData: any) => {
    setUser(userData)
    localStorage.setItem('currentUser', JSON.stringify(userData))
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('currentUser')
  }

  if (!user) {
    return <Login onLogin={handleLogin} />
  }

  const isAuthPage = location.pathname === '/login'

  return (
    <div className="flex h-screen bg-gray-100">
      {!isAuthPage && <Sidebar user={user} onLogout={handleLogout} />}
      <main className={`flex-1 overflow-auto ${!isAuthPage ? 'ml-64' : ''}`}>
        <Routes>
          <Route path="/" element={<Navigate to="/enquiries/new" />} />
          <Route path="/enquiries/new" element={<NewEnquiry user={user} />} />
          <Route path="/bookings" element={<EnquiriesQuotes user={user} />} />
          <Route path="/enquiries/:id" element={<EnquiryDetails user={user} />} />
          <Route path="/rates" element={<RateManagement user={user} />} />
          <Route path="/quotes/:id" element={<QuoteDetails user={user} />} />
          <Route path="/agents" element={<Agents user={user} />} />
          <Route path="/confirmed-bookings" element={<ConfirmedBookings user={user} />} />
          <Route path="/reports" element={<Reports user={user} />} />
          <Route path="/users" element={<Users user={user} />} />
          <Route path="/settings" element={<Settings user={user} />} />
          <Route path="*" element={<Navigate to="/enquiries/new" />} />
        </Routes>
      </main>
    </div>
  )
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  )
}

export default App
