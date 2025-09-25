import React, { useState } from 'react';
import { Button } from './ui/button';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useTranslation } from '../contexts/LanguageContext';
import { VoiceHelperSimple } from './VoiceHelperSimple';
import { LanguageSelector } from './LanguageSelector';
import { ErrorBoundary } from './ErrorBoundary';

interface OnboardingScreenProps {
  onComplete: () => void;
}

const slides = [
  {
    title: "India's Water Challenge",
    description: "With only 4% of global freshwater resources supporting 16% of the world's population, India faces critical water scarcity challenges.",
    image: "https://images.unsplash.com/photo-1596787474386-791461ec4bba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmRpYSUyMHdhdGVyJTIwY3Jpc2lzJTIwZHJvdWdodHxlbnwxfHx8fDE3NTgzNjA3Njh8MA&ixlib=rb-4.1.0&q=80&w=1080",
    illustration: (
      <div className="w-32 h-32 mx-auto mb-6 bg-blue-100 rounded-full flex items-center justify-center">
        <div className="w-24 h-24 bg-[#0077B6] rounded-full flex items-center justify-center">
          <div className="text-white text-3xl">💧</div>
        </div>
      </div>
    )
  },
  {
    title: "Real-Time Monitoring",
    description: "Access data from 5,260 Digital Water Level Recorder stations across India for comprehensive groundwater insights.",
    image: "https://images.unsplash.com/photo-1738598665698-7fd7af4b5e0c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncm91bmR3YXRlciUyMG1vbml0b3JpbmclMjB0ZWNobm9sb2d5fGVufDF8fHx8MTc1ODM2MDc3Mnww&ixlib=rb-4.1.0&q=80&w=1080",
    illustration: (
      <div className="w-32 h-32 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
        <div className="w-24 h-24 bg-[#2ECC71] rounded-full flex items-center justify-center">
          <div className="text-white text-3xl">📊</div>
        </div>
      </div>
    )
  },
  {
    title: "Smart Decision Making",
    description: "Get AI-driven insights, forecasts, and recommendations to make informed decisions about water resource management.",
    image: "https://images.unsplash.com/photo-1492962827063-e5ea0d8c01f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3YXRlciUyMGNvbnNlcnZhdGlvbiUyMHN1Y2Nlc3MlMjBzdG9yeXxlbnwxfHx8fDE3NTgzNjA3NzR8MA&ixlib=rb-4.1.0&q=80&w=1080",
    illustration: (
      <div className="w-32 h-32 mx-auto mb-6 bg-yellow-100 rounded-full flex items-center justify-center">
        <div className="w-24 h-24 bg-[#F1C40F] rounded-full flex items-center justify-center">
          <div className="text-white text-3xl">🧠</div>
        </div>
      </div>
    )
  }
];

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const { t } = useTranslation();

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      onComplete();
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const getSlideContent = (slideIndex: number) => {
    const keys = [
      { titleKey: 'onboarding.slide1.title', descKey: 'onboarding.slide1.description' },
      { titleKey: 'onboarding.slide2.title', descKey: 'onboarding.slide2.description' },
      { titleKey: 'onboarding.slide3.title', descKey: 'onboarding.slide3.description' }
    ];
    return keys[slideIndex] || keys[0];
  };

  const currentSlideContent = getSlideContent(currentSlide);
  const slide = slides[currentSlide];

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-white flex flex-col">
      <div className="flex-1 px-6 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-between mb-4">
            <div></div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowLanguageSelector(!showLanguageSelector)}
              className="text-[#0077B6]"
            >
              🌐 Language
            </Button>
          </div>
          
          {showLanguageSelector && (
            <div className="mb-6">
              <LanguageSelector onClose={() => setShowLanguageSelector(false)} />
            </div>
          )}
          
          <div className="flex items-center justify-center space-x-2 mb-2">
            <h1 className="text-2xl" style={{ color: '#0077B6' }}>
              {t('app.title')}
            </h1>
            <VoiceHelperSimple text={t('app.title')} />
          </div>
          <p className="text-sm text-gray-600">{t('app.subtitle')}</p>
        </div>

        {/* Slide Content */}
        <div className="text-center mb-12">
          {slide.illustration}
          <div className="flex items-center justify-center space-x-2 mb-4">
            <h2 className="text-xl">{t(currentSlideContent.titleKey)}</h2>
            <VoiceHelperSimple text={t(currentSlideContent.titleKey)} />
          </div>
          <div className="px-4 text-center">
            <p className="text-gray-600 leading-relaxed mb-2">
              {t(currentSlideContent.descKey)}
            </p>
            <VoiceHelperSimple text={t(currentSlideContent.descKey)} />
          </div>
        </div>

        {/* Progress Dots */}
        <div className="flex justify-center space-x-2 mb-8">
          {slides.map((_, index) => (
            <div
              key={index}
              className={`w-3 h-3 rounded-full transition-colors ${
                index === currentSlide ? 'bg-[#0077B6]' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="px-6 pb-8">
        <div className="flex justify-between items-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={prevSlide}
            disabled={currentSlide === 0}
            className="text-gray-500"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            {t('onboarding.back')}
          </Button>

          <Button
            onClick={nextSlide}
            className="px-6"
            style={{ backgroundColor: '#0077B6' }}
          >
            {currentSlide === slides.length - 1 ? t('onboarding.getStarted') : t('onboarding.next')}
            {currentSlide < slides.length - 1 && (
              <ChevronRight className="w-4 h-4 ml-1" />
            )}
          </Button>
        </div>
      </div>
    </div>
    </ErrorBoundary>
  );
}