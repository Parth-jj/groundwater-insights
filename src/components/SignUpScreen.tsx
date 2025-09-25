import React, { useState, useEffect } from 'react';
import { User, Phone, Shield, ArrowRight, Loader2, CheckCircle, AlertTriangle, Globe } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useTranslation } from '../contexts/LanguageContext';
import { EnhancedVoiceHelper } from './EnhancedVoiceHelper';
import { api } from '../utils/api';

interface SignUpScreenProps {
  phone: string;
  countryCode: string;
  onSignupComplete: (userData: any) => void;
  onBack: () => void;
}

interface CountryInfo {
  code: string;
  name: string;
  flag: string;
}

export function SignUpScreen({ phone, countryCode, onSignupComplete, onBack }: SignUpScreenProps) {
  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [name, setName] = useState('');
  const [nationality, setNationality] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [warning, setWarning] = useState('');
  const [fullPhone, setFullPhone] = useState('');
  const [countryCodes, setCountryCodes] = useState<Record<string, CountryInfo>>({});
  const [isDemoMode, setIsDemoMode] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    loadCountryCodes();
    setFullPhone(`${countryCode}${phone}`);
    setIsDemoMode(phone === '9999999999');
  }, [phone, countryCode]);

  const loadCountryCodes = async () => {
    try {
      const response = await api.getCountryCodes();
      setCountryCodes(response.countryCodes || {});
    } catch (error) {
      console.error('Failed to load country codes:', error);
    }
  };

  const validateForm = () => {
    if (!name.trim()) {
      setError('Please enter your full name');
      return false;
    }
    if (name.trim().length < 2) {
      setError('Name must be at least 2 characters long');
      return false;
    }
    if (!nationality) {
      setError('Please select your nationality');
      return false;
    }
    return true;
  };

  const handleSignupSubmit = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      setError('');
      setSuccess('');
      setWarning('');

      const response = await api.signupMobile(name.trim(), phone, countryCode, nationality);
      
      if (response.error) {
        setError(response.error);
        return;
      }

      if (response.demoMode) {
        setIsDemoMode(true);
        setWarning(response.warning || 'Demo mode enabled - Use OTP: 123456');
        setSuccess('Demo OTP: 123456');
      } else {
        setSuccess(response.message || 'OTP sent successfully to your mobile number!');
      }
      
      setStep('otp');
      
      // Auto-focus OTP input after a short delay
      setTimeout(() => {
        const otpInput = document.querySelector('input[name="otp"]') as HTMLInputElement;
        if (otpInput) otpInput.focus();
      }, 100);

    } catch (error: any) {
      console.error('Failed to send signup OTP:', error);
      setError(error.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOTPVerification = async () => {
    if (otp.length !== 6) {
      setError('Please enter the complete 6-digit OTP');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setWarning('');

      const response = await api.completeSignup(fullPhone, otp);
      
      if (response.error) {
        setError(response.error);
        return;
      }

      setSuccess(response.message || 'Account created successfully!');
      
      // Call onSignupComplete with user data
      onSignupComplete({
        user: response.user,
        session: response.session,
        phone: response.phone,
        isNewUser: true
      });

    } catch (error: any) {
      console.error('Failed to verify signup OTP:', error);
      setError(error.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOTPChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(value);
    setError(''); // Clear error when user types
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (step === 'details') {
        handleSignupSubmit();
      } else {
        handleOTPVerification();
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[#2ECC71] rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl mb-2 flex items-center justify-center gap-2">
            Create Account
            <EnhancedVoiceHelper text="Create Account" />
          </h1>
          <p className="text-gray-600 flex items-center justify-center gap-2">
            Join Groundwater Insights
            <EnhancedVoiceHelper text="Join Groundwater Insights" />
          </p>
        </div>

        {/* Signup Card */}
        <Card className="p-6 shadow-lg">
          {step === 'details' ? (
            <div className="space-y-6">
              {/* Phone Number Display */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Phone className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-800">Mobile Number</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">
                    {Object.values(countryCodes).find(c => c.code === countryCode)?.flag || '🌍'}
                  </span>
                  <span className="font-mono text-lg">{fullPhone}</span>
                  {isDemoMode && (
                    <Badge className="bg-blue-100 text-blue-700 text-xs ml-2">
                      Demo Mode
                    </Badge>
                  )}
                </div>
              </div>

              {/* Name Input */}
              <div>
                <label className="block text-sm mb-2 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Full Name *
                  <EnhancedVoiceHelper text="Full Name" />
                </label>
                <Input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError('');
                  }}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter your full name"
                  className="text-lg"
                  maxLength={50}
                />
                <p className="text-xs text-gray-500 mt-1">
                  This will be displayed in your profile
                </p>
              </div>

              {/* Nationality Selection */}
              <div>
                <label className="block text-sm mb-2 flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  Nationality *
                  <EnhancedVoiceHelper text="Nationality" />
                </label>
                <Select value={nationality} onValueChange={(value) => {
                  setNationality(value);
                  setError('');
                }}>
                  <SelectTrigger className="text-lg">
                    <SelectValue placeholder="Select your nationality" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(countryCodes).map(([key, country]) => (
                      <SelectItem key={key} value={key}>
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{country.flag}</span>
                          <span>{country.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500 mt-1">
                  This helps us provide relevant water data for your region
                </p>
              </div>

              {warning && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p className="text-yellow-700 text-sm flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    {warning}
                  </p>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              {success && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-green-700 text-sm flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    {success}
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <Button
                  onClick={handleSignupSubmit}
                  disabled={loading || !name.trim() || !nationality}
                  className="w-full bg-[#2ECC71] hover:bg-[#27AE60] text-lg py-3"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  ) : (
                    <ArrowRight className="w-5 h-5 mr-2" />
                  )}
                  {loading ? 'Creating Account...' : 'Create Account'}
                </Button>

                <Button
                  variant="ghost"
                  onClick={onBack}
                  disabled={loading}
                  className="w-full text-gray-600"
                >
                  Back to Login
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <label className="block text-sm flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Enter Verification Code
                    <EnhancedVoiceHelper text="Enter Verification Code" />
                  </label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setStep('details');
                      setOtp('');
                      setError('');
                      setSuccess('');
                    }}
                    className="text-[#2ECC71]"
                  >
                    Edit Details
                  </Button>
                </div>
                
                <div className="text-sm text-gray-600 mb-4 flex items-center gap-2">
                  <span>OTP sent to {fullPhone}</span>
                  <EnhancedVoiceHelper text={`OTP sent to ${fullPhone}`} />
                  {isDemoMode && (
                    <Badge className="bg-blue-100 text-blue-700 text-xs">
                      Demo Mode
                    </Badge>
                  )}
                </div>

                {isDemoMode && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                    <p className="text-blue-700 text-sm text-center">
                      Demo OTP: <span className="font-mono text-lg">123456</span>
                    </p>
                  </div>
                )}

                <Input
                  name="otp"
                  type="tel"
                  value={otp}
                  onChange={handleOTPChange}
                  onKeyPress={handleKeyPress}
                  placeholder="000000"
                  className="text-center text-2xl tracking-[0.5em] font-mono"
                  maxLength={6}
                />
                
                <p className="text-xs text-gray-500 mt-2 text-center">
                  Enter the 6-digit code sent to your mobile
                </p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              {success && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-green-700 text-sm flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    {success}
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <Button
                  onClick={handleOTPVerification}
                  disabled={loading || otp.length !== 6}
                  className="w-full bg-[#2ECC71] hover:bg-[#27AE60] text-lg py-3"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  ) : (
                    <CheckCircle className="w-5 h-5 mr-2" />
                  )}
                  {loading ? 'Verifying...' : 'Verify & Complete'}
                </Button>

                <Button
                  variant="ghost"
                  onClick={handleSignupSubmit}
                  disabled={loading}
                  className="w-full text-[#2ECC71]"
                >
                  Resend OTP
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* Terms Notice */}
        <div className="text-center mt-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-xs text-green-700 mb-2">
              🌍 Welcome to India's Groundwater Monitoring Network
            </p>
            <p className="text-xs text-green-600">
              By creating an account, you agree to help preserve water resources and contribute to sustainable water management across India's 5,260+ monitoring stations.
            </p>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-4 text-center">
          <Badge className="bg-green-50 text-green-700 border-green-200">
            <Shield className="w-3 h-3 mr-1" />
            Secured Registration Process
          </Badge>
          <p className="text-xs text-gray-500 mt-2">
            Your data is protected with enterprise-grade security
          </p>
          {isDemoMode && (
            <p className="text-xs text-blue-600 mt-1">
              Demo mode - No real SMS sent
            </p>
          )}
        </div>
      </div>
    </div>
  );
}