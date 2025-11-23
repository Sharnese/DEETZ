import { useState, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/lib/supabase';
import { useNavigate } from 'react-router-dom';

interface RSVPUser {
  id: string;
  username?: string;
  email?: string;
  avatar_url?: string;
}

interface RSVPAvatarStackProps {
  eventId: string;
  maxVisible?: number;
  onClick?: () => void;
}

export const RSVPAvatarStack = ({ eventId, maxVisible = 10, onClick }: RSVPAvatarStackProps) => {
  const [rsvpUsers, setRsvpUsers] = useState<RSVPUser[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRSVPUsers();
  }, [eventId]);

  const fetchRSVPUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('invites')
        .select(`
          invitee_id,
          profiles!invites_invitee_id_fkey(
            id,
            username,
            email,
            avatar_url
          )
        `)
        .eq('event_id', eventId)
        .eq('rsvp_status', 'coming')
        .limit(50);

      if (!error && data) {
        const users = data
          .filter(invite => invite.profiles)
          .map(invite => ({
            id: invite.profiles.id,
            username: invite.profiles.username,
            email: invite.profiles.email,
            avatar_url: invite.profiles.avatar_url
          }));
        setRsvpUsers(users);
      }
    } catch (error) {
      console.error('Error fetching RSVP users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStackClick = () => {
    if (onClick) {
      onClick();
    } else {
      navigate(`/events/${eventId}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center space-x-2 mt-3">
        <div className="flex items-center -space-x-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-10 w-10 bg-gray-200 rounded-full border-2 border-white animate-pulse shadow-sm" />
          ))}
        </div>
      </div>
    );
  }

  if (rsvpUsers.length === 0) {
    return null;
  }

  const visibleUsers = rsvpUsers.slice(0, maxVisible);
  const remainingCount = rsvpUsers.length - maxVisible;

  return (
    <div className="flex items-center mt-3">
      <div 
        className="flex items-center cursor-pointer hover:scale-105 transition-transform duration-200"
        onClick={handleStackClick}
      >
        <div className="flex items-center -space-x-3">
          {visibleUsers.map((user, index) => {
            const displayName = user.username || user.email || 'User';
            const avatarFallback = displayName.charAt(0).toUpperCase();
            
            return (
              <Avatar 
                key={user.id} 
                className="h-10 w-10 border-2 border-white shadow-sm relative hover:z-50 transition-all duration-200"
                style={{ zIndex: maxVisible - index }}
              >
                <AvatarImage src={user.avatar_url} alt={displayName} className="object-cover" />
                <AvatarFallback className="text-xs font-semibold bg-modern-blue text-white">
                  {avatarFallback}
                </AvatarFallback>
              </Avatar>
            );
          })}
        </div>
        
        {remainingCount > 0 && (
          <Badge 
            variant="secondary" 
            className="ml-2 px-2 py-1 text-xs font-medium bg-modern-blue text-white rounded-full shadow-sm hover:bg-modern-blue/90 transition-colors"
          >
            +{remainingCount} more
          </Badge>
        )}
      </div>
      
      <span className="text-xs text-gray-600 ml-3">
        {rsvpUsers.length} {rsvpUsers.length === 1 ? 'person' : 'people'} attending
      </span>
    </div>
  );
};