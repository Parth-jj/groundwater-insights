import React, { useState } from 'react';
import { OnboardingScreen } from './components/OnboardingScreen';
import { LoginScreen } from './components/LoginScreen';
import { SignUpScreen } from './components/SignUpScreen';
import { HomeScreen } from './components/HomeScreen';
import { DataVisualizationScreen } from './components/DataVisualizationScreen';
import { ForecastScreen } from './components/ForecastScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { ImpactScreen } from './components/ImpactScreen';
import { Navigation } from './components/Navigation';
import { LanguageProvider } from './contexts/LanguageContext';
import { AuthProvider } from './contexts/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SMSTestComponent } from './components/SMSTestComponent';

export type Screen = 'login' | 'signup' | 'onboarding' | 'home' | 'data' | 'forecast' | 'profile' | 'impact' | 'smstest';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [signupData, setSignupData] = useState<any>(null);

  const navigateToScreen = (screen: Screen) => {
    setCurrentScreen(screen);
  };

  const handleLogin = (loginData: any) => {
    if (loginData.needsSignup) {
      // User needs to sign up first
      setSignupData({
        phone: loginData.phone,
        countryCode: loginData.countryCode
      });
      setCurrentScreen('signup');
    } else {
      // Existing user login
      setUserData(loginData);
      setIsLoggedIn(true);
      setCurrentScreen('onboarding');
    }
  };

  const handleSignupComplete = (signupResult: any) => {
    setUserData(signupResult);
    setIsLoggedIn(true);
    setSignupData(null);
    setCurrentScreen('onboarding');
  };

  const handleBackToLogin = () => {
    setSignupData(null);
    setCurrentScreen('login');
  };

  const completeOnboarding = () => {
    setHasCompletedOnboarding(true);
    setCurrentScreen('home');
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'login':
        return (
          <LoginScreen 
            onLogin={handleLogin}
          />
        );
      case 'signup':
        return (
          <SignUpScreen 
            phone={signupData?.phone || ''}
            countryCode={signupData?.countryCode || '+91'}
            onSignupComplete={handleSignupComplete}
            onBack={handleBackToLogin}
          />
        );
      case 'onboarding':
        return <OnboardingScreen onComplete={completeOnboarding} />;
      case 'home':
        return <HomeScreen onNavigate={navigateToScreen} userData={userData} />;
      case 'data':
        return <DataVisualizationScreen onNavigate={navigateToScreen} />;
      case 'forecast':
        return <ForecastScreen onNavigate={navigateToScreen} />;
      case 'profile':
        return <ProfileScreen onNavigate={navigateToScreen} userData={userData} />;
      case 'impact':
        return <ImpactScreen onNavigate={navigateToScreen} />;
      case 'smstest':
        return (
          <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
            <div className="w-full">
              <div className="text-center mb-6">
                <h1 className="text-2xl font-bold mb-2">SMS Integration Test</h1>
                <button 
                  onClick={() => navigateToScreen('login')}
                  className="text-blue-600 text-sm hover:underline"
                >
                  ← Back to Login
                </button>
              </div>
              <SMSTestComponent />
            </div>
          </div>
        );
      default:
        return <HomeScreen onNavigate={navigateToScreen} userData={userData} />;
    }
  };

  return (
    <ErrorBoundary>
      <AuthProvider>
        <LanguageProvider>
          <div className="min-h-screen bg-gray-50 max-w-md mx-auto relative overflow-hidden">
            {renderScreen()}
            {hasCompletedOnboarding && currentScreen !== 'onboarding' && currentScreen !== 'login' && currentScreen !== 'signup' && (
              <Navigation currentScreen={currentScreen} onNavigate={navigateToScreen} />
            )}
          </div>
        </LanguageProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}