import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Rocket, Check } from 'lucide-react';
import SubscriptionPopup from './SubscriptionPopup';

interface MentorshipCardProps {
  onUpgrade?: () => void;
}

const MentorshipCard = ({ onUpgrade }: MentorshipCardProps) => {
  const [showPopup, setShowPopup] = useState(false);

  const features = [
    'Personal guidance',
    'Tech + AI + startup advice',
    'Direct chat access',
    'No fake motivation, only real talk'
  ];

  const handleUpgrade = () => {
    setShowPopup(true);
    onUpgrade?.();
  };

  return (
    <>
      <div className="bg-gradient-to-br from-chat-accent/20 to-purple-600/20 rounded-2xl p-5 border border-chat-accent/30 relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-chat-accent/20 rounded-full blur-3xl" />
        
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Rocket className="text-chat-accent" size={24} />
            <span className="text-xs bg-chat-accent/20 text-chat-accent px-2 py-1 rounded-full font-medium">
              PREMIUM
            </span>
          </div>
          
          <h3 className="text-lg font-bold text-chat-text mb-2">
            Hire Me as Your Personal Mentor 🚀
          </h3>
          
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-chat-text-secondary line-through text-sm">₹99 / week</span>
            <span className="text-2xl font-bold text-chat-accent">₹49</span>
            <span className="text-chat-text-secondary text-sm">/ week only 😏🔥</span>
          </div>
          
          <ul className="space-y-2 mb-4">
            {features.map((feature, index) => (
              <li key={index} className="flex items-center gap-2 text-sm text-chat-text">
                <Check size={16} className="text-green-500 flex-shrink-0" />
                {feature}
              </li>
            ))}
          </ul>
          
          <Button 
            onClick={handleUpgrade}
            className="w-full bg-chat-accent hover:bg-chat-accent/90 font-semibold"
          >
            Upgrade Now
          </Button>
          
          <p className="text-chat-text-secondary text-xs text-center mt-3">
            Limited time offer ⏳
          </p>
        </div>
      </div>
      
      <SubscriptionPopup isOpen={showPopup} onClose={() => setShowPopup(false)} />
    </>
  );
};

export default MentorshipCard;
