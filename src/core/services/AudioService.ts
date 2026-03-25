import * as Speech from 'expo-speech';

// Fallback sounds in case local assets aren't present yet
const SUCCESS_SOUND_URI = 'https://raw.githubusercontent.com/rafaelreis-hotmart/Audio-Sample-files/master/sample.mp3';

let lastSpeakTime = 0;
const SPEECH_DEBOUNCE_MS = 2500;

export const AudioService = {
  async _internalSpeak(message: string) {
    const now = Date.now();
    if (now - lastSpeakTime < SPEECH_DEBOUNCE_MS) {
      console.warn('[AudioService] Debouncing overlapping speech request:', message);
      return;
    }
    lastSpeakTime = now;

    try {
      Speech.speak(message, {
        language: 'en-US',
        pitch: 1.0,
        rate: 0.9,
      });
    } catch (error) {
      console.warn('[AudioService] Speech error:', error);
    }
  },

  async playSuccessSound() {
    this._internalSpeak("Success");
  },

  async playErrorSound() {
    this._internalSpeak("Error");
  },

  async speakFeedback() {
    this._internalSpeak("Your verification documents have been submitted successfully. Please allow 24 to 48 hours for review.");
  },

  async speak(message: string) {
    this._internalSpeak(message);
  },

  async speakGreeting(name: string) {
    const hour = new Date().getHours();
    let greeting = "Good morning";
    if (hour >= 12 && hour < 18) greeting = "Good afternoon";
    else if (hour >= 18 || hour < 5) greeting = "Good evening";

    const message = `${greeting}, ${name}. Welcome home!`;
    this._internalSpeak(message);
  }
};
