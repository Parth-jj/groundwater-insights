import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);



// Gemini API configuration
const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');
const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

// Vonage API configuration
const VONAGE_API_KEY = Deno.env.get('VONAGE_API_KEY');
const VONAGE_API_SECRET = Deno.env.get('VONAGE_API_SECRET');

// Country codes for mobile registration
const countryCodes = {
  'IN': { code: '+91', name: 'India', flag: '🇮🇳' },
  'US': { code: '+1', name: 'United States', flag: '🇺🇸' },
  'UK': { code: '+44', name: 'United Kingdom', flag: '🇬🇧' },
  'AU': { code: '+61', name: 'Australia', flag: '🇦🇺' },
  'CA': { code: '+1', name: 'Canada', flag: '🇨🇦' },
  'DE': { code: '+49', name: 'Germany', flag: '🇩🇪' },
  'FR': { code: '+33', name: 'France', flag: '🇫🇷' },
  'JP': { code: '+81', name: 'Japan', flag: '🇯🇵' },
  'CN': { code: '+86', name: 'China', flag: '🇨🇳' },
  'BR': { code: '+55', name: 'Brazil', flag: '🇧🇷' },
};



// Helper function to call Gemini API
async function callGeminiAPI(prompt: string, systemInstruction?: string) {
  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API key not configured');
  }

  const url = `${GEMINI_BASE_URL}/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`;
  
  const requestBody = {
    contents: [
      {
        parts: [
          {
            text: systemInstruction ? `${systemInstruction}\n\n${prompt}` : prompt
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 1024,
    }
  };

  console.log('Calling Gemini API with prompt:', prompt.substring(0, 100) + '...');

  // Create a timeout controller
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
    console.log('Gemini API request timed out, aborting...');
  }, 15000); // 15 second timeout

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error.name === 'AbortError') {
      throw new Error('Gemini API request timeout - please try again');
    }
    
    throw error;
  }
}

// Helper function to send SMS via Vonage
async function sendSMS(to: string, message: string) {
  if (!VONAGE_API_KEY || !VONAGE_API_SECRET) {
    throw new Error('Vonage API credentials not configured');
  }

  const vonageUrl = 'https://rest.nexmo.com/sms/json';
  
  const formData = new URLSearchParams();
  formData.append('api_key', VONAGE_API_KEY);
  formData.append('api_secret', VONAGE_API_SECRET);
  formData.append('to', to);
  formData.append('from', 'GroundwaterIn'); // Sender ID
  formData.append('text', message);

  console.log(`Sending SMS to ${to}: ${message}`);

  const response = await fetch(vonageUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Vonage SMS API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  
  if (data.messages && data.messages[0] && data.messages[0].status !== '0') {
    throw new Error(`SMS delivery failed: ${data.messages[0]['error-text'] || 'Unknown error'}`);
  }

  return data;
}

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-43c14cc2/health", (c) => {
  return c.json({ status: "ok" });
});

// Enhanced Phone Authentication System

// Validate session token
app.post("/make-server-43c14cc2/auth/validate-session", async (c) => {
  try {
    const { token } = await c.req.json();
    
    if (!token) {
      return c.json({ error: 'Session token is required' }, 400);
    }

    const sessionData = await kv.get(`session_${token}`);
    if (!sessionData) {
      return c.json({ error: 'Invalid session token', code: 'INVALID_SESSION' }, 401);
    }

    // Check if session is expired
    const now = new Date();
    const expiryDate = new Date(sessionData.expiresAt);
    if (now > expiryDate) {
      await kv.del(`session_${token}`);
      return c.json({ error: 'Session expired', code: 'SESSION_EXPIRED' }, 401);
    }

    // Get current user data
    const user = await kv.get(`user_phone_${sessionData.phone}`);
    if (!user) {
      return c.json({ error: 'User not found', code: 'USER_NOT_FOUND' }, 404);
    }

    return c.json({ 
      valid: true,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        countryCode: user.countryCode,
        nationality: user.nationality,
        role: user.role,
        preferences: user.preferences,
        verified: user.verified,
        lastLogin: user.usage?.lastLogin
      },
      session: {
        issuedAt: sessionData.issuedAt,
        expiresAt: sessionData.expiresAt
      }
    });
  } catch (error) {
    console.error('Error validating session:', error);
    return c.json({ error: 'Failed to validate session', details: error.message }, 500);
  }
});

// Logout and invalidate session
app.post("/make-server-43c14cc2/auth/logout", async (c) => {
  try {
    const { token } = await c.req.json();
    
    if (token) {
      await kv.del(`session_${token}`);
    }

    return c.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Error during logout:', error);
    return c.json({ error: 'Failed to logout', details: error.message }, 500);
  }
});

// Get available country codes
app.get("/make-server-43c14cc2/auth/country-codes", (c) => {
  return c.json({ countryCodes });
});

// Check if mobile number is already registered
app.post("/make-server-43c14cc2/auth/check-registration", async (c) => {
  try {
    const { phone, countryCode } = await c.req.json();
    
    if (!phone || !countryCode) {
      return c.json({ error: 'Phone number and country code are required' }, 400);
    }

    const fullPhone = `${countryCode}${phone}`;
    
    // Check rate limiting for this phone number
    const rateLimitKey = `rate_limit_${fullPhone}`;
    const rateLimitData = await kv.get(rateLimitKey) || { attempts: 0, lastAttempt: null };
    
    const now = new Date();
    const lastAttempt = rateLimitData.lastAttempt ? new Date(rateLimitData.lastAttempt) : null;
    
    // Reset attempts if last attempt was more than 1 hour ago
    if (!lastAttempt || (now.getTime() - lastAttempt.getTime()) > (60 * 60 * 1000)) {
      rateLimitData.attempts = 0;
    }
    
    // Check if rate limit exceeded (max 5 attempts per hour)
    if (rateLimitData.attempts >= 5) {
      return c.json({ 
        error: 'Too many attempts. Please try again after 1 hour.',
        code: 'RATE_LIMIT_EXCEEDED'
      }, 429);
    }

    const user = await kv.get(`user_phone_${fullPhone}`);
    
    // Update rate limiting data
    rateLimitData.attempts += 1;
    rateLimitData.lastAttempt = now.toISOString();
    await kv.set(rateLimitKey, rateLimitData);
    
    return c.json({ 
      isRegistered: !!user,
      phone: fullPhone,
      countryInfo: countryCodes[countryCode.replace('+', '').substring(0, 2)] || null
    });
  } catch (error) {
    console.error('Error checking registration:', error);
    return c.json({ error: 'Failed to check registration', details: error.message }, 500);
  }
});

// Mobile number signup with OTP
app.post("/make-server-43c14cc2/auth/signup-mobile", async (c) => {
  try {
    const { name, phone, countryCode, nationality } = await c.req.json();
    
    if (!name || !phone || !countryCode || !nationality) {
      return c.json({ error: 'All fields are required' }, 400);
    }

    const fullPhone = `${countryCode}${phone}`;
    
    // Check if user already exists
    const existingUser = await kv.get(`user_phone_${fullPhone}`);
    if (existingUser) {
      return c.json({ error: 'Phone number already registered' }, 400);
    }

    // Generate OTP
    const otp = phone === '9999999999' ? '123456' : Math.floor(100000 + Math.random() * 900000).toString();
    const isDemoMode = phone === '9999999999';
    
    // Store OTP temporarily with signup data
    const otpKey = `signup_otp_${fullPhone}`;
    await kv.set(otpKey, {
      otp: otp,
      signupData: {
        name: name,
        phone: fullPhone,
        countryCode: countryCode,
        nationality: nationality
      },
      timestamp: new Date().toISOString(),
      attempts: 0
    });

    // Send SMS via Vonage (unless demo mode)
    if (!isDemoMode) {
      try {
        const smsMessage = `Your Groundwater Insights verification code is: ${otp}. This code expires in 10 minutes. Do not share this code with anyone.`;
        await sendSMS(fullPhone, smsMessage);
        console.log(`SMS sent successfully to ${fullPhone}`);
      } catch (smsError) {
        console.error('Failed to send SMS:', smsError);
        // Clean up stored OTP since SMS failed
        await kv.del(otpKey);
        return c.json({ 
          error: 'Failed to send SMS verification code. Please check your phone number and try again.',
          details: smsError.message 
        }, 500);
      }
    }

    // Set expiry for OTP (10 minutes for signup)
    setTimeout(async () => {
      try {
        await kv.del(otpKey);
      } catch (error) {
        console.error('Failed to cleanup OTP:', error);
      }
    }, 10 * 60 * 1000);

    console.log(`Signup OTP for ${fullPhone}: ${otp} (Demo: ${isDemoMode})`);

    return c.json({ 
      message: isDemoMode ? 'Demo OTP generated' : 'Verification code sent to your mobile number',
      phone: fullPhone,
      demoMode: isDemoMode,
      ...(isDemoMode && { warning: 'Demo mode enabled - Use OTP: 123456' })
    });
  } catch (error) {
    console.error('Error in mobile signup:', error);
    return c.json({ error: 'Failed to process signup request', details: error.message }, 500);
  }
});

// Complete signup with OTP verification
app.post("/make-server-43c14cc2/auth/complete-signup", async (c) => {
  try {
    const { phone, otp } = await c.req.json();
    
    if (!phone || !otp) {
      return c.json({ error: 'Phone number and OTP are required' }, 400);
    }

    const otpKey = `signup_otp_${phone}`;
    const storedOtpData = await kv.get(otpKey);
    
    if (!storedOtpData) {
      return c.json({ error: 'Signup session expired or not found' }, 400);
    }

    if (storedOtpData.otp !== otp) {
      // Increment attempts
      storedOtpData.attempts = (storedOtpData.attempts || 0) + 1;
      await kv.set(otpKey, storedOtpData);
      
      if (storedOtpData.attempts >= 3) {
        await kv.del(otpKey);
        return c.json({ error: 'Too many failed attempts. Please restart signup process.' }, 400);
      }
      
      return c.json({ error: 'Invalid OTP' }, 400);
    }

    // OTP is valid, create user account
    const signupData = storedOtpData.signupData;
    const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const newUser = {
      id: userId,
      name: signupData.name,
      phone: signupData.phone,
      countryCode: signupData.countryCode,
      nationality: signupData.nationality,
      role: 'general',
      preferences: {
        language: 'english',
        simplifiedMode: false,
        notifications: true,
        units: 'metric',
        dataRefreshInterval: 30000 // 30 seconds
      },
      profile: {
        organization: null,
        profession: null,
        interests: ['water-conservation', 'environmental-monitoring'],
        location: {
          state: null,
          district: null,
          coordinates: null
        }
      },
      usage: {
        loginCount: 1,
        lastLogin: new Date().toISOString(),
        favoriteStations: [],
        searchHistory: [],
        dataDownloads: 0
      },
      security: {
        mobileVerified: true,
        emailVerified: false,
        twoFactorEnabled: false,
        lastPasswordChange: null
      },
      verified: true,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // Store user data with multiple access patterns
    await kv.set(`user_phone_${signupData.phone}`, newUser);
    await kv.set(`user_profile_${userId}`, newUser);
    await kv.set(`user_id_${userId}`, { phone: signupData.phone, createdAt: newUser.createdAt });
    
    // Update user statistics
    const userStats = await kv.get('user_registration_stats') || { total: 0, today: 0, thisMonth: 0 };
    userStats.total += 1;
    userStats.today += 1;
    userStats.thisMonth += 1;
    await kv.set('user_registration_stats', userStats);
    
    // Clean up OTP
    await kv.del(otpKey);

    // Generate session token with expiry
    const sessionToken = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const sessionExpiry = new Date();
    sessionExpiry.setHours(sessionExpiry.getHours() + 24); // 24 hour expiry
    
    const sessionData = {
      token: sessionToken,
      userId: userId,
      phone: signupData.phone,
      issuedAt: new Date().toISOString(),
      expiresAt: sessionExpiry.toISOString(),
      isActive: true
    };
    
    await kv.set(`session_${sessionToken}`, sessionData);
    
    console.log(`New user registered successfully: ${signupData.phone} (${signupData.name})`);
    
    return c.json({ 
      message: 'Account created successfully',
      user: {
        id: newUser.id,
        name: newUser.name,
        phone: newUser.phone,
        countryCode: newUser.countryCode,
        nationality: newUser.nationality,
        role: newUser.role,
        preferences: newUser.preferences,
        verified: newUser.verified,
        createdAt: newUser.createdAt
      },
      session: { 
        access_token: sessionToken,
        expires_at: sessionExpiry.toISOString()
      },
      phone: signupData.phone,
      isNewUser: true
    });
  } catch (error) {
    console.error('Error completing signup:', error);
    return c.json({ error: 'Failed to complete signup', details: error.message }, 500);
  }
});

// Login with OTP (existing users)
app.post("/make-server-43c14cc2/auth/send-otp", async (c) => {
  try {
    const { phone, countryCode, demoMode } = await c.req.json();
    
    if (!phone) {
      return c.json({ error: 'Phone number is required' }, 400);
    }

    const fullPhone = countryCode ? `${countryCode}${phone}` : phone;
    
    // Check if user exists
    const user = await kv.get(`user_phone_${fullPhone}`);
    if (!user) {
      return c.json({ error: 'Phone number not registered', code: 'NOT_REGISTERED' }, 404);
    }

    // Generate OTP
    const otp = demoMode || phone === '9999999999' ? '123456' : Math.floor(100000 + Math.random() * 900000).toString();
    const isDemoMode = demoMode || phone === '9999999999';
    
    // Store OTP temporarily
    const otpKey = `login_otp_${fullPhone}`;
    await kv.set(otpKey, {
      otp: otp,
      timestamp: new Date().toISOString(),
      attempts: 0
    });

    // Send SMS via Vonage (unless demo mode)
    if (!isDemoMode) {
      try {
        const smsMessage = `Your Groundwater Insights login code is: ${otp}. This code expires in 5 minutes. Do not share this code with anyone.`;
        await sendSMS(fullPhone, smsMessage);
        console.log(`Login SMS sent successfully to ${fullPhone}`);
      } catch (smsError) {
        console.error('Failed to send login SMS:', smsError);
        // Clean up stored OTP since SMS failed
        await kv.del(otpKey);
        return c.json({ 
          error: 'Failed to send SMS verification code. Please try again.',
          details: smsError.message 
        }, 500);
      }
    }

    // Set expiry for OTP (5 minutes)
    setTimeout(async () => {
      try {
        await kv.del(otpKey);
      } catch (error) {
        console.error('Failed to cleanup OTP:', error);
      }
    }, 5 * 60 * 1000);

    console.log(`Login OTP for ${fullPhone}: ${otp} (Demo: ${isDemoMode})`);

    return c.json({ 
      message: isDemoMode ? 'Demo OTP generated' : 'Verification code sent to your mobile number',
      phone: fullPhone,
      demoMode: isDemoMode,
      ...(isDemoMode && { warning: 'Demo mode enabled - Use OTP: 123456' })
    });
  } catch (error) {
    console.error('Error sending OTP:', error);
    return c.json({ error: 'Failed to send OTP', details: error.message }, 500);
  }
});

app.post("/make-server-43c14cc2/auth/verify-otp", async (c) => {
  try {
    const { phone, otp, demoMode } = await c.req.json();
    
    if (!phone || !otp) {
      return c.json({ error: 'Phone number and OTP are required' }, 400);
    }

    const otpKey = `login_otp_${phone}`;
    const storedOtpData = await kv.get(otpKey);
    
    if (!storedOtpData) {
      return c.json({ error: 'OTP expired or not found' }, 400);
    }

    if (storedOtpData.otp !== otp) {
      // Increment attempts
      storedOtpData.attempts = (storedOtpData.attempts || 0) + 1;
      await kv.set(otpKey, storedOtpData);
      
      if (storedOtpData.attempts >= 3) {
        await kv.del(otpKey);
        return c.json({ error: 'Too many failed attempts. Please request a new OTP.' }, 400);
      }
      
      return c.json({ error: 'Invalid OTP' }, 400);
    }

    // OTP is valid, get user
    const user = await kv.get(`user_phone_${phone}`);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    // Update user login statistics
    const updatedUser = {
      ...user,
      usage: {
        ...user.usage,
        loginCount: (user.usage?.loginCount || 0) + 1,
        lastLogin: new Date().toISOString()
      },
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`user_phone_${phone}`, updatedUser);
    await kv.set(`user_profile_${user.id}`, updatedUser);

    // Clean up OTP
    await kv.del(otpKey);

    // Generate session token with expiry
    const sessionToken = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const sessionExpiry = new Date();
    sessionExpiry.setHours(sessionExpiry.getHours() + 24); // 24 hour expiry
    
    const sessionData = {
      token: sessionToken,
      userId: user.id,
      phone: phone,
      issuedAt: new Date().toISOString(),
      expiresAt: sessionExpiry.toISOString(),
      isActive: true
    };
    
    await kv.set(`session_${sessionToken}`, sessionData);
    
    console.log(`User logged in successfully: ${phone} (Login count: ${updatedUser.usage.loginCount})`);
    
    return c.json({ 
      message: 'Login successful',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        phone: updatedUser.phone,
        countryCode: updatedUser.countryCode,
        nationality: updatedUser.nationality,
        role: updatedUser.role,
        preferences: updatedUser.preferences,
        verified: updatedUser.verified,
        lastLogin: updatedUser.usage.lastLogin
      },
      session: { 
        access_token: sessionToken,
        expires_at: sessionExpiry.toISOString()
      },
      phone: phone,
      demoMode: demoMode,
      isNewUser: false,
      ...(demoMode && { warning: 'Demo mode - No real SMS sent' })
    });
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return c.json({ error: 'Failed to verify OTP', details: error.message }, 500);
  }
});

// Get user registration and system statistics
app.get("/make-server-43c14cc2/auth/stats", async (c) => {
  try {
    const userStats = await kv.get('user_registration_stats') || { total: 0, today: 0, thisMonth: 0 };
    const stationsData = await kv.get("dwlr_stations") || [];
    
    const systemStats = {
      users: userStats,
      stations: {
        total: stationsData.length,
        active: stationsData.filter(s => s.status !== 'offline').length,
        safe: stationsData.filter(s => s.status === 'safe').length,
        moderate: stationsData.filter(s => s.status === 'moderate').length,
        critical: stationsData.filter(s => s.status === 'critical').length
      },
      system: {
        uptime: process.uptime ? `${Math.floor(process.uptime() / 3600)}h ${Math.floor((process.uptime() % 3600) / 60)}m` : 'N/A',
        lastUpdated: new Date().toISOString(),
        apiVersion: '1.0.0',
        environment: 'production'
      }
    };

    return c.json({ stats: systemStats });
  } catch (error) {
    console.error('Error fetching system stats:', error);
    return c.json({ error: 'Failed to fetch statistics', details: error.message }, 500);
  }
});

// SMS Test endpoint (for development/testing)
app.post("/make-server-43c14cc2/test/sms", async (c) => {
  try {
    const { phone, message, testMode } = await c.req.json();
    
    if (!phone) {
      return c.json({ error: 'Phone number is required' }, 400);
    }

    const testMessage = message || `Test SMS from Groundwater Insights: Your test code is 123456. Time: ${new Date().toLocaleString()}`;

    if (testMode || phone.includes('9999999999')) {
      // Demo mode - don't send real SMS
      console.log(`Demo SMS to ${phone}: ${testMessage}`);
      return c.json({
        success: true,
        message: 'Demo SMS sent successfully',
        phone: phone,
        demoMode: true,
        testMessage: testMessage,
        timestamp: new Date().toISOString()
      });
    }

    // Send real SMS
    try {
      const smsResult = await sendSMS(phone, testMessage);
      console.log('SMS sent successfully:', smsResult);
      
      return c.json({
        success: true,
        message: 'SMS sent successfully via Vonage',
        phone: phone,
        vonageResponse: smsResult.messages?.[0],
        testMessage: testMessage,
        timestamp: new Date().toISOString()
      });
    } catch (smsError) {
      console.error('SMS failed:', smsError);
      return c.json({
        success: false,
        error: 'Failed to send SMS',
        details: smsError.message,
        phone: phone,
        testMessage: testMessage,
        timestamp: new Date().toISOString()
      }, 500);
    }
  } catch (error) {
    console.error('SMS test endpoint error:', error);
    return c.json({ error: 'SMS test failed', details: error.message }, 500);
  }
});

// Initialize DWLR stations data (one-time setup)
app.post("/make-server-43c14cc2/init-stations", async (c) => {
  try {
    // Check if stations already exist
    const existingStations = await kv.get("dwlr_stations_initialized");
    if (existingStations) {
      return c.json({ message: "Stations already initialized" });
    }

    // Generate realistic DWLR station data for major Indian states
    const stations = [];
    const stateData = [
      { state: 'Delhi', cities: ['Central Delhi', 'New Delhi', 'South Delhi'], lat: 28.6139, lng: 77.2090 },
      { state: 'Maharashtra', cities: ['Mumbai West', 'Mumbai East', 'Pune North', 'Nagpur'], lat: 19.0760, lng: 72.8777 },
      { state: 'Karnataka', cities: ['Bangalore South', 'Bangalore North', 'Mysore', 'Hubli'], lat: 12.2958, lng: 77.5936 },
      { state: 'Tamil Nadu', cities: ['Chennai East', 'Chennai West', 'Madurai', 'Coimbatore'], lat: 13.0827, lng: 80.2707 },
      { state: 'Telangana', cities: ['Hyderabad North', 'Hyderabad South', 'Warangal'], lat: 17.3850, lng: 78.4867 },
      { state: 'Uttar Pradesh', cities: ['Lucknow', 'Kanpur', 'Agra', 'Varanasi'], lat: 26.8467, lng: 80.9462 },
      { state: 'West Bengal', cities: ['Kolkata North', 'Kolkata South', 'Siliguri'], lat: 22.5726, lng: 88.3639 },
      { state: 'Rajasthan', cities: ['Jaipur', 'Jodhpur', 'Udaipur'], lat: 26.9124, lng: 75.7873 },
      { state: 'Gujarat', cities: ['Ahmedabad', 'Surat', 'Vadodara'], lat: 23.0225, lng: 72.5714 },
      { state: 'Punjab', cities: ['Ludhiana', 'Amritsar', 'Jalandhar'], lat: 31.1471, lng: 75.3412 },
    ];

    let stationId = 1;
    stateData.forEach(stateInfo => {
      stateInfo.cities.forEach(city => {
        const status = Math.random() < 0.6 ? 'safe' : Math.random() < 0.8 ? 'moderate' : 'critical';
        const baseLevel = status === 'safe' ? 12 + Math.random() * 8 : 
                         status === 'moderate' ? 6 + Math.random() * 6 : 
                         2 + Math.random() * 4;
        
        stations.push({
          id: stationId++,
          name: city,
          state: stateInfo.state,
          status: status,
          level: Number(baseLevel.toFixed(1)),
          lat: stateInfo.lat + (Math.random() - 0.5) * 2,
          lng: stateInfo.lng + (Math.random() - 0.5) * 2,
          lastUpdated: new Date().toISOString(),
          trend: Math.random() < 0.5 ? 'increasing' : 'decreasing',
          capacity: 20 + Math.random() * 30,
          rechargeRate: Math.random() * 5,
        });
      });
    });

    // Store stations in KV store
    await kv.set("dwlr_stations", stations);
    await kv.set("dwlr_stations_initialized", true);

    console.log(`Initialized ${stations.length} DWLR stations`);
    return c.json({ message: `Initialized ${stations.length} stations`, count: stations.length });
  } catch (error) {
    console.error('Error initializing stations:', error);
    return c.json({ error: 'Failed to initialize stations', details: error.message }, 500);
  }
});

// Get all DWLR stations
app.get("/make-server-43c14cc2/stations", async (c) => {
  try {
    const stations = await kv.get("dwlr_stations");
    if (!stations) {
      return c.json({ error: "No stations found. Please initialize stations first." }, 404);
    }
    return c.json({ stations });
  } catch (error) {
    console.error('Error fetching stations:', error);
    return c.json({ error: 'Failed to fetch stations', details: error.message }, 500);
  }
});

// Get station by ID
app.get("/make-server-43c14cc2/stations/:id", async (c) => {
  try {
    const stationId = parseInt(c.req.param('id'));
    const stations = await kv.get("dwlr_stations");
    
    if (!stations) {
      return c.json({ error: "No stations found" }, 404);
    }

    const station = stations.find(s => s.id === stationId);
    if (!station) {
      return c.json({ error: "Station not found" }, 404);
    }

    return c.json({ station });
  } catch (error) {
    console.error('Error fetching station:', error);
    return c.json({ error: 'Failed to fetch station', details: error.message }, 500);
  }
});

// Get stations by state
app.get("/make-server-43c14cc2/stations/state/:state", async (c) => {
  try {
    const state = c.req.param('state');
    const stations = await kv.get("dwlr_stations");
    
    if (!stations) {
      return c.json({ error: "No stations found" }, 404);
    }

    const stateStations = stations.filter(s => 
      s.state.toLowerCase() === state.toLowerCase()
    );

    return c.json({ stations: stateStations, count: stateStations.length });
  } catch (error) {
    console.error('Error fetching state stations:', error);
    return c.json({ error: 'Failed to fetch state stations', details: error.message }, 500);
  }
});

// Update station water level (simulate real-time updates)
app.post("/make-server-43c14cc2/stations/:id/update", async (c) => {
  try {
    const stationId = parseInt(c.req.param('id'));
    const { level, trend } = await c.req.json();
    
    const stations = await kv.get("dwlr_stations");
    if (!stations) {
      return c.json({ error: "No stations found" }, 404);
    }

    const stationIndex = stations.findIndex(s => s.id === stationId);
    if (stationIndex === -1) {
      return c.json({ error: "Station not found" }, 404);
    }

    // Update station data
    stations[stationIndex].level = level;
    stations[stationIndex].trend = trend;
    stations[stationIndex].lastUpdated = new Date().toISOString();
    
    // Update status based on level
    if (level >= 12) {
      stations[stationIndex].status = 'safe';
    } else if (level >= 6) {
      stations[stationIndex].status = 'moderate';
    } else {
      stations[stationIndex].status = 'critical';
    }

    await kv.set("dwlr_stations", stations);

    return c.json({ 
      message: "Station updated successfully", 
      station: stations[stationIndex] 
    });
  } catch (error) {
    console.error('Error updating station:', error);
    return c.json({ error: 'Failed to update station', details: error.message }, 500);
  }
});

// Get overall statistics
app.get("/make-server-43c14cc2/stats", async (c) => {
  try {
    const stations = await kv.get("dwlr_stations");
    if (!stations) {
      return c.json({ error: "No stations found" }, 404);
    }

    const stats = {
      total: stations.length,
      safe: stations.filter(s => s.status === 'safe').length,
      moderate: stations.filter(s => s.status === 'moderate').length,
      critical: stations.filter(s => s.status === 'critical').length,
      averageLevel: (stations.reduce((sum, s) => sum + s.level, 0) / stations.length).toFixed(1),
      lastUpdated: new Date().toISOString(),
      byState: {}
    };

    // Group by state
    stations.forEach(station => {
      if (!stats.byState[station.state]) {
        stats.byState[station.state] = { total: 0, safe: 0, moderate: 0, critical: 0 };
      }
      stats.byState[station.state].total++;
      stats.byState[station.state][station.status]++;
    });

    return c.json({ stats });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return c.json({ error: 'Failed to fetch statistics', details: error.message }, 500);
  }
});

// User registration
app.post("/make-server-43c14cc2/signup", async (c) => {
  try {
    const { email, password, name, role } = await c.req.json();
    
    const { data, error } = await supabase.auth.admin.createUser({
      email: email,
      password: password,
      user_metadata: { name: name, role: role || 'general' },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.error('Supabase auth error:', error);
      return c.json({ error: 'Failed to create user', details: error.message }, 400);
    }

    // Store additional user profile data
    await kv.set(`user_profile_${data.user.id}`, {
      id: data.user.id,
      email: email,
      name: name,
      role: role || 'general',
      preferences: {
        language: 'english',
        simplifiedMode: false,
        notifications: true
      },
      createdAt: new Date().toISOString()
    });

    return c.json({ 
      message: "User created successfully", 
      user: { 
        id: data.user.id, 
        email: email, 
        name: name, 
        role: role || 'general' 
      } 
    });
  } catch (error) {
    console.error('Error creating user:', error);
    return c.json({ error: 'Failed to create user', details: error.message }, 500);
  }
});

// Get user profile
app.get("/make-server-43c14cc2/profile", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'No authorization token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      return c.json({ error: 'Invalid or expired token' }, 401);
    }

    const profile = await kv.get(`user_profile_${user.id}`);
    if (!profile) {
      return c.json({ error: 'User profile not found' }, 404);
    }

    return c.json({ profile });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return c.json({ error: 'Failed to fetch profile', details: error.message }, 500);
  }
});

// Update user profile
app.put("/make-server-43c14cc2/profile", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'No authorization token provided' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      return c.json({ error: 'Invalid or expired token' }, 401);
    }

    const updates = await c.req.json();
    const currentProfile = await kv.get(`user_profile_${user.id}`);
    
    if (!currentProfile) {
      return c.json({ error: 'User profile not found' }, 404);
    }

    const updatedProfile = {
      ...currentProfile,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    await kv.set(`user_profile_${user.id}`, updatedProfile);

    return c.json({ 
      message: "Profile updated successfully", 
      profile: updatedProfile 
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    return c.json({ error: 'Failed to update profile', details: error.message }, 500);
  }
});

// Get historical data for a station
app.get("/make-server-43c14cc2/stations/:id/history", async (c) => {
  try {
    const stationId = parseInt(c.req.param('id'));
    
    // Generate mock historical data for the last 30 days
    const history = [];
    const now = new Date();
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      // Generate realistic water level variation
      const baseLevel = 8 + Math.sin(i * 0.2) * 3 + Math.random() * 2;
      
      history.push({
        date: date.toISOString().split('T')[0],
        level: Number(baseLevel.toFixed(1)),
        rechargeRate: Math.random() * 3,
        timestamp: date.toISOString()
      });
    }

    return c.json({ stationId, history });
  } catch (error) {
    console.error('Error fetching station history:', error);
    return c.json({ error: 'Failed to fetch station history', details: error.message }, 500);
  }
});

// Search stations
app.get("/make-server-43c14cc2/search", async (c) => {
  try {
    const query = c.req.query('q')?.toLowerCase();
    if (!query) {
      return c.json({ error: 'Search query is required' }, 400);
    }

    const stations = await kv.get("dwlr_stations");
    if (!stations) {
      return c.json({ error: "No stations found" }, 404);
    }

    const results = stations.filter(station => 
      station.name.toLowerCase().includes(query) ||
      station.state.toLowerCase().includes(query)
    );

    return c.json({ results, count: results.length });
  } catch (error) {
    console.error('Error searching stations:', error);
    return c.json({ error: 'Failed to search stations', details: error.message }, 500);
  }
});



// Gemini API Integration Endpoints

// Translate text to specified language
app.post("/make-server-43c14cc2/gemini/translate", async (c) => {
  try {
    const { text, targetLanguage } = await c.req.json();
    
    if (!text || !targetLanguage) {
      return c.json({ error: 'Text and target language are required' }, 400);
    }

    const languageMap = {
      'hindi': 'Hindi',
      'bengali': 'Bengali', 
      'tamil': 'Tamil',
      'telugu': 'Telugu',
      'marathi': 'Marathi',
      'gujarati': 'Gujarati',
      'kannada': 'Kannada',
      'malayalam': 'Malayalam',
      'punjabi': 'Punjabi',
      'english': 'English'
    };

    const language = languageMap[targetLanguage.toLowerCase()] || 'English';
    
    const prompt = `Translate the following text to ${language}. Only return the translation, nothing else:\n\n${text}`;
    
    const translation = await callGeminiAPI(prompt);
    
    return c.json({ 
      originalText: text,
      translatedText: translation.trim(),
      targetLanguage: language
    });
  } catch (error) {
    console.error('Error in translation:', error);
    return c.json({ error: 'Failed to translate text', details: error.message }, 500);
  }
});

// Generate data summary with analysis
app.post("/make-server-43c14cc2/gemini/summary", async (c) => {
  try {
    const { stationData, environmentalData, language } = await c.req.json();
    
    const languageMap = {
      'hindi': 'Hindi',
      'bengali': 'Bengali', 
      'tamil': 'Tamil',
      'telugu': 'Telugu',
      'marathi': 'Marathi',
      'gujarati': 'Gujarati',
      'kannada': 'Kannada',
      'malayalam': 'Malayalam',
      'punjabi': 'Punjabi',
      'english': 'English'
    };

    const targetLanguage = languageMap[language?.toLowerCase()] || 'English';
    
    const systemInstruction = `You are an expert groundwater analyst. Analyze the provided data and create a comprehensive but concise summary in ${targetLanguage}. Focus on:
1. Overall groundwater status
2. Critical areas needing attention
3. Recharge potential based on recent precipitation
4. Key recommendations for water management
Keep the summary under 200 words and make it accessible to general public.`;

    const dataContext = `
Station Data Summary:
- Total Stations: ${stationData?.total || 0}
- Safe Stations: ${stationData?.safe || 0}
- Moderate Risk: ${stationData?.moderate || 0}
- Critical Stations: ${stationData?.critical || 0}
- Average Water Level: ${stationData?.averageLevel || 'N/A'}m

Environmental Data:
- High Recharge Potential Areas: ${environmentalData?.highRechargePotential || 0}
- Low Recharge Potential Areas: ${environmentalData?.lowRechargePotential || 0}
- Stations Analyzed: ${environmentalData?.totalStationsAnalyzed || 0}

Please provide a summary and analysis of this groundwater monitoring data.`;

    const summary = await callGeminiAPI(dataContext, systemInstruction);
    
    return c.json({
      summary: summary.trim(),
      language: targetLanguage,
      dataTimestamp: new Date().toISOString(),
      keyMetrics: {
        totalStations: stationData?.total || 0,
        criticalStations: stationData?.critical || 0,
        safeStations: stationData?.safe || 0,
        rechargeScore: environmentalData?.highRechargePotential || 0
      }
    });
  } catch (error) {
    console.error('Error generating summary:', error);
    return c.json({ error: 'Failed to generate summary', details: error.message }, 500);
  }
});

// Analyze specific station data
app.post("/make-server-43c14cc2/gemini/analyze-station", async (c) => {
  try {
    const { stationData, weatherData, language } = await c.req.json();
    
    const languageMap = {
      'hindi': 'Hindi',
      'bengali': 'Bengali', 
      'tamil': 'Tamil',
      'telugu': 'Telugu',
      'marathi': 'Marathi',
      'gujarati': 'Gujarati',
      'kannada': 'Kannada',
      'malayalam': 'Malayalam',
      'punjabi': 'Punjabi',
      'english': 'English'
    };

    const targetLanguage = languageMap[language?.toLowerCase()] || 'English';
    
    const systemInstruction = `You are a groundwater expert analyzing a specific monitoring station. Provide insights in ${targetLanguage} about:
1. Current water level status and trend
2. Impact of recent weather patterns
3. Immediate recommendations
4. Future outlook
Keep response under 150 words and practical for local authorities.`;

    const analysisContext = `
Station: ${stationData?.name || 'Unknown'}
Location: ${stationData?.state || 'Unknown'}
Current Water Level: ${stationData?.level || 'N/A'}m
Status: ${stationData?.status || 'Unknown'}
Trend: ${stationData?.trend || 'Unknown'}
Capacity: ${stationData?.capacity || 'N/A'}m
Recent Weather: ${weatherData ? 'Available' : 'Not Available'}

Please provide analysis and recommendations for this monitoring station.`;

    const analysis = await callGeminiAPI(analysisContext, systemInstruction);
    
    return c.json({
      analysis: analysis.trim(),
      stationId: stationData?.id,
      stationName: stationData?.name,
      language: targetLanguage,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error analyzing station:', error);
    return c.json({ error: 'Failed to analyze station', details: error.message }, 500);
  }
});

// Start the server
Deno.serve(app.fetch);