import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Rocket, Video, Globe, Mic, Users, Sparkles } from 'lucide-react';

interface ComingSoonPopupProps {
  isOpen: boolean;
  onClose: () => void;
  feature: {
    name: string;
    icon: React.ReactNode;
    description: string;
  } | null;
}

const ComingSoonPopup = ({ isOpen, onClose, feature }: ComingSoonPopupProps) => {
  const [showPaymentMessage, setShowPaymentMessage] = useState(false);

  const handlePayNow = () => {
    setShowPaymentMessage(true);
  };

  const handleClose = () => {
    setShowPaymentMessage(false);
    onClose();
  };

  if (!feature) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-chat-surface border-chat-border max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-chat-text">
            <div className="p-2 bg-chat-accent/20 rounded-lg text-chat-accent">
              {feature.icon}
            </div>
            {feature.name}
          </DialogTitle>
        </DialogHeader>

        {!showPaymentMessage ? (
          <div className="space-y-4">
            <p className="text-chat-text-secondary">
              {feature.description}
            </p>
            
            <div className="bg-gradient-to-br from-chat-accent/20 to-purple-600/20 rounded-xl p-4 border border-chat-accent/30">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="text-chat-accent" size={18} />
                <span className="text-xs bg-chat-accent/20 text-chat-accent px-2 py-1 rounded-full font-medium">
                  COMING SOON
                </span>
              </div>
              
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-2xl font-bold text-chat-accent">₹2,599</span>
                <span className="text-chat-text-secondary text-sm">/ month</span>
              </div>
              
              <ul className="space-y-2 mb-4 text-sm text-chat-text">
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Early access
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Priority support
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span> Exclusive features
                </li>
              </ul>
              
              <Button 
                onClick={handlePayNow}
                className="w-full bg-chat-accent hover:bg-chat-accent/90 font-semibold"
              >
                Pay Now 🚀
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 space-y-4">
            <div className="text-6xl">😎</div>
            <div className="space-y-2">
              <p className="text-chat-text font-medium text-lg">
                Arre bhai, kaam progress mein hai! 🔧
              </p>
              <p className="text-chat-text-secondary">
                Abhi paise bacha kar rakh 💰
              </p>
              <p className="text-chat-text-secondary">
                Jab launch ho jayega bata dunga Instagram par 📱
              </p>
              <p className="text-chat-accent font-medium mt-4">
                Tab tak chill maar aur reels dekh le! 🎬
              </p>
            </div>
            
            <Button 
              onClick={handleClose}
              variant="outline"
              className="mt-4 border-chat-border text-chat-text hover:bg-chat-border/50"
            >
              Theek hai bhai 👍
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export const comingSoonFeatures = [
  {
    id: 'video-call',
    name: 'Live Vansh Video Call',
    icon: <Video size={20} />,
    description: 'Real-time video call with AI Vansh character - live interaction, expressions, and conversations!',
    command: '/videocall'
  },
  {
    id: 'ai-video',
    name: 'AI Video Generation',
    icon: <Rocket size={20} />,
    description: 'Generate stunning AI videos with just a prompt - shorts, reels, tutorials, and more!',
    command: '/aivideo'
  },
  {
    id: 'website-builder',
    name: 'AI Website Builder',
    icon: <Globe size={20} />,
    description: 'Build complete websites with AI - just describe what you want and watch it come to life!',
    command: '/website'
  },
  {
    id: 'voice-clone',
    name: 'Voice Cloning & TTS',
    icon: <Mic size={20} />,
    description: 'Clone any voice and convert text to speech - create content in any voice you want!',
    command: '/voice'
  },
  {
    id: 'roles',
    name: 'Advanced Roles & Permissions',
    icon: <Users size={20} />,
    description: 'Team collaboration with custom roles - admin, moderator, creator, and more!',
    command: '/roles'
  }
];

export default ComingSoonPopup;
