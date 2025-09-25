import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export type Language = 'en' | 'hi' | 'te';

export interface LanguageOption {
  code: Language;
  name: string;
  nativeName: string;
  flag: string;
  rtl?: boolean;
}

export const supportedLanguages: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिंदी', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳' }
];

interface LanguageContextType {
  currentLanguage: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
  voiceEnabled: boolean;
  setVoiceEnabled: (enabled: boolean) => void;
  simplifiedMode: boolean;
  setSimplifiedMode: (enabled: boolean) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

// Simplified translation data - only essential keys
const translations: Record<Language, Record<string, string>> = {
  en: {
    // App Title
    'app.title': 'Groundwater Insights',
    'app.subtitle': 'Monitoring India\'s Water Future',
    
    // Onboarding
    'onboarding.slide1.title': 'India\'s Water Challenge',
    'onboarding.slide1.description': 'With only 4% of global freshwater resources supporting 16% of the world\'s population, India faces critical water scarcity challenges.',
    'onboarding.slide2.title': 'Real-Time Monitoring',
    'onboarding.slide2.description': 'Access data from 5,260 Digital Water Level Recorder stations across India for comprehensive groundwater insights.',
    'onboarding.slide3.title': 'Smart Decision Making',
    'onboarding.slide3.description': 'Get AI-driven insights, forecasts, and recommendations to make informed decisions about water resource management.',
    'onboarding.back': 'Back',
    'onboarding.next': 'Next',
    'onboarding.getStarted': 'Get Started',
    
    // Navigation
    'nav.home': 'Home',
    'nav.data': 'Data',
    'nav.forecast': 'Forecast',
    'nav.impact': 'Impact',
    'nav.profile': 'Profile',
    
    // Home Screen
    'home.title': 'Groundwater Insights',
    'home.subtitle': 'Real-time monitoring across India',
    'home.activeStations': 'Active Stations',
    'home.search.placeholder': 'Search by state, district, or station...',
    'home.status.overview': 'Groundwater Status Overview',
    'home.status.safe': 'Safe',
    'home.status.moderate': 'Moderate',
    'home.status.critical': 'Critical',
    'home.trends': 'Trends',
    'home.analysis': 'Analysis',
    'home.map.title': 'Station Map',
    'home.map.filter': 'Filter',
    'home.map.interactive': 'Interactive Map',
    'home.map.stations': 'DWLR Stations',
    'home.recent.title': 'Recent Stations',
    'home.recent.viewAll': 'View All',
    'home.recent.lastUpdated': 'Last updated: 2h ago',
    
    // Login
    'login.title': 'Secure Login',
    'login.subtitle': 'Access your groundwater insights',
    'login.phone.label': 'Mobile Number',
    
    // Common
    'common.level': 'Level',
    'common.rainfall': 'Rainfall',
    'common.recharge': 'Recharge',
    'common.usage': 'Usage',
    'common.confidence': 'Confidence',
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.view': 'View',
    'common.share': 'Share',
    'common.export': 'Export'
  },
  
  hi: {
    // App Title
    'app.title': 'भूजल अंतर्दृष्टि',
    'app.subtitle': 'भारत के जल भविष्य की निगरानी',
    
    // Onboarding
    'onboarding.slide1.title': 'भारत की जल चुनौती',
    'onboarding.slide1.description': 'दुनिया की केवल 4% मीठे पानी की संसाधनों के साथ 16% जनसंख्या का समर्थन करते हुए, भारत को गंभीर जल संकट का सामना है।',
    'onboarding.slide2.title': 'वास्तविक समय निगरानी',
    'onboarding.slide2.description': 'व्यापक भूजल अंतर्दृष्टि के लिए भारत भर में 5,260 डिजिटल जल स्तर रिकॉर्डर स्टेशनों से डेटा एक्सेस करें।',
    'onboarding.slide3.title': 'स्मार्ट निर्णय लेना',
    'onboarding.slide3.description': 'जल संसाधन प्रबंधन के बारे में सूचित निर्णय लेने के लिए AI-संचालित अंतर्दृष्टि, पूर्वानुमान और सिफारिशें प्राप्त करें।',
    'onboarding.back': 'पीछे',
    'onboarding.next': 'आगे',
    'onboarding.getStarted': 'शुरू करें',
    
    // Navigation
    'nav.home': 'होम',
    'nav.data': 'डेटा',
    'nav.forecast': 'पूर्वानुमान',
    'nav.impact': 'प्रभाव',
    'nav.profile': 'प्रोफाइल',
    
    // Home Screen
    'home.title': 'भूजल अंतर्दृष्टि',
    'home.subtitle': 'भारत भर में वास्तविक समय निगरानी',
    'home.activeStations': 'सक्रिय स्टेशन',
    'home.search.placeholder': 'राज्य, जिला या स्टेशन द्वारा खोजें...',
    'home.status.overview': 'भूजल स्थिति अवलोकन',
    'home.status.safe': 'सुरक्षित',
    'home.status.moderate': 'मध्यम',
    'home.status.critical': 'गंभीर',
    'home.trends': 'रुझान',
    'home.analysis': 'विश्लेषण',
    'home.map.title': 'स्टेशन मानचित्र',
    'home.map.filter': 'फ़िल्टर',
    'home.map.interactive': 'इंटरैक्टिव मैप',
    'home.map.stations': 'DWLR स्टेशन',
    'home.recent.title': 'हाल के स्टेशन',
    'home.recent.viewAll': 'सभी देखें',
    'home.recent.lastUpdated': 'अंतिम अपडेट: 2 घंटे पहले',
    
    // Login
    'login.title': 'सुरक्षित लॉगिन',
    'login.subtitle': 'अपनी भूजल अंतर्दृष्टि तक पहुंच प्राप्त करें',
    'login.phone.label': 'मोबाइल नंबर',
    
    // Common
    'common.level': 'स्तर',
    'common.rainfall': 'वर्षा',
    'common.recharge': 'रीचार्ज',
    'common.usage': 'उपयोग',
    'common.confidence': 'विश्वास',
    'common.loading': 'लोड हो रहा है...',
    'common.error': 'त्रुटि',
    'common.success': 'सफलता',
    'common.cancel': 'रद्द करें',
    'common.save': 'सहेजें',
    'common.delete': 'हटाएं',
    'common.edit': 'संपादित करें',
    'common.view': 'देखें',
    'common.share': 'साझा करें',
    'common.export': 'निर्यात करें'
  },
  

  
  te: {
    // App Title
    'app.title': 'భూగర్భ జల అంతర్దృష్టులు',
    'app.subtitle': 'భారతదేశ జల భవిష్యత్తును పర్యవేక్షించడం',
    
    // Onboarding
    'onboarding.slide1.title': 'భారతదేశ జల సవాలు',
    'onboarding.slide1.description': 'ప్రపంచ మంచినీటి వనరులలో కేవలం 4% మాత్రమే కలిగి ఉండి 16% జనాభాకు మద్దతు ఇస్తూ, భారతదేశం తీవ్రమైన నీటి కొరత సవాళ్లను ఎదుర్కొంటుంది.',
    'onboarding.slide2.title': 'రియల్ టైమ్ పర్యవేక్షణ',
    'onboarding.slide2.description': 'వ్యాప్కమైన భూగర్భ జల అవగాహన కోసం భారతదేశ అంతటా 5,260 డిజిటల్ వాటర్ లెవల్ రికార్డర్ స్టేషన్లనుండి డేటాను యాక్సెస్ చేయండి.',
    'onboarding.slide3.title': 'స్మార్ట్ నిర్ణయ తీసుకోవడం',
    'onboarding.slide3.description': 'నీటి వనరుల నిర్వహణ గురించి సమాచారంతో కూడిన నిర్ణయాలు తీసుకోవడానికి AI-ఆధారిత అంతర్దృష్టులు, అంచనాలు మరియు సిఫార్సులను పొందండి.',
    'onboarding.back': 'వెనుకకు',
    'onboarding.next': 'తదుపరి',
    'onboarding.getStarted': 'ప్రారంభించండి',
    
    // Navigation
    'nav.home': 'హోమ్',
    'nav.data': 'డేటా',
    'nav.forecast': 'అంచనా',
    'nav.impact': 'ప్రభావం',
    'nav.profile': 'ప్రొఫైల్',
    
    // Home Screen
    'home.title': 'భూగర్భ జల అంతర్దృష్టులు',
    'home.subtitle': 'భారతదేశ అంతటా రియల్ టైమ్ పర్యవేక్షణ',
    'home.activeStations': 'క్రియాశీల స్టేషన్లు',
    'home.search.placeholder': 'రాష్ట్రం, జిల్లా లేదా స్టేషన్ ద్వారా వెతకండి...',
    'home.status.overview': 'భూగర్భ జల స్థితి అవలోకనం',
    'home.status.safe': 'సురక్షితం',
    'home.status.moderate': 'మధ్యస్థం',
    'home.status.critical': 'కీలకమైన',
    'home.trends': 'ధోరణులు',
    'home.analysis': 'విశ్లేషణ',
    'home.map.title': 'స్టేషన్ మ్యాప్',
    'home.map.filter': 'ఫిల్టర్',
    'home.map.interactive': 'ఇంటరాక్టివ్ మ్యాప్',
    'home.map.stations': 'DWLR స్టేషన్లు',
    'home.recent.title': 'ఇటీవలి స్టేషన్లు',
    'home.recent.viewAll': 'అన్నీ చూడండి',
    'home.recent.lastUpdated': 'చివరిగా అప్‌డేట్ చేయబడింది: 2 గంటల క్రితం',
    
    // Login
    'login.title': 'సురక్షిత లాగిన్',
    'login.subtitle': 'మీ భూగర్భ జల అంతర్దృష్టులను యాక్సెస్ చేయండి',
    'login.phone.label': 'మొబైల్ నంబర్',
    
    // Common
    'common.level': 'స్థాయి',
    'common.rainfall': 'వర్షపాతం',
    'common.recharge': 'రీచార్జ్',
    'common.usage': 'వాడుక',
    'common.confidence': 'విశ్వాసం',
    'common.loading': 'లోడ్ అవుతోంది...',
    'common.error': 'లోపం',
    'common.success': 'విజయం',
    'common.cancel': 'రద్దు చేయండి',
    'common.save': 'సేవ్ చేయండి',
    'common.delete': 'తొలగించండి',
    'common.edit': 'సవరించండి',
    'common.view': 'చూడండి',
    'common.share': 'పంచుకోండి',
    'common.export': 'ఎగుమతి చేయండి'
  }
};

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [currentLanguage, setCurrentLanguage] = useState<Language>('en');
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [simplifiedMode, setSimplifiedMode] = useState(false);

  // Load settings after component mounts to avoid SSR issues
  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('preferred-language');
      if (savedLang && supportedLanguages.some(lang => lang.code === savedLang)) {
        setCurrentLanguage(savedLang as Language);
      }
      
      const savedVoice = localStorage.getItem('voice-enabled');
      if (savedVoice && 'speechSynthesis' in window) {
        setVoiceEnabled(savedVoice === 'true');
      }
      
      const savedSimplified = localStorage.getItem('simplified-mode');
      if (savedSimplified) {
        setSimplifiedMode(savedSimplified === 'true');
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }, []);

  const setLanguage = (language: Language) => {
    setCurrentLanguage(language);
    try {
      localStorage.setItem('preferred-language', language);
    } catch (error) {
      console.error('Error saving language:', error);
    }
  };

  const handleSetVoiceEnabled = (enabled: boolean) => {
    setVoiceEnabled(enabled);
    try {
      localStorage.setItem('voice-enabled', enabled.toString());
    } catch (error) {
      console.error('Error saving voice setting:', error);
    }
  };

  const handleSetSimplifiedMode = (enabled: boolean) => {
    setSimplifiedMode(enabled);
    try {
      localStorage.setItem('simplified-mode', enabled.toString());
    } catch (error) {
      console.error('Error saving simplified mode:', error);
    }
  };

  const t = (key: string): string => {
    try {
      const translation = translations[currentLanguage]?.[key];
      if (translation && translation.trim()) return translation;
      
      // Fallback to English if translation not found
      const englishTranslation = translations['en']?.[key];
      if (englishTranslation && englishTranslation.trim()) return englishTranslation;
      
      // Return a readable fallback instead of the key
      const readableKey = key.split('.').pop()?.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()) || key;
      return readableKey;
    } catch (error) {
      console.error('Translation error for key:', key, error);
      return key.split('.').pop() || key;
    }
  };

  return (
    <LanguageContext.Provider
      value={{
        currentLanguage,
        setLanguage,
        t,
        voiceEnabled,
        setVoiceEnabled: handleSetVoiceEnabled,
        simplifiedMode,
        setSimplifiedMode: handleSetSimplifiedMode,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  
  // Add mapping for Gemini API language names
  const getLanguageName = (code: Language) => {
    const languageMap: Record<Language, string> = {
      'en': 'english',
      'hi': 'hindi',
      'te': 'telugu'
    };
    return languageMap[code] || 'english';
  };

  return {
    ...context,
    currentLanguageName: getLanguageName(context.currentLanguage)
  };
}

export function useTranslation() {
  const { t } = useLanguage();
  return { t };
}