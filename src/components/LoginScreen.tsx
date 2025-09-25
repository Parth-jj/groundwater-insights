import React, { useState, useEffect } from 'react';
import { Phone, Shield, ArrowRight, Loader2, CheckCircle, AlertTriangle, Wifi, WifiOff } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { useTranslation } from '../contexts/LanguageContext';
import { EnhancedVoiceHelper } from './EnhancedVoiceHelper';
import { api } from '../utils/api';

interface LoginScreenProps {
  onLogin: (userData: any) => void;
}

interface LoginResponse {
  message: string;
  phone?: string;
  demoMode?: boolean;
  warning?: string;
  error?: string;
  user?: any;
  session?: any;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [warning, setWarning] = useState('');
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'offline'>('checking');
  const { t } = useTranslation();

  // Check connectivity on mount
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const status = await api.checkConnectivity();
        setConnectionStatus(status.connected ? 'connected' : 'offline');
        if (!status.connected) {
          setWarning('Working in offline mode - limited functionality available');
        }
      } catch (error) {
        setConnectionStatus('offline');
        setWarning('Working in offline mode - limited functionality available');
      }
    };

    checkConnection();
  }, []);

  // Format phone number as user types
  const formatPhoneNumber = (value: string) => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');
    
    // Format as: XXXXX XXXXX
    if (digits.length <= 5) {
      return digits;
    } else if (digits.length <= 10) {
      return `${digits.slice(0, 5)} ${digits.slice(5)}`;
    } else {
      return `${digits.slice(0, 5)} ${digits.slice(5, 10)}`;
    }
  };

  const validatePhoneNumber = (phoneNumber: string) => {
    const digits = phoneNumber.replace(/\D/g, '');
    return digits.length === 10 && /^[6-9]/.test(digits);
  };

  const handleSendOTP = async () => {
    const digits = phone.replace(/\D/g, '');
    
    if (!validatePhoneNumber(phone)) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');
      setWarning('');

      // Add timeout protection for the entire operation
      const operationTimeout = setTimeout(() => {
        setLoading(false);
        setError('Operation timed out. Please check your connection and try again.');
      }, 15000); // 15 second total timeout

      try {
        // First check if number is registered
        const registrationCheck = await api.checkRegistration(digits, '+91');
        
        if (!registrationCheck.isRegistered) {
          clearTimeout(operationTimeout);
          // Redirect to signup
          onLogin({
            needsSignup: true,
            phone: digits,
            countryCode: '+91'
          });
          return;
        }

        const response: LoginResponse = await api.sendOTP(digits, '+91', digits === '9999999999');
        
        clearTimeout(operationTimeout);
        
        if (response.error) {
          setError(response.error);
          return;
        }

        // Handle demo mode
        if (response.demoMode) {
          setIsDemoMode(true);
          setWarning(response.warning || 'Demo mode enabled - Use OTP: 123456');
          setSuccess('Demo OTP: 123456');
        } else {
          setSuccess('OTP sent successfully!');
        }
        
        setStep('otp');
        
        // Auto-focus OTP input after a short delay
        setTimeout(() => {
          const otpInput = document.querySelector('input[name="otp"]') as HTMLInputElement;
          if (otpInput) otpInput.focus();
        }, 100);
      } catch (innerError) {
        clearTimeout(operationTimeout);
        throw innerError;
      }

    } catch (error: any) {
      console.error('Failed to send OTP:', error);
      
      // Handle specific error types
      if (error.message.includes('timeout') || error.message.includes('timed out')) {
        setError('Connection timeout. Please check your internet and try again.');
        setConnectionStatus('offline');
      } else if (error.message.includes('Unable to connect')) {
        setError('Unable to connect to server. Working in offline mode.');
        setConnectionStatus('offline');
        // For demo number, allow offline mode
        if (digits === '9999999999') {
          setWarning('Offline mode - Use demo number 99999 99999 and OTP: 123456');
        }
      } else {
        setError(error.message || 'Failed to send OTP. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (otp.length !== 6) {
      setError('Please enter the complete 6-digit OTP');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setWarning('');

      const digits = phone.replace(/\D/g, '');
      const fullPhone = `+91${digits}`;
      const response: LoginResponse = await api.verifyOTP(fullPhone, otp, isDemoMode || otp === '123456');
      
      if (response.error) {
        setError(response.error);
        return;
      }

      // Handle demo mode success
      if (response.demoMode) {
        setSuccess('Demo login successful!');
        if (response.warning) {
          setWarning(response.warning);
        }
      } else {
        setSuccess('Login successful!');
      }
      
      // Call onLogin with user data
      onLogin({
        user: response.user,
        session: response.session,
        phone: response.phone,
        demoMode: response.demoMode
      });

    } catch (error: any) {
      console.error('Failed to verify OTP:', error);
      setError(error.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setPhone(formatted);
    setError(''); // Clear error when user types
  };

  const handleOTPChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(value);
    setError(''); // Clear error when user types
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (step === 'phone') {
        handleSendOTP();
      } else {
        handleVerifyOTP();
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[#0077B6] rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl mb-2 flex items-center justify-center gap-2">
            {t('login.title')}
            <EnhancedVoiceHelper text={t('login.title')} />
          </h1>
          <p className="text-gray-600 flex items-center justify-center gap-2">
            {t('login.subtitle')}
            <EnhancedVoiceHelper text={t('login.subtitle')} />
          </p>
          
          {/* Connection Status */}
          <div className="flex items-center justify-center gap-2 mt-2">
            {connectionStatus === 'checking' ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin text-gray-400" />
                <span className="text-xs text-gray-500">Checking connection...</span>
              </>
            ) : connectionStatus === 'connected' ? (
              <>
                <Wifi className="w-3 h-3 text-green-500" />
                <span className="text-xs text-green-600">Connected</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3 h-3 text-orange-500" />
                <span className="text-xs text-orange-600">Offline Mode</span>
              </>
            )}
          </div>
        </div>

        {/* Login Card */}
        <Card className="p-6 shadow-lg">
          {step === 'phone' ? (
            <div className="space-y-6">
              <div>
                <label className="block text-sm mb-2 flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  {t('login.phone.label')}
                  <EnhancedVoiceHelper text={t('login.phone.label')} />
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 flex items-center">
                    <img 
                      src="https://flagcdn.com/w20/in.png" 
                      alt="India" 
                      className="w-5 h-4 mr-2"
                    />
                    <span className="text-gray-600">+91</span>
                  </div>
                  <Input
                    type="tel"
                    value={phone}
                    onChange={handlePhoneChange}
                    onKeyPress={handleKeyPress}
                    placeholder="XXXXX XXXXX"
                    className="pl-20 text-lg tracking-wider"
                    maxLength={11}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  Your number is secure and will only be used for verification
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

              <Button
                onClick={handleSendOTP}
                disabled={loading || !validatePhoneNumber(phone)}
                className="w-full bg-[#0077B6] hover:bg-[#005a87] text-lg py-3"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                ) : (
                  <ArrowRight className="w-5 h-5 mr-2" />
                )}
                {loading ? 'Sending OTP...' : 'Send OTP'}
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <label className="block text-sm flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Enter OTP
                    <EnhancedVoiceHelper text="Enter OTP" />
                  </label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setStep('phone');
                      setOtp('');
                      setError('');
                      setSuccess('');
                    }}
                    className="text-[#0077B6]"
                  >
                    Change Number
                  </Button>
                </div>
                
                <div className="text-sm text-gray-600 mb-4 flex items-center gap-2">
                  <span>OTP sent to +91 {phone}</span>
                  <EnhancedVoiceHelper text={`OTP sent to +91 ${phone}`} />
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
                  onClick={handleVerifyOTP}
                  disabled={loading || otp.length !== 6}
                  className="w-full bg-[#0077B6] hover:bg-[#005a87] text-lg py-3"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  ) : (
                    <CheckCircle className="w-5 h-5 mr-2" />
                  )}
                  {loading ? 'Verifying...' : 'Verify & Login'}
                </Button>

                <Button
                  variant="ghost"
                  onClick={() => {
                    setStep('phone');
                    setOtp('');
                    setError('');
                    setSuccess('');
                    setWarning('');
                  }}
                  disabled={loading}
                  className="w-full text-[#0077B6]"
                >
                  Resend OTP
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* Quick Demo Access */}
        <div className="text-center mt-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-800 mb-2">
              Quick Demo Access
            </h4>
            <p className="text-xs text-blue-600 mb-3">
              Try the app instantly with demo data
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setPhone('99999 99999');
                setTimeout(() => handleSendOTP(), 100);
              }}
              className="text-blue-600 border-blue-200 hover:bg-blue-50 text-sm"
            >
              Use Demo Mode
            </Button>
          </div>
        </div>

        {/* Mobile authentication required */}
        <div className="text-center mt-4 space-y-2">
          <p className="text-xs text-gray-500">
            Mobile authentication is required to access groundwater insights
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center justify-center gap-2 mb-1">
              <span className="text-lg">🤖</span>
              <span className="text-sm font-medium text-blue-800">AI-Powered Features</span>
            </div>
            <p className="text-xs text-blue-600">
              Voice assistance and text translation available in English, Hindi & Telugu
            </p>
          </div>
        </div>

        {/* Developer Tools */}
        <div className="mt-6 text-center">
          <button
            onClick={() => onNavigate && onNavigate('smstest' as any)}
            className="text-xs text-gray-400 hover:text-blue-600 underline"
          >
            Test SMS Integration
          </button>
        </div>

        {/* Security Notice */}
        <div className="mt-4 text-center">
          <Badge className="bg-blue-50 text-blue-700 border-blue-200">
            <Shield className="w-3 h-3 mr-1" />
            Secured by Supabase Auth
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