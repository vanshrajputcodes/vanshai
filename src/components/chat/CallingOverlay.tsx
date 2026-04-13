import { useState, useEffect, useRef, useCallback } from 'react';
import { ringtonePlayer } from '@/utils/ringtone';
import { supabase } from '@/integrations/supabase/client';
import profileImage from '@/assets/profile-vansh.png';

// Type declarations for Speech Recognition
interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface ISpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onstart: ((this: ISpeechRecognition, ev: Event) => void) | null;
  onresult: ((this: ISpeechRecognition, ev: SpeechRecognitionEvent) => void) | null;
  onerror: ((this: ISpeechRecognition, ev: SpeechRecognitionErrorEvent) => void) | null;
  onend: ((this: ISpeechRecognition, ev: Event) => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition: new () => ISpeechRecognition;
    webkitSpeechRecognition: new () => ISpeechRecognition;
  }
}

interface CallingOverlayProps {
  isVisible: boolean;
  callType: 'voice' | 'video';
  onCallEnd: () => void;
}

type CallStatus = 'calling' | 'ringing' | 'connected' | 'speaking' | 'listening' | 'ended';

const CallingOverlay = ({ isVisible, callType, onCallEnd }: CallingOverlayProps) => {
  const [callStatus, setCallStatus] = useState<CallStatus>('calling');
  const [callDuration, setCallDuration] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const recognitionRef = useRef<ISpeechRecognition | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const durationTimerRef = useRef<NodeJS.Timeout | null>(null);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const playAiResponse = useCallback(async (text: string) => {
    try {
      setCallStatus('speaking');
      setAiResponse(text);

      // Use ElevenLabs for realistic voice
      try {
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
              Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
            },
            body: JSON.stringify({ text }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          if (data.audioContent) {
            const audioUrl = `data:audio/mpeg;base64,${data.audioContent}`;
            const audio = new Audio(audioUrl);
            
            audio.onended = () => {
              setCallStatus('listening');
              startListening();
            };
            
            audio.onerror = () => {
              console.error('Audio playback error, falling back to browser TTS');
              fallbackToWebSpeech(text);
            };
            
            await audio.play();
            return;
          }
        }
      } catch (elevenLabsError) {
        console.log('ElevenLabs not available, using browser TTS:', elevenLabsError);
      }

      // Fallback to browser TTS
      fallbackToWebSpeech(text);
      
    } catch (error) {
      console.error('TTS Error:', error);
      setCallStatus('listening');
      startListening();
    }
  }, []);

  const fallbackToWebSpeech = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 1.0;
      utterance.pitch = 0.9;
      
      const voices = speechSynthesis.getVoices();
      const englishVoice = voices.find(v => v.lang.includes('en') && v.name.toLowerCase().includes('male'));
      if (englishVoice) utterance.voice = englishVoice;
      
      utterance.onend = () => {
        setCallStatus('listening');
        startListening();
      };
      
      speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => {
        setCallStatus('listening');
        startListening();
      }, 3000);
    }
  }, []);

  const getAiResponse = useCallback(async (userMessage: string) => {
    try {
      setCallStatus('speaking');
      
      const { data, error } = await supabase.functions.invoke('desi-chat', {
        body: { 
          message: userMessage,
          conversationHistory: [],
          isNsfwMode: false,
          mode: 'call' // Voice call mode - pure Hindi (Devanagari)
        }
      });

      if (error) throw error;
      
      const reply = data?.reply || "हां भाई बोल, सुन रहा हूं!";
      await playAiResponse(reply);
      
    } catch (error) {
      console.error('AI Error:', error);
      await playAiResponse("अरे यार network थोड़ा slow है, दुबारा बोल ना!");
    }
  }, [playAiResponse]);

  const startListening = useCallback(() => {
    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognitionClass) {
      console.log('Speech recognition not supported');
      return;
    }

    const recognition = new SpeechRecognitionClass();
    
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'hi-IN'; // Hindi for Hinglish recognition

    recognition.onstart = () => {
      setIsListening(true);
      setCallStatus('listening');
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const current = event.resultIndex;
      const result = event.results[current];
      const transcriptText = result[0].transcript;
      setTranscript(transcriptText);
      
      if (result.isFinal) {
        setIsListening(false);
        getAiResponse(transcriptText);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.log('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [getAiResponse]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
    speechSynthesis.cancel();
  }, []);

  useEffect(() => {
    if (isVisible) {
      setCallStatus('calling');
      setCallDuration(0);
      setTranscript('');
      setAiResponse('');
      
      ringtonePlayer.start();
      
      // Simulate call connection
      const ringingTimer = setTimeout(() => {
        setCallStatus('ringing');
      }, 1500);

      const connectTimer = setTimeout(() => {
        ringtonePlayer.stop();
        setCallStatus('connected');
        
        // Start duration timer
        durationTimerRef.current = setInterval(() => {
          setCallDuration(prev => prev + 1);
        }, 1000);
        
        // AI picks up and greets
        playAiResponse("हां बोलो भाई, क्या सीन है? कॉल किया तूने, बोल क्या हाल है!");
      }, 3000);

      return () => {
        clearTimeout(ringingTimer);
        clearTimeout(connectTimer);
        if (durationTimerRef.current) {
          clearInterval(durationTimerRef.current);
        }
        ringtonePlayer.stop();
        stopListening();
      };
    }
  }, [isVisible, playAiResponse, stopListening]);

  const handleEndCall = () => {
    stopListening();
    ringtonePlayer.stop();
    if (durationTimerRef.current) {
      clearInterval(durationTimerRef.current);
    }
    setCallStatus('ended');
    setTimeout(() => {
      onCallEnd();
    }, 300);
  };

  if (!isVisible) return null;

  const isConnected = ['connected', 'speaking', 'listening'].includes(callStatus);

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center animate-fade-in safe-area-top safe-area-bottom">
      {/* Animated background rings */}
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
        <div className="absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full border border-chat-text-secondary/20 animate-pulse-ring" style={{ animationDelay: '0s' }} />
        <div className="absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-chat-text-secondary/15 animate-pulse-ring" style={{ animationDelay: '0.5s' }} />
        <div className="absolute w-80 h-80 sm:w-96 sm:h-96 rounded-full border border-chat-text-secondary/10 animate-pulse-ring" style={{ animationDelay: '1s' }} />
      </div>

      {/* Profile section */}
      <div className="relative z-10 flex flex-col items-center px-4">
        {/* Profile picture */}
        <div className="relative mb-4 sm:mb-6">
          <div className={`absolute inset-[-4px] rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 ${callStatus === 'ringing' ? 'animate-spin-slow' : ''}`} />
          <div className="w-24 h-24 sm:w-[120px] sm:h-[120px] rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 p-1 relative">
            <img 
              src={profileImage} 
              alt="ig_vanshsingh" 
              className="w-full h-full rounded-full object-cover"
            />
          </div>
          
          {/* Status indicator */}
          {isConnected && (
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-black flex items-center justify-center">
              {callStatus === 'speaking' ? (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                </svg>
              ) : (
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
              )}
            </div>
          )}
          
          {!isConnected && callStatus !== 'ended' && (
            <>
              <div className="absolute inset-0 rounded-full border-2 border-green-500 animate-ping opacity-75" />
              <div className="absolute inset-[-8px] rounded-full border border-green-500/50 animate-pulse" />
            </>
          )}
        </div>

        {/* Username */}
        <h2 className="text-chat-text text-xl sm:text-2xl font-semibold mb-1">Vansh</h2>

        {/* Call status & duration */}
        <div className="flex flex-col items-center gap-1 mb-4 sm:mb-6">
          {callStatus === 'calling' && (
            <div className="flex items-center gap-1">
              <span className="text-chat-text-secondary text-base sm:text-lg">Calling</span>
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-chat-text-secondary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-chat-text-secondary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-chat-text-secondary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
          {callStatus === 'ringing' && (
            <span className="text-green-400 text-base sm:text-lg animate-pulse">Ringing...</span>
          )}
          {isConnected && (
            <>
              <span className="text-green-400 text-base sm:text-lg">{formatDuration(callDuration)}</span>
              <span className="text-chat-text-secondary text-xs sm:text-sm">
                {callStatus === 'speaking' ? '🗣️ Vansh is speaking...' : callStatus === 'listening' ? '🎤 Listening...' : 'Connected'}
              </span>
            </>
          )}
          {callStatus === 'ended' && (
            <span className="text-red-400 text-base sm:text-lg">Call Ended</span>
          )}
        </div>

        {/* Live transcript */}
        {isConnected && (transcript || aiResponse) && (
          <div className="bg-chat-surface/80 rounded-2xl p-3 sm:p-4 max-w-xs sm:max-w-sm mb-4 sm:mb-6 text-center">
            {callStatus === 'speaking' && aiResponse && (
              <p className="text-chat-text text-xs sm:text-sm">{aiResponse}</p>
            )}
            {callStatus === 'listening' && transcript && (
              <p className="text-chat-text-secondary text-xs sm:text-sm italic">"{transcript}"</p>
            )}
          </div>
        )}

        {/* Call type indicator */}
        <div className="flex items-center gap-2 mb-6 sm:mb-8 bg-chat-surface px-3 sm:px-4 py-2 rounded-full">
          {callType === 'voice' ? (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-chat-accent">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <span className="text-chat-text text-xs sm:text-sm">Voice Call</span>
            </>
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-chat-accent">
                <polygon points="23 7 16 12 23 17 23 7" />
                <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
              </svg>
              <span className="text-chat-text text-xs sm:text-sm">Video Call</span>
            </>
          )}
        </div>

        {/* Control buttons */}
        <div className="flex items-center gap-6 sm:gap-8">
          {/* Mute button */}
          <button className="w-12 h-12 sm:w-14 sm:h-14 bg-chat-surface rounded-full flex items-center justify-center hover:bg-chat-border transition-colors">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            </svg>
          </button>

          {/* End call button */}
          <button 
            onClick={handleEndCall}
            className="w-14 h-14 sm:w-16 sm:h-16 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91" />
              <line x1="23" y1="1" x2="1" y2="23" />
            </svg>
          </button>

          {/* Speaker button */}
          <button className="w-12 h-12 sm:w-14 sm:h-14 bg-chat-surface rounded-full flex items-center justify-center hover:bg-chat-border transition-colors">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
            </svg>
          </button>
        </div>
      </div>

      {/* Sound wave animation at bottom */}
      {isConnected && (
        <div className="absolute bottom-16 sm:bottom-20 flex items-center gap-1">
          {[...Array(9)].map((_, i) => (
            <div 
              key={i}
              className={`w-1 bg-chat-accent rounded-full ${callStatus === 'speaking' ? 'animate-sound-wave' : 'opacity-30'}`}
              style={{ 
                animationDelay: `${i * 0.1}s`,
                height: callStatus === 'speaking' ? '20px' : '8px'
              }}
            />
          ))}
        </div>
      )}

      {/* Hidden audio element */}
      <audio ref={audioRef} className="hidden" />
    </div>
  );
};

export default CallingOverlay;
