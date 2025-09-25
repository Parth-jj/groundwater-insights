import { projectId, publicAnonKey } from './supabase/info';
import { fallbackApi } from './fallbackData';

const BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-43c14cc2`;

class APIError extends Error {
  status: number;
  
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// Global flag to track if we should use fallback mode
let useFallbackMode = false;
let fallbackModeReason = '';

const makeRequest = async (endpoint: string, options: RequestInit = {}) => {
  // If fallback mode is enabled, don't make network requests
  if (useFallbackMode) {
    throw new APIError(`Fallback mode active: ${fallbackModeReason}`, 0);
  }

  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${publicAnonKey}`,
    ...options.headers,
  };

  console.log('Making API request to:', url);

  try {
    // Create a timeout promise to prevent hanging - reduced to 8 seconds for faster fallback
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
      console.log('Request timed out, aborting...');
    }, 8000); // 8 second timeout

    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    console.log('API response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: `HTTP ${response.status}: ${response.statusText}` }));
      console.error('API error response:', errorData);
      
      // If it's a server error, enable fallback mode
      if (response.status >= 500) {
        useFallbackMode = true;
        fallbackModeReason = `Server error: ${response.status}`;
        console.log('Enabling fallback mode due to server error');
      }
      
      throw new APIError(errorData.error || `HTTP ${response.status}: ${response.statusText}`, response.status);
    }

    const data = await response.json();
    console.log('API response data:', data);
    return data;
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }
    
    console.error('API request failed:', error);
    console.error('Request URL:', url);
    console.error('Request options:', { ...options, headers });
    
    // Handle abort errors (timeouts)
    if (error.name === 'AbortError') {
      useFallbackMode = true;
      fallbackModeReason = 'Request timeout - server not responding';
      console.log('Enabling fallback mode due to timeout');
      throw new APIError('Request timed out. Please try again later.', 0);
    }
    
    // Enable fallback mode for network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      useFallbackMode = true;
      fallbackModeReason = 'Unable to connect to backend server';
      console.log('Enabling fallback mode due to network error');
    }
    
    // Provide more specific error messages
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new APIError('Unable to connect to backend server. Please try again later.', 0);
    }
    
    throw new APIError(`Network error: ${error.message}`, 0);
  }
};

export const api = {
  // Check if we're in fallback mode
  isInFallbackMode() {
    return useFallbackMode;
  },

  getFallbackReason() {
    return fallbackModeReason;
  },

  // Force enable/disable fallback mode
  setFallbackMode(enabled: boolean, reason = '') {
    useFallbackMode = enabled;
    fallbackModeReason = reason;
    console.log(`Fallback mode ${enabled ? 'enabled' : 'disabled'}:`, reason);
  },

  // Station endpoints with fallback
  async initializeStations() {
    try {
      return await makeRequest('/init-stations', { method: 'POST' });
    } catch (error) {
      console.log('Using fallback for initializeStations');
      return fallbackApi.initializeStations();
    }
  },

  async getStations() {
    try {
      return await makeRequest('/stations');
    } catch (error) {
      console.log('Using fallback for getStations');
      return fallbackApi.getStations();
    }
  },

  async getStation(id: number) {
    try {
      return await makeRequest(`/stations/${id}`);
    } catch (error) {
      console.log('Using fallback for getStation');
      return fallbackApi.getStation(id);
    }
  },

  async getStationsByState(state: string) {
    try {
      return await makeRequest(`/stations/state/${encodeURIComponent(state)}`);
    } catch (error) {
      console.log('Using fallback for getStationsByState');
      return fallbackApi.getStationsByState(state);
    }
  },

  async updateStation(id: number, data: { level: number; trend: string }) {
    try {
      return await makeRequest(`/stations/${id}/update`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch (error) {
      console.log('Using fallback for updateStation');
      return fallbackApi.updateStation(id, data);
    }
  },

  async getStationHistory(id: number) {
    try {
      return await makeRequest(`/stations/${id}/history`);
    } catch (error) {
      console.log('Using fallback for getStationHistory');
      return fallbackApi.getStationHistory(id);
    }
  },

  async searchStations(query: string) {
    try {
      return await makeRequest(`/search?q=${encodeURIComponent(query)}`);
    } catch (error) {
      console.log('Using fallback for searchStations');
      return fallbackApi.searchStations(query);
    }
  },

  // Statistics
  async getStats() {
    try {
      return await makeRequest('/stats');
    } catch (error) {
      console.log('Using fallback for getStats');
      return fallbackApi.getStats();
    }
  },

  // User endpoints
  async signup(userData: { email: string; password: string; name: string; role?: string }) {
    try {
      return await makeRequest('/signup', {
        method: 'POST',
        body: JSON.stringify(userData),
      });
    } catch (error) {
      console.log('Using fallback for signup');
      return fallbackApi.signup(userData);
    }
  },

  async getProfile(accessToken: string) {
    try {
      return await makeRequest('/profile', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    } catch (error) {
      console.log('Using fallback for getProfile');
      return fallbackApi.getProfile(accessToken);
    }
  },

  async updateProfile(accessToken: string, updates: any) {
    try {
      return await makeRequest('/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(updates),
      });
    } catch (error) {
      console.log('Using fallback for updateProfile');
      return fallbackApi.updateProfile(accessToken, updates);
    }
  },

  // Health check with faster timeout
  async healthCheck() {
    try {
      // Use a shorter timeout for health checks
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
      
      const response = await fetch(`${BASE_URL}/health`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`Health check failed: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.log('Health check failed, using fallback mode');
      useFallbackMode = true;
      fallbackModeReason = 'Health check failed';
      return fallbackApi.healthCheck();
    }
  },

  // Check server connectivity
  async checkConnectivity() {
    try {
      await this.healthCheck();
      return { connected: true, fallbackMode: false };
    } catch (error) {
      return { 
        connected: false, 
        fallbackMode: useFallbackMode,
        reason: fallbackModeReason || 'Server unreachable'
      };
    }
  },



  // Gemini AI Integration
  async translateText(text: string, targetLanguage: string) {
    try {
      return await makeRequest('/gemini/translate', {
        method: 'POST',
        body: JSON.stringify({ text, targetLanguage }),
      });
    } catch (error) {
      console.log('Translation unavailable, returning original text');
      return {
        originalText: text,
        translatedText: text,
        targetLanguage: targetLanguage,
        error: 'Translation temporarily unavailable'
      };
    }
  },

  async generateSummary(stationData: any, environmentalData: any, language: string) {
    try {
      return await makeRequest('/gemini/summary', {
        method: 'POST',
        body: JSON.stringify({ stationData, environmentalData, language }),
      });
    } catch (error) {
      console.log('AI summary unavailable, using fallback');
      return {
        summary: `Current groundwater status: ${stationData?.total || 0} stations monitored. ${stationData?.critical || 0} stations in critical condition, ${stationData?.safe || 0} stations safe. Monitor water levels regularly and implement conservation measures where needed.`,
        language: language,
        dataTimestamp: new Date().toISOString(),
        keyMetrics: {
          totalStations: stationData?.total || 0,
          criticalStations: stationData?.critical || 0,
          safeStations: stationData?.safe || 0,
          rechargeScore: environmentalData?.highRechargePotential || 0
        },
        error: 'AI analysis temporarily unavailable'
      };
    }
  },

  async analyzeStation(stationData: any, weatherData: any, language: string) {
    try {
      return await makeRequest('/gemini/analyze-station', {
        method: 'POST',
        body: JSON.stringify({ stationData, weatherData, language }),
      });
    } catch (error) {
      console.log('Station analysis unavailable, using fallback');
      return {
        analysis: `Station ${stationData?.name || 'Unknown'} currently shows ${stationData?.level || 'unknown'} meter water level with ${stationData?.status || 'unknown'} status. Regular monitoring recommended.`,
        stationId: stationData?.id,
        stationName: stationData?.name,
        language: language,
        timestamp: new Date().toISOString(),
        error: 'AI analysis temporarily unavailable'
      };
    }
  },

  // Enhanced Phone Authentication
  async getCountryCodes() {
    try {
      return await makeRequest('/auth/country-codes');
    } catch (error) {
      console.log('Using fallback for country codes');
      return {
        countryCodes: {
          'IN': { code: '+91', name: 'India', flag: '🇮🇳' },
          'US': { code: '+1', name: 'United States', flag: '🇺🇸' },
          'UK': { code: '+44', name: 'United Kingdom', flag: '🇬🇧' },
          'AU': { code: '+61', name: 'Australia', flag: '🇦🇺' },
          'CA': { code: '+1', name: 'Canada', flag: '🇨🇦' },
        }
      };
    }
  },

  async checkRegistration(phone: string, countryCode: string) {
    try {
      return await makeRequest('/auth/check-registration', {
        method: 'POST',
        body: JSON.stringify({ phone, countryCode }),
      });
    } catch (error) {
      console.error('Failed to check registration:', error);
      // If we can't check registration, assume user needs to signup to be safe
      return {
        isRegistered: false,
        phone: `${countryCode}${phone}`,
        error: 'Could not verify registration status'
      };
    }
  },

  async signupMobile(name: string, phone: string, countryCode: string, nationality: string) {
    try {
      return await makeRequest('/auth/signup-mobile', {
        method: 'POST',
        body: JSON.stringify({ name, phone, countryCode, nationality }),
      });
    } catch (error) {
      console.error('Failed to signup with mobile:', error);
      // For demo purposes, if backend is down, simulate OTP sending
      if (phone === '9999999999') {
        return {
          message: 'Demo OTP sent successfully (offline mode)',
          phone: `${countryCode}${phone}`,
          demoMode: true,
          warning: 'Demo mode enabled - Use OTP: 123456'
        };
      }
      throw error;
    }
  },

  async completeSignup(phone: string, otp: string) {
    try {
      return await makeRequest('/auth/complete-signup', {
        method: 'POST',
        body: JSON.stringify({ phone, otp }),
      });
    } catch (error) {
      console.error('Failed to complete signup:', error);
      // For demo purposes, if backend is down and it's demo mode
      if (phone.includes('9999999999') && otp === '123456') {
        const mockUser = {
          id: `demo_user_${Date.now()}`,
          name: 'Demo User',
          phone: phone,
          countryCode: phone.split('9999999999')[0],
          nationality: 'IN',
          role: 'general',
          preferences: {
            language: 'english',
            simplifiedMode: false,
            notifications: true
          },
          verified: true,
          createdAt: new Date().toISOString()
        };
        
        return {
          message: 'Demo account created successfully (offline mode)',
          user: mockUser,
          session: { access_token: `demo_token_${Date.now()}` },
          phone: phone
        };
      }
      throw error;
    }
  },

  async sendOTP(phone: string, countryCode?: string, demoMode = false) {
    try {
      return await makeRequest('/auth/send-otp', {
        method: 'POST',
        body: JSON.stringify({ phone, countryCode, demoMode }),
      });
    } catch (error) {
      console.error('Failed to send OTP:', error);
      // For demo numbers, provide fallback
      if (phone.includes('9999999999') || demoMode) {
        return {
          message: 'Demo OTP sent successfully (offline mode)',
          phone: phone,
          demoMode: true,
          warning: 'Demo mode enabled - Use OTP: 123456'
        };
      }
      throw error;
    }
  },

  async verifyOTP(phone: string, otp: string, demoMode = false) {
    try {
      return await makeRequest('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ phone, otp, demoMode }),
      });
    } catch (error) {
      console.error('Failed to verify OTP:', error);
      // For demo numbers with correct OTP, provide fallback
      if ((phone.includes('9999999999') || demoMode) && otp === '123456') {
        const mockUser = {
          id: `demo_user_${Date.now()}`,
          name: 'Demo User',
          phone: phone,
          role: 'general',
          preferences: {
            language: 'english',
            simplifiedMode: false,
            notifications: true
          },
          verified: true,
          createdAt: new Date().toISOString()
        };
        
        return {
          message: 'Demo login successful (offline mode)',
          user: mockUser,
          session: { access_token: `demo_token_${Date.now()}` },
          phone: phone,
          demoMode: true,
          warning: 'Demo mode - No real SMS sent'
        };
      }
      throw error;
    }
  },

  // Session management
  async validateSession(token: string) {
    try {
      return await makeRequest('/auth/validate-session', {
        method: 'POST',
        body: JSON.stringify({ token }),
      });
    } catch (error) {
      console.error('Failed to validate session:', error);
      return {
        valid: false,
        error: 'Session validation failed'
      };
    }
  },

  async logout(token: string) {
    try {
      return await makeRequest('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ token }),
      });
    } catch (error) {
      console.error('Failed to logout:', error);
      // Even if logout fails, return success for UX
      return { message: 'Logged out successfully' };
    }
  },

  // System statistics
  async getAuthStats() {
    try {
      return await makeRequest('/auth/stats');
    } catch (error) {
      console.log('Using fallback for auth stats');
      return {
        stats: {
          users: { total: 0, today: 0, thisMonth: 0 },
          stations: { total: 0, active: 0, safe: 0, moderate: 0, critical: 0 },
          system: {
            uptime: 'N/A',
            lastUpdated: new Date().toISOString(),
            apiVersion: '1.0.0',
            environment: 'fallback'
          }
        }
      };
    }
  },
};

export { APIError };