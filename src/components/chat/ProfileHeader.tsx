import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useTheme, ThemeType } from '@/hooks/useTheme';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { supabase } from '@/integrations/supabase/client';
import profileImage from '@/assets/profile-vansh.png';
import InfoButton from './InfoButton';
import { LogIn, LogOut, Shield, Crown, Sparkles, Trash2, MoreVertical, Palette, Gamepad2, Monitor } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '@/components/ui/dropdown-menu';

interface ProfileHeaderProps {
  isNsfwMode: boolean;
  onToggleMode: () => void;
  onVoiceCall: () => void;
  onVideoCall: () => void;
  onClearChat: () => void;
  hasMessages: boolean;
}

interface SubscriptionStatus {
  isActive: boolean;
  isTrial: boolean;
  daysLeft: number;
  planName: string;
}

const ProfileHeader = ({ isNsfwMode, onToggleMode, onVoiceCall, onVideoCall, onClearChat, hasMessages }: ProfileHeaderProps) => {
  const { user, role, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const { sounds } = useSoundEffects();
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const isGamified = theme === 'gamified';

  useEffect(() => {
    if (user) {
      fetchSubscription();
    } else {
      setSubscription(null);
    }
  }, [user]);

  const fetchSubscription = async () => {
    if (!user) return;

    try {
      const { data } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .order('expires_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data) {
        const expiresAt = new Date(data.expires_at);
        const now = new Date();
        const daysLeft = Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        setSubscription({
          isActive: daysLeft > 0,
          isTrial: data.is_trial,
          daysLeft: Math.max(0, daysLeft),
          planName: data.plan_name
        });
      } else {
        setSubscription(null);
      }
    } catch (error) {
      console.error('Error fetching subscription:', error);
    }
  };

  const getSubscriptionBadge = () => {
    if (!subscription || !subscription.isActive) return null;

    if (subscription.isTrial) {
      return (
        <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-[8px] sm:text-[10px] px-1 sm:px-1.5 py-0 h-4 sm:h-5">
          <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-0.5" />
          <span className="hidden sm:inline">Trial • </span>
          {subscription.daysLeft}d
        </Badge>
      );
    }

    return (
      <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-[8px] sm:text-[10px] px-1 sm:px-1.5 py-0 h-4 sm:h-5">
        <Crown className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-0.5" />
        <span className="hidden sm:inline">Pro • </span>
        {subscription.daysLeft}d
      </Badge>
    );
  };

  const handleClearChat = () => {
    onClearChat();
    setShowClearDialog(false);
  };

  return (
    <>
      <div className={`flex items-center justify-between px-2 sm:px-4 py-2 sm:py-3 border-b border-chat-border bg-chat-header flex-shrink-0 w-full min-h-[52px] sm:min-h-[60px] ${isGamified ? 'gamified-header' : ''}`}>
        {/* Back button and profile */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          <button 
            onClick={() => sounds.buttonClick()}
            className={`text-chat-text hover:text-chat-text-secondary transition-colors flex-shrink-0 p-1 active:scale-95 ${isGamified ? 'gamified-button rounded-lg' : ''}`}
          >
            <svg width="18" height="18" className="sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          
          {/* Profile picture with online indicator - GAMIFIED AVATAR */}
          <div className={`relative flex-shrink-0 ${isGamified ? 'gamified-avatar-ring' : ''}`}>
            <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full p-0.5 ${
              isGamified 
                ? 'gamified-avatar' 
                : 'bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400'
            }`}>
              <img 
                src={profileImage} 
                alt="ig_vanshsingh" 
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div className={`absolute bottom-0 right-0 w-2 h-2 sm:w-3 sm:h-3 bg-green-500 rounded-full border-2 border-chat-header ${isGamified ? 'gamified-status' : ''}`} />
          </div>
          
          {/* Username and status */}
          <div className="flex flex-col min-w-0 max-w-[80px] sm:max-w-none">
            <div className="flex items-center gap-1">
              <span className={`font-semibold text-[11px] sm:text-sm truncate ${isGamified ? 'gamified-text' : 'text-chat-text'}`}>ig_vanshsingh</span>
              {getSubscriptionBadge()}
            </div>
            <span className="text-chat-text-secondary text-[9px] sm:text-xs">Active now</span>
          </div>
          
          {/* Info button - hidden on very small screens */}
          <div className="hidden xs:block">
            <InfoButton />
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-1 sm:gap-3 flex-shrink-0">
          {/* NSFW Toggle */}
          <button
            onClick={onToggleMode}
            className={`px-1.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium transition-all whitespace-nowrap active:scale-95 ${
              isNsfwMode 
                ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                : 'bg-chat-surface text-chat-text-secondary border border-chat-border'
            }`}
          >
            {isNsfwMode ? '🔥' : '😇'}
            <span className="hidden sm:inline ml-1">{isNsfwMode ? 'Savage' : 'Clean'}</span>
          </button>

          {/* Voice call button */}
          <button 
            onClick={onVoiceCall}
            className="text-chat-text hover:text-chat-accent transition-colors active:scale-95 p-1.5 sm:p-2 rounded-full hover:bg-chat-surface"
            aria-label="Voice Call"
          >
            <svg width="18" height="18" className="sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
          </button>
          
          {/* Video call button */}
          <button 
            onClick={onVideoCall}
            className="text-chat-text hover:text-chat-accent transition-colors active:scale-95 p-1.5 sm:p-2 rounded-full hover:bg-chat-surface"
            aria-label="Video Call"
          >
            <svg width="18" height="18" className="sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="23 7 16 12 23 17 23 7" />
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
            </svg>
          </button>

          {/* Three dots menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="text-chat-text hover:text-chat-text-secondary transition-colors active:scale-95 p-1.5 sm:p-2 rounded-full hover:bg-chat-surface"
                aria-label="More options"
              >
                <MoreVertical size={18} className="sm:w-5 sm:h-5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-chat-surface border-chat-border min-w-[160px]">
              {/* Theme Switcher */}
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className="flex items-center gap-2 cursor-pointer">
                  <Palette size={16} />
                  <span>Theme</span>
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="bg-chat-surface border-chat-border">
                  <DropdownMenuItem 
                    onClick={() => {
                      setTheme('default');
                      sounds.themeSwitch();
                    }}
                    className={`flex items-center gap-2 cursor-pointer ${theme === 'default' ? 'text-chat-accent' : ''}`}
                  >
                    <Monitor size={16} />
                    <span>Default</span>
                    {theme === 'default' && <span className="ml-auto">✓</span>}
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => {
                      setTheme('gamified');
                      sounds.themeSwitch();
                    }}
                    className={`flex items-center gap-2 cursor-pointer ${theme === 'gamified' ? 'text-cyan-400' : ''}`}
                  >
                    <Gamepad2 size={16} />
                    <span>Elite Gamified</span>
                    {theme === 'gamified' && <span className="ml-auto">✓</span>}
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator className="bg-chat-border" />

              {/* Admin option */}
              {role === 'admin' && (
                <>
                  <DropdownMenuItem asChild>
                    <Link 
                      to="/admin"
                      className="flex items-center gap-2 text-yellow-400 cursor-pointer"
                    >
                      <Shield size={16} />
                      <span>Admin Dashboard</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-chat-border" />
                </>
              )}
              
              {/* Clear Chat option */}
              {hasMessages && (
                <>
                  <DropdownMenuItem 
                    onClick={() => setShowClearDialog(true)}
                    className="flex items-center gap-2 text-red-400 cursor-pointer"
                  >
                    <Trash2 size={16} />
                    <span>Clear Chat</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-chat-border" />
                </>
              )}
              
              {/* Login/Logout option */}
              {user ? (
                <DropdownMenuItem 
                  onClick={() => signOut()}
                  className="flex items-center gap-2 text-red-400 cursor-pointer"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem asChild>
                  <Link 
                    to="/auth"
                    className="flex items-center gap-2 text-chat-accent cursor-pointer"
                  >
                    <LogIn size={16} />
                    <span>Login</span>
                  </Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          
          {/* Info button on mobile - shown only on very small screens */}
          <div className="xs:hidden">
            <InfoButton />
          </div>
        </div>
      </div>

      {/* Clear Chat Confirmation Dialog */}
      <AlertDialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <AlertDialogContent className="bg-chat-surface border-chat-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-chat-text">Clear Chat History?</AlertDialogTitle>
            <AlertDialogDescription className="text-chat-text-secondary">
              This will delete all your chat messages from this device. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-chat-bg border-chat-border text-chat-text hover:bg-chat-surface">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleClearChat}
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              Clear Chat
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default ProfileHeader;
