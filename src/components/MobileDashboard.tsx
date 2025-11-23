import React, { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { EventsList } from './EventsList';
import { InvitesList } from './InvitesList';
import { PublicEventsList } from './PublicEventsList';
import { MobileHeader } from './MobileHeader';
import { MobileBottomNav } from './MobileBottomNav';
import { useAppContext } from '@/contexts/AppContext';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, Zap } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export const MobileDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('events');
  const [isLoading, setIsLoading] = useState(false);
  const [dashboardBackground, setDashboardBackground] = useState('');
  const { themeSettings } = useAppContext();

  const firstName = user?.user_metadata?.first_name || 'User';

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

  const handleTabChange = useCallback((tab: string) => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      setActiveTab(tab);
    } finally {
      setTimeout(() => setIsLoading(false), 100);
    }
  }, [isLoading]);

  const handleCreateEvent = useCallback(() => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      navigate('/create-event');
    } finally {
      setTimeout(() => setIsLoading(false), 200);
    }
  }, [isLoading, navigate]);

  const handleNavigateToInvites = useCallback(() => {
    setActiveTab('invites');
  }, []);

  const backgroundStyle = dashboardBackground ? {
    backgroundImage: `url(${dashboardBackground})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed'
  } : {
    backgroundColor: '#f8fafc'
  }

  return (
    <div className="min-h-screen" style={backgroundStyle}>
      <MobileHeader 
        title="Dashboard" 
        onNavigateToInvites={handleNavigateToInvites}
      />
      
      {/* Main Content with padding for fixed header and bottom nav */}
      <main className="pt-16 pb-20 px-4 space-y-4">
        {/* Welcome Card */}
        <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-lg rounded-2xl">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <span className="text-xs font-semibold text-primary uppercase tracking-wide">
                    Welcome Back
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  Hey {firstName}! 👋
                </h2>
                <p className="text-sm text-slate-600">
                  Ready to create something amazing?
                </p>
              </div>
              <div className="p-3 bg-primary/10 rounded-xl">
                <Zap className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Tab Content */}
        <div className="animate-fade-in">
          {activeTab === 'events' && <EventsList />}
          {activeTab === 'public' && <PublicEventsList />}
          {activeTab === 'invites' && <InvitesList />}
        </div>
      </main>
      
      <MobileBottomNav 
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onCreateEvent={handleCreateEvent}
      />
    </div>
  );
};

export default MobileDashboard;