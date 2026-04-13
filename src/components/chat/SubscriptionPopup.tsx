import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sparkles, Video, Image as ImageIcon, Gift, Check, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

interface SubscriptionPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const VALID_PROMO_CODE = 'PAPAJI2026';

const SubscriptionPopup = ({ isOpen, onClose }: SubscriptionPopupProps) => {
  const { user } = useAuth();
  const [promoCode, setPromoCode] = useState('');
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [isRedeemed, setIsRedeemed] = useState(false);

  const features = [
    {
      icon: ImageIcon,
      title: 'AI Image Generation',
      description: 'Generate stunning images with AI',
      status: 'Coming Soon'
    },
    {
      icon: Video,
      title: 'Sora AI Video Generation',
      description: 'Create amazing videos with Sora AI',
      status: 'Coming Soon'
    }
  ];

  const handleRedeemPromo = async () => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to redeem promo code",
        variant: "destructive"
      });
      return;
    }

    const trimmedCode = promoCode.trim().toUpperCase();
    
    if (trimmedCode.length === 0) {
      toast({
        title: "Enter Promo Code",
        description: "Please enter a valid promo code",
        variant: "destructive"
      });
      return;
    }

    if (trimmedCode.length > 20) {
      toast({
        title: "Invalid Code",
        description: "Promo code is too long",
        variant: "destructive"
      });
      return;
    }

    if (trimmedCode !== VALID_PROMO_CODE) {
      toast({
        title: "Invalid Promo Code",
        description: "This promo code is not valid",
        variant: "destructive"
      });
      return;
    }

    setIsRedeeming(true);

    try {
      // Check if user already has an active subscription
      const { data: existingSub } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .gte('expires_at', new Date().toISOString())
        .maybeSingle();

      if (existingSub) {
        toast({
          title: "Already Subscribed",
          description: "You already have an active subscription!",
          variant: "default"
        });
        setIsRedeeming(false);
        return;
      }

      // Create new subscription with 4-week trial
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 28); // 4 weeks

      const { error } = await supabase
        .from('subscriptions')
        .insert({
          user_id: user.id,
          plan_name: 'mentorship',
          price_inr: 49,
          status: 'active',
          started_at: new Date().toISOString(),
          expires_at: expiresAt.toISOString(),
          is_trial: true
        });

      if (error) throw error;

      setIsRedeemed(true);
      toast({
        title: "🎉 Promo Code Redeemed!",
        description: "You now have 4 weeks free mentorship access!",
      });

    } catch (error) {
      console.error('Error redeeming promo:', error);
      toast({
        title: "Error",
        description: "Failed to redeem promo code. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsRedeeming(false);
    }
  };

  const handleClose = () => {
    setPromoCode('');
    setIsRedeemed(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md bg-chat-bg border-chat-accent/30">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-chat-text">
            <Sparkles className="h-5 w-5 text-chat-accent" />
            Premium Features
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {/* Promo Code Section */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30">
            <div className="flex items-center gap-2 mb-3">
              <Gift className="h-5 w-5 text-green-500" />
              <h3 className="font-semibold text-chat-text">Have a Promo Code?</h3>
            </div>
            
            {isRedeemed ? (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/20">
                <Check className="h-5 w-5 text-green-500" />
                <span className="text-green-500 font-medium">4 weeks free access activated!</span>
              </div>
            ) : (
              <div className="flex gap-2">
                <Input
                  placeholder="Enter promo code"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.slice(0, 20))}
                  className="flex-1 bg-chat-user/20 border-chat-accent/30 text-chat-text uppercase"
                  disabled={isRedeeming}
                  maxLength={20}
                />
                <Button 
                  onClick={handleRedeemPromo}
                  disabled={isRedeeming || !promoCode.trim()}
                  className="bg-green-500 hover:bg-green-600 text-white"
                >
                  {isRedeeming ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Redeem'
                  )}
                </Button>
              </div>
            )}
            
            <p className="text-xs text-chat-text-secondary mt-2">
              Get 4 weeks free mentorship with a valid promo code 🎁
            </p>
          </div>

          {/* Features List */}
          {features.map((feature, index) => (
            <div 
              key={index}
              className="flex items-start gap-4 p-4 rounded-xl bg-chat-user/10 border border-chat-accent/20"
            >
              <div className="p-2 rounded-lg bg-chat-accent/20">
                <feature.icon className="h-6 w-6 text-chat-accent" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-chat-text">{feature.title}</h3>
                  <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-500 text-xs">
                    {feature.status}
                  </Badge>
                </div>
                <p className="text-sm text-chat-text-secondary">{feature.description}</p>
              </div>
            </div>
          ))}
          
          <div className="text-center pt-4">
            <p className="text-chat-text-secondary text-sm">
              Stay tuned! These features are under development 🚀
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SubscriptionPopup;
