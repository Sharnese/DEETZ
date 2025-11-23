import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Calendar, Clock, FileText, Type, Users, Globe, X, Sparkles } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import { UserAutocomplete } from '@/components/UserAutocomplete';
import { AIEventCreator } from '@/components/AIEventCreator';

interface User {
  id: string;
  username: string | null;
  email: string;
}

interface AIEventData {
  title: string;
  start_date: string;
  end_date: string;
  description: string;
  is_public: boolean;
  activities: Array<{
    date: string;
    start_time: string;
    end_time: string;
    location: string;
    dress_code?: string;
    description: string;
  }>;
}

export const CreateEventForm = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [loading, setLoading] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [showAICreator, setShowAICreator] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    is_public: false
  });

  const handleAIEventGenerated = (aiData: AIEventData) => {
    setFormData({
      title: aiData.title,
      description: aiData.description,
      start_date: aiData.start_date,
      end_date: aiData.end_date,
      is_public: aiData.is_public
    });
    
    if (aiData.activities && aiData.activities.length > 0) {
      localStorage.setItem('pendingActivities', JSON.stringify(aiData.activities));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({ title: 'Error', description: 'You must be logged in to create an event', variant: 'destructive' });
      return;
    }

    if (!formData.title.trim()) {
      toast({ title: 'Error', description: 'Please enter an event title', variant: 'destructive' });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.from('events').insert({ ...formData, user_id: user.id }).select().single();
      if (error) throw error;

      if (selectedUsers.length > 0) {
        const invites = selectedUsers.map(invitedUser => ({
          event_id: data.id, inviter_id: user.id, invitee_id: invitedUser.id,
          invitee_username: invitedUser.username, status: 'pending'
        }));
        await supabase.from('invites').insert(invites);
      }

      const pendingActivities = localStorage.getItem('pendingActivities');
      if (pendingActivities) {
        try {
          const activities = JSON.parse(pendingActivities);
          const activitiesWithEventId = activities.map((activity: any) => ({ ...activity, event_id: data.id }));
          await supabase.from('activities').insert(activitiesWithEventId);
          localStorage.removeItem('pendingActivities');
        } catch (activityError) {
          console.error('Error creating activities:', activityError);
        }
      }

      toast({ title: 'Success', description: `Event created successfully!` });
      navigate(`/events/${data.id}`);
    } catch (error) {
      console.error('Failed to create event:', error);
      toast({ title: 'Error', description: 'Failed to create event. Please try again.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
        <Button variant="ghost" onClick={() => navigate('/')} className="hover:bg-white/10 p-2 sm:p-3 rounded-xl" style={{ color: 'var(--font-color)' }}>
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
          {isMobile ? 'Back' : 'Back to Dashboard'}
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold" style={{ color: 'var(--font-color)' }}>Create Event</h1>
          <p className="text-sm sm:text-base opacity-70 mt-1" style={{ color: 'var(--font-color)' }}>Fill in the details to create your new event</p>
        </div>
        <Button onClick={() => setShowAICreator(true)} className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold px-4 py-2 rounded-xl shadow-lg">
          <Sparkles className="h-4 w-4 mr-2" />Let AI create it for you
        </Button>
      </div>
      
      <Card className="w-full shadow-xl rounded-2xl sm:rounded-3xl border" style={{ backgroundColor: 'var(--tiles-color)', borderColor: 'var(--divider-color)' }}>
        <CardHeader className="p-4 sm:p-6 lg:p-8">
          <CardTitle className="text-xl sm:text-2xl font-display font-bold flex items-center gap-3" style={{ color: 'var(--font-color)' }}>
            <div className="p-2 bg-modern-blue/20 rounded-xl"><Calendar className="h-5 w-5 sm:h-6 sm:w-6 text-modern-blue" /></div>
            Event Details
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 lg:p-8 pt-0">
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm sm:text-base font-semibold flex items-center gap-2" style={{ color: 'var(--font-color)' }}>
                <Type className="h-4 w-4 text-modern-blue" />Event Title *
              </Label>
              <Input id="title" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required placeholder="Enter your event title" className="h-11 sm:h-12 text-base rounded-xl border-2 focus:border-modern-blue" style={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--divider-color)', color: 'var(--font-color)' }} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-2">
                <Label htmlFor="start_date" className="text-sm sm:text-base font-semibold flex items-center gap-2" style={{ color: 'var(--font-color)' }}>
                  <Clock className="h-4 w-4 text-modern-blue" />Start Date *
                </Label>
                <Input id="start_date" type="date" value={formData.start_date} onChange={(e) => setFormData({...formData, start_date: e.target.value})} required className="h-11 sm:h-12 text-base rounded-xl border-2 focus:border-modern-blue" style={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--divider-color)', color: 'var(--font-color)' }} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date" className="text-sm sm:text-base font-semibold flex items-center gap-2" style={{ color: 'var(--font-color)' }}>
                  <Clock className="h-4 w-4 text-modern-blue" />End Date *
                </Label>
                <Input id="end_date" type="date" value={formData.end_date} onChange={(e) => setFormData({...formData, end_date: e.target.value})} required className="h-11 sm:h-12 text-base rounded-xl border-2 focus:border-modern-blue" style={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--divider-color)', color: 'var(--font-color)' }} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm sm:text-base font-semibold flex items-center gap-2" style={{ color: 'var(--font-color)' }}>
                <FileText className="h-4 w-4 text-modern-blue" />Description
              </Label>
              <Textarea id="description" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows={isMobile ? 3 : 4} placeholder="Describe your event..." className="text-base rounded-xl border-2 focus:border-modern-blue resize-none" style={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--divider-color)', color: 'var(--font-color)' }} />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox id="is_public" checked={formData.is_public} onCheckedChange={(checked) => setFormData({...formData, is_public: checked as boolean})} />
              <Label htmlFor="is_public" className="text-sm sm:text-base font-semibold flex items-center gap-2" style={{ color: 'var(--font-color)' }}>
                <Globe className="h-4 w-4 text-modern-blue" />Make this a public event
              </Label>
            </div>

            <div className="space-y-2">
              <Label className="text-sm sm:text-base font-semibold flex items-center gap-2" style={{ color: 'var(--font-color)' }}>
                <Users className="h-4 w-4 text-modern-blue" />Invite Users (Optional)
              </Label>
              <UserAutocomplete selectedUsers={selectedUsers} onUsersChange={setSelectedUsers} placeholder="Search and select users to invite..." />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Button type="button" variant="outline" onClick={() => navigate('/')} className="flex-1 h-12 sm:h-14 border-2 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 font-display font-bold text-base sm:text-lg rounded-xl">
                <X className="h-5 w-5 mr-2" />Cancel
              </Button>
              <Button type="submit" disabled={loading} className="flex-1 h-12 sm:h-14 bg-gradient-to-r from-modern-blue to-modern-blue/90 hover:from-modern-blue/90 hover:to-modern-blue text-white font-display font-bold text-base sm:text-lg rounded-xl shadow-lg">
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />Create Event
                  </div>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      
      <AIEventCreator open={showAICreator} onOpenChange={setShowAICreator} onEventGenerated={handleAIEventGenerated} />
    </div>
  );
};