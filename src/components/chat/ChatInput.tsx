import { useState, KeyboardEvent, useRef } from 'react';
import { X, Send } from 'lucide-react';
import VoiceRecorder from './VoiceRecorder';
import CommandMenu from './CommandMenu';
import ComingSoonPopup, { comingSoonFeatures } from './ComingSoonPopup';

interface ChatInputProps {
  onSend: (text: string) => void;
  onImageSend: (file: File, caption?: string) => void;
  disabled?: boolean;
}

const ChatInput = ({ onSend, onImageSend, disabled = false }: ChatInputProps) => {
  const [text, setText] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageCaption, setImageCaption] = useState('');
  const [showCommandMenu, setShowCommandMenu] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [selectedFeature, setSelectedFeature] = useState<typeof comingSoonFeatures[0] | null>(null);
  const [showComingSoonPopup, setShowComingSoonPopup] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    if (text.trim() && !disabled) {
      onSend(text);
      setText('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !showCommandMenu) {
      e.preventDefault();
      if (selectedImage) {
        handleImageSend();
      } else {
        handleSend();
      }
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setText(value);
    
    // Check for "/" command
    if (value.startsWith('/')) {
      setShowCommandMenu(true);
      setCommandQuery(value.slice(1));
    } else {
      setShowCommandMenu(false);
      setCommandQuery('');
    }
  };

  const handleSelectFeature = (feature: typeof comingSoonFeatures[0]) => {
    setSelectedFeature(feature);
    setShowComingSoonPopup(true);
    setShowCommandMenu(false);
    setText('');
    setCommandQuery('');
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedImage(file);
      setImagePreview(URL.createObjectURL(file));
      setImageCaption('');
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleImageSend = () => {
    if (selectedImage) {
      onImageSend(selectedImage, imageCaption);
      cancelImageSelection();
    }
  };

  const cancelImageSelection = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setSelectedImage(null);
    setImagePreview(null);
    setImageCaption('');
  };

  // Image preview with caption input
  if (selectedImage && imagePreview) {
    return (
      <div className="border-t border-chat-border bg-chat-header flex-shrink-0 w-full">
        {/* Image preview */}
        <div className="relative p-3">
          <div className="relative inline-block">
            <img 
              src={imagePreview} 
              alt="Preview" 
              className="max-h-48 max-w-full rounded-lg object-contain"
            />
            <button
              onClick={cancelImageSelection}
              className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 hover:bg-destructive/90 transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        </div>
        
        {/* Caption input */}
        <div className="flex items-center gap-2 px-3 pb-3">
          <input
            type="text"
            value={imageCaption}
            onChange={(e) => setImageCaption(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Add a caption or ask about this image..."
            autoFocus
            className="flex-1 bg-chat-surface text-chat-text placeholder:text-chat-text-secondary rounded-full px-4 py-2 text-sm border border-chat-border focus:outline-none focus:border-chat-text-secondary transition-colors"
            style={{ fontSize: '16px' }}
          />
          <button
            onClick={handleImageSend}
            disabled={disabled}
            className="bg-chat-accent text-white rounded-full p-2 hover:bg-chat-accent/90 transition-colors disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 sm:gap-3 px-2 sm:px-4 py-2 sm:py-3 border-t border-chat-border bg-chat-header flex-shrink-0 w-full min-h-[52px] sm:min-h-[60px]">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageSelect}
        className="hidden"
      />
      
      {/* Camera/Image button */}
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled}
        className="text-chat-text hover:text-chat-text-secondary transition-colors disabled:opacity-50 p-1"
      >
        <svg width="20" height="20" className="sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      </button>

      {/* Input field */}
      <div className="flex-1 relative min-w-0">
        <CommandMenu
          isOpen={showCommandMenu}
          onClose={() => {
            setShowCommandMenu(false);
            setCommandQuery('');
          }}
          onSelectFeature={handleSelectFeature}
          searchQuery={commandQuery}
        />
        <input
          type="text"
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          placeholder="Type / for commands..."
          disabled={disabled}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck="false"
          className="w-full bg-chat-surface text-chat-text placeholder:text-chat-text-secondary rounded-full px-3 sm:px-4 py-2 text-sm border border-chat-border focus:outline-none focus:border-chat-text-secondary transition-colors"
          style={{ fontSize: '16px' }}
        />
      </div>

      <ComingSoonPopup
        isOpen={showComingSoonPopup}
        onClose={() => setShowComingSoonPopup(false)}
        feature={selectedFeature}
      />

      {/* Send or media buttons */}
      {text.trim() ? (
        <button
          onClick={handleSend}
          disabled={disabled}
          className="text-chat-accent font-semibold text-sm hover:opacity-80 transition-opacity disabled:opacity-50 flex-shrink-0 px-2 py-1 active:scale-95"
        >
          Send
        </button>
      ) : (
        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          <VoiceRecorder 
            onTranscription={(transcribedText) => {
              setText(transcribedText);
            }} 
            disabled={disabled} 
          />
          <button className="text-chat-text hover:text-chat-text-secondary transition-colors p-1.5 active:scale-95">
            <svg width="20" height="20" className="sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z" />
              <path d="M8 14s1.5 2 4 2 4-2 4-2" />
              <line x1="9" y1="9" x2="9.01" y2="9" />
              <line x1="15" y1="9" x2="15.01" y2="9" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default ChatInput;
