import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { currentUser, isAuthenticated, hasPermission } = useAuth()
  const location = useLocation()

  const savedUser = localStorage.getItem('copilot_user')

  if (!isAuthenticated || !currentUser || !savedUser) {
    // Redirect to sign in page
    return <Navigate to="/signin" state={{ from: location }} replace />
  }

  if (!hasPermission(location.pathname)) {
    // Redirect to access denied page
    return <Navigate to="/access-denied" replace />
  }

  return <>{children}</>
}
