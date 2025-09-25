import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { api } from '../utils/api';
import { StatusCard } from './StatusCard';
import { Database, Users, Activity, Settings } from 'lucide-react';

interface AdminPanelProps {
  onClose: () => void;
}

export function AdminPanel({ onClose }: AdminPanelProps) {
  const [status, setStatus] = useState({
    stations: 'loading' as 'loading' | 'success' | 'error',
    backend: 'loading' as 'loading' | 'success' | 'error',
  });
  const [stats, setStats] = useState<any>(null);
  const [stations, setStations] = useState<any[]>([]);

  useEffect(() => {
    checkSystemStatus();
  }, []);

  const checkSystemStatus = async () => {
    try {
      // Temporarily disable fallback mode to test real backend
      const wasFallbackMode = api.isInFallbackMode();
      api.setFallbackMode(false);

      try {
        // Check backend health
        await api.healthCheck();
        setStatus(prev => ({ ...prev, backend: 'success' }));

        // Check stations
        try {
          const stationsResponse = await api.getStations();
          const statsResponse = await api.getStats();
          
          setStations(stationsResponse.stations || []);
          setStats(statsResponse.stats);
          setStatus(prev => ({ ...prev, stations: 'success' }));
        } catch (error) {
          console.error('Station check failed:', error);
          setStatus(prev => ({ ...prev, stations: 'error' }));
        }
      } catch (error) {
        console.error('Backend health check failed:', error);
        setStatus(prev => ({ ...prev, backend: 'error' }));
        
        // Re-enable fallback mode if it was previously enabled
        if (wasFallbackMode) {
          api.setFallbackMode(true, 'Backend server unavailable');
        }
      }
    } catch (error) {
      console.error('System status check failed:', error);
      setStatus(prev => ({ ...prev, backend: 'error', stations: 'error' }));
    }
  };

  const initializeStations = async () => {
    try {
      setStatus(prev => ({ ...prev, stations: 'loading' }));
      await api.initializeStations();
      await checkSystemStatus();
    } catch (error) {
      setStatus(prev => ({ ...prev, stations: 'error' }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl mb-2">System Administration</h1>
            <p className="text-gray-600">Manage your Groundwater Insights backend</p>
          </div>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>

        {/* System Status */}
        <div className="space-y-4 mb-8">
          <h2 className="text-xl">System Status</h2>
          
          <StatusCard
            title="Backend Server"
            status={status.backend}
            message={
              status.backend === 'success' 
                ? 'Backend server is running normally'
                : status.backend === 'loading'
                ? 'Checking backend server status...'
                : 'Backend server is not responding'
            }
            onRetry={status.backend === 'error' ? checkSystemStatus : undefined}
          />

          <StatusCard
            title="DWLR Stations Database"
            status={status.stations}
            message={
              status.stations === 'success' 
                ? `${stations.length} stations loaded successfully`
                : status.stations === 'loading'
                ? 'Loading station data...'
                : 'Station data not found or failed to load'
            }
            onRetry={status.stations === 'error' ? initializeStations : undefined}
          />
        </div>

        {/* Current Mode Status */}
        <Card className="p-6 mb-6">
          <h3 className="text-lg mb-4">Current Mode</h3>
          {api.isInFallbackMode() ? (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-2xl">📱</span>
                <h4 className="font-medium">Demo/Fallback Mode Active</h4>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Reason: {api.getFallbackReason() || 'Manual activation'}
              </p>
              <Button
                size="sm"
                onClick={() => {
                  api.setFallbackMode(false);
                  checkSystemStatus();
                }}
              >
                Try Real Backend
              </Button>
            </div>
          ) : (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-2xl">🌐</span>
                <h4 className="font-medium">Live Backend Mode</h4>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Connected to real-time backend server
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  api.setFallbackMode(true, 'Manual activation');
                  window.location.reload();
                }}
              >
                Switch to Demo Mode
              </Button>
            </div>
          )}
        </Card>

        {/* Quick Actions */}
        <Card className="p-6 mb-6">
          <h3 className="text-lg mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Button 
              className="w-full justify-start" 
              variant="outline"
              onClick={initializeStations}
            >
              <Database className="w-4 h-4 mr-2" />
              Initialize/Reinitialize Station Data
            </Button>
            
            <Button 
              className="w-full justify-start" 
              variant="outline"
              onClick={checkSystemStatus}
            >
              <Activity className="w-4 h-4 mr-2" />
              Refresh System Status
            </Button>
          </div>
        </Card>

        {/* Statistics */}
        {stats && (
          <Card className="p-6">
            <h3 className="text-lg mb-4">System Statistics</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-700">{stats.total}</div>
                <div className="text-sm text-green-600">Total Stations</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-700">{stats.safe}</div>
                <div className="text-sm text-blue-600">Safe Stations</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-700">{stats.moderate}</div>
                <div className="text-sm text-yellow-600">Moderate Risk</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-700">{stats.critical}</div>
                <div className="text-sm text-red-600">Critical Stations</div>
              </div>
            </div>
          </Card>
        )}

        {/* Instructions */}
        <Card className="p-6 mt-6 bg-blue-50 border-blue-200">
          <h3 className="text-lg mb-2 text-blue-900">Getting Started</h3>
          <div className="text-sm text-blue-800 space-y-2">
            <p>1. Ensure the backend server status shows "success"</p>
            <p>2. If stations are not loaded, click "Initialize Station Data"</p>
            <p>3. Once both systems show success, close this panel to use the app</p>
            <p>4. The app will now display real-time groundwater monitoring data</p>
          </div>
        </Card>
      </div>
    </div>
  );
}