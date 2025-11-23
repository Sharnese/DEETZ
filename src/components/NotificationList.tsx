import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Calendar, Bell } from 'lucide-react';
import { Notification } from '@/hooks/useNotifications';

interface NotificationListProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onClose: () => void;
  onNavigateToInvites: () => void;
}

export const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  onMarkAsRead,
  onClose,
  onNavigateToInvites
}) => {
  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read_status) {
      onMarkAsRead(notification.id);
    }
    onClose();
    // Navigate to invites tab instead of event details
    onNavigateToInvites();
  };

  if (notifications.length === 0) {
    return (
      <div className="p-6 text-center text-gray-500">
        <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p>No notifications yet</p>
      </div>
    );
  }

  return (
    <div className="max-h-96 w-80">
      <div className="p-4 border-b">
        <h3 className="font-semibold text-lg">Notifications</h3>
      </div>
      <ScrollArea className="max-h-80">
        <div className="p-2">
          {notifications.map((notification, index) => (
            <div key={notification.id}>
              <Button
                variant="ghost"
                className={`w-full p-4 h-auto text-left justify-start hover:bg-gray-50 cursor-pointer ${
                  !notification.read_status ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                }`}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="flex items-start gap-3 w-full">
                  <div className="flex-shrink-0 mt-1">
                    <Calendar className="w-4 h-4 text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="font-medium text-sm text-gray-900 whitespace-normal break-words">
                      {notification.title}
                    </p>
                    <p className="text-xs text-gray-600 whitespace-normal break-words leading-relaxed">
                      {notification.body}
                    </p>
                    <p className="text-xs text-gray-400">
                      {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                    </p>
                  </div>
                  {!notification.read_status && (
                    <div className="flex-shrink-0">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    </div>
                  )}
                </div>
              </Button>
              {index < notifications.length - 1 && <Separator className="my-1" />}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};