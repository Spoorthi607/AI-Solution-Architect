import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useApp } from '@/context/AppContext'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import { useDocuments } from '@/context/DocumentContext'
import {
  Search,
  Bell,
  Sun,
  Moon,
  Menu,
  X,
  ChevronRight,
  FileText,
  User,
  Cpu,
  Database,
  BarChart3,
  Settings,
  LogOut,
} from 'lucide-react'
import { toast } from 'sonner'

const searchableItems = [
  { label: 'Dashboard', path: '/', icon: BarChart3, category: 'Pages' },
  { label: 'Upload Document', path: '/upload', icon: FileText, category: 'Pages' },
  { label: 'Requirements', path: '/requirements', icon: FileText, category: 'Pages' },
  { label: 'Business Flow', path: '/business-flow', icon: BarChart3, category: 'Pages' },
  { label: 'Solution Architecture', path: '/architecture', icon: Cpu, category: 'Pages' },
  { label: 'Database Design', path: '/database', icon: Database, category: 'Pages' },
  { label: 'AI Chat', path: '/ai-chat', icon: FileText, category: 'Pages' },
  { label: 'Reports', path: '/reports', icon: BarChart3, category: 'Pages' },
  { label: 'Export Center', path: '/export', icon: FileText, category: 'Pages' },
  { label: 'Settings', path: '/settings', icon: Settings, category: 'Pages' },
  { label: 'Employee Profile Management', path: '/requirements', icon: User, category: 'Requirements' },
  { label: 'Goal Setting & OKR Management', path: '/requirements', icon: User, category: 'Requirements' },
  { label: 'Performance Reviews', path: '/requirements', icon: User, category: 'Requirements' },
  { label: 'Leave & Attendance', path: '/requirements', icon: User, category: 'Requirements' },
  { label: 'Employee Service', path: '/architecture', icon: Cpu, category: 'Architecture' },
  { label: 'API Gateway', path: '/architecture', icon: Cpu, category: 'Architecture' },
  { label: 'PostgreSQL Database', path: '/database', icon: Database, category: 'Architecture' },
  { label: 'Redis Cache', path: '/architecture', icon: Cpu, category: 'Architecture' },
]

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/upload': 'Upload Document',
  '/requirements': 'Requirements',
  '/business-flow': 'Business Flow',
  '/architecture': 'Solution Architecture',
  '/database': 'Database Design',
  '/ai-chat': 'AI Chat',
  '/reports': 'Reports',
  '/export': 'Export Center',
  '/settings': 'Settings',
}


export default function Header() {
  const { state, setTheme, toggleSidebar } = useApp()
  const { currentUser, logout } = useAuth()
  const { resetContext } = useDocuments()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    setProfileOpen(false)
    logout()
    resetContext()
    navigate('/signin', { replace: true })
    toast.success('Successfully logged out')
  }

  const unreadCount = state.notifications.filter(n => !n.read).length
  const pageTitle = pageTitles[location.pathname] || 'Dashboard'

  const filteredItems = searchQuery.trim()
    ? searchableItems.filter(item =>
        item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : []

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
      if (e.key === 'Escape') {
        setSearchOpen(false)
        setNotifOpen(false)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false)
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <header className="sticky top-0 z-30 h-16 bg-card/80 backdrop-blur-xl border-b border-border flex items-center justify-between px-6">
      {/* Left side */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg hover:bg-muted transition-colors lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">AI Copilot</span>
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/50" />
          <span className="font-semibold">{pageTitle}</span>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <div ref={searchRef} className="relative">
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-muted/50 hover:bg-muted transition-colors text-sm text-muted-foreground"
          >
            <Search className="w-4 h-4" />
            <span className="hidden md:inline">Search...</span>
            <kbd className="hidden md:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono bg-background rounded border border-border ml-4">
              ⌘K
            </kbd>
          </button>

          {searchOpen && (
            <div className="absolute right-0 top-full mt-2 w-[420px] bg-card rounded-xl border border-border shadow-2xl overflow-hidden animate-scale-in">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
                <Search className="w-4 h-4 text-muted-foreground" />
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search requirements, APIs, components..."
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
                <button onClick={() => setSearchOpen(false)}>
                  <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto p-2">
                {searchQuery.trim() === '' ? (
                  <p className="text-xs text-muted-foreground text-center py-8">Type to search across all artifacts</p>
                ) : filteredItems.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-8">No results found</p>
                ) : (
                  filteredItems.map((item, i) => {
                    const Icon = item.icon
                    return (
                      <button
                        key={i}
                        onClick={() => { navigate(item.path); setSearchOpen(false); setSearchQuery('') }}
                        className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg hover:bg-muted transition-colors text-left"
                      >
                        <Icon className="w-4 h-4 text-muted-foreground" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{item.label}</p>
                          <p className="text-[11px] text-muted-foreground">{item.category}</p>
                        </div>
                      </button>
                    )
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(state.theme === 'dark' ? 'light' : 'dark')}
          className="p-2.5 rounded-lg hover:bg-muted transition-colors"
        >
          {state.theme === 'dark' ? (
            <Sun className="w-[18px] h-[18px]" />
          ) : (
            <Moon className="w-[18px] h-[18px]" />
          )}
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative p-2.5 rounded-lg hover:bg-muted transition-colors"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 flex items-center justify-center text-[9px] font-bold bg-primary text-primary-foreground rounded-full">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-[360px] bg-card rounded-xl border border-border shadow-2xl overflow-hidden animate-scale-in">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <h3 className="text-sm font-semibold">Notifications</h3>
                <span className="text-[11px] text-primary cursor-pointer hover:underline">Mark all read</span>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {state.notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={cn(
                      'px-4 py-3 border-b border-border/50 hover:bg-muted/50 transition-colors cursor-pointer',
                      !notif.read && 'bg-primary/5'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      {!notif.read && <div className="w-2 h-2 rounded-full bg-primary mt-1.5 flex-shrink-0" />}
                      <div className={cn('flex-1 min-w-0', notif.read && 'ml-5')}>
                        <p className="text-sm font-medium">{notif.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{notif.message}</p>
                        <p className="text-[10px] text-muted-foreground/60 mt-1">
                          {notif.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar & Details */}
        {currentUser && (
          <div className="flex items-center gap-2.5 ml-2 pl-2 border-l border-border">
            <div className="text-right hidden md:block select-none">
              <p className="text-xs font-bold text-foreground leading-tight">{currentUser.name}</p>
              <p className="text-[9px] text-muted-foreground font-semibold uppercase tracking-wider mt-0.5">{currentUser.role}</p>
            </div>
            <div className="relative" ref={profileRef}>
              <button 
                onClick={() => setProfileOpen(!profileOpen)}
                className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow hover:opacity-90 transition-opacity"
              >
                {currentUser.name.split(' ').map(n => n[0]).join('')}
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-card border border-border rounded-xl shadow-2xl p-2 z-50 animate-scale-in">
                  <div className="px-2.5 py-2 border-b border-border/80 mb-1.5 text-left">
                    <p className="text-xs font-bold text-foreground truncate">{currentUser.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{currentUser.email}</p>
                    <span className="inline-block mt-1.5 px-2 py-0.5 text-[9px] font-bold bg-primary/10 text-primary rounded-md border border-primary/20">
                      {currentUser.role}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold text-red-500 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
