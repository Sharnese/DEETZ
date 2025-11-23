import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar, Eye, Clock, Globe, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useIsMobile } from '@/hooks/use-mobile';
import { ShareButton } from './ShareButton';
import { RSVPAvatarStack } from './RSVPAvatarStack';

interface EventCardProps {
  event: {
    id: string;
    title: string;
    description: string;
    start_date: string;
    end_date: string;
    is_public?: boolean;
    location?: string;
    creator_username?: string;
    creator_email?: string;
    creator_avatar?: string;
  };
  showRSVP?: boolean;
  onRSVP?: (eventId: string, status: 'coming' | 'maybe' | 'not_coming') => void;
  showActions?: boolean;
}

export const EventCard = ({ event, showRSVP, onRSVP, showActions = true }: EventCardProps) => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  
  const startDate = new Date(event.start_date);
  const endDate = new Date(event.end_date);
  const isUpcoming = startDate > new Date();
  const organizer = event.creator_username || event.creator_email || 'Unknown';
  const avatarFallback = organizer.charAt(0).toUpperCase();

  return (
    <Card className="hover-lift rounded-xl sm:rounded-2xl overflow-hidden group" style={{ backgroundColor: 'var(--tiles-color)', borderColor: 'var(--divider-color)' }}>
      <CardHeader className="relative z-10 flex flex-col space-y-3 sm:space-y-4 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between space-y-3 sm:space-y-0 sm:space-x-4">
          <div className="space-y-2 flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
              <CardTitle className="text-lg sm:text-xl lg:text-2xl font-display font-bold leading-tight" style={{ color: 'var(--font-color)' }}>
                {event.title}
              </CardTitle>
              <div className="flex space-x-2">
                {event.is_public && (
                  <Badge className="rounded-full px-2 sm:px-3 py-1 font-medium text-xs sm:text-sm w-fit bg-green-100 text-green-800">
                    <Globe className="h-3 w-3 mr-1" />
                    Public
                  </Badge>
                )}
                <Badge 
                  variant={isUpcoming ? "default" : "secondary"}
                  className={`rounded-full px-2 sm:px-3 py-1 font-medium text-xs sm:text-sm w-fit ${
                    isUpcoming 
                      ? 'bg-modern-blue text-white' 
                      : 'bg-gray-600 text-gray-200'
                  }`}
                >
                  {isUpcoming ? 'Upcoming' : 'Past'}
                </Badge>
              </div>
            </div>
            <div className="flex items-center text-sm opacity-70" style={{ color: 'var(--font-color)' }}>
              <Avatar className="h-6 w-6 mr-2">
                <AvatarImage src={event.creator_avatar} />
                <AvatarFallback className="text-xs">{avatarFallback}</AvatarFallback>
              </Avatar>
              <span>Organized by {organizer}</span>
            </div>
          </div>
          
          {showActions && (
            <div className="flex flex-col sm:flex-row gap-2">
              {showRSVP && isUpcoming && onRSVP && (
                <div className="flex gap-1">
                  <Button 
                    size="sm"
                    onClick={() => onRSVP(event.id, 'coming')}
                    className="bg-[#007BFF] hover:bg-[#0056b3] text-white text-xs px-2 py-1 z-10 relative"
                  >
                    Going
                  </Button>
                  <Button 
                    size="sm"
                    onClick={() => onRSVP(event.id, 'maybe')}
                    className="bg-[#FFC107] hover:bg-[#e0a800] text-white text-xs px-2 py-1 z-10 relative"
                  >
                    Maybe
                  </Button>
                  <Button 
                    size="sm"
                    onClick={() => onRSVP(event.id, 'not_coming')}
                    className="bg-[#dc3545] hover:bg-[#c82333] text-white text-xs px-2 py-1 z-10 relative"
                  >
                    Can't Go
                  </Button>
                </div>
              )}
              <Button 
                variant="outline" 
                size={isMobile ? "sm" : "default"}
                onClick={() => navigate(`/events/${event.id}`)}
                className="border-modern-blue/30 text-modern-blue hover:bg-modern-blue hover:text-white rounded-xl font-semibold transition-all duration-200 z-10 relative"
              >
                <Eye className="h-4 w-4 mr-2" />
                {isMobile ? 'View' : 'View Details'}
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="relative z-10 space-y-3 sm:space-y-4 p-4 sm:p-6 pt-0">
        <p className="leading-relaxed opacity-80 text-sm sm:text-base" style={{ color: 'var(--font-color)' }}>
          {isMobile && event.description.length > 100 
            ? `${event.description.substring(0, 100)}...` 
            : event.description}
        </p>
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-4 text-xs sm:text-sm">
            <div className="flex items-center space-x-2" style={{ color: 'var(--font-color)' }}>
              <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-modern-blue" />
              <span className="font-medium">
                {startDate.toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric',
                  year: isMobile ? '2-digit' : 'numeric'
                })}
              </span>
            </div>
            
            <div className="flex items-center space-x-2" style={{ color: 'var(--font-color)' }}>
              <Calendar className="h-3 w-3 sm:h-4 sm:w-4 text-modern-blue" />
              <span className="font-medium">
                {endDate.toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric',
                  year: isMobile ? '2-digit' : 'numeric'
                })}
              </span>
            </div>
            
            <ShareButton 
              eventId={event.id} 
              eventTitle={event.title} 
              size="sm"
              iconOnly={true}
            />
            
            {event.location && (
              <div className="flex items-center space-x-2" style={{ color: 'var(--font-color)' }}>
                <MapPin className="h-3 w-3 sm:h-4 sm:w-4 text-modern-blue" />
                <span className="font-medium">{event.location}</span>
              </div>
            )}
          </div>
        </div>
        
        <RSVPAvatarStack eventId={event.id} />
      </CardContent>
    </Card>
  );
};