import { useRef, useEffect, useState } from 'react';
import { useChatbot } from '@/hooks/useChatbot';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import ProfileHeader from './ProfileHeader';
import ChatMessage from './ChatMessage';
import TypingIndicator from './TypingIndicator';
import ChatInput from './ChatInput';
import CallingOverlay from './CallingOverlay';
import SuggestedQuestions from './SuggestedQuestions';
import MentorshipCard from './MentorshipCard';
import RatingButton from './RatingButton';
import SubscriptionPopup from './SubscriptionPopup';

const ChatContainer = () => {
  const { 
    messages, 
    isTyping, 
    isNsfwMode, 
    isCallActive,
    callType,
    showSubscriptionPopup,
    setShowSubscriptionPopup,
    sendMessage,
    sendImage,
    sendVoice, 
    startCall,
    endCall,
    toggleNsfwMode,
    clearChat
  } = useChatbot();
  const { user, role } = useAuth();
  const { theme } = useTheme();
  const { sounds, preloadSounds } = useSoundEffects();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isGamified = theme === 'gamified';
  const [newMessageIds, setNewMessageIds] = useState<Set<string>>(new Set());
  const prevMessagesLengthRef = useRef(messages.length);

  // Track new messages for animations
  useEffect(() => {
    if (messages.length > prevMessagesLengthRef.current) {
      const newMessages = messages.slice(prevMessagesLengthRef.current);
      const newIds = new Set(newMessages.map(m => m.id));
      setNewMessageIds(prev => new Set([...prev, ...newIds]));
      
      // Play sound for new messages
      if (isGamified && newMessages.length > 0) {
        const lastMessage = newMessages[newMessages.length - 1];
        if (lastMessage.isUser) {
          sounds.messageSent();
        } else {
          sounds.messageReceived();
        }
      }
      
      // Clear new message status after animation completes
      setTimeout(() => {
        setNewMessageIds(prev => {
          const updated = new Set(prev);
          newIds.forEach(id => updated.delete(id));
          return updated;
        });
      }, 2000);
    }
    prevMessagesLengthRef.current = messages.length;
  }, [messages, isGamified, sounds]);

  // Preload sounds when gamified theme is active
  useEffect(() => {
    if (isGamified) {
      preloadSounds();
    }
  }, [isGamified, preloadSounds]);

  const handleSuggestedQuestion = (question: string) => {
    sendMessage(question);
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <div className={`flex flex-col h-[100dvh] h-screen w-full max-w-lg mx-auto bg-chat-bg overflow-hidden ${isGamified ? 'gamified-particles gamified-grid' : ''}`}>
      {/* Calling Overlay */}
      <CallingOverlay 
        isVisible={isCallActive} 
        callType={callType} 
        onCallEnd={endCall} 
      />

      {/* Header - fixed height */}
      <ProfileHeader 
        isNsfwMode={isNsfwMode} 
        onToggleMode={toggleNsfwMode}
        onVoiceCall={() => startCall('voice')}
        onVideoCall={() => startCall('video')}
        onClearChat={clearChat}
        hasMessages={messages.length > 0}
      />

      {/* Messages area - flex grow to fill available space */}
      <div className={`flex-1 overflow-y-auto px-2 sm:px-4 py-2 sm:py-4 space-y-1 overscroll-contain min-h-0 ${isGamified ? 'relative' : ''}`}>
        {messages.length === 0 && (
          <div className="flex flex-col h-full px-2">
            <div className={`flex flex-col items-center justify-center text-center py-4 ${isGamified ? 'gamified-enter' : ''}`}>
              <div className={`text-xs sm:text-sm mb-2 ${isGamified ? 'text-cyan-400/60' : 'text-chat-text-secondary'}`}>
                Start a conversation with
              </div>
              <div className={`font-semibold text-sm sm:text-base ${isGamified ? 'gamified-text' : 'text-chat-text'}`}>ig_vanshsingh</div>
              <div className={`text-[10px] sm:text-xs mt-1 ${isGamified ? 'text-purple-400/60' : 'text-chat-text-secondary'}`}>
                {isNsfwMode ? '🔥 Savage mode ON' : '😇 Clean mode ON'}
              </div>
            </div>
            
            {/* Suggested Questions - Always show */}
            <SuggestedQuestions onSelectQuestion={handleSuggestedQuestion} />
            
            {/* Premium Cards - Show for free users or when not logged in */}
            {(!user || role === 'free') && (
              <div className="space-y-4 mt-4">
                <MentorshipCard />
              </div>
            )}
            
            {/* Rating Button */}
            <div className="flex justify-center mt-4">
              <div className={`flex items-center gap-2 text-xs ${isGamified ? 'text-cyan-400/50' : 'text-chat-text-secondary'}`}>
                <span>Rate this chat</span>
                <RatingButton />
              </div>
            </div>
          </div>
        )}

        {messages.map((message, index) => (
          <ChatMessage
            key={message.id}
            message={message}
            showTimestamp={
              index === messages.length - 1 ||
              messages[index + 1]?.isUser !== message.isUser
            }
            isNew={newMessageIds.has(message.id)}
          />
        ))}

        {isTyping && <TypingIndicator />}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area - fixed height */}
      <ChatInput 
        onSend={sendMessage} 
        onImageSend={sendImage}
        disabled={isTyping} 
      />

      {/* Subscription Popup for Pro Features */}
      <SubscriptionPopup 
        isOpen={showSubscriptionPopup} 
        onClose={() => setShowSubscriptionPopup(false)} 
      />
    </div>
  );
};

export default ChatContainer;
