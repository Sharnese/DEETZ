import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useNotifications } from '@/hooks/useNotifications';
import { NotificationList } from './NotificationList';

interface NotificationBellProps {
  onNavigateToInvites?: () => void;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ onNavigateToInvites }) => {
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const [open, setOpen] = useState(false);

  const handleNavigateToInvites = () => {
    if (onNavigateToInvites) {
      onNavigateToInvites();
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="relative hover:bg-slate-100 p-2 text-slate-700"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <Badge 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-red-500 text-white"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <NotificationList 
          notifications={notifications}
          onMarkAsRead={markAsRead}
          onClose={() => setOpen(false)}
          onNavigateToInvites={handleNavigateToInvites}
        />
      </PopoverContent>
    </Popover>
  );
};