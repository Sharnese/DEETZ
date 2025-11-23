import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Share2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ShareButtonProps {
  eventId: string;
  eventTitle: string;
  size?: 'sm' | 'default' | 'lg';
  iconOnly?: boolean;
}

export const ShareButton = ({ eventId, eventTitle, size = 'default', iconOnly = false }: ShareButtonProps) => {
  const [isSharing, setIsSharing] = useState(false);
  const { toast } = useToast();

  const handleShare = async () => {
    setIsSharing(true);
    try {
      const shareUrl = `${window.location.origin}/events/${eventId}`;
      
      // Check if Web Share API is supported and available
      if (navigator.share && navigator.canShare && navigator.canShare({ url: shareUrl })) {
        await navigator.share({
          title: eventTitle,
          text: `Check out this event: ${eventTitle}`,
          url: shareUrl
        });
      } else {
        // Fallback to clipboard
        await navigator.clipboard.writeText(shareUrl);
        toast({
          title: 'Link Copied',
          description: 'Event link copied to clipboard'
        });
      }
    } catch (error) {
      // If sharing fails or is cancelled, fallback to clipboard
      try {
        const shareUrl = `${window.location.origin}/events/${eventId}`;
        await navigator.clipboard.writeText(shareUrl);
        toast({
          title: 'Link Copied',
          description: 'Event link copied to clipboard'
        });
      } catch (clipboardError) {
        toast({
          title: 'Share Failed',
          description: 'Unable to share or copy link',
          variant: 'destructive'
        });
      }
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size={size}
      onClick={handleShare}
      disabled={isSharing}
      className="p-1 hover:bg-gray-100 rounded-full"
    >
      <Share2 className="h-3 w-3 sm:h-4 sm:w-4 text-modern-blue" />
      {!iconOnly && <span className="ml-2">Share</span>}
    </Button>
  );
};