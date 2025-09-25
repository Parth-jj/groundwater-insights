import React from 'react';
import { Home, BarChart3, TrendingUp, User, Heart } from 'lucide-react';
import { Screen } from '../App';
import { useTranslation } from '../contexts/LanguageContext';

interface NavigationProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
}



export function Navigation({ currentScreen, onNavigate }: NavigationProps) {
  const { t } = useTranslation();
  
  const navItems = [
    { id: 'home' as Screen, icon: Home, label: t('nav.home') },
    { id: 'data' as Screen, icon: BarChart3, label: t('nav.data') },
    { id: 'forecast' as Screen, icon: TrendingUp, label: t('nav.forecast') },
    { id: 'impact' as Screen, icon: Heart, label: t('nav.impact') },
    { id: 'profile' as Screen, icon: User, label: t('nav.profile') },
  ];
  return (
    <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-pb">
      <div className="flex justify-around items-center py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentScreen === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center py-2 px-3 rounded-lg transition-colors ${
                isActive
                  ? 'text-[#0077B6] bg-blue-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-xs">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}