import React from 'react';
import { Card } from './ui/card';
import { useLanguage } from '../contexts/LanguageContext';
import { VoiceHelper } from './VoiceHelper';

interface LegendItem {
  icon: string;
  label: string;
  description: string;
  color?: string;
}

const waterLevelIcons: LegendItem[] = [
  {
    icon: '💧',
    label: 'Water Level / पानी का स्तर',
    description: 'How much water is underground',
    color: '#0077B6'
  },
  {
    icon: '🌧️',
    label: 'Rainfall / बारिश',
    description: 'Rain that fills underground water',
    color: '#2ECC71'
  },
  {
    icon: '⚡',
    label: 'Recharge / रीचार्ज',
    description: 'Water going back into ground',
    color: '#F1C40F'
  },
  {
    icon: '🏠',
    label: 'Usage / उपयोग',
    description: 'Water being used by people',
    color: '#E74C3C'
  }
];

const statusIcons: LegendItem[] = [
  {
    icon: '✓',
    label: 'Safe / सुरक्षित',
    description: 'Good water level - no problem',
    color: '#2ECC71'
  },
  {
    icon: '⚠',
    label: 'Moderate / मध्यम', 
    description: 'Water level okay but watch carefully',
    color: '#F1C40F'
  },
  {
    icon: '!',
    label: 'Critical / गंभीर',
    description: 'Low water level - need action',
    color: '#E74C3C'
  }
];

interface IconLegendProps {
  type: 'water' | 'status';
  className?: string;
}

export function IconLegend({ type, className = '' }: IconLegendProps) {
  const { simplifiedMode } = useLanguage();
  
  if (!simplifiedMode) return null;
  
  const items = type === 'water' ? waterLevelIcons : statusIcons;
  
  return (
    <Card className={`p-4 bg-blue-50 border-2 border-blue-200 ${className}`}>
      <div className="flex items-center space-x-2 mb-4">
        <h4 className="text-lg">Understanding the Symbols / प्रतीक समझना</h4>
        <VoiceHelper text="Understanding the Symbols" />
      </div>
      
      <div className="space-y-3">
        {items.map((item, index) => (
          <div key={index} className="flex items-center space-x-3 p-3 bg-white rounded-lg">
            <div 
              className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
              style={{ backgroundColor: `${item.color}20`, color: item.color }}
            >
              {item.icon}
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <div className="text-base" style={{ color: item.color }}>
                  {item.label}
                </div>
                <VoiceHelper text={item.label} />
              </div>
              <div className="text-sm text-gray-600 mt-1">
                {item.description}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
        <div className="flex items-start space-x-2">
          <span className="text-2xl">💡</span>
          <div>
            <div className="text-sm">
              <strong>Tip / सुझाव:</strong> Touch the speaker icon 🔊 next to any text to hear it read aloud.
            </div>
            <div className="text-xs text-gray-600 mt-1">
              किसी भी टेक्स्ट के बगल में स्पीकर आइकन को छूने पर वह जोर से पढ़ा जाएगा।
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

// Quick reference card for common actions
export function QuickGuide() {
  const { simplifiedMode } = useLanguage();
  
  if (!simplifiedMode) return null;
  
  const actions = [
    { icon: '🔍', text: 'Search / खोजें', description: 'Find your area' },
    { icon: '🗺️', text: 'Map / नक्शा', description: 'See all locations' },
    { icon: '📊', text: 'Data / डेटा', description: 'View graphs' },
    { icon: '🎯', text: 'Forecast / पूर्वानुमान', description: 'Future predictions' }
  ];
  
  return (
    <Card className="p-4 bg-green-50 border-2 border-green-200">
      <div className="flex items-center space-x-2 mb-4">
        <h4 className="text-lg">Quick Guide / त्वरित गाइड</h4>
        <VoiceHelper text="Quick Guide" />
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action, index) => (
          <div key={index} className="text-center p-3 bg-white rounded-lg">
            <div className="text-3xl mb-2">{action.icon}</div>
            <div className="text-sm text-green-700 mb-1">{action.text}</div>
            <div className="text-xs text-gray-600">{action.description}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}