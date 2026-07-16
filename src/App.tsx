import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from '@/context/AppContext'
import { DocumentProvider } from '@/context/DocumentContext'
import { AuthProvider } from '@/context/AuthContext'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import { Toaster } from 'sonner'
import AppLayout from '@/components/layout/AppLayout'
import Dashboard from '@/pages/Dashboard'
import UploadCenter from '@/pages/UploadCenter'
import Requirements from '@/pages/Requirements'
import BusinessFlow from '@/pages/BusinessFlow'
import SolutionArchitecture from '@/pages/SolutionArchitecture'
import DatabaseDesign from '@/pages/DatabaseDesign'
import AiChat from '@/pages/AiChat'
import Reports from '@/pages/Reports'
import ExportCenter from '@/pages/ExportCenter'
import SettingsPage from '@/pages/Settings'
import SignIn from '@/pages/SignIn'
import AccessDenied from '@/pages/AccessDenied'
import UserManagement from '@/pages/UserManagement'

export default function App() {
  return (
    <AppProvider>
      <DocumentProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Authenticated Routes */}
              <Route path="/signin" element={<SignIn />} />

              {/* Guarded Layout Routes */}
              <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/upload" element={<UploadCenter />} />
                <Route path="/requirements" element={<Requirements />} />
                <Route path="/business-flow" element={<BusinessFlow />} />
                <Route path="/architecture" element={<SolutionArchitecture />} />
                <Route path="/database" element={<DatabaseDesign />} />
                <Route path="/ai-chat" element={<AiChat />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/export" element={<ExportCenter />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/user-management" element={<UserManagement />} />
                <Route path="/access-denied" element={<AccessDenied />} />
              </Route>
            </Routes>
          </BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'var(--color-card)',
                color: 'var(--color-foreground)',
                border: '1px solid var(--color-border)',
              },
            }}
          />
        </AuthProvider>
      </DocumentProvider>
    </AppProvider>
  )
}
