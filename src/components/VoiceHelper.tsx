import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { Button } from './ui/button';
import { useLanguage } from '../contexts/LanguageContext';

interface VoiceHelperProps {
  text?: string;
  className?: string;
  showMic?: boolean;
}

export function VoiceHelper({ text, className = '', showMic = false }: VoiceHelperProps) {
  const { voiceEnabled, currentLanguage } = useLanguage();
  const [isListening, setIsListening] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Speech synthesis (text-to-speech)
  const speak = (textToSpeak: string) => {
    if (!voiceEnabled || !textToSpeak) return;
    
    try {
      // Check if speech synthesis is available
      if (!window.speechSynthesis) {
        console.log('Speech synthesis not supported');
        return;
      }
      
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      
      // Set language based on current app language
      const languageMap: Record<string, string> = {
        'en': 'en-IN',
        'hi': 'hi-IN',
        'ta': 'ta-IN',
        'te': 'te-IN',
        'bn': 'bn-IN',
        'mr': 'mr-IN',
        'gu': 'gu-IN',
        'kn': 'kn-IN',
        'ml': 'ml-IN',
        'pa': 'pa-IN'
      };
      
      utterance.lang = languageMap[currentLanguage] || 'en-IN';
      utterance.rate = 0.8; // Slower speech for better comprehension
      utterance.pitch = 1;
      
      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error('Speech synthesis error:', error);
      setIsPlaying(false);
    }
  };

  // Speech recognition (voice-to-text) - basic implementation
  const startListening = () => {
    if (!voiceEnabled) return;
    
    try {
      // Check if browser supports speech recognition
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        console.log('Speech recognition not supported');
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      
      const languageMap: Record<string, string> = {
        'en': 'en-IN',
        'hi': 'hi-IN',
        'ta': 'ta-IN',
        'te': 'te-IN',
        'bn': 'bn-IN',
        'mr': 'mr-IN',
        'gu': 'gu-IN',
        'kn': 'kn-IN',
        'ml': 'ml-IN',
        'pa': 'pa-IN'
      };
      
      recognition.lang = languageMap[currentLanguage] || 'en-IN';

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        console.log('Voice input:', transcript);
        // Here you could implement voice commands or search functionality
      };

      recognition.start();
    } catch (error) {
      console.error('Speech recognition error:', error);
      setIsListening(false);
    }
  };

  const stopSpeaking = () => {
    try {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setIsPlaying(false);
    } catch (error) {
      console.error('Error stopping speech:', error);
      setIsPlaying(false);
    }
  };

  if (!voiceEnabled) return null;

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {/* Text-to-Speech button */}
      {text && (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => isPlaying ? stopSpeaking() : speak(text)}
          className="p-2"
          title={isPlaying ? 'Stop speaking' : 'Read aloud'}
        >
          {isPlaying ? (
            <VolumeX className="w-4 h-4 text-blue-600" />
          ) : (
            <Volume2 className="w-4 h-4 text-blue-600" />
          )}
        </Button>
      )}
      
      {/* Voice input button */}
      {showMic && (
        <Button
          size="sm"
          variant="ghost"
          onClick={startListening}
          className="p-2"
          title={isListening ? 'Listening...' : 'Voice input'}
          disabled={isListening}
        >
          {isListening ? (
            <Mic className="w-4 h-4 text-red-500 animate-pulse" />
          ) : (
            <MicOff className="w-4 h-4 text-gray-500" />
          )}
        </Button>
      )}
    </div>
  );
}

// Hook for voice functionality in components
export function useVoice() {
  const { voiceEnabled, currentLanguage } = useLanguage();
  
  const speak = (text: string) => {
    if (!voiceEnabled || !text) return;
    
    try {
      if (!window.speechSynthesis) return;
      
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      const languageMap: Record<string, string> = {
        'en': 'en-IN',
        'hi': 'hi-IN',
        'ta': 'ta-IN',
        'te': 'te-IN',
        'bn': 'bn-IN',
        'mr': 'mr-IN',
        'gu': 'gu-IN',
        'kn': 'kn-IN',
        'ml': 'ml-IN',
        'pa': 'pa-IN'
      };
      
      utterance.lang = languageMap[currentLanguage] || 'en-IN';
      utterance.rate = 0.8;
      utterance.pitch = 1;
      
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error('Speech error:', error);
    }
  };
  
  const stop = () => {
    try {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch (error) {
      console.error('Error stopping speech:', error);
    }
  };
  
  return { speak, stop, voiceEnabled };
}