import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { useLanguage } from '../contexts/LanguageContext';
import { api } from '../utils/api';

interface EnhancedVoiceHelperProps {
  text: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  autoTranslate?: boolean;
}

// Language voice mapping for Web Speech API (simplified to 3 languages)
const VOICE_LANGUAGES = {
  english: 'en-US',
  hindi: 'hi-IN',
  telugu: 'te-IN'
};

// Fallback to English variants if Indian voices not available
const FALLBACK_VOICES = {
  hindi: ['hi-IN', 'hi', 'en-IN', 'en-US'],
  telugu: ['te-IN', 'te', 'en-IN', 'en-US'],
  english: ['en-IN', 'en-US', 'en-GB']
};

export function EnhancedVoiceHelper({ 
  text, 
  className = '', 
  size = 'sm',
  autoTranslate = true 
}: EnhancedVoiceHelperProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState<string>('');
  const [error, setError] = useState<string>('');
  const { currentLanguage } = useLanguage();

  // Check if speech synthesis is supported
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    // Reset translated text when language changes
    setTranslatedText('');
    setError('');
  }, [currentLanguage, text]);

  const findBestVoice = (language: string) => {
    if (!speechSupported) return null;

    const voices = speechSynthesis.getVoices();
    const languageCodes = FALLBACK_VOICES[language as keyof typeof FALLBACK_VOICES] || ['en-US'];

    // Try to find the best matching voice
    for (const langCode of languageCodes) {
      // First try to find exact match
      let voice = voices.find(v => v.lang === langCode);
      if (voice) return { voice, lang: langCode };

      // Then try partial match (e.g., 'hi' matches 'hi-IN')
      voice = voices.find(v => v.lang.startsWith(langCode.split('-')[0]));
      if (voice) return { voice, lang: voice.lang };
    }

    // Fallback to default voice
    return { voice: voices[0], lang: languageCodes[languageCodes.length - 1] };
  };

  const translateTextIfNeeded = async () => {
    if (currentLanguage === 'english' || !autoTranslate) {
      return text;
    }

    if (translatedText) {
      return translatedText;
    }

    try {
      setIsTranslating(true);
      setError('');
      
      const response = await api.translateText(text, currentLanguage);
      
      if (response.error) {
        console.warn('Translation failed, using original text:', response.error);
        return text;
      }

      const translated = response.translatedText || text;
      setTranslatedText(translated);
      return translated;
    } catch (error) {
      console.error('Translation error:', error);
      setError('Translation failed');
      return text;
    } finally {
      setIsTranslating(false);
    }
  };

  const speak = async () => {
    if (!speechSupported) {
      setError('Speech not supported in this browser');
      return;
    }

    try {
      setIsPlaying(true);
      setError('');

      // Stop any currently playing speech
      speechSynthesis.cancel();

      // Get text to speak (translated if needed)
      const textToSpeak = await translateTextIfNeeded();

      // Find best voice for current language
      const voiceInfo = findBestVoice(currentLanguage);
      
      if (!voiceInfo) {
        throw new Error('No suitable voice found');
      }

      // Create and configure speech utterance
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.voice = voiceInfo.voice;
      utterance.lang = voiceInfo.lang;
      
      // Configure speech parameters based on language
      if (currentLanguage !== 'english') {
        utterance.rate = 0.8; // Slower for non-English
        utterance.pitch = 1.0;
        utterance.volume = 0.9;
      } else {
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
        utterance.volume = 0.9;
      }

      // Set up event handlers
      utterance.onend = () => {
        setIsPlaying(false);
      };

      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event);
        setError('Speech playback failed');
        setIsPlaying(false);
      };

      utterance.onstart = () => {
        console.log(`Speaking in ${currentLanguage} (${voiceInfo.lang}):`, textToSpeak.substring(0, 50) + '...');
      };

      // Start speaking
      speechSynthesis.speak(utterance);

    } catch (error) {
      console.error('Error in speech synthesis:', error);
      setError('Speech failed');
      setIsPlaying(false);
    }
  };

  const stopSpeech = () => {
    if (speechSupported) {
      speechSynthesis.cancel();
      setIsPlaying(false);
    }
  };

  const handleClick = () => {
    if (isPlaying) {
      stopSpeech();
    } else {
      speak();
    }
  };

  if (!speechSupported) {
    return null; // Hide component if speech is not supported
  }

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const buttonSizes = {
    sm: 'sm',
    md: 'sm',
    lg: 'default'
  };

  return (
    <span className="relative inline-block">
      <Button
        variant="ghost"
        size={buttonSizes[size] as any}
        onClick={handleClick}
        disabled={isTranslating}
        className={`p-1 hover:bg-white/20 ${className}`}
        title={
          isTranslating 
            ? 'Translating...' 
            : isPlaying 
            ? 'Stop speech' 
            : `Listen in ${currentLanguage}`
        }
      >
        {isTranslating ? (
          <Loader2 className={`${sizeClasses[size]} animate-spin`} />
        ) : isPlaying ? (
          <VolumeX className={`${sizeClasses[size]} text-blue-300`} />
        ) : (
          <Volume2 className={`${sizeClasses[size]} text-white`} />
        )}
      </Button>

      {/* Language indicator */}
      {currentLanguage !== 'english' && !isTranslating && (
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-blue-500 to-green-500 rounded-full border border-white text-xs flex items-center justify-center">
          <span className="text-white text-[8px] font-bold">
            {currentLanguage === 'hindi' ? 'HI' : currentLanguage === 'telugu' ? 'TE' : 'AI'}
          </span>
        </span>
      )}

      {/* Error tooltip */}
      {error && (
        <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 px-2 py-1 bg-red-600 text-white text-xs rounded whitespace-nowrap z-10">
          {error}
        </span>
      )}

      {/* Translation status */}
      {translatedText && currentLanguage !== 'english' && !error && (
        <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 px-2 py-1 bg-green-600 text-white text-xs rounded whitespace-nowrap z-10 opacity-75">
          Translated to {currentLanguage}
        </span>
      )}
    </span>
  );
}

// Simple wrapper for backward compatibility
export function VoiceHelperSimple({ text, ...props }: { text: string; [key: string]: any }) {
  return <EnhancedVoiceHelper text={text} size="sm" {...props} />;
}