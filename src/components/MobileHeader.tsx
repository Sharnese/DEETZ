import React from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Logo } from './Logo';
import { NotificationBell } from './NotificationBell';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface MobileHeaderProps {
  title?: string;
  onNavigateToInvites?: () => void;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({
  title = 'Dashboard',
  onNavigateToInvites
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const firstName = user?.user_metadata?.first_name || 'User';
  const lastName = user?.user_metadata?.last_name || '';
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-b border-slate-200">
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Logo size="sm" showText={false} />
            <h1 className="text-lg font-bold text-slate-900">{title}</h1>
          </div>
          
          <div className="flex items-center space-x-2">
            <NotificationBell onNavigateToInvites={onNavigateToInvites} />
            <Button
              onClick={() => navigate('/profile')}
              variant="ghost"
              size="sm"
              className="p-2 hover:bg-slate-100 rounded-xl"
            >
              <Avatar className="h-7 w-7">
                <AvatarFallback className="bg-primary text-white text-xs font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default MobileHeader;