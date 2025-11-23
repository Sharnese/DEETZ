import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit, ExternalLink, MapPin, Shirt, FileText, Link as LinkIcon, Clock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { EditActivityForm } from './EditActivityForm';

interface Activity {
  id: string;
  title: string;
  location: string;
  dress_code: string;
  description: string;
  link: string;
  start_time: string;
  end_time: string;
}

interface ActivityListProps {
  eventId: string;
  refreshTrigger?: number;
}

export const ActivityList = ({ eventId, refreshTrigger }: ActivityListProps) => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const fetchActivities = async () => {
    try {
      setLoading(true);
      
      // Check if user is event owner
      const { data: eventData } = await supabase
        .from('events')
        .select('user_id')
        .eq('id', eventId)
        .single();
      
      if (eventData && user) {
        setIsOwner(eventData.user_id === user.id);
      }
      
      const { data, error } = await supabase
        .from('activities')
        .select('*')
        .eq('event_id', eventId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      
      setActivities(data || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to load activities: ' + (error.message || 'Unknown error'),
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (eventId) {
      fetchActivities();
    }
  }, [eventId, refreshTrigger]);

  const handleEditSuccess = () => {
    setEditingActivity(null);
    fetchActivities();
  };

  const formatTime = (time: string) => {
    if (!time) return null;
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (editingActivity) {
    return (
      <EditActivityForm 
        activity={editingActivity}
        onSuccess={handleEditSuccess}
        onCancel={() => setEditingActivity(null)}
      />
    );
  }

  if (activities.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="text-gray-500 space-y-2">
            <p className="text-lg font-medium">No activities added yet</p>
            <p className="text-sm">
              {isOwner 
                ? 'Click "Add Activity" to get started' 
                : 'The event organizer hasn\'t added any activities yet'}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {activities.map((activity) => (
        <Card key={activity.id} className="border-l-4 border-l-purple-300">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-lg font-semibold text-gray-900">
              {activity.title}
            </CardTitle>
            <div className="flex gap-2">
              {activity.link && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => window.open(activity.link, '_blank')}
                  className="text-purple-600 hover:text-purple-700"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              )}
              {isOwner && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setEditingActivity(activity)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {(activity.start_time || activity.end_time) && (
              <div className="flex items-start space-x-3">
                <Clock className="h-5 w-5 text-purple-500 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-medium text-gray-900">Time</div>
                  <p className="text-gray-600">
                    {activity.start_time && formatTime(activity.start_time)}
                    {activity.start_time && activity.end_time && ' - '}
                    {activity.end_time && formatTime(activity.end_time)}
                  </p>
                </div>
              </div>
            )}
            
            {activity.description && (
              <div className="flex items-start space-x-3">
                <FileText className="h-5 w-5 text-purple-500 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-medium text-gray-900 mb-1">Description</div>
                  <p className="text-gray-700 leading-relaxed">{activity.description}</p>
                </div>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activity.location && (
                <div className="flex items-start space-x-3">
                  <MapPin className="h-5 w-5 text-purple-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-gray-900">Location</div>
                    <p className="text-gray-600">{activity.location}</p>
                  </div>
                </div>
              )}
              
              {activity.dress_code && (
                <div className="flex items-start space-x-3">
                  <Shirt className="h-5 w-5 text-purple-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-gray-900">Dress Code</div>
                    <p className="text-gray-600">{activity.dress_code}</p>
                  </div>
                </div>
              )}
            </div>
            
            {activity.link && (
              <div className="flex items-start space-x-3">
                <LinkIcon className="h-5 w-5 text-purple-500 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-medium text-gray-900 mb-1">Link</div>
                  <a 
                    href={activity.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-purple-600 hover:text-purple-700 underline break-all"
                  >
                    {activity.link}
                  </a>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};