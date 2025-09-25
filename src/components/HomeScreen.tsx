import React, { useState, useEffect } from 'react';
import { Search, MapPin, Filter, TrendingUp, BarChart3, AlertTriangle, Droplets, RefreshCw, Brain } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Screen } from '../App';
import { useTranslation, useLanguage } from '../contexts/LanguageContext';
import { EnhancedVoiceHelper, VoiceHelperSimple } from './EnhancedVoiceHelper';
import { SimpleLanguageDropdown } from './SimpleLanguageDropdown';
import { LanguageChangeNotification } from './LanguageChangeNotification';
import { ErrorBoundary } from './ErrorBoundary';

import { SummaryModal } from './SummaryModal';
import { StationDetailModal } from './StationDetailModal';
import { FreeMap } from './FreeMap';
import { api } from '../utils/api';

interface HomeScreenProps {
  onNavigate: (screen: Screen) => void;
  userData?: any;
}

interface Station {
  id: number;
  name: string;
  state: string;
  status: 'safe' | 'moderate' | 'critical';
  level: number;
  lat: number;
  lng: number;
  lastUpdated: string;
  trend: string;
  capacity: number;
  rechargeRate: number;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'safe': return '#2ECC71';
    case 'moderate': return '#F1C40F';
    case 'critical': return '#E74C3C';
    default: return '#2ECC71';
  }
};

const getStatusBadge = (status: string) => {
  const colors = {
    safe: 'bg-green-100 text-green-700 border-green-200',
    moderate: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    critical: 'bg-red-100 text-red-700 border-red-200',
  };
  return colors[status as keyof typeof colors] || colors.safe;
};

export function HomeScreen({ onNavigate, userData }: HomeScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStation, setSelectedStation] = useState<number | null>(null);
  const [stations, setStations] = useState<Station[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [environmentalData, setEnvironmentalData] = useState<any>(null);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [showStationModal, setShowStationModal] = useState(false);
  const [selectedStationForModal, setSelectedStationForModal] = useState<{id: number, name: string} | null>(null);
  const { t } = useTranslation();
  const { simplifiedMode } = useLanguage();

  useEffect(() => {
    initializeData();
  }, []);

  const initializeData = async () => {
    try {
      setLoading(true);
      setError(null);

      // First, try to initialize stations if they don't exist
      await api.initializeStations().catch(() => {
        // Ignore error if stations are already initialized
      });

      // Load stations and stats
      await Promise.all([
        loadStations(),
        loadStats()
      ]);
    } catch (err) {
      console.error('Failed to initialize data:', err);
      setError('Failed to load data. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const loadStations = async () => {
    try {
      const response = await api.getStations();
      setStations(response.stations || []);
    } catch (err) {
      console.error('Failed to load stations:', err);
      throw err;
    }
  };

  const loadStats = async () => {
    try {
      const response = await api.getStats();
      setStats(response.stats);
    } catch (err) {
      console.error('Failed to load stats:', err);
      throw err;
    }
  };



  const refreshData = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        loadStations(),
        loadStats()
      ]);
    } catch (err) {
      console.error('Failed to refresh data:', err);
      setError('Failed to refresh data');
    } finally {
      setIsRefreshing(false);
    }
  };

  const filteredStations = stations.filter(station =>
    station.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    station.state.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const overallStatus = stats ? {
    safe: stats.safe,
    moderate: stats.moderate,
    critical: stats.critical,
  } : {
    safe: 0,
    moderate: 0,
    critical: 0,
  };

  if (loading) {
    return (
      <ErrorBoundary>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-[#0077B6]" />
            <p className="text-gray-600">Loading groundwater data...</p>
          </div>
        </div>
      </ErrorBoundary>
    );
  }

  if (error) {
    return (
      <ErrorBoundary>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
          <Card className="p-6 text-center max-w-md">
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg mb-2">Connection Error</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <div className="space-y-2">
              <Button onClick={initializeData} className="bg-[#0077B6] w-full">
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
              <Button 
                variant="outline" 
                onClick={() => onNavigate('profile')}
                className="w-full"
              >
                System Settings
              </Button>
            </div>
            <div className="mt-4 text-xs text-gray-500">
              <p>If the problem persists, check the System Admin panel in Profile settings</p>
            </div>
          </Card>
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 pb-20">
        <LanguageChangeNotification />
      {/* Header */}
      <div className="bg-[#0077B6] text-white px-6 py-8 rounded-b-3xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-1">
              <h1 className={`${simplifiedMode ? 'text-3xl' : 'text-2xl'}`}>{t('home.title')}</h1>
              <EnhancedVoiceHelper text={t('home.title')} />
            </div>
            <p className="text-blue-100 flex items-center gap-2">
              {t('home.subtitle')}
              {userData?.user?.phone && (
                <span className="text-xs bg-white/20 px-2 py-1 rounded">
                  {userData.user.phone.slice(-4)}
                  {userData?.demoMode && ' (Demo)'}
                </span>
              )}
              {userData?.demoMode && (
                <Badge className="bg-yellow-100 text-yellow-700 text-xs">
                  Demo Mode
                </Badge>
              )}
            </p>
          </div>
          <div className="text-right space-y-2">
            <SimpleLanguageDropdown />
            <div>
              <div className="text-sm text-blue-100">{t('home.activeStations')}</div>
              <div className={`${simplifiedMode ? 'text-2xl' : 'text-xl'}`}>
                {stats?.total || 0}
                <Button
                  size="sm"
                  variant="ghost"
                  className="ml-2 text-white hover:bg-white/20"
                  onClick={refreshData}
                  disabled={isRefreshing}
                >
                  <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder={t('home.search.placeholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`pl-10 bg-white/90 border-0 ${simplifiedMode ? 'text-lg py-3' : ''}`}
          />
        </div>
      </div>

      {/* Quick Status Overview */}
      <div className="px-6 -mt-8 mb-6">
        <Card className={`bg-white shadow-lg ${simplifiedMode ? 'p-6' : 'p-4'}`}>
          <div className="flex items-center space-x-2 mb-3">
            <h3 className={simplifiedMode ? 'text-xl' : ''}>{t('home.status.overview')}</h3>
            <VoiceHelperSimple text={t('home.status.overview')} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className={`${simplifiedMode ? 'w-16 h-16' : 'w-12 h-12'} bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2`}>
                <div className={`${simplifiedMode ? 'w-12 h-12' : 'w-8 h-8'} bg-[#2ECC71] rounded-full flex items-center justify-center`}>
                  {simplifiedMode && <span className="text-white text-2xl">✓</span>}
                </div>
              </div>
              <div className={`${simplifiedMode ? 'text-xl' : 'text-lg'}`}>{overallStatus.safe}</div>
              <div className={`${simplifiedMode ? 'text-sm' : 'text-xs'} text-gray-500`}>{t('home.status.safe')}</div>
            </div>
            <div className="text-center">
              <div className={`${simplifiedMode ? 'w-16 h-16' : 'w-12 h-12'} bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-2`}>
                <div className={`${simplifiedMode ? 'w-12 h-12' : 'w-8 h-8'} bg-[#F1C40F] rounded-full flex items-center justify-center`}>
                  {simplifiedMode && <span className="text-white text-2xl">⚠</span>}
                </div>
              </div>
              <div className={`${simplifiedMode ? 'text-xl' : 'text-lg'}`}>{overallStatus.moderate}</div>
              <div className={`${simplifiedMode ? 'text-sm' : 'text-xs'} text-gray-500`}>{t('home.status.moderate')}</div>
            </div>
            <div className="text-center">
              <div className={`${simplifiedMode ? 'w-16 h-16' : 'w-12 h-12'} bg-red-100 rounded-full flex items-center justify-center mx-auto mb-2`}>
                <div className={`${simplifiedMode ? 'w-12 h-12' : 'w-8 h-8'} bg-[#E74C3C] rounded-full flex items-center justify-center`}>
                  {simplifiedMode && <span className="text-white text-2xl">!</span>}
                </div>
              </div>
              <div className={`${simplifiedMode ? 'text-xl' : 'text-lg'}`}>{overallStatus.critical}</div>
              <div className={`${simplifiedMode ? 'text-sm' : 'text-xs'} text-gray-500`}>{t('home.status.critical')}</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="px-6 mb-6">
        <div className={`grid grid-cols-2 gap-3 ${simplifiedMode ? 'grid-cols-1 gap-4' : ''}`}>
          <Button 
            onClick={() => onNavigate('data')}
            className={`${simplifiedMode ? 'w-full py-4' : ''} bg-white border border-gray-200 text-gray-700 hover:bg-gray-50`}
          >
            <BarChart3 className={`${simplifiedMode ? 'w-6 h-6' : 'w-4 h-4'} mr-2`} />
            <span className={simplifiedMode ? 'text-lg' : ''}>{t('home.trends')}</span>
          </Button>
          <Button 
            onClick={() => onNavigate('forecast')}
            className={`${simplifiedMode ? 'w-full py-4' : ''} bg-white border border-gray-200 text-gray-700 hover:bg-gray-50`}
          >
            <TrendingUp className={`${simplifiedMode ? 'w-6 h-6' : 'w-4 h-4'} mr-2`} />
            <span className={simplifiedMode ? 'text-lg' : ''}>{t('home.analysis')}</span>
          </Button>
          {/* AI Summary Button */}
          <Button 
            onClick={() => setShowSummaryModal(true)}
            className={`${simplifiedMode ? 'w-full py-4 col-span-1' : 'col-span-2'} bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700`}
          >
            <Brain className={`${simplifiedMode ? 'w-6 h-6' : 'w-4 h-4'} mr-2`} />
            <span className={simplifiedMode ? 'text-lg' : ''}>AI Summary</span>
            <Badge className="ml-2 bg-white/20 text-white border-0">
              Gemini
            </Badge>
          </Button>
        </div>
      </div>

      {/* Free OpenSource Map */}
      <div className="px-6 mb-6">
        <FreeMap
          stations={stations}
          environmentalData={environmentalData}
          onStationClick={(stationId, stationName) => {
            setSelectedStation(stationId);
            setSelectedStationForModal({id: stationId, name: stationName});
            setShowStationModal(true);
          }}
        />
      </div>

      {/* Mode indicators */}
      {(simplifiedMode || api.isInFallbackMode()) && (
        <div className="px-6 mb-6 space-y-3">
          {simplifiedMode && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-2xl">ℹ️</span>
                <h4 className="text-lg">Simple Mode / सरल मोड</h4>
              </div>
              <p className="text-sm text-gray-600">
                Large buttons and voice help are enabled for easier use.
              </p>
            </div>
          )}
          
          {api.isInFallbackMode() && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-2xl">📱</span>
                <h4 className="text-lg">Demo Mode</h4>
              </div>
              <p className="text-sm text-gray-600">
                Using sample data. {api.getFallbackReason()}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Recent Stations */}
      <div className="px-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <h3 className={simplifiedMode ? 'text-xl' : ''}>{t('home.recent.title')}</h3>
            <EnhancedVoiceHelper text={t('home.recent.title')} />
          </div>
          <Button size="sm" variant="ghost" className="text-[#0077B6]">
            {t('home.recent.viewAll')}
          </Button>
        </div>
        <div className="space-y-3">
          {filteredStations.slice(0, 4).map((station) => (
            <Card key={station.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <h4 className="text-sm">{station.name}</h4>
                    <Badge className={getStatusBadge(station.status)}>
                      {station.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500 mb-2">{station.state}</p>
                  <div className="flex items-center space-x-4 text-xs text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Droplets className="w-3 h-3" />
                      <span>{station.level}m</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-3 h-3" />
                      <span>Updated: {new Date(station.lastUpdated).toLocaleTimeString()}</span>
                    </div>
                  </div>
                </div>
                {station.status === 'critical' && (
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>



      {/* AI Summary Modal */}
      {showSummaryModal && (
        <SummaryModal
          stationData={stats}
          environmentalData={environmentalData}
          onClose={() => setShowSummaryModal(false)}
        />
      )}

      {/* Station Detail Modal */}
      {showStationModal && selectedStationForModal && (
        <StationDetailModal
          stationId={selectedStationForModal.id}
          stationName={selectedStationForModal.name}
          onClose={() => {
            setShowStationModal(false);
            setSelectedStationForModal(null);
          }}
        />
      )}
    </div>
    </ErrorBoundary>
  );
}