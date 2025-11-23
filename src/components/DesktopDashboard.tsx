import React, { useState, useCallback, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { LogOut, TrendingUp, Zap, Calendar, Mail, Plus, Shield, Globe } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { EventsList } from './EventsList'
import { InvitesList } from './InvitesList'
import { AdminPanel } from './AdminPanel'
import { PublicEventsList } from './PublicEventsList'
import { NotificationBell } from './NotificationBell'
import { useAppContext } from '@/contexts/AppContext'
import { Logo } from './Logo'
import { supabase } from '@/lib/supabase'

export const DesktopDashboard: React.FC = () => {
  const { user, signOut, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('events')
  const [isLoading, setIsLoading] = useState(false)
  const [dashboardBackground, setDashboardBackground] = useState('')
  const { themeSettings } = useAppContext()

  const firstName = user?.user_metadata?.first_name || 'User'
  const lastName = user?.user_metadata?.last_name || ''
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()

  useEffect(() => {
    loadDashboardBackground()
  }, [])

  const loadDashboardBackground = async () => {
    try {
      const { data, error } = await supabase
        .from('global_settings')
        .select('setting_value')
        .eq('setting_key', 'background_image')
        .single()
      
      if (data && !error) {
        setDashboardBackground(data.setting_value || '')
      }
    } catch (error) {
      console.error('Error loading dashboard background:', error)
    }
  }

  const handleTabClick = useCallback((tab: string) => {
    if (isLoading) return
    setIsLoading(true)
    try {
      // Always allow tab change, even if it's the current active tab
      setActiveTab(tab)
    } finally {
      setTimeout(() => setIsLoading(false), 100)
    }
  }, [isLoading])

  const handleCreateEvent = useCallback(() => {
    if (isLoading) return
    setIsLoading(true)
    try {
      navigate('/create-event')
    } finally {
      setTimeout(() => setIsLoading(false), 200)
    }
  }, [isLoading, navigate])

  const handleNavigateToInvites = useCallback(() => {
    setActiveTab('invites')
  }, [])

  const tabs = [
    { id: 'events', label: 'My Events', icon: Calendar },
    { id: 'public', label: 'Public Events', icon: Globe },
    { id: 'invites', label: 'Invites', icon: Mail },
    ...(isAdmin ? [{ id: 'admin', label: 'Admin', icon: Shield }] : [])
  ]

  const backgroundStyle = dashboardBackground ? {
    backgroundImage: `url(${dashboardBackground})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed',
    backgroundRepeat: 'no-repeat'
  } : {
    backgroundColor: 'var(--bg-color)'
  }

  return (
    <div className="min-h-screen font-sans" style={backgroundStyle}>
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="px-4 sm:px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Logo size="lg" showText={false} logoUrl={themeSettings?.logo_url} />
              <h1 className="text-2xl font-bold text-slate-900 font-display">Dashboard</h1>
            </div>
            <div className="flex items-center space-x-3">
              <NotificationBell onNavigateToInvites={handleNavigateToInvites} />
              <Button
                onClick={() => navigate('/profile')}
                variant="ghost"
                size="sm"
                className="p-2 hover:bg-slate-100 rounded-xl transition-all duration-200 group"
              >
                <Avatar className="h-8 w-8 ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all">
                  <AvatarFallback className="bg-primary text-white text-sm font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </Button>
              <Button
                onClick={signOut}
                variant="ghost"
                size="sm"
                className="p-2 text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-200"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* Welcome Card */}
        <Card className="bg-white/90 backdrop-blur-sm border border-slate-200 shadow-lg rounded-2xl sm:rounded-3xl overflow-hidden group hover:shadow-xl transition-all duration-300">
          <CardContent className="p-6 lg:p-8 relative z-10">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  <span className="text-sm font-semibold text-primary uppercase tracking-wide">Welcome Back</span>
                </div>
                <h2 className="text-2xl lg:text-3xl font-bold text-slate-900 font-display">
                  Hey {firstName}! 👋
                </h2>
                <p className="text-base lg:text-lg text-slate-600">
                  Ready to create something amazing today?
                </p>
              </div>
              <div className="p-4 bg-primary/10 rounded-2xl">
                <Zap className="h-8 w-8 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="w-full space-y-6">
          <div className="flex space-x-2">
            {tabs.map(({ id, label, icon: Icon }) => (
              <Button 
                key={id}
                onClick={() => handleTabClick(id)}
                disabled={isLoading}
                className={`flex-1 h-14 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center ${
                  activeTab === id 
                    ? 'bg-primary text-white shadow-lg hover:bg-primary/90' 
                    : 'hover:bg-slate-100 bg-white/90 backdrop-blur-sm text-slate-700 border border-slate-200'
                }`}
                variant="ghost"
              >
                <Icon className="h-5 w-5 mr-2" />
                {label}
              </Button>
            ))}
          </div>
        </div>
        
        {/* Tab Content */}
        {activeTab === 'events' && (
          <div className="animate-fade-in space-y-6">
            <Button 
              onClick={handleCreateEvent}
              disabled={isLoading}
              className="w-full h-16 bg-primary hover:bg-primary/90 text-white rounded-2xl font-bold text-lg transition-all duration-200 hover:shadow-xl hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="h-6 w-6 mr-3" />
              {isLoading ? 'Creating...' : 'Create New Event ✨'}
            </Button>
            <EventsList />
          </div>
        )}
        
        {activeTab === 'public' && (
          <div className="animate-fade-in">
            <PublicEventsList />
          </div>
        )}
        
        {activeTab === 'invites' && (
          <div className="animate-fade-in">
            <InvitesList />
          </div>
        )}
        
        {activeTab === 'admin' && isAdmin && (
          <div className="animate-fade-in">
            <AdminPanel />
          </div>
        )}
      </main>
    </div>
  )
}