import { useTheme } from '@/hooks/useTheme';

const TypingIndicator = () => {
  const { theme } = useTheme();
  const isGamified = theme === 'gamified';

  return (
    <div className={`flex justify-start mb-1 ${isGamified ? 'gamified-enter' : ''}`}>
      <div className={`px-4 py-3 rounded-3xl rounded-bl-md ${
        isGamified ? 'gamified-bubble-bot gamified-pulse' : 'bg-chat-bubble-bot'
      }`}>
        <div className={`flex gap-1 ${isGamified ? 'gamified-typing' : ''}`}>
          <span 
            className={`w-2 h-2 rounded-full animate-bounce ${
              isGamified ? 'bg-gradient-to-r from-cyan-400 to-purple-500' : 'bg-chat-text-secondary'
            }`} 
            style={{ animationDelay: '0ms' }} 
          />
          <span 
            className={`w-2 h-2 rounded-full animate-bounce ${
              isGamified ? 'bg-gradient-to-r from-purple-500 to-pink-500' : 'bg-chat-text-secondary'
            }`} 
            style={{ animationDelay: '150ms' }} 
          />
          <span 
            className={`w-2 h-2 rounded-full animate-bounce ${
              isGamified ? 'bg-gradient-to-r from-pink-500 to-cyan-400' : 'bg-chat-text-secondary'
            }`} 
            style={{ animationDelay: '300ms' }} 
          />
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;
