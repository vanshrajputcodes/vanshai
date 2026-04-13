// Simple ringtone generator using Web Audio API
class RingtonePlayer {
  private audioContext: AudioContext | null = null;
  private oscillator: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private isPlaying = false;
  private intervalId: number | null = null;

  start() {
    if (this.isPlaying) return;
    
    this.audioContext = new AudioContext();
    this.isPlaying = true;
    
    // Play ring pattern: ring for 1s, pause for 2s
    this.playRingPattern();
    this.intervalId = window.setInterval(() => {
      this.playRingPattern();
    }, 3000);
  }

  private playRingPattern() {
    if (!this.audioContext || !this.isPlaying) return;

    // Create oscillators for dual-tone ring
    const osc1 = this.audioContext.createOscillator();
    const osc2 = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    // Classic phone ring frequencies (similar to traditional phone)
    osc1.frequency.value = 440; // A4
    osc2.frequency.value = 480; // B4 (creates the classic ring sound)
    
    osc1.type = 'sine';
    osc2.type = 'sine';

    // Connect oscillators to gain node
    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    // Set volume
    gainNode.gain.value = 0.15;

    const now = this.audioContext.currentTime;

    // Ring pattern: two short bursts
    // First burst
    gainNode.gain.setValueAtTime(0.15, now);
    gainNode.gain.setValueAtTime(0, now + 0.4);
    
    // Second burst
    gainNode.gain.setValueAtTime(0.15, now + 0.5);
    gainNode.gain.setValueAtTime(0, now + 0.9);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1);
    osc2.stop(now + 1);
  }

  stop() {
    this.isPlaying = false;
    
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    if (this.oscillator) {
      try {
        this.oscillator.stop();
      } catch (e) {
        // Oscillator might already be stopped
      }
      this.oscillator = null;
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

export const ringtonePlayer = new RingtonePlayer();
