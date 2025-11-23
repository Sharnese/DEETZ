import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Sparkles, Loader2, Mic, MicOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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

interface AIEventCreatorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEventGenerated: (data: AIEventData) => void;
}

export const AIEventCreator = ({ open, onOpenChange, onEventGenerated }: AIEventCreatorProps) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!input.trim()) {
      toast({
        title: 'Error',
        description: 'Please describe your event',
        variant: 'destructive'
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        'https://bmozoyxutqtnpzlxwamg.supabase.co/functions/v1/34124969-ddf4-4ecc-9736-9c7bd27da175',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ description: input })
        }
      );

      if (!response.ok) {
        throw new Error('Failed to generate event');
      }

      const data = await response.json();
      onEventGenerated(data);
      onOpenChange(false);
      setInput('');
      
      toast({
        title: 'Success',
        description: 'Event details generated! Review and edit as needed.'
      });
    } catch (error) {
      console.error('AI generation error:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate event. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const startListening = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      
      recognition.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setInput(prev => prev + ' ' + finalTranscript);
        }
      };
      
      recognition.start();
    } else {
      toast({
        title: 'Not Supported',
        description: 'Speech recognition is not supported in this browser.',
        variant: 'destructive'
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" />
            Let AI Create Your Event
          </DialogTitle>
        </DialogHeader>
        
        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Describe your event in natural language:</label>
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Example: I'm hosting a creative brunch this Saturday from 11 to 3 at The Painted Spoon in Brooklyn. We'll start with a welcome toast, then do a guided art session at noon. Dress code is artsy casual. I want it to be open to the public."
                rows={6}
                className="resize-none"
              />
            </div>
            
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={startListening}
                disabled={isListening || loading}
                className="flex items-center gap-2"
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                {isListening ? 'Listening...' : 'Use Voice'}
              </Button>
              
              <Button
                onClick={handleSubmit}
                disabled={loading || !input.trim()}
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Event
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
};

declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}