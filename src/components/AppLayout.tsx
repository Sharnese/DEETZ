import React, { useEffect, useState } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { Logo } from './Logo';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { LogOut, Menu, X, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { NotificationBell } from './NotificationBell';
import { Dashboard } from './Dashboard';

interface AppLayoutProps {
  children?: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { sidebarOpen, toggleSidebar, themeSettings } = useAppContext();
  const isMobile = useIsMobile();
  const { signOut, user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!user) return;
      
      try {
        const { data } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();
        
        setIsAdmin(data?.role === 'admin');
      } catch (error) {
        console.error('Error checking admin status:', error);
      }
    };

    checkAdminStatus();
  }, [user]);

  // If no children provided, render Dashboard as default
  if (!children) {
    return <Dashboard />;
  }

  // For mobile, render children directly without the desktop layout wrapper
  if (isMobile) {
    return (
      <div className="min-h-screen" style={{ 
        backgroundColor: 'var(--bg-color)',
        backgroundImage: themeSettings?.background_image ? `url(${themeSettings.background_image})` : 'none',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        backgroundRepeat: 'no-repeat'
      }}>
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ 
      backgroundColor: 'var(--bg-color)',
      backgroundImage: themeSettings?.background_image ? `url(${themeSettings.background_image})` : 'none',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
      backgroundRepeat: 'no-repeat'
    }}>
      {/* Fixed Header */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl border-b" style={{ 
        backgroundColor: 'var(--header-color)', 
        borderColor: 'var(--divider-color)' 
      }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Logo and Mobile Menu */}
            <div className="flex items-center gap-3 sm:gap-4">
              <Logo size="sm" />
            </div>
            
            {/* User Info and Actions */}
            <div className="flex items-center gap-2 sm:gap-4">
              <NotificationBell />
              {isAdmin && (
                <Link to="/admin">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="hover:bg-white/10 p-2"
                    style={{ color: 'var(--font-color)' }}
                  >
                    <Settings className="w-4 h-4" />
                    <span className="ml-2 text-sm">Admin</span>
                  </Button>
                </Link>
              )}
              {user && (
                <div className="hidden md:block text-right text-sm" style={{ color: 'var(--font-color)' }}>
                  <p className="font-medium">
                    {user.user_metadata?.first_name} {user.user_metadata?.last_name}
                  </p>
                  <p className="text-xs opacity-70">{user.email}</p>
                </div>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={signOut}
                className="hover:bg-white/10 transition-colors p-2"
                style={{ color: 'var(--font-color)' }}
              >
                <LogOut className="w-4 h-4" />
                <span className="ml-2 text-sm">Sign Out</span>
              </Button>
            </div>
          </div>
        </div>
      </header>
      
      {/* Main Content with proper top spacing */}
      <main className="pt-16 sm:pt-20 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="backdrop-blur-xl border rounded-2xl sm:rounded-3xl min-h-[calc(100vh-7rem)] sm:min-h-[calc(100vh-8rem)] p-4 sm:p-6 lg:p-8 shadow-2xl" style={{
            backgroundColor: 'var(--tiles-color)',
            borderColor: 'var(--divider-color)',
            color: 'var(--font-color)'
          }}>
            <div className="relative z-10">
              {children}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AppLayout;