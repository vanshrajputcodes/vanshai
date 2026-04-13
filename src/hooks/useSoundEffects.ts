import { useCallback, useRef } from 'react';
import { useTheme } from './useTheme';

// Pre-defined sound effect prompts for consistent audio
const SOUND_PROMPTS = {
  messageSent: "Short futuristic UI whoosh send notification, digital, clean",
  messageReceived: "Soft digital notification ping, friendly, modern tech",
  buttonClick: "Quick digital click, soft, satisfying UI feedback",
  success: "Positive achievement chime, gaming reward, short celebratory",
  error: "Soft error beep, gentle warning, not harsh",
  typing: "Soft keyboard typing, gentle digital taps",
  callStart: "Futuristic connection sound, digital handshake",
  callEnd: "Gentle disconnect sound, soft fade out",
  themeSwitch: "Magical transformation sound, enchanting whoosh"
} as const;

type SoundType = keyof typeof SOUND_PROMPTS;

// Cache for generated sounds
const soundCache = new Map<string, string>();

export const useSoundEffects = () => {
  const { theme } = useTheme();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isPlayingRef = useRef(false);

  const playSound = useCallback(async (soundType: SoundType) => {
    // Only play sounds in gamified theme
    if (theme !== 'gamified') return;
    
    // Prevent overlapping sounds
    if (isPlayingRef.current) return;

    const prompt = SOUND_PROMPTS[soundType];
    const cacheKey = `sfx_${soundType}`;

    try {
      // Check localStorage cache first
      let audioUrl = localStorage.getItem(cacheKey);

      if (!audioUrl) {
        // Check memory cache
        audioUrl = soundCache.get(soundType) || null;
      }

      if (!audioUrl) {
        // Generate new sound from API
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-sfx`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
              Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
            },
            body: JSON.stringify({ prompt, duration: 1.5 }),
          }
        );

        if (!response.ok) {
          console.warn(`SFX generation failed for ${soundType}`);
          return;
        }

        const audioBlob = await response.blob();
        audioUrl = URL.createObjectURL(audioBlob);
        
        // Cache in memory (localStorage can't store blob URLs)
        soundCache.set(soundType, audioUrl);
      }

      // Play the sound
      isPlayingRef.current = true;
      
      if (audioRef.current) {
        audioRef.current.pause();
      }
      
      audioRef.current = new Audio(audioUrl);
      audioRef.current.volume = 0.3;
      
      audioRef.current.onended = () => {
        isPlayingRef.current = false;
      };
      
      audioRef.current.onerror = () => {
        isPlayingRef.current = false;
      };

      await audioRef.current.play();
    } catch (error) {
      console.warn(`Failed to play sound: ${soundType}`, error);
      isPlayingRef.current = false;
    }
  }, [theme]);

  // Pre-generate common sounds in background
  const preloadSounds = useCallback(async () => {
    if (theme !== 'gamified') return;
    
    const prioritySounds: SoundType[] = ['messageSent', 'messageReceived', 'buttonClick'];
    
    for (const soundType of prioritySounds) {
      if (!soundCache.has(soundType)) {
        // Generate in background without blocking
        playSound(soundType).catch(() => {});
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
  }, [theme, playSound]);

  return {
    playSound,
    preloadSounds,
    sounds: {
      messageSent: () => playSound('messageSent'),
      messageReceived: () => playSound('messageReceived'),
      buttonClick: () => playSound('buttonClick'),
      success: () => playSound('success'),
      error: () => playSound('error'),
      typing: () => playSound('typing'),
      callStart: () => playSound('callStart'),
      callEnd: () => playSound('callEnd'),
      themeSwitch: () => playSound('themeSwitch'),
    }
  };
};
