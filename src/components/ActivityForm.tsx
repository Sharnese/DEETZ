import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { LocationAutocomplete } from './LocationAutocomplete';

interface ActivityFormProps {
  eventId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export const ActivityForm = ({ eventId, onSuccess, onCancel }: ActivityFormProps) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    dress_code: '',
    description: '',
    link: '',
    start_time: '',
    end_time: '',
    date: ''
  });
  const [locationCoordinates, setLocationCoordinates] = useState<{ lat: number; lng: number } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({
        title: 'Error',
        description: 'You must be logged in to add activities',
        variant: 'destructive'
      });
      return;
    }

    setLoading(true);

    try {
      const activityData = {
        ...formData,
        event_id: eventId,
        user_id: user.id,
        latitude: locationCoordinates?.lat || null,
        longitude: locationCoordinates?.lng || null
      };

      const { data, error } = await supabase
        .from('activities')
        .insert(activityData)
        .select();

      if (error) throw error;
      
      toast({
        title: 'Success',
        description: 'Activity added successfully!'
      });
      
      setFormData({
        title: '',
        location: '',
        dress_code: '',
        description: '',
        link: '',
        start_time: '',
        end_time: '',
        date: ''
      });
      setLocationCoordinates(null);
      
      onSuccess();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to add activity',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLocationChange = (value: string, coordinates?: { lat: number; lng: number }) => {
    setFormData({ ...formData, location: value });
    setLocationCoordinates(coordinates || null);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Activity Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              required
            />
          </div>
          <div>
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start_time">Start Time</Label>
              <Input
                id="start_time"
                type="time"
                value={formData.start_time}
                onChange={(e) => setFormData({...formData, start_time: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="end_time">End Time</Label>
              <Input
                id="end_time"
                type="time"
                value={formData.end_time}
                onChange={(e) => setFormData({...formData, end_time: e.target.value})}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="location">Location</Label>
            <LocationAutocomplete
              value={formData.location}
              onChange={handleLocationChange}
              placeholder="Search for a location..."
            />
            {locationCoordinates && (
              <p className="text-xs text-gray-500 mt-1">
                Coordinates: {locationCoordinates.lat.toFixed(6)}, {locationCoordinates.lng.toFixed(6)}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="dress_code">Dress Code</Label>
            <Input
              id="dress_code"
              value={formData.dress_code}
              onChange={(e) => setFormData({...formData, dress_code: e.target.value})}
            />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={3}
            />
          </div>
          <div>
            <Label htmlFor="link">Link</Label>
            <Input
              id="link"
              type="url"
              value={formData.link}
              onChange={(e) => setFormData({...formData, link: e.target.value})}
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={loading}>
              {loading ? 'Adding...' : 'Add Activity'}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};