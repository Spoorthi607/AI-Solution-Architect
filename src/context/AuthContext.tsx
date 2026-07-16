import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'

export type UserRole = 'Business Analyst' | 'Solution Architect' | 'Enterprise Architect' | 'Delivery Manager' | 'Admin'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
}

interface AuthContextType {
  currentUser: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<boolean>
  loginSSO: (role: UserRole) => Promise<boolean>
  logout: () => void
  users: User[]
  updateUserRole: (userId: string, role: UserRole) => void
  createUser: (name: string, email: string, role: UserRole) => void
  hasPermission: (path: string) => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const defaultUsers: User[] = [
  { id: 'u1', name: 'Alice Smith', email: 'alice@company.com', role: 'Business Analyst' },
  { id: 'u2', name: 'Bob Jones', email: 'bob@company.com', role: 'Solution Architect' },
  { id: 'u3', name: 'Charlie Brown', email: 'charlie@company.com', role: 'Enterprise Architect' },
  { id: 'u4', name: 'Diana Prince', email: 'diana@company.com', role: 'Delivery Manager' },
  { id: 'u5', name: 'Admin User', email: 'admin@company.com', role: 'Admin' },
]

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  'Business Analyst': ['/', '/upload', '/requirements', '/business-flow', '/reports', '/export', '/ai-chat'],
  'Solution Architect': ['/', '/upload', '/requirements', '/business-flow', '/architecture', '/database', '/reports', '/export', '/ai-chat'],
  'Enterprise Architect': ['/', '/upload', '/requirements', '/business-flow', '/architecture', '/database', '/reports', '/export', '/ai-chat'],
  'Delivery Manager': ['/', '/reports', '/architecture', '/export'],
  'Admin': ['/', '/upload', '/requirements', '/business-flow', '/architecture', '/database', '/ai-chat', '/reports', '/export', '/settings', '/user-management'],
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('copilot_user')
    return saved ? JSON.parse(saved) : null
  })

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('copilot_all_users')
    return saved ? JSON.parse(saved) : defaultUsers
  })

  // Sync users list to local storage
  useEffect(() => {
    localStorage.setItem('copilot_all_users', JSON.stringify(users))
  }, [users])

  // Sync current user to local storage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('copilot_user', JSON.stringify(currentUser))
    } else {
      localStorage.removeItem('copilot_user')
    }
  }, [currentUser])

  const login = async (email: string, password: string): Promise<boolean> => {
    // Simulated credential check
    const matchedUser = users.find(u => u.email.toLowerCase() === email.toLowerCase())
    if (matchedUser && password === 'password123') {
      setCurrentUser(matchedUser)
      return true
    }
    return false
  }

  const loginSSO = async (role: UserRole): Promise<boolean> => {
    // Find matching default mock user or create one
    const matchedUser = users.find(u => u.role === role)
    if (matchedUser) {
      setCurrentUser(matchedUser)
      return true
    }
    return false
  }

  const logout = () => {
    try {
      localStorage.clear()
      sessionStorage.clear()
    } catch (e) {
      console.error('Error clearing storage on logout', e)
    }
    setCurrentUser(null)
  }

  const updateUserRole = (userId: string, role: UserRole) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const updated = { ...u, role }
        // If current user is updated, sync current user too
        if (currentUser?.id === userId) {
          setCurrentUser(updated)
        }
        return updated
      }
      return u
    }))
  }

  const createUser = (name: string, email: string, role: UserRole) => {
    const newUser: User = {
      id: `u-${Date.now()}`,
      name,
      email,
      role
    }
    setUsers(prev => [...prev, newUser])
  }

  const hasPermission = (path: string): boolean => {
    if (!currentUser) return false
    const allowedPaths = ROLE_PERMISSIONS[currentUser.role] || []
    
    // Check direct match or matching prefix
    return allowedPaths.includes(path)
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        login,
        loginSSO,
        logout,
        users,
        updateUserRole,
        createUser,
        hasPermission
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
