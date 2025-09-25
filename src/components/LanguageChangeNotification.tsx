import React, { useEffect, useState } from 'react';
import { Check, Globe } from 'lucide-react';
import { useLanguage, supportedLanguages } from '../contexts/LanguageContext';

export function LanguageChangeNotification() {
  const { currentLanguage } = useLanguage();
  const [showNotification, setShowNotification] = useState(false);
  const [previousLanguage, setPreviousLanguage] = useState(currentLanguage);

  useEffect(() => {
    if (currentLanguage !== previousLanguage) {
      setShowNotification(true);
      const timer = setTimeout(() => {
        setShowNotification(false);
      }, 3000);

      setPreviousLanguage(currentLanguage);

      return () => clearTimeout(timer);
    }
  }, [currentLanguage, previousLanguage]);

  if (!showNotification) return null;

  const currentLang = supportedLanguages.find(lang => lang.code === currentLanguage);

  return (
    <div className="fixed top-4 right-4 z-50 bg-white border border-green-200 rounded-lg shadow-lg p-4 max-w-sm animate-slide-in-right">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
          <Check className="w-4 h-4 text-green-600" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Globe className="w-4 h-4 text-gray-600" />
            <span className="font-medium text-gray-900">Language Changed</span>
          </div>
          <p className="text-sm text-gray-600">
            Now using <span className="font-medium">{currentLang?.nativeName}</span>
          </p>
          <p className="text-xs text-gray-500 mt-1">
            AI-powered voice and translation enabled
          </p>
        </div>
        <span className="text-2xl">{currentLang?.flag}</span>
      </div>
    </div>
  );
}