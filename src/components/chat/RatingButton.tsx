import { useState } from 'react';
import { Star, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

const RatingButton = () => {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const getSessionId = () => {
    let sessionId = localStorage.getItem('chat_session_id');
    if (!sessionId) {
      // Use crypto.randomUUID() for cryptographically secure, unpredictable session IDs
      sessionId = crypto.randomUUID();
      localStorage.setItem('chat_session_id', sessionId);
    }
    return sessionId;
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      toast({
        title: "Please select a rating",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase.from('ratings').insert({
        rating,
        message: message.trim() || null,
        user_id: user?.id || null,
        session_id: getSessionId(),
      });

      if (error) throw error;

      toast({
        title: "Thanks for your feedback! 🎉",
        description: "Your rating has been submitted.",
      });
      
      setRating(0);
      setMessage('');
      setIsOpen(false);
    } catch (error) {
      console.error('Error submitting rating:', error);
      toast({
        title: "Failed to submit rating",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center text-yellow-500 hover:bg-yellow-500/30 transition-all flex-shrink-0">
          <Star size={12} className="fill-current" />
        </button>
      </DialogTrigger>
      <DialogContent className="bg-chat-bg border-chat-border text-chat-text max-w-[90vw] sm:max-w-sm mx-auto">
        <DialogHeader>
          <DialogTitle className="text-chat-text flex items-center gap-2 text-sm sm:text-base">
            <Star className="text-yellow-500 fill-yellow-500" size={18} />
            Rate Your Experience
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {/* Star Rating */}
          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                className="transition-transform hover:scale-110"
              >
                <Star
                  size={32}
                  className={`transition-colors ${
                    star <= (hoveredRating || rating)
                      ? 'text-yellow-500 fill-yellow-500'
                      : 'text-chat-text-secondary'
                  }`}
                />
              </button>
            ))}
          </div>
          
          {/* Message */}
          <Textarea
            placeholder="Share your feedback (optional)..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="bg-chat-surface border-chat-border text-chat-text placeholder:text-chat-text-secondary resize-none"
            rows={3}
            maxLength={500}
          />
          
          {/* Submit Button */}
          <Button 
            onClick={handleSubmit}
            disabled={isSubmitting || rating === 0}
            className="w-full bg-chat-accent hover:bg-chat-accent/90"
          >
            <Send size={16} className="mr-2" />
            {isSubmitting ? 'Submitting...' : 'Submit Rating'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RatingButton;
