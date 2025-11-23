import { useState, useEffect } from 'react';
import { Globe } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent } from '@/components/ui/card';
import { EventCard } from './EventCard';
import { SearchBar } from './SearchBar';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Logo } from './Logo';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

interface Event {
  id: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  user_id: string;
  is_public: boolean;
  creator_username?: string;
  creator_email?: string;
  creator_avatar?: string;
}

export const PublicEventsList = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchPublicEvents();
  }, []);

  useEffect(() => {
    filterEvents();
  }, [events, searchQuery]);

  const fetchPublicEvents = async () => {
    setLoading(true);
    try {
      console.log('Fetching public events...');
      
      // Create a temporary client without auth requirements for public data
      const { data: eventsData, error: eventsError } = await supabase
        .from('events')
        .select('id, title, description, start_date, end_date, user_id, is_public')
        .eq('is_public', true)
        .order('start_date', { ascending: true });

      console.log('Events data:', eventsData);
      console.log('Events error:', eventsError);

      if (eventsError) {
        console.error('Supabase error:', eventsError);
        throw eventsError;
      }

      if (!eventsData || eventsData.length === 0) {
        console.log('No public events found');
        setEvents([]);
        return;
      }

      // Fetch creator profiles without requiring auth
      const eventsWithCreators = await Promise.all(
        eventsData.map(async (event) => {
          try {
            const { data: profile } = await supabase
              .from('profiles')
              .select('username, email, avatar_url')
              .eq('id', event.user_id)
              .single();
            
            return {
              ...event,
              creator_username: profile?.username || 'Unknown',
              creator_email: profile?.email || 'Unknown',
              creator_avatar: profile?.avatar_url
            };
          } catch (profileError) {
            console.error('Error fetching profile for event', event.id, profileError);
            return {
              ...event,
              creator_username: 'Unknown',
              creator_email: 'Unknown',
              creator_avatar: undefined
            };
          }
        })
      );
      
      console.log('Events with creators:', eventsWithCreators);
      setEvents(eventsWithCreators);
    } catch (error) {
      console.error('Error fetching events:', error);
      toast({
        title: 'Error',
        description: 'Failed to load public events',
        variant: 'destructive'
      });
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const filterEvents = () => {
    if (!searchQuery.trim()) {
      setFilteredEvents(events);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = events.filter(event => 
      event.title.toLowerCase().includes(query) ||
      event.description.toLowerCase().includes(query) ||
      event.creator_username?.toLowerCase().includes(query)
    );
    
    setFilteredEvents(filtered);
  };

  const handleRSVP = async (eventId: string, status: 'coming' | 'maybe' | 'not_coming') => {
    if (!user) {
      setShowAuthDialog(true);
      return;
    }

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
        const eventCreator = events.find(e => e.id === eventId)?.user_id;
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

  const PublicHeader = () => (
    <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200/50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Logo size="md" />
          </div>
          <div className="flex space-x-3">
            <Link to="/">
              <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white font-medium">Home</Button>
            </Link>
            <Link to="/app">
              <Button className="bg-primary hover:bg-primary/90 text-white font-medium shadow-lg">Sign Up</Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );

  const eventsToShow = searchQuery ? filteredEvents : events;

  const content = (
    <div className="space-y-4 sm:space-y-6">
      <div className="text-center mb-6">
        <h1 className="text-2xl sm:text-3xl font-display font-bold mb-2" style={{ color: 'var(--font-color)' }}>
          Public Events
        </h1>
        <p className="opacity-70" style={{ color: 'var(--font-color)' }}>
          Discover events happening in your community
        </p>
      </div>
      
      <SearchBar 
        onSearch={setSearchQuery}
        placeholder="Search by title, description, or organizer..."
        className="mb-6"
      />
      
      {loading ? (
        <div className="flex items-center justify-center py-8 sm:py-12">
          <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-modern-blue"></div>
        </div>
      ) : (
        <div className="space-y-6">
          {eventsToShow.length > 0 ? (
            eventsToShow.map((event, index) => (
              <div key={event.id}>
                <EventCard
                  event={event}
                  showRSVP={true}
                  onRSVP={handleRSVP}
                />
                {index < eventsToShow.length - 1 && (
                  <Separator className="my-4 sm:my-6" style={{ backgroundColor: 'var(--divider-color)' }} />
                )}
              </div>
            ))
          ) : (
            <Card className="hover-lift rounded-xl sm:rounded-2xl" style={{ backgroundColor: 'var(--tiles-color)', borderColor: 'var(--divider-color)' }}>
              <CardContent className="py-8 sm:py-12 text-center px-4 sm:px-6">
                <div className="p-3 sm:p-4 bg-peach/20 rounded-xl sm:rounded-2xl w-fit mx-auto mb-4 sm:mb-6">
                  <Globe className="h-8 w-8 sm:h-12 sm:w-12 text-modern-blue" />
                </div>
                <h3 className="text-lg sm:text-xl font-display font-semibold mb-2" style={{ color: 'var(--font-color)' }}>
                  {searchQuery ? 'No events found' : 'No public events yet'}
                </h3>
                <p className="mb-4 sm:mb-6 opacity-70 text-sm sm:text-base" style={{ color: 'var(--font-color)' }}>
                  {searchQuery ? 'Try adjusting your search terms.' : 'Check back later for new events!'}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
      
      <AlertDialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign Up Required</AlertDialogTitle>
            <AlertDialogDescription>
              You need to create an account to RSVP to events. Would you like to sign up now?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => window.location.href = '/'}>
              Sign Up
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );

  return user ? (
    content
  ) : (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <PublicHeader />
      <div className="container mx-auto px-4 py-8">
        {content}
      </div>
    </div>
  );
};