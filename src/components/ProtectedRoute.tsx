import React from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { AuthPage } from './auth/AuthPage'
import { Dashboard } from './Dashboard'
import { ProfilePage } from './ProfilePage'
import { Loader2 } from 'lucide-react'
import { useLocation } from 'react-router-dom'

type ProtectedRouteProps = {
  children?: React.ReactNode
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-purple-600" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <AuthPage />
  }

  if (children) {
    return <>{children}</>
  }

  return location.pathname === '/profile' ? <ProfilePage /> : <Dashboard />
}