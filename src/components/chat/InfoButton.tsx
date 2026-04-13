import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import ChatbotOfferCard from './ChatbotOfferCard';

const InfoButton = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-chat-surface border border-chat-border flex items-center justify-center text-chat-text-secondary hover:text-chat-text hover:bg-chat-border transition-all flex-shrink-0">
          <span className="text-[10px] sm:text-xs font-bold">i</span>
        </button>
      </DialogTrigger>
      <DialogContent className="bg-chat-bg border-chat-border text-chat-text max-w-[90vw] sm:max-w-md mx-auto max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-chat-text flex items-center gap-2 text-sm sm:text-base">
            <span>ℹ️</span> Info & Offers
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {/* Disclaimer */}
          <div className="text-xs sm:text-sm">
            <p className="text-chat-text-secondary">
              This is an <span className="text-purple-400 font-medium">AI chatbot</span> made for fun purposes only by{' '}
              <span className="text-pink-400 font-semibold">Vansh Raj Singh</span>. 🤖 Not a real person!
            </p>
          </div>
          
          {/* Chatbot Offer */}
          <ChatbotOfferCard />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default InfoButton;
