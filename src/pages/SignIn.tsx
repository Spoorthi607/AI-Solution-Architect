import { useState } from 'react'
import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import { useAuth, ROLE_PERMISSIONS } from '@/context/AuthContext'
import type { UserRole } from '@/context/AuthContext'
import { cn } from '@/lib/utils'
import { Sparkles, ShieldAlert, Check, Loader2, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'

export default function SignIn() {
  const { currentUser, isAuthenticated, login, loginSSO, users } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  if (isAuthenticated && currentUser && localStorage.getItem('copilot_user')) {
    return <Navigate to="/" replace />
  }

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadingSSO, setLoadingSSO] = useState<string | null>(null)

  const redirectPath = location.state?.from?.pathname || '/'

  const checkRedirectPermission = (role: UserRole, path: string): string => {
    if (path === '/access-denied' || path.includes('signin') || path.includes('access-denied')) return '/'
    const allowed = ROLE_PERMISSIONS[role] || []
    const isAllowed = allowed.includes(path)
    return isAllowed ? path : '/'
  }

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      toast.error('Please fill in all fields')
      return
    }

    setLoading(true)
    try {
      const success = await login(email, password)
      if (success) {
        toast.success('Successfully authenticated!')
        const matched = users.find(u => u.email.toLowerCase() === email.toLowerCase())
        const targetPath = matched ? checkRedirectPermission(matched.role, redirectPath) : '/'
        navigate(targetPath, { replace: true })
      } else {
        toast.error('Invalid credentials. Hint: use any mock user email and password "password123"')
      }
    } catch (err) {
      toast.error('Authentication server error')
    } finally {
      setLoading(false)
    }
  }

  const handleSSO = async (role: UserRole) => {
    setLoadingSSO(role)
    try {
      // Simulate Entra ID OAuth handshake
      await new Promise(resolve => setTimeout(resolve, 800))
      const success = await loginSSO(role)
      if (success) {
        toast.success(`Entra ID Authenticated: Logged in as ${role}`)
        const targetPath = checkRedirectPermission(role, redirectPath)
        navigate(targetPath, { replace: true })
      } else {
        toast.error('Role profile not found')
      }
    } finally {
      setLoadingSSO(null)
    }
  }

  const quickUsers = [
    { name: 'Alice Smith', email: 'alice@company.com', role: 'Business Analyst' as UserRole, color: 'border-blue-500/30 hover:border-blue-500 bg-blue-500/5' },
    { name: 'Bob Jones', email: 'bob@company.com', role: 'Solution Architect' as UserRole, color: 'border-emerald-500/30 hover:border-emerald-500 bg-emerald-500/5' },
    { name: 'Charlie Brown', email: 'charlie@company.com', role: 'Enterprise Architect' as UserRole, color: 'border-purple-500/30 hover:border-purple-500 bg-purple-500/5' },
    { name: 'Diana Prince', email: 'diana@company.com', role: 'Delivery Manager' as UserRole, color: 'border-orange-500/30 hover:border-orange-500 bg-orange-500/5' },
    { name: 'Admin User', email: 'admin@company.com', role: 'Admin' as UserRole, color: 'border-pink-500/30 hover:border-pink-500 bg-pink-500/5' },
  ]

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-background text-foreground animate-fade-in">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/20 text-primary shadow-inner">
          <Sparkles className="w-6 h-6 animate-pulse" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight">AI Solution Architect Copilot</h2>
        <p className="text-xs text-muted-foreground">Enterprise System Design & Specifications Engineering Platform</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-card py-8 px-4 border border-border rounded-2xl shadow-xl sm:px-10 space-y-6">
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. name@company.com"
                className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm outline-none focus:border-primary transition-all placeholder:text-muted-foreground/50"
              />
            </div>
            
            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider">Password</label>
                <button
                  type="button"
                  onClick={() => toast.info('Hint: use password "password123" for any mock account')}
                  className="text-xs text-primary font-semibold hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm outline-none focus:border-primary transition-all"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary w-4 h-4"
                />
                <span className="text-xs text-muted-foreground font-medium select-none">Remember Me</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-95 transition-opacity disabled:opacity-50 shadow-md"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              Sign In
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-3 text-muted-foreground font-bold tracking-widest text-[9px]">Or Enterprise Single Sign-On</span></div>
          </div>

          {/* Microsoft SSO Simulated Button */}
          <button
            onClick={() => handleSSO('Solution Architect')}
            className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl border border-border bg-muted/40 hover:bg-muted/70 transition-colors text-xs font-semibold"
          >
            {/* Simple colored square Microsoft logo representation */}
            <div className="grid grid-cols-2 gap-0.5 w-3.5 h-3.5 flex-shrink-0">
              <div className="bg-[#F25022] w-1.5 h-1.5" />
              <div className="bg-[#7FBA00] w-1.5 h-1.5" />
              <div className="bg-[#00A4EF] w-1.5 h-1.5" />
              <div className="bg-[#FFB900] w-1.5 h-1.5" />
            </div>
            Sign In with Microsoft Entra ID
          </button>
        </div>
      </div>

      {/* Quick Select Roles Grid for testing */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl px-4">
        <div className="bg-card rounded-2xl border border-border p-6 shadow-md space-y-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-primary" />
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Quick Role Selector (Testing Panel)</h3>
          </div>
          <p className="text-[11px] text-muted-foreground">Select a role profile below to instantly simulate an enterprise Entra ID login handshake and audit custom authorization views:</p>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {quickUsers.map(qu => (
              <button
                key={qu.role}
                onClick={() => {
                  setEmail(qu.email)
                  setPassword('password123')
                  handleSSO(qu.role)
                }}
                disabled={!!loadingSSO}
                className={cn(
                  'p-3 rounded-xl border text-left flex flex-col justify-between transition-all h-28 relative overflow-hidden group',
                  qu.color,
                  loadingSSO === qu.role && 'opacity-60 ring-2 ring-primary'
                )}
              >
                <div>
                  <h4 className="text-[10px] font-bold text-foreground leading-tight group-hover:text-primary transition-colors">{qu.role}</h4>
                  <p className="text-[9px] text-muted-foreground mt-1 truncate">{qu.name}</p>
                </div>
                <div className="text-[8px] font-mono text-muted-foreground mt-2 flex items-center justify-between w-full">
                  <span>SSO Login</span>
                  <ArrowRight className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                </div>
                {loadingSSO === qu.role && (
                  <div className="absolute inset-0 bg-background/50 flex items-center justify-center">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
