import React from 'react';
import { Button } from '@/components/ui/button';
import { Calendar, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

interface Event {
  id: string;
  title: string;
  description?: string;
  date: string;
  start_time?: string;
  end_time?: string;
  location?: string;
}

interface AddToCalendarButtonProps {
  event: Event;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
}

export const AddToCalendarButton: React.FC<AddToCalendarButtonProps> = ({ 
  event, 
  variant = 'outline',
  size = 'sm'
}) => {
  const generateGoogleCalendarUrl = () => {
    const startDate = new Date(event.date);
    
    // If start_time exists, combine date and time
    if (event.start_time) {
      const [hours, minutes] = event.start_time.split(':');
      startDate.setHours(parseInt(hours), parseInt(minutes));
    }
    
    // End time - default to 1 hour later if not specified
    const endDate = new Date(startDate);
    if (event.end_time) {
      const [hours, minutes] = event.end_time.split(':');
      endDate.setHours(parseInt(hours), parseInt(minutes));
    } else {
      endDate.setHours(endDate.getHours() + 1);
    }
    
    // Format dates for Google Calendar (YYYYMMDDTHHMMSSZ)
    const formatGoogleDate = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };
    
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: event.title,
      dates: `${formatGoogleDate(startDate)}/${formatGoogleDate(endDate)}`,
      details: event.description || '',
      location: event.location || '',
      trp: 'false'
    });
    
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };
  
  const handleAddToCalendar = () => {
    const url = generateGoogleCalendarUrl();
    window.open(url, '_blank', 'noopener,noreferrer');
  };
  
  return (
    <Button 
      onClick={handleAddToCalendar}
      variant={variant}
      size={size}
      className="flex items-center gap-2"
    >
      <Calendar className="w-4 h-4" />
      Add to Calendar
      <ExternalLink className="w-3 h-3" />
    </Button>
  );
};