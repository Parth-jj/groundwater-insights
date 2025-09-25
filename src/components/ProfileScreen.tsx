import React, { useState } from 'react';
import { ArrowLeft, User, BookmarkIcon, Bell, Settings, HelpCircle, LogOut, Edit, MapPin, Star, Volume2, Accessibility, Globe, UserPlus } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Switch } from './ui/switch';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Separator } from './ui/separator';
import { Screen } from '../App';
import { useLanguage, useTranslation } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { LanguageSelector } from './LanguageSelector';
import { VoiceHelperSimple } from './VoiceHelperSimple';
import { ErrorBoundary } from './ErrorBoundary';
import { AuthScreen } from './AuthScreen';
import { AdminPanel } from './AdminPanel';

interface ProfileScreenProps {
  onNavigate: (screen: Screen) => void;
}



const bookmarkedStations = [
  { name: 'Delhi Central', state: 'Delhi', status: 'safe' },
  { name: 'Mumbai West', state: 'Maharashtra', status: 'moderate' },
  { name: 'Bangalore South', state: 'Karnataka', status: 'critical' }
];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'safe': return 'bg-green-100 text-green-700 border-green-200';
    case 'moderate': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    case 'critical': return 'bg-red-100 text-red-700 border-red-200';
    default: return 'bg-gray-100 text-gray-700 border-gray-200';
  }
};

export function ProfileScreen({ onNavigate }: ProfileScreenProps) {
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [showAuthScreen, setShowAuthScreen] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const { voiceEnabled, setVoiceEnabled, simplifiedMode, setSimplifiedMode, t } = useLanguage();
  const { user, signOut, loading } = useAuth();
  const [notifications, setNotifications] = useState({
    critical: true,
    weekly: true,
    monthly: false,
    forecast: true
  });

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  if (showAuthScreen) {
    return (
      <AuthScreen
        onBack={() => setShowAuthScreen(false)}
        onSuccess={() => {
          setShowAuthScreen(false);
          // User is now signed in, component will re-render with user data
        }}
      />
    );
  }

  if (showAdminPanel) {
    return (
      <AdminPanel
        onClose={() => setShowAdminPanel(false)}
      />
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-[#0077B6] text-white px-6 py-6">
        <div className="flex items-center mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('home')}
            className="text-white hover:bg-white/20 mr-3 p-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl">Profile & Settings</h1>
            <p className="text-blue-100 text-sm">Customize your experience</p>
          </div>
        </div>
      </div>

      {/* Profile Info */}
      <div className="px-6 py-4">
        <Card className="p-4">
          {user ? (
            <>
              <div className="flex items-center space-x-4 mb-4">
                <Avatar className="w-16 h-16">
                  <AvatarImage src="/placeholder-avatar.jpg" />
                  <AvatarFallback className="text-lg bg-[#0077B6] text-white">
                    {user.name?.substring(0, 2).toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="mb-1">{user.name || 'User'}</h3>
                  <p className="text-sm text-gray-600">{user.phone}</p>
                </div>
                <Button size="sm" variant="outline">
                  <Edit className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="grid grid-cols-3 gap-4 text-center text-sm">
                <div>
                  <div className="text-lg">47</div>
                  <div className="text-gray-500">Stations</div>
                </div>
                <div>
                  <div className="text-lg">12</div>
                  <div className="text-gray-500">Reports</div>
                </div>
                <div>
                  <div className="text-lg">3</div>
                  <div className="text-gray-500">Alerts</div>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <UserPlus className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="mb-2">Sign In for Full Access</h3>
              <p className="text-sm text-gray-600 mb-4">
                Save your preferences, bookmark stations, and get personalized insights
              </p>
              <Button 
                onClick={() => setShowAuthScreen(true)}
                className="bg-[#0077B6] hover:bg-[#005A87]"
              >
                Sign In / Create Account
              </Button>
            </div>
          )}
        </Card>
      </div>



      {/* Bookmarked Stations */}
      <div className="px-6 mb-4">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h4>Bookmarked Stations</h4>
            <Badge variant="secondary">{bookmarkedStations.length}</Badge>
          </div>
          <div className="space-y-3">
            {bookmarkedStations.map((station, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <BookmarkIcon className="w-4 h-4 text-[#0077B6]" />
                  <div>
                    <div className="text-sm">{station.name}</div>
                    <div className="text-xs text-gray-500">{station.state}</div>
                  </div>
                </div>
                <Badge className={getStatusColor(station.status)}>
                  {station.status}
                </Badge>
              </div>
            ))}
          </div>
          <Button variant="outline" size="sm" className="w-full mt-3">
            Manage Bookmarks
          </Button>
        </Card>
      </div>

      {/* Accessibility Settings */}
      <div className="px-6 mb-4">
        <Card className="p-4">
          <div className="flex items-center space-x-2 mb-4">
            <Accessibility className="w-5 h-5 text-[#0077B6]" />
            <h4>Accessibility & Language</h4>
            <VoiceHelperSimple text="Accessibility and Language Settings" />
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Volume2 className="w-5 h-5 text-blue-500" />
                <div>
                  <div className="text-sm">Voice Assistant</div>
                  <div className="text-xs text-gray-500">Enable text-to-speech and voice input</div>
                </div>
              </div>
              <Switch 
                checked={voiceEnabled} 
                onCheckedChange={setVoiceEnabled}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Accessibility className="w-5 h-5 text-green-500" />
                <div>
                  <div className="text-sm">Simplified Mode</div>
                  <div className="text-xs text-gray-500">Larger buttons and simpler interface</div>
                </div>
              </div>
              <Switch 
                checked={simplifiedMode} 
                onCheckedChange={setSimplifiedMode}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Globe className="w-5 h-5 text-purple-500" />
                <div>
                  <div className="text-sm">Language / भाषा</div>
                  <div className="text-xs text-gray-500">Change app language</div>
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowLanguageSelector(!showLanguageSelector)}
              >
                Change
              </Button>
            </div>
            
            {showLanguageSelector && (
              <div className="mt-4">
                <LanguageSelector onClose={() => setShowLanguageSelector(false)} showTitle={false} />
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Notification Settings */}
      <div className="px-6 mb-4">
        <Card className="p-4">
          <h4 className="mb-4">Notification Settings</h4>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Bell className="w-5 h-5 text-red-500" />
                <div>
                  <div className="text-sm">Critical Alerts</div>
                  <div className="text-xs text-gray-500">Water level emergencies</div>
                </div>
              </div>
              <Switch 
                checked={notifications.critical} 
                onCheckedChange={(checked) => setNotifications({...notifications, critical: checked})}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Bell className="w-5 h-5 text-blue-500" />
                <div>
                  <div className="text-sm">Weekly Reports</div>
                  <div className="text-xs text-gray-500">Summary of your regions</div>
                </div>
              </div>
              <Switch 
                checked={notifications.weekly} 
                onCheckedChange={(checked) => setNotifications({...notifications, weekly: checked})}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Bell className="w-5 h-5 text-green-500" />
                <div>
                  <div className="text-sm">Monthly Analysis</div>
                  <div className="text-xs text-gray-500">Detailed trend analysis</div>
                </div>
              </div>
              <Switch 
                checked={notifications.monthly} 
                onCheckedChange={(checked) => setNotifications({...notifications, monthly: checked})}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Bell className="w-5 h-5 text-yellow-500" />
                <div>
                  <div className="text-sm">Forecast Updates</div>
                  <div className="text-xs text-gray-500">AI prediction changes</div>
                </div>
              </div>
              <Switch 
                checked={notifications.forecast} 
                onCheckedChange={(checked) => setNotifications({...notifications, forecast: checked})}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="px-6 space-y-3">
        <Button variant="outline" className="w-full justify-start">
          <Settings className="w-5 h-5 mr-3" />
          App Settings
        </Button>
        
        <Button 
          variant="outline" 
          className="w-full justify-start text-purple-600 border-purple-200"
          onClick={() => setShowAdminPanel(true)}
        >
          <Settings className="w-5 h-5 mr-3" />
          System Admin
        </Button>
        
        <Button variant="outline" className="w-full justify-start">
          <HelpCircle className="w-5 h-5 mr-3" />
          Help & Support
        </Button>
        
        <Button variant="outline" className="w-full justify-start">
          <Star className="w-5 h-5 mr-3" />
          Rate App
        </Button>
        
        <Separator className="my-4" />
        
        {user ? (
          <Button 
            variant="outline" 
            className="w-full justify-start text-red-600 border-red-200"
            onClick={handleSignOut}
            disabled={loading}
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sign Out
          </Button>
        ) : (
          <Button 
            variant="outline" 
            className="w-full justify-start text-[#0077B6] border-blue-200"
            onClick={() => setShowAuthScreen(true)}
          >
            <UserPlus className="w-5 h-5 mr-3" />
            Sign In
          </Button>
        )}
      </div>
    </div>
    </ErrorBoundary>
  );
}