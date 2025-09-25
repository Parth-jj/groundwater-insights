import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { api } from '../utils/api';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { Phone, Send, CheckCircle, AlertTriangle } from 'lucide-react';

export function SMSTestComponent() {
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const testSMSIntegration = async () => {
    if (!phone.trim()) {
      setError('Please enter a phone number');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setResult(null);

      const fullPhone = `${countryCode}${phone}`;
      const isDemoMode = phone === '9999999999';

      // Use the dedicated SMS test endpoint
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-43c14cc2/test/sms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({
          phone: fullPhone,
          message: `Test SMS from Groundwater Insights app! Your verification code is: 123456. Sent at ${new Date().toLocaleString()}`,
          testMode: isDemoMode
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const result = await response.json();
      setResult(result);
    } catch (error: any) {
      console.error('SMS test failed:', error);
      setError(error.message || 'Failed to send SMS');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 max-w-md mx-auto">
      <div className="space-y-4">
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-2">SMS Integration Test</h3>
          <p className="text-sm text-gray-600">
            Test Vonage SMS integration by sending a verification code
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">
              Country Code
            </label>
            <select 
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="w-full p-2 border rounded-md"
            >
              <option value="+91">+91 (India)</option>
              <option value="+1">+1 (US/Canada)</option>
              <option value="+44">+44 (UK)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Phone Number
            </label>
            <Input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
              placeholder="Enter phone number"
              className="w-full"
            />
            <p className="text-xs text-gray-500 mt-1">
              Use 9999999999 for demo mode (no SMS sent)
            </p>
          </div>

          <Button
            onClick={testSMSIntegration}
            disabled={loading || !phone.trim()}
            className="w-full"
          >
            {loading ? (
              <>
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                Sending SMS...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Test SMS Integration
              </>
            )}
          </Button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <div className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          </div>
        )}

        {result && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="flex items-center gap-2 text-green-700 mb-2">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm font-medium">SMS Test Result</span>
            </div>
            <div className="space-y-2 text-xs">
              <div><strong>Message:</strong> {result.message}</div>
              <div><strong>Phone:</strong> {result.phone}</div>
              {result.demoMode && (
                <Badge className="bg-blue-100 text-blue-700">
                  Demo Mode
                </Badge>
              )}
              {result.warning && (
                <div className="text-yellow-600">
                  <strong>Warning:</strong> {result.warning}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center gap-2 text-blue-700 mb-1">
            <Phone className="w-4 h-4" />
            <span className="text-sm font-medium">Testing Notes</span>
          </div>
          <ul className="text-xs text-blue-600 space-y-1">
            <li>• Use 9999999999 for demo mode (no real SMS)</li>
            <li>• Real numbers will receive actual SMS via Vonage</li>
            <li>• Check server logs for SMS delivery status</li>
            <li>• Ensure Vonage API keys are configured</li>
          </ul>
        </div>
      </div>
    </Card>
  );
}