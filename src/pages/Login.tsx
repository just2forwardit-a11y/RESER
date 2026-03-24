import { useState } from 'react'
import { Plane, Lock, Mail, Loader2 } from 'lucide-react'
import { usersDb } from '../lib/db'

interface LoginProps {
  onLogin: (user: any) => void
}

export default function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const fallbackUsers = [
    { id: 'admin', email: 'admin@dubaitours.com', password: 'admin123', name: 'Main Admin', role: 'admin' },
    { id: 'operator', email: 'operator@dubaitours.com', password: 'operator123', name: 'Sale Operator', role: 'reservation_exec' },
    { id: 'contracting', email: 'contracting@dubaitours.com', password: 'contracting123', name: 'Contracting Team', role: 'contracting_team' },
  ]

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await usersDb.login(email, password)
      if (user) { onLogin(user); return }
      const fallback = fallbackUsers.find(u => u.email === email && u.password === password)
      if (fallback) { onLogin(fallback); return }
      setError('Invalid credentials. Please try again.')
    } catch {
      const fallback = fallbackUsers.find(u => u.email === email && u.password === password)
      if (fallback) { onLogin(fallback) }
      else { setError('Invalid credentials. Please try again.') }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-amber-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Plane className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">Dubai Tours Portal</h1>
            <p className="text-slate-500 mt-2">Sign in to your account</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                  placeholder="Enter your email" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                  placeholder="Enter your password" required />
              </div>
            </div>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">{error}</div>
            )}
            <button type="submit" disabled={loading}
              className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Signing in...</> : 'Sign In'}
            </button>
          </form>
          <div className="mt-6 p-4 bg-slate-50 rounded-lg">
            <p className="text-sm font-medium text-slate-700 mb-2">Demo Accounts:</p>
            <div className="space-y-1 text-xs text-slate-600">
              <p><span className="font-medium">Admin:</span> admin@dubaitours.com / admin123</p>
              <p><span className="font-medium">Operator:</span> operator@dubaitours.com / operator123</p>
              <p><span className="font-medium">Contracting:</span> contracting@dubaitours.com / contracting123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
