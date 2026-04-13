import { useState, useEffect, useRef } from 'react';
import { Video, Rocket, Globe, Mic, Users, Sparkles } from 'lucide-react';
import { comingSoonFeatures } from './ComingSoonPopup';

interface CommandMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFeature: (feature: typeof comingSoonFeatures[0]) => void;
  searchQuery: string;
}

const CommandMenu = ({ isOpen, onClose, onSelectFeature, searchQuery }: CommandMenuProps) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filteredFeatures = comingSoonFeatures.filter(feature => 
    feature.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    feature.command.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % filteredFeatures.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + filteredFeatures.length) % filteredFeatures.length);
      } else if (e.key === 'Enter' && filteredFeatures.length > 0) {
        e.preventDefault();
        onSelectFeature(filteredFeatures[selectedIndex]);
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filteredFeatures, onSelectFeature, onClose]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen || filteredFeatures.length === 0) return null;

  const getIcon = (iconId: string) => {
    switch (iconId) {
      case 'video-call': return <Video size={18} />;
      case 'ai-video': return <Rocket size={18} />;
      case 'website-builder': return <Globe size={18} />;
      case 'voice-clone': return <Mic size={18} />;
      case 'roles': return <Users size={18} />;
      default: return <Sparkles size={18} />;
    }
  };

  return (
    <div 
      ref={menuRef}
      className="absolute bottom-full left-0 right-0 mb-2 bg-chat-surface border border-chat-border rounded-xl shadow-xl overflow-hidden z-50 animate-in slide-in-from-bottom-2 duration-200"
    >
      <div className="p-2 border-b border-chat-border">
        <div className="flex items-center gap-2 px-2 text-chat-text-secondary text-xs">
          <Sparkles size={12} className="text-chat-accent" />
          Coming Soon Features
        </div>
      </div>
      
      <div className="max-h-64 overflow-y-auto">
        {filteredFeatures.map((feature, index) => (
          <button
            key={feature.id}
            onClick={() => onSelectFeature(feature)}
            className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
              index === selectedIndex 
                ? 'bg-chat-accent/20 text-chat-text' 
                : 'text-chat-text-secondary hover:bg-chat-border/50'
            }`}
          >
            <div className={`p-1.5 rounded-lg ${
              index === selectedIndex ? 'bg-chat-accent/30 text-chat-accent' : 'bg-chat-border text-chat-text-secondary'
            }`}>
              {getIcon(feature.id)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate">{feature.name}</div>
              <div className="text-xs opacity-60 truncate">{feature.command}</div>
            </div>
            <span className="text-xs bg-chat-accent/20 text-chat-accent px-2 py-0.5 rounded-full">
              Soon
            </span>
          </button>
        ))}
      </div>
      
      <div className="p-2 border-t border-chat-border bg-chat-background/50">
        <div className="flex items-center justify-between text-xs text-chat-text-secondary px-2">
          <span>↑↓ Navigate</span>
          <span>↵ Select</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
};

export default CommandMenu;
