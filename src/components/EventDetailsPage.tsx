import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Plus, Edit, UserPlus, Calendar, MapPin, User, Users } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { ActivityForm } from './ActivityForm';
import { ActivityList } from './ActivityList';
import { InviteForm } from './InviteForm';
import { EventRSVPList } from './EventRSVPList';
import { EventComments } from './EventComments';
import { EventReactions } from './EventReactions';
import { AddToCalendarButton } from './AddToCalendarButton';
import { ShareButton } from './ShareButton';
import { RSVPAvatarStack } from './RSVPAvatarStack';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

interface Event {
  id: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  location?: string;
  user_id: string;
  is_public?: boolean;
}

export const EventDetailsPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [event, setEvent] = useState<Event | null>(null);
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [showRSVPList, setShowRSVPList] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isOwner, setIsOwner] = useState(false);
  const [hasAccess, setHasAccess] = useState(false);
  const [eventOwner, setEventOwner] = useState<{username: string} | null>(null);
  const [showAuthDialog, setShowAuthDialog] = useState(false);

  useEffect(() => {
    fetchEvent();
  }, [eventId]);

  const fetchEvent = async () => {
    if (!eventId) {
      setLoading(false);
      return;
    }
    
    try {
      const { data: eventData, error: eventError } = await supabase
        .from('events')
        .select('*')
        .eq('id', eventId)
        .single();

      if (eventError || !eventData) {
        toast({
          title: 'Error',
          description: 'Event not found',
          variant: 'destructive'
        });
        navigate('/dashboard');
        return;
      }

      setEvent(eventData);
      
      if (!user) {
        if (eventData.is_public) {
          setHasAccess(true);
          setIsOwner(false);
        } else {
          setHasAccess(false);
          toast({
            title: 'Access Denied',
            description: 'This is a private event. Please sign in to view.',
            variant: 'destructive'
          });
          navigate('/');
          return;
        }
      } else {
        if (eventData.user_id === user.id) {
          setIsOwner(true);
          setHasAccess(true);
        } else {
          setIsOwner(false);
          
          if (eventData.is_public) {
            setHasAccess(true);
          } else {
            const { data: inviteData } = await supabase
              .from('invites')
              .select('id')
              .eq('event_id', eventId)
              .eq('invitee_id', user.id)
              .maybeSingle();
            
            if (inviteData) {
              setHasAccess(true);
            } else {
              setHasAccess(false);
              toast({
                title: 'Access Denied',
                description: 'You do not have access to this event',
                variant: 'destructive'
              });
              navigate('/dashboard');
              return;
            }
          }
        }
      }
      
      const { data: ownerProfile } = await supabase
        .from('profiles')
        .select('username')
        .eq('id', eventData.user_id)
        .maybeSingle();
      
      if (ownerProfile) {
        setEventOwner(ownerProfile);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to load event',
        variant: 'destructive'
      });
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleActivitySuccess = () => {
    setShowActivityForm(false);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleAuthRequired = () => {
    if (!user) {
      setShowAuthDialog(true);
      return true;
    }
    return false;
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Date TBD';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return 'Invalid Date';
    }
  };

  if (loading) return <div className="flex justify-center py-8">Loading...</div>;
  if (!event || !hasAccess) return <div className="text-center py-8">Event not found</div>;

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #007BFF 0%, #0056b3 100%)' }}>
      <div className="container mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-white hover:bg-white/10"
            onClick={() => navigate(user ? '/dashboard' : '/')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="text-3xl font-bold text-white">{event.title}</h1>
          {event.is_public && (
            <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm font-medium">
              Public Event
            </span>
          )}
        </div>
        
        <Card className="bg-white/95 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>{event.title}</CardTitle>
            {eventOwner && (
              <div className="flex items-center text-sm">
                <User className="h-4 w-4 mr-1" />
                <span>Organized by @{eventOwner.username}</span>
              </div>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <p>{event.description || 'No description provided'}</p>
            
            <div className="flex items-center space-x-3">
              <Calendar className="h-5 w-5" />
              <div>
                <div>Start: {formatDate(event.start_date)}</div>
                {event.end_date && <div>End: {formatDate(event.end_date)}</div>}
              </div>
            </div>
            
            {event.location && (
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5" />
                <span>{event.location}</span>
              </div>
            )}
            
            <RSVPAvatarStack 
              eventId={eventId!} 
              onClick={() => setShowRSVPList(!showRSVPList)}
            />
            
            <div className="flex gap-2 items-center flex-wrap">
              <AddToCalendarButton 
                event={{
                  id: event.id,
                  title: event.title,
                  description: event.description,
                  date: event.start_date,
                  location: event.location
                }}
              />
              <ShareButton 
                eventId={event.id}
                eventTitle={event.title}
              />
            </div>
            
            <EventReactions eventId={eventId!} />
            
            {isOwner && user && (
              <div className="flex gap-2 flex-wrap">
                <Button variant="outline" onClick={() => setShowInviteForm(!showInviteForm)}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Invite Users
                </Button>
                <Button variant="outline" onClick={() => setShowRSVPList(!showRSVPList)}>
                  <Users className="h-4 w-4 mr-2" />
                  View RSVPs
                </Button>
                <Button variant="outline" onClick={() => navigate(`/events/${eventId}/edit`)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Event
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {showInviteForm && isOwner && user && (
          <div className="bg-white/95 backdrop-blur-sm rounded-lg">
            <InviteForm eventId={eventId!} />
          </div>
        )}

        {showRSVPList && isOwner && user && (
          <div className="bg-white/95 backdrop-blur-sm rounded-lg">
            <EventRSVPList eventId={eventId!} />
          </div>
        )}

        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-white">Activities</h2>
          {isOwner && user && (
            <Button 
              onClick={() => setShowActivityForm(true)}
              className="bg-white text-blue-600 hover:bg-gray-100"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Activity
            </Button>
          )}
        </div>

        {showActivityForm && isOwner && user && (
          <div className="bg-white/95 backdrop-blur-sm rounded-lg">
            <ActivityForm 
              eventId={eventId!} 
              onSuccess={handleActivitySuccess}
              onCancel={() => setShowActivityForm(false)}
            />
          </div>
        )}

        <div className="bg-white/95 backdrop-blur-sm rounded-lg">
          <ActivityList eventId={eventId!} refreshTrigger={refreshTrigger} />
        </div>

        <div className="bg-white/95 backdrop-blur-sm rounded-lg">
          <EventComments eventId={eventId!} onAuthRequired={handleAuthRequired} />
        </div>
      </div>
      
      <AlertDialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign Up Required</AlertDialogTitle>
            <AlertDialogDescription>
              You need to create an account to interact with this event. Would you like to sign up now?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => window.location.href = '/auth'}>
              Sign Up
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};