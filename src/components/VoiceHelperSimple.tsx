import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from './ui/button';

interface VoiceHelperSimpleProps {
  text?: string;
  className?: string;
}

export function VoiceHelperSimple({ text, className = '' }: VoiceHelperSimpleProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const speak = () => {
    if (!text || !text.trim()) return;
    
    try {
      // Simple check for speech synthesis support
      if (!('speechSynthesis' in window)) {
        console.log('Speech synthesis not supported');
        return;
      }

      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      
      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error('Speech error:', error);
      setIsPlaying(false);
    }
  };

  const stop = () => {
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsPlaying(false);
    } catch (error) {
      console.error('Stop speech error:', error);
      setIsPlaying(false);
    }
  };

  // Don't render if no text or speech not supported
  if (!text || !('speechSynthesis' in window)) {
    return null;
  }

  return (
    <div className={`inline-flex ${className}`}>
      <Button
        size="sm"
        variant="ghost"
        onClick={isPlaying ? stop : speak}
        className="p-1 h-6 w-6"
        title={isPlaying ? 'Stop speaking' : 'Read aloud'}
      >
        {isPlaying ? (
          <VolumeX className="w-3 h-3 text-blue-600" />
        ) : (
          <Volume2 className="w-3 h-3 text-blue-600" />
        )}
      </Button>
    </div>
  );
}