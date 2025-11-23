import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Calendar, Sparkles, Trash2, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import { Separator } from '@/components/ui/separator';
import { EventCard } from './EventCard';
import { ShareButton } from './ShareButton';
import { AddToCalendarButton } from './AddToCalendarButton';

interface Event {
  id: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  is_public?: boolean;
  created_at: string;
  location?: string;
  user_id: string;
  creator_username?: string;
  creator_email?: string;
  creator_avatar?: string;
}

export const EventsList = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [publicEvents, setPublicEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPublic, setShowPublic] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  useEffect(() => {
    fetchEvents();
    fetchPublicEvents();
  }, [user]);

  const fetchEvents = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const { data: profile } = await supabase
        .from('profiles')
        .select('username, email, avatar_url')
        .eq('id', user.id)
        .single();
      
      const eventsWithProfile = (data || []).map(event => ({
        ...event,
        creator_username: profile?.username,
        creator_email: profile?.email,
        creator_avatar: profile?.avatar_url
      }));
      
      setEvents(eventsWithProfile);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load events',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchPublicEvents = async () => {
    try {
      console.log('Fetching public events for dashboard...');
      const { data: eventsData, error: eventsError } = await supabase
        .from('events')
        .select('*')
        .eq('is_public', true)
        .order('start_date', { ascending: true });

      console.log('Public events data:', eventsData);
      console.log('Public events error:', eventsError);

      if (eventsError) throw eventsError;

      const eventsWithCreators = await Promise.all(
        (eventsData || []).map(async (event) => {
          const { data: profile } = await supabase
            .from('profiles')
            .select('username, email, avatar_url')
            .eq('id', event.user_id)
            .single();
          
          return {
            ...event,
            creator_username: profile?.username,
            creator_email: profile?.email,
            creator_avatar: profile?.avatar_url
          };
        })
      );
      
      console.log('Public events with creators:', eventsWithCreators);
      setPublicEvents(eventsWithCreators);
    } catch (error) {
      console.error('Error fetching public events:', error);
    }
  };

  const handleRSVP = async (eventId: string, status: 'coming' | 'maybe' | 'not_coming') => {
    if (!user) return;

    try {
      const { data: userProfile } = await supabase
        .from('profiles')
        .select('username')
        .eq('id', user.id)
        .single();

      const { data: existingInvite } = await supabase
        .from('invites')
        .select('id')
        .eq('event_id', eventId)
        .eq('invitee_id', user.id)
        .maybeSingle();

      if (existingInvite) {
        const { error } = await supabase
          .from('invites')
          .update({ rsvp_status: status, status: 'accepted' })
          .eq('id', existingInvite.id);

        if (error) throw error;
      } else {
        const eventCreator = publicEvents.find(e => e.id === eventId)?.user_id;
        const inviteData = {
          event_id: eventId,
          inviter_id: eventCreator,
          invitee_id: user.id,
          invitee_username: userProfile?.username || user.email,
          status: 'accepted',
          rsvp_status: status
        };
        
        const { error } = await supabase
          .from('invites')
          .insert(inviteData);

        if (error) throw error;
      }

      toast({
        title: 'RSVP Updated',
        description: `You have RSVP'd as "${status.replace('_', ' ')}"`
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update RSVP',
        variant: 'destructive'
      });
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    try {
      await supabase.from('activities').delete().eq('event_id', eventId);
      await supabase.from('invites').delete().eq('event_id', eventId);
      await supabase.from('event_comments').delete().eq('event_id', eventId);
      await supabase.from('event_reactions').delete().eq('event_id', eventId);
      
      const { error } = await supabase.from('events').delete().eq('id', eventId);
      
      if (error) throw error;
      
      setEvents(events.filter(event => event.id !== eventId));
      toast({
        title: 'Success',
        description: 'Event deleted successfully'
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete event',
        variant: 'destructive'
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8 sm:py-12">
        <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const eventsToShow = showPublic ? publicEvents : events;
  const isEmpty = eventsToShow.length === 0;

  if (isEmpty && !showPublic) {
    return (
      <Card className="bg-white/90 backdrop-blur-sm border border-slate-200 shadow-lg rounded-2xl hover:shadow-xl transition-all duration-300">
        <CardContent className="py-8 sm:py-12 text-center px-4 sm:px-6">
          <div className="p-3 sm:p-4 bg-primary/10 rounded-xl sm:rounded-2xl w-fit mx-auto mb-4 sm:mb-6">
            <Calendar className="h-8 w-8 sm:h-12 sm:w-12 text-primary" />
          </div>
          <h3 className="text-lg sm:text-xl font-display font-semibold mb-2 text-slate-900">
            No events yet
          </h3>
          <p className="mb-4 sm:mb-6 text-slate-600 text-sm sm:text-base">
            Create your first event and start bringing people together!
          </p>
          <Button 
            className="bg-primary hover:bg-primary/90 text-white shadow-lg rounded-xl font-semibold h-10 sm:h-12 px-4 sm:px-6 text-sm sm:text-base transition-all duration-200 hover:shadow-xl hover:scale-[1.02]"
            onClick={() => navigate('/create-event')}
          >
            <Sparkles className="h-4 w-4 mr-2" />
            {isMobile ? 'Create Event' : 'Create Your First Event'}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex gap-2 mb-4">
        <Button 
          variant={!showPublic ? "default" : "outline"}
          onClick={() => setShowPublic(false)}
          className="rounded-xl"
        >
          My Events
        </Button>
        <Button 
          variant={showPublic ? "default" : "outline"}
          onClick={() => setShowPublic(true)}
          className="rounded-xl"
        >
          Public Events
        </Button>
      </div>

      {isEmpty && showPublic ? (
        <Card className="bg-white/90 backdrop-blur-sm border border-slate-200 shadow-lg rounded-2xl">
          <CardContent className="py-8 sm:py-12 text-center px-4 sm:px-6">
            <div className="p-3 sm:p-4 bg-primary/10 rounded-xl sm:rounded-2xl w-fit mx-auto mb-4 sm:mb-6">
              <Calendar className="h-8 w-8 sm:h-12 sm:w-12 text-primary" />
            </div>
            <h3 className="text-lg sm:text-xl font-display font-semibold mb-2 text-slate-900">
              No public events yet
            </h3>
            <p className="mb-4 sm:mb-6 text-slate-600 text-sm sm:text-base">
              Check back later for new public events!
            </p>
          </CardContent>
        </Card>
      ) : (
        eventsToShow.map((event, index) => (
          <div key={event.id} className="relative">
            <EventCard
              event={event}
              showRSVP={showPublic}
              onRSVP={showPublic ? handleRSVP : undefined}
              showActions={false}
            />
            
            {!showPublic && (
              <div className="absolute top-4 right-4 flex gap-1 sm:gap-2 z-30 bg-white/90 backdrop-blur-sm rounded-lg p-1 shadow-sm">
                <ShareButton 
                  eventId={event.id} 
                  eventTitle={event.title} 
                  size={isMobile ? "sm" : "default"}
                  iconOnly={true}
                />
                <AddToCalendarButton 
                  event={{
                    id: event.id,
                    title: event.title,
                    description: event.description,
                    date: event.start_date,
                    location: event.location
                  }}
                  size={isMobile ? "sm" : "default"}
                />
                <Button 
                  variant="outline" 
                  size={isMobile ? "sm" : "default"}
                  onClick={() => navigate(`/events/${event.id}`)}
                  className="border-primary/30 text-primary hover:bg-primary hover:text-white rounded-xl font-semibold transition-all duration-200"
                >
                  <Eye className="h-4 w-4" />
                  {!isMobile && <span className="ml-2">View</span>}
                </Button>
                
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      size={isMobile ? "sm" : "default"}
                      className="border-red-300 text-red-600 hover:bg-red-600 hover:text-white rounded-xl font-semibold transition-all duration-200"
                    >
                      <Trash2 className="h-4 w-4" />
                      {!isMobile && <span className="ml-2">Delete</span>}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Event</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete "{event.title}"? This action cannot be undone and will remove all activities, invites, and comments associated with this event.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction 
                        onClick={() => handleDeleteEvent(event.id)}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Delete Event
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            )}
            
            {index < eventsToShow.length - 1 && (
              <Separator className="my-4 sm:my-6 bg-slate-200" />
            )}
          </div>
        ))
      )}
    </div>
  );
};