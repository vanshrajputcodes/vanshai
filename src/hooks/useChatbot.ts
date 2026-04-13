import { useState, useCallback, useRef, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  status: 'sent' | 'delivered' | 'seen';
  type?: 'text' | 'missed_call' | 'image' | 'voice' | 'generated_image';
  callType?: 'voice' | 'video';
  imageUrl?: string;
  audioUrl?: string;
  imageCaption?: string;
  generatedImageUrl?: string;
}

interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface StoredMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: string;
  status: 'sent' | 'delivered' | 'seen';
  type?: 'text' | 'missed_call' | 'image' | 'voice' | 'generated_image';
  callType?: 'voice' | 'video';
  imageUrl?: string;
  audioUrl?: string;
  imageCaption?: string;
  generatedImageUrl?: string;
}

const busyMessages = [
  "Yrr abhi thoda busy hu, ruk kr kr krta hu 😅",
  "Bhai abhi nahi yaar, thodi der baad call karta hu 📞",
  "Sorry yaar, meeting mein hu, baad mein baat karte hain 😔",
  "Arre abhi possible nahi hai, message kar kya scene hai 💀",
  "Bhai abhi call nahi ho payegi, thoda wait kar 😏",
  "Yaar abhi bahar hu, call nahi utha paunga, text kar 📱",
  "Sorry bro, abhi occupied hu, later pakka baat karte hain 🙏",
  "Arre yaar galat time pe call kiya, abhi busy hu thoda 😅",
];

const getRandomBusyMessage = (): string => {
  return busyMessages[Math.floor(Math.random() * busyMessages.length)];
};

// Generate a cryptographically secure session ID for anonymous users
const getSessionId = (): string => {
  let sessionId = localStorage.getItem('chat_session_id');
  if (!sessionId) {
    // Use crypto.randomUUID() for cryptographically secure, unpredictable session IDs
    sessionId = crypto.randomUUID();
    localStorage.setItem('chat_session_id', sessionId);
  }
  return sessionId;
};

// Local storage keys
const LOCAL_MESSAGES_KEY = 'chat_messages_local';
const LOCAL_HISTORY_KEY = 'chat_conversation_history';

// Save messages to localStorage
const saveMessagesToLocal = (messages: Message[]) => {
  try {
    const storedMessages: StoredMessage[] = messages.map(msg => ({
      ...msg,
      timestamp: msg.timestamp.toISOString()
    }));
    localStorage.setItem(LOCAL_MESSAGES_KEY, JSON.stringify(storedMessages));
  } catch (error) {
    console.error('Error saving messages to localStorage:', error);
  }
};

// Load messages from localStorage
const loadMessagesFromLocal = (): Message[] => {
  try {
    const stored = localStorage.getItem(LOCAL_MESSAGES_KEY);
    if (stored) {
      const parsed: StoredMessage[] = JSON.parse(stored);
      return parsed.map(msg => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }));
    }
  } catch (error) {
    console.error('Error loading messages from localStorage:', error);
  }
  return [];
};

// Save conversation history to localStorage
const saveHistoryToLocal = (history: ConversationMessage[]) => {
  try {
    localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Error saving history to localStorage:', error);
  }
};

// Load conversation history from localStorage
const loadHistoryFromLocal = (): ConversationMessage[] => {
  try {
    const stored = localStorage.getItem(LOCAL_HISTORY_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading history from localStorage:', error);
  }
  return [];
};

export const useChatbot = () => {
  const [messages, setMessages] = useState<Message[]>(() => loadMessagesFromLocal());
  const [isTyping, setIsTyping] = useState(false);
  const [isNsfwMode, setIsNsfwMode] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [callType, setCallType] = useState<'voice' | 'video'>('voice');
  const [showSubscriptionPopup, setShowSubscriptionPopup] = useState(false);
  const conversationHistoryRef = useRef<ConversationMessage[]>(loadHistoryFromLocal());
  const sessionIdRef = useRef<string>(getSessionId());

  // Save messages to localStorage whenever they change
  useEffect(() => {
    saveMessagesToLocal(messages);
  }, [messages]);

  // Save conversation history whenever it changes
  const updateConversationHistory = (newHistory: ConversationMessage[]) => {
    conversationHistoryRef.current = newHistory;
    saveHistoryToLocal(newHistory);
  };

  // Save message to database
  const saveMessageToDb = async (content: string, isUser: boolean, messageType: string = 'text') => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      await supabase.from('messages').insert({
        user_id: user?.id || null,
        session_id: sessionIdRef.current,
        content,
        is_user: isUser,
        message_type: messageType
      });
    } catch (error) {
      console.error('Error saving message:', error);
    }
  };

  // Image generation keywords to check on client side
  const imageGenKeywords = [
    'generate image', 'create image', 'make image', 'draw', 'bana de image',
    'image bana', 'picture bana', 'photo bana', 'create picture', 'generate photo',
    'ek image bana', 'mujhe ek image', 'create a', 'generate a', 'make a picture',
    'draw me', 'mujhe bana ke de', 'design kar', 'illustration bana'
  ];

  const needsImageGeneration = (message: string): boolean => {
    const lowerMessage = message.toLowerCase();
    return imageGenKeywords.some(keyword => lowerMessage.includes(keyword));
  };

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return;

    // Check if user wants image generation (Pro feature)
    const wantsImage = needsImageGeneration(text);
    
    if (wantsImage) {
      // Check if user is authenticated
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        // Not authenticated - show subscription popup
        const userMessage: Message = {
          id: `user-${Date.now()}`,
          text: text.trim(),
          isUser: true,
          timestamp: new Date(),
          status: 'seen',
          type: 'text',
        };
        setMessages(prev => [...prev, userMessage]);
        
        setTimeout(() => {
          const proMessage: Message = {
            id: `bot-${Date.now()}`,
            text: "Arre bhai! Image generation Pro feature hai 🎨✨ Login kar pehle, phir tere liye koi bhi image bana dunga! 😏🔥",
            isUser: false,
            timestamp: new Date(),
            status: 'sent',
            type: 'text',
          };
          setMessages(prev => [...prev, proMessage]);
          // Show subscription popup
          setShowSubscriptionPopup(true);
        }, 500);
        
        return;
      }
    }

    // Add user message
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      text: text.trim(),
      isUser: true,
      timestamp: new Date(),
      status: 'sent',
      type: 'text',
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);
    
    // Save user message to database
    saveMessageToDb(text.trim(), true, 'text');

    // Update user message status to delivered
    setTimeout(() => {
      setMessages(prev => 
        prev.map(msg => 
          msg.id === userMessage.id ? { ...msg, status: 'delivered' } : msg
        )
      );
    }, 500);

    try {
      // Get current user for admin training feature
      const { data: { user } } = await supabase.auth.getUser();
      
      // Call AI edge function
      const { data, error } = await supabase.functions.invoke('desi-chat', {
        body: { 
          message: text.trim(),
          conversationHistory: conversationHistoryRef.current,
          isNsfwMode,
          userId: user?.id || null
        }
      });

      // Update user message status to seen
      setMessages(prev => 
        prev.map(msg => 
          msg.id === userMessage.id ? { ...msg, status: 'seen' } : msg
        )
      );

      if (error) {
        console.error('Edge function error:', error);
        throw error;
      }

      const reply = data?.reply || "Arre yaar, network issue hai. Dubara try kar 😅";
      const generatedImage = data?.generatedImage;

      // Update conversation history
      const newHistory: ConversationMessage[] = [
        ...conversationHistoryRef.current,
        { role: 'user' as const, content: text.trim() },
        { role: 'assistant' as const, content: reply }
      ].slice(-10); // Keep last 10 messages for context
      updateConversationHistory(newHistory);

      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        text: reply,
        isUser: false,
        timestamp: new Date(),
        status: 'sent',
        type: generatedImage ? 'generated_image' : 'text',
        generatedImageUrl: generatedImage || undefined,
      };

      setIsTyping(false);
      setMessages(prev => [...prev, botMessage]);
      
      // Save bot message to database
      saveMessageToDb(reply, false, generatedImage ? 'generated_image' : 'text');

    } catch (error) {
      console.error('Error getting AI response:', error);
      setIsTyping(false);
      
      // Fallback message
      const fallbackMessage: Message = {
        id: `bot-${Date.now()}`,
        text: "Yaar server thoda busy hai, ek minute ruk 😅",
        isUser: false,
        timestamp: new Date(),
        status: 'sent',
        type: 'text',
      };
      setMessages(prev => [...prev, fallbackMessage]);
    }
  }, [isNsfwMode]);

  const sendImage = useCallback(async (file: File, caption?: string) => {
    // Create local URL for preview
    const imageUrl = URL.createObjectURL(file);
    
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      text: caption?.trim() || '📷 Photo',
      isUser: true,
      timestamp: new Date(),
      status: 'sent',
      type: 'image',
      imageUrl,
      imageCaption: caption?.trim() || undefined,
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    // Update status
    setTimeout(() => {
      setMessages(prev => 
        prev.map(msg => 
          msg.id === userMessage.id ? { ...msg, status: 'seen' } : msg
        )
      );
    }, 500);

    // Convert image to base64 for AI analysis
    try {
      const reader = new FileReader();
      const imageBase64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      // Use caption as prompt if provided, otherwise ask about the image
      const imagePrompt = caption?.trim() 
        ? caption.trim()
        : "इस image को देख और बता क्या है इसमें?";

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data, error } = await supabase.functions.invoke('desi-chat', {
        body: { 
          message: imagePrompt,
          conversationHistory: conversationHistoryRef.current,
          isNsfwMode,
          imageBase64,
          userId: user?.id || null
        }
      });

      if (error) throw error;

      const reply = data?.reply || "अरे nice photo भाई! 📸🔥";

      // Update conversation history
      const newHistory: ConversationMessage[] = [
        ...conversationHistoryRef.current,
        { role: 'user' as const, content: caption?.trim() ? `[Image: ${caption.trim()}]` : '[Image भेजी]' },
        { role: 'assistant' as const, content: reply }
      ].slice(-10);
      updateConversationHistory(newHistory);

      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        text: reply,
        isUser: false,
        timestamp: new Date(),
        status: 'sent',
        type: 'text',
      };

      setIsTyping(false);
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error:', error);
      setIsTyping(false);
      
      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        text: "अरे यार image load नहीं हो पाई, दुबारा भेज 😅",
        isUser: false,
        timestamp: new Date(),
        status: 'sent',
        type: 'text',
      };
      setMessages(prev => [...prev, botMessage]);
    }
  }, [isNsfwMode]);

  const sendVoice = useCallback(async (audioBlob: Blob) => {
    const audioUrl = URL.createObjectURL(audioBlob);
    
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      text: '🎤 Voice message',
      isUser: true,
      timestamp: new Date(),
      status: 'sent',
      type: 'voice',
      audioUrl,
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    // Update status
    setTimeout(() => {
      setMessages(prev => 
        prev.map(msg => 
          msg.id === userMessage.id ? { ...msg, status: 'seen' } : msg
        )
      );
    }, 500);

    // Get AI response
    try {
      const { data, error } = await supabase.functions.invoke('desi-chat', {
        body: { 
          message: "User ne ek voice message bheja hai. Reply in your desi style as if you listened to their voice note.",
          conversationHistory: conversationHistoryRef.current,
          isNsfwMode
        }
      });

      if (error) throw error;

      const reply = data?.reply || "Suna yaar! Samajh gaya 🎧";

      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        text: reply,
        isUser: false,
        timestamp: new Date(),
        status: 'sent',
        type: 'text',
      };

      setIsTyping(false);
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error:', error);
      setIsTyping(false);
      
      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        text: "Haan bhai sun liya! 🎧",
        isUser: false,
        timestamp: new Date(),
        status: 'sent',
        type: 'text',
      };
      setMessages(prev => [...prev, botMessage]);
    }
  }, [isNsfwMode]);

  const startCall = useCallback((type: 'voice' | 'video') => {
    setCallType(type);
    setIsCallActive(true);
  }, []);

  const endCall = useCallback(() => {
    setIsCallActive(false);
    
    // Add missed call indicator
    const missedCallMessage: Message = {
      id: `call-${Date.now()}`,
      text: callType === 'voice' ? '📞 Missed voice call' : '📹 Missed video call',
      isUser: true,
      timestamp: new Date(),
      status: 'seen',
      type: 'missed_call',
      callType: callType,
    };

    setMessages(prev => [...prev, missedCallMessage]);

    // Bot sends busy message after a short delay
    setIsTyping(true);
    setTimeout(() => {
      const busyMessage: Message = {
        id: `bot-${Date.now()}`,
        text: getRandomBusyMessage(),
        isUser: false,
        timestamp: new Date(),
        status: 'sent',
        type: 'text',
      };

      setIsTyping(false);
      setMessages(prev => [...prev, busyMessage]);
    }, 1500);
  }, [callType]);

  const toggleNsfwMode = useCallback(() => {
    setIsNsfwMode(prev => !prev);
  }, []);

  const clearChat = useCallback(() => {
    setMessages([]);
    updateConversationHistory([]);
    localStorage.removeItem(LOCAL_MESSAGES_KEY);
    localStorage.removeItem(LOCAL_HISTORY_KEY);
  }, []);

  return {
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
    clearChat,
  };
};
