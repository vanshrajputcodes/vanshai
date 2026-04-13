import { Button } from '@/components/ui/button';
import { Bot, MessageSquare } from 'lucide-react';

const ChatbotOfferCard = () => {
  const features = [
    'Custom chatbot setup',
    'Personality + reply system',
    'UI + backend guidance',
    'Deployment support'
  ];

  const handleWhatsAppClick = () => {
    const message = encodeURIComponent('Hey! I want to build my own chatbot 🤖');
    window.open(`https://wa.me/917705993928?text=${message}`, '_blank');
  };

  return (
    <div className="bg-gradient-to-br from-green-600/20 to-emerald-600/20 rounded-2xl p-5 border border-green-500/30 relative overflow-hidden">
      {/* Glow effect */}
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-green-500/20 rounded-full blur-3xl" />
      
      <div className="relative">
        <div className="flex items-center gap-2 mb-3">
          <Bot className="text-green-500" size={24} />
          <span className="text-xs bg-green-500/20 text-green-500 px-2 py-1 rounded-full font-medium">
            BUILD YOUR OWN
          </span>
        </div>
        
        <h3 className="text-lg font-bold text-chat-text mb-2">
          Want to build your own chatbot? 🤯
        </h3>
        
        <div className="flex items-baseline gap-2 mb-4">
          <span className="text-2xl font-bold text-green-500">Only ₹499</span>
        </div>
        
        <ul className="space-y-2 mb-4">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center gap-2 text-sm text-chat-text">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0" />
              {feature}
            </li>
          ))}
        </ul>
        
        <Button 
          onClick={handleWhatsAppClick}
          className="w-full bg-green-600 hover:bg-green-700 font-semibold"
        >
          <MessageSquare size={18} className="mr-2" />
          Contact on WhatsApp
        </Button>
        
        <p className="text-chat-text-secondary text-xs text-center mt-3 flex items-center justify-center gap-1">
          📲 WhatsApp: 7705993928
        </p>
      </div>
    </div>
  );
};

export default ChatbotOfferCard;
