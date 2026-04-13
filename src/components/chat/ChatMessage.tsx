import { Message } from '@/hooks/useChatbot';
import { format } from 'date-fns';
import { useRef, useState } from 'react';
import { useTheme } from '@/hooks/useTheme';
import BlurText from '@/components/animations/BlurText';
import SplitText from '@/components/animations/SplitText';

interface ChatMessageProps {
  message: Message;
  showTimestamp?: boolean;
  isNew?: boolean;
}

const ChatMessage = ({ message, showTimestamp = false, isNew = false }: ChatMessageProps) => {
  const { text, isUser, timestamp, status, type, callType, imageUrl, audioUrl, imageCaption, generatedImageUrl } = message;
  const audioRef = useRef<HTMLAudioElement>(null);
  const { theme } = useTheme();
  const isGamified = theme === 'gamified';
  const [animationComplete, setAnimationComplete] = useState(false);

  // Missed call message styling
  if (type === 'missed_call') {
    return (
      <div className={`flex justify-center my-3 ${isGamified ? 'gamified-enter' : ''}`}>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${isGamified ? 'gamified-card' : 'bg-chat-surface/50'}`}>
          {callType === 'voice' ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-red-400">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-red-400">
              <polygon points="23 7 16 12 23 17 23 7" />
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
            </svg>
          )}
          <span className="text-red-400 text-xs font-medium">
            {callType === 'voice' ? 'Missed voice call' : 'Missed video call'}
          </span>
          <span className="text-chat-text-secondary text-xs">
            {format(timestamp, 'HH:mm')}
          </span>
        </div>
      </div>
    );
  }

  // Image message
  if (type === 'image' && imageUrl) {
    return (
      <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-1 ${isGamified ? 'gamified-enter' : ''}`}>
        <div className="max-w-[80%] xs:max-w-[75%] flex flex-col">
          <div
            className={`rounded-2xl overflow-hidden ${
              isUser 
                ? `rounded-br-md ${isGamified ? 'gamified-bubble-user' : 'bg-chat-bubble-user'}` 
                : `rounded-bl-md ${isGamified ? 'gamified-bubble-bot' : 'bg-chat-bubble-bot'}`
            }`}
          >
            <img 
              src={imageUrl} 
              alt="Sent image" 
              className="max-w-full h-auto max-h-48 sm:max-h-64 object-cover"
            />
            {imageCaption && (
              <p className={`px-3 py-2 text-[13px] sm:text-sm ${
                isUser ? 'text-white' : 'text-chat-text'
              }`}>
                {imageCaption}
              </p>
            )}
          </div>

          {isUser && (
            <div className="flex items-center justify-end gap-1 mt-0.5 px-1">
              {showTimestamp && (
                <span className="text-[10px] text-chat-text-secondary">
                  {format(timestamp, 'HH:mm')}
                </span>
              )}
              <span className="text-[10px] text-chat-text-secondary">
                {status === 'seen' && 'Seen'}
                {status === 'delivered' && 'Delivered'}
                {status === 'sent' && 'Sent'}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Voice message
  if (type === 'voice' && audioUrl) {
    return (
      <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-1 ${isGamified ? 'gamified-enter' : ''}`}>
        <div className="max-w-[80%] xs:max-w-[75%] flex flex-col">
          <div
            className={`px-3 sm:px-4 py-2 sm:py-3 rounded-3xl ${
              isUser
                ? `rounded-br-md ${isGamified ? 'gamified-bubble-user text-white' : 'bg-chat-bubble-user text-white'}`
                : `rounded-bl-md ${isGamified ? 'gamified-bubble-bot text-chat-text' : 'bg-chat-bubble-bot text-chat-text'}`
            }`}
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <button 
                onClick={() => audioRef.current?.play()}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-colors flex-shrink-0 ${
                  isGamified ? 'bg-white/20 hover:bg-white/30 gamified-pulse' : 'bg-white/20 hover:bg-white/30'
                }`}
              >
                <svg width="14" height="14" className="sm:w-4 sm:h-4" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              </button>
              <div className="flex-1 min-w-0">
                <div className={`flex gap-0.5 ${isGamified ? 'gamified-sound-wave' : ''}`}>
                  {[...Array(16)].map((_, i) => (
                    <span 
                      key={i} 
                      className="w-0.5 sm:w-1 bg-current opacity-60 rounded-full"
                      style={{ 
                        height: `${Math.random() * 12 + 4}px`,
                        animationDelay: isGamified ? `${i * 0.05}s` : undefined
                      }}
                    />
                  ))}
                </div>
              </div>
              <span className="text-[10px] sm:text-xs opacity-70 flex-shrink-0">🎤</span>
            </div>
            <audio ref={audioRef} src={audioUrl} className="hidden" />
          </div>

          {isUser && (
            <div className="flex items-center justify-end gap-1 mt-0.5 px-1">
              {showTimestamp && (
                <span className="text-[10px] text-chat-text-secondary">
                  {format(timestamp, 'HH:mm')}
                </span>
              )}
              <span className="text-[10px] text-chat-text-secondary">
                {status === 'seen' && 'Seen'}
                {status === 'delivered' && 'Delivered'}
                {status === 'sent' && 'Sent'}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Generated image message (AI-created images)
  if (type === 'generated_image' && generatedImageUrl) {
    return (
      <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-1 ${isGamified ? 'gamified-enter' : ''}`}>
        <div className="max-w-[85%] xs:max-w-[80%] sm:max-w-[75%] flex flex-col">
          {/* Text response */}
          {text && (
            <div
              className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-3xl text-[13px] sm:text-sm leading-relaxed break-words mb-2 ${
                isUser
                  ? `rounded-br-md ${isGamified ? 'gamified-bubble-user text-white' : 'bg-chat-bubble-user text-white'}`
                  : `rounded-bl-md ${isGamified ? 'gamified-bubble-bot text-chat-text' : 'bg-chat-bubble-bot text-chat-text'}`
              }`}
            >
              {isGamified && !isUser && isNew ? (
                <BlurText 
                  text={text} 
                  delay={40} 
                  animateBy="words" 
                  direction="top"
                  onAnimationComplete={() => setAnimationComplete(true)}
                />
              ) : (
                text
              )}
            </div>
          )}
          
          {/* Generated Image */}
          <div
            className={`rounded-2xl overflow-hidden ${
              isUser 
                ? `rounded-br-md ${isGamified ? 'gamified-bubble-user' : 'bg-chat-bubble-user'}` 
                : `rounded-bl-md ${isGamified ? 'gamified-bubble-bot gamified-glow' : 'bg-chat-bubble-bot'}`
            }`}
          >
            <div className="relative">
              <img 
                src={generatedImageUrl} 
                alt="AI Generated" 
                className="max-w-full h-auto max-h-64 sm:max-h-80 object-cover"
              />
              <div className={`absolute top-2 left-2 text-white text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 ${
                isGamified ? 'gamified-badge' : 'bg-black/50'
              }`}>
                <span>✨</span>
                <span>AI Generated</span>
              </div>
            </div>
          </div>

          {/* Timestamp for bot messages */}
          {!isUser && showTimestamp && (
            <span className="text-[10px] text-chat-text-secondary mt-0.5 px-1">
              {format(timestamp, 'HH:mm')}
            </span>
          )}
        </div>
      </div>
    );
  }

  // Regular text message with animations
  const renderTextContent = () => {
    if (!isGamified || !isNew) {
      return text;
    }

    // User messages use SplitText (chars flying in)
    if (isUser) {
      return (
        <SplitText
          text={text}
          delay={25}
          duration={0.4}
          ease="power3.out"
          splitType="chars"
          from={{ opacity: 0, y: 20 }}
          to={{ opacity: 1, y: 0 }}
          onLetterAnimationComplete={() => setAnimationComplete(true)}
        />
      );
    }

    // Bot messages use BlurText (words fading in with blur)
    return (
      <BlurText 
        text={text} 
        delay={60} 
        animateBy="words" 
        direction="top"
        onAnimationComplete={() => setAnimationComplete(true)}
      />
    );
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-1`}>
      <div className="max-w-[85%] xs:max-w-[80%] sm:max-w-[75%] flex flex-col">
        {/* Message bubble */}
        <div
          className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-3xl text-[13px] sm:text-sm leading-relaxed break-words whitespace-pre-wrap transition-all duration-300 ${
            isUser
              ? `rounded-br-md ${isGamified ? 'gamified-bubble-user hover:scale-[1.02] hover:shadow-[0_8px_30px_hsl(185_100%_50%/0.4)]' : 'bg-chat-bubble-user text-white'}`
              : `rounded-bl-md ${isGamified ? 'gamified-bubble-bot hover:scale-[1.02] hover:shadow-[0_8px_25px_hsl(300_100%_60%/0.2)]' : 'bg-chat-bubble-bot text-chat-text'}`
          } ${isGamified ? 'text-white' : ''}`}
        >
          {renderTextContent()}
        </div>

        {/* Status and timestamp for user messages */}
        {isUser && (
          <div className="flex items-center justify-end gap-1 mt-0.5 px-1">
            {showTimestamp && (
              <span className={`text-[10px] ${isGamified ? 'gamified-text' : 'text-chat-text-secondary'}`}>
                {format(timestamp, 'HH:mm')}
              </span>
            )}
            <span className={`text-[10px] ${isGamified ? 'text-cyan-400/70' : 'text-chat-text-secondary'}`}>
              {status === 'seen' && 'Seen'}
              {status === 'delivered' && 'Delivered'}
              {status === 'sent' && 'Sent'}
            </span>
          </div>
        )}

        {/* Timestamp for bot messages */}
        {!isUser && showTimestamp && (
          <span className={`text-[10px] mt-0.5 px-1 ${isGamified ? 'gamified-text' : 'text-chat-text-secondary'}`}>
            {format(timestamp, 'HH:mm')}
          </span>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
