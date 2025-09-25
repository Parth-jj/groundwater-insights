import React from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { useLanguage } from '../contexts/LanguageContext';
import { VoiceHelper } from './VoiceHelper';

interface SimplifiedCardProps {
  title: string;
  subtitle?: string;
  status?: 'safe' | 'moderate' | 'critical';
  icon?: React.ReactNode;
  value?: string | number;
  unit?: string;
  onClick?: () => void;
  children?: React.ReactNode;
}

const statusConfig = {
  safe: {
    color: 'bg-green-500',
    bgColor: 'bg-green-50',
    textColor: 'text-green-700',
    icon: '✓',
    text: 'Safe / सुरक्षित'
  },
  moderate: {
    color: 'bg-yellow-500', 
    bgColor: 'bg-yellow-50',
    textColor: 'text-yellow-700',
    icon: '⚠',
    text: 'Moderate / मध्यम'
  },
  critical: {
    color: 'bg-red-500',
    bgColor: 'bg-red-50', 
    textColor: 'text-red-700',
    icon: '!',
    text: 'Critical / गंभीर'
  }
};

export function SimplifiedCard({ 
  title, 
  subtitle, 
  status, 
  icon, 
  value, 
  unit, 
  onClick, 
  children 
}: SimplifiedCardProps) {
  const { simplifiedMode } = useLanguage();
  
  if (!simplifiedMode) {
    return (
      <Card className="p-4" onClick={onClick}>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              {icon && <div className="text-xl">{icon}</div>}
              <h4 className="text-sm">{title}</h4>
              {title && <VoiceHelper text={title} />}
            </div>
            {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
            {value && (
              <div className="mt-2">
                <span className="text-lg">{value}</span>
                {unit && <span className="text-sm text-gray-500 ml-1">{unit}</span>}
              </div>
            )}
          </div>
          {status && (
            <Badge className={`${statusConfig[status].bgColor} ${statusConfig[status].textColor} border-0`}>
              {statusConfig[status].text}
            </Badge>
          )}
        </div>
        {children}
      </Card>
    );
  }

  // Simplified mode - larger, more visual
  const statusStyle = status ? statusConfig[status] : null;
  
  return (
    <Card 
      className={`p-6 ${statusStyle?.bgColor || 'bg-white'} border-2 ${onClick ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''}`}
      onClick={onClick}
    >
      <div className="text-center space-y-4">
        {/* Large visual indicator */}
        <div className="flex justify-center">
          {status ? (
            <div className={`w-16 h-16 ${statusStyle.color} rounded-full flex items-center justify-center`}>
              <span className="text-white text-2xl">{statusStyle.icon}</span>
            </div>
          ) : icon ? (
            <div className="text-4xl">{icon}</div>
          ) : null}
        </div>
        
        {/* Title with voice */}
        <div className="space-y-2">
          <div className="flex items-center justify-center space-x-2">
            <h3 className="text-xl text-center">{title}</h3>
            {title && <VoiceHelper text={title} />}
          </div>
          
          {subtitle && (
            <div className="flex items-center justify-center space-x-2">
              <p className="text-lg text-gray-600 text-center">{subtitle}</p>
              <VoiceHelper text={subtitle} />
            </div>
          )}
        </div>
        
        {/* Large value display */}
        {value && (
          <div className="py-4">
            <div className="text-3xl text-center">
              {value}
              {unit && <span className="text-xl text-gray-500 ml-2">{unit}</span>}
            </div>
          </div>
        )}
        
        {/* Status text */}
        {status && (
          <div className={`text-lg ${statusStyle.textColor} text-center p-3 rounded-lg ${statusStyle.bgColor}`}>
            <div className="flex items-center justify-center space-x-2">
              <span>{statusStyle.text}</span>
              <VoiceHelper text={statusStyle.text} />
            </div>
          </div>
        )}
        
        {children}
      </div>
    </Card>
  );
}

// Large button for simplified mode
export function SimplifiedButton({ 
  children, 
  onClick, 
  variant = 'default',
  icon,
  className = ''
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'default' | 'outline';
  icon?: React.ReactNode;
  className?: string;
}) {
  const { simplifiedMode } = useLanguage();
  
  if (!simplifiedMode) {
    return (
      <button 
        onClick={onClick}
        className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg ${
          variant === 'outline' 
            ? 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50' 
            : 'bg-[#0077B6] text-white hover:bg-blue-700'
        } ${className}`}
      >
        {icon && <span>{icon}</span>}
        <span>{children}</span>
      </button>
    );
  }
  
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center justify-center space-x-3 px-6 py-4 rounded-xl text-lg transition-all hover:shadow-lg ${
        variant === 'outline' 
          ? 'border-2 border-gray-300 bg-white text-gray-700 hover:bg-gray-50' 
          : 'bg-[#0077B6] text-white hover:bg-blue-700 shadow-md'
      } ${className}`}
    >
      {icon && <span className="text-2xl">{icon}</span>}
      <span>{children}</span>
      {children && <VoiceHelper text={children?.toString() || ''} />}
    </button>
  );
}