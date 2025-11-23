import React from 'react';
import { Calendar, Globe, Mail, Plus, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface MobileBottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onCreateEvent: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onTabChange,
  onCreateEvent
}) => {
  const navigate = useNavigate();

  const navItems = [
    { id: 'events', icon: Calendar, label: 'Events' },
    { id: 'public', icon: Globe, label: 'Discover' },
    { id: 'create', icon: Plus, label: 'Create', isSpecial: true },
    { id: 'invites', icon: Mail, label: 'Invites' },
    { id: 'profile', icon: User, label: 'Profile' }
  ];

  const handleItemClick = (item: any) => {
    if (item.id === 'create') {
      onCreateEvent();
    } else if (item.id === 'profile') {
      navigate('/profile');
    } else {
      // Always allow tab change, even if it's the current active tab
      onTabChange(item.id);
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t border-slate-200 px-2 py-2">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isSpecial = item.isSpecial;
          
          return (
            <Button
              key={item.id}
              onClick={() => handleItemClick(item)}
              variant="ghost"
              className={`flex flex-col items-center justify-center h-14 w-14 rounded-xl transition-all duration-200 ${
                isSpecial
                  ? 'bg-primary text-white hover:bg-primary/90 shadow-lg'
                  : isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className={`h-5 w-5 ${isSpecial ? 'mb-0' : 'mb-1'}`} />
              {!isSpecial && (
                <span className="text-xs font-medium">{item.label}</span>
              )}
            </Button>
          );
        })}
      </div>
    </div>
  );
};

export default MobileBottomNav;