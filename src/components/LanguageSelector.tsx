import React from 'react';
import { Globe, Check } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { useLanguage, supportedLanguages, Language } from '../contexts/LanguageContext';

interface LanguageSelectorProps {
  onClose?: () => void;
  showTitle?: boolean;
}

export function LanguageSelector({ onClose, showTitle = true }: LanguageSelectorProps) {
  const { currentLanguage, setLanguage } = useLanguage();

  const handleLanguageSelect = (languageCode: Language) => {
    setLanguage(languageCode);
    onClose?.();
  };

  return (
    <Card className="p-4">
      {showTitle && (
        <div className="flex items-center space-x-2 mb-4">
          <Globe className="w-5 h-5 text-[#0077B6]" />
          <h3 className="text-lg">Select Language / भाषा चुनें</h3>
        </div>
      )}
      
      <div className="space-y-2">
        {supportedLanguages.map((language) => (
          <Button
            key={language.code}
            variant={currentLanguage === language.code ? "default" : "ghost"}
            className={`w-full justify-between h-auto p-3 ${
              currentLanguage === language.code 
                ? "bg-[#0077B6] text-white" 
                : "hover:bg-gray-50"
            }`}
            onClick={() => handleLanguageSelect(language.code)}
          >
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{language.flag}</span>
              <div className="text-left">
                <div className={`font-medium ${
                  currentLanguage === language.code ? "text-white" : "text-gray-900"
                }`}>
                  {language.nativeName}
                </div>
                <div className={`text-sm ${
                  currentLanguage === language.code ? "text-blue-100" : "text-gray-500"
                }`}>
                  {language.name}
                </div>
              </div>
            </div>
            
            {currentLanguage === language.code && (
              <Check className="w-5 h-5 text-white" />
            )}
          </Button>
        ))}
      </div>
      
      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <div className="flex items-start space-x-2">
          <Globe className="w-4 h-4 text-[#0077B6] mt-0.5 flex-shrink-0" />
          <div className="text-sm text-gray-600">
            <p className="mb-1">
              <strong>Language Support:</strong> The app supports voice assistance and simplified mode for better accessibility.
            </p>
            <p className="text-xs">
              भाषा समर्थन: यह ऐप बेहतर पहुंच के लिए आवाज सहायता और सरल मोड का समर्थन करता है।
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}

// Compact language selector for navigation/header
export function CompactLanguageSelector() {
  const { currentLanguage } = useLanguage();
  const currentLang = supportedLanguages.find(lang => lang.code === currentLanguage);

  return (
    <Badge variant="outline" className="bg-white/90 border-white/50">
      <span className="mr-1">{currentLang?.flag}</span>
      {currentLang?.code.toUpperCase()}
    </Badge>
  );
}