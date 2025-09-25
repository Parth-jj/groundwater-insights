import React, { useState, useEffect } from 'react';
import { X, Satellite, Cloud, Droplets, TrendingUp, Calendar, MapPin } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { api } from '../utils/api';
import { useTranslation } from '../contexts/LanguageContext';

interface SatelliteDetailModalProps {
  stationId: number;
  stationName: string;
  onClose: () => void;
}

interface SatelliteData {
  station: any;
  satelliteData: {
    imagery: any;
    location: { lat: number; lon: number };
    lastUpdated: string;
  } | null;
  weatherData?: any;
  error?: string;
}

export function SatelliteDetailModal({ stationId, stationName, onClose }: SatelliteDetailModalProps) {
  const [satelliteData, setSatelliteData] = useState<SatelliteData | null>(null);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'satellite' | 'weather' | 'analysis'>('satellite');
  const { t } = useTranslation();

  useEffect(() => {
    loadSatelliteData();
  }, [stationId]);

  const loadSatelliteData = async () => {
    try {
      setLoading(true);
      
      // Load satellite data for the station
      const satData = await api.getStationSatelliteData(stationId);
      setSatelliteData(satData);

      // Load weather data if we have station coordinates
      if (satData.station) {
        const endDate = new Date().toISOString().split('T')[0];
        const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        
        const weather = await api.getNASAWeatherData(
          satData.station.lat, 
          satData.station.lng, 
          startDate, 
          endDate
        );
        setWeatherData(weather);
      }
    } catch (error) {
      console.error('Failed to load satellite data:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderWeatherChart = () => {
    if (!weatherData?.data?.PRECTOTCORR) return null;

    const precipitation = weatherData.data.PRECTOTCORR;
    const dates = Object.keys(precipitation).slice(-7); // Last 7 days
    const values = dates.map(date => precipitation[date]);

    const maxValue = Math.max(...values);
    const minValue = Math.min(...values);

    return (
      <div className="mt-4">
        <h4 className="text-sm mb-2 flex items-center gap-2">
          <Cloud className="w-4 h-4" />
          Recent Precipitation (mm/day)
        </h4>
        <div className="h-20 flex items-end gap-1">
          {values.map((value, index) => (
            <div key={dates[index]} className="flex-1 flex flex-col items-center">
              <div 
                className="w-full bg-blue-500 rounded-t transition-all duration-300 hover:bg-blue-600"
                style={{ 
                  height: `${Math.max(4, (value / (maxValue || 1)) * 60)}px`,
                }}
                title={`${new Date(dates[index]).toLocaleDateString()}: ${value.toFixed(1)}mm`}
              />
              <div className="text-xs text-gray-500 mt-1">
                {new Date(dates[index]).getDate()}
              </div>
            </div>
          ))}
        </div>
        <div className="text-xs text-gray-500 mt-2">
          Avg: {(values.reduce((a, b) => a + b, 0) / values.length).toFixed(1)}mm/day
        </div>
      </div>
    );
  };

  const renderAnalysis = () => {
    if (!satelliteData?.station || !weatherData) return null;

    const station = satelliteData.station;
    const avgPrecipitation = weatherData.data?.PRECTOTCORR 
      ? Object.values(weatherData.data.PRECTOTCORR).slice(-7).reduce((a: number, b: number) => a + b, 0) / 7
      : 0;

    const rechargeScore = avgPrecipitation > 5 ? 'High' : avgPrecipitation > 2 ? 'Moderate' : 'Low';
    const riskLevel = station.level < 6 ? 'High Risk' : station.level < 12 ? 'Moderate Risk' : 'Low Risk';

    return (
      <div className="space-y-4">
        <Card className="p-4">
          <h4 className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4" />
            Groundwater Analysis
          </h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-gray-500">Current Level</div>
              <div className="text-lg">{station.level}m</div>
              <Badge className={
                station.status === 'safe' ? 'bg-green-100 text-green-700' :
                station.status === 'moderate' ? 'bg-yellow-100 text-yellow-700' :
                'bg-red-100 text-red-700'
              }>
                {station.status}
              </Badge>
            </div>
            
            <div>
              <div className="text-xs text-gray-500">Recharge Potential</div>
              <div className="text-lg">{rechargeScore}</div>
              <div className="text-xs text-gray-500">
                Based on recent rainfall
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <h4 className="flex items-center gap-2 mb-3">
            <Droplets className="w-4 h-4" />
            Environmental Factors
          </h4>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm">Recent Precipitation</span>
              <span className="text-sm font-medium">
                {avgPrecipitation.toFixed(1)}mm/day
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm">Risk Level</span>
              <Badge className={
                riskLevel === 'Low Risk' ? 'bg-green-100 text-green-700' :
                riskLevel === 'Moderate Risk' ? 'bg-yellow-100 text-yellow-700' :
                'bg-red-100 text-red-700'
              }>
                {riskLevel}
              </Badge>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm">Data Source</span>
              <span className="text-xs text-gray-500">NASA POWER</span>
            </div>
          </div>
        </Card>

        {avgPrecipitation > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h5 className="text-sm mb-2">💡 Insights</h5>
            <p className="text-sm text-gray-700">
              {avgPrecipitation > 5 
                ? "Recent high rainfall suggests good groundwater recharge conditions. Monitor water levels for improvement."
                : avgPrecipitation > 2
                ? "Moderate rainfall may contribute to groundwater recharge. Continue monitoring trends."
                : "Low recent precipitation may impact groundwater recharge. Consider water conservation measures."
              }
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-[#0077B6] text-white p-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg flex items-center gap-2">
              <Satellite className="w-5 h-5" />
              Satellite Data
            </h2>
            <p className="text-blue-100 text-sm">{stationName}</p>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onClose}
            className="text-white hover:bg-white/20"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin w-8 h-8 border-2 border-[#0077B6] border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">Loading satellite data...</p>
            </div>
          ) : (
            <>
              {/* Tabs */}
              <div className="border-b">
                <div className="flex">
                  {[
                    { id: 'satellite', label: 'Satellite View', icon: Satellite },
                    { id: 'weather', label: 'Weather Data', icon: Cloud },
                    { id: 'analysis', label: 'Analysis', icon: TrendingUp }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex-1 p-4 text-sm flex items-center justify-center gap-2 border-b-2 transition-colors ${
                        activeTab === tab.id 
                          ? 'border-[#0077B6] text-[#0077B6] bg-blue-50' 
                          : 'border-transparent text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <tab.icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {activeTab === 'satellite' && (
                  <div>
                    {satelliteData?.satelliteData ? (
                      <div className="space-y-4">
                        <Card className="p-4">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              Location Overview
                            </h4>
                            <Badge className="bg-green-100 text-green-700">
                              Live Satellite Data
                            </Badge>
                          </div>
                          
                          <div className="h-48 bg-gradient-to-br from-green-900 via-green-800 to-blue-900 rounded-lg relative overflow-hidden">
                            <div className="absolute inset-0 flex items-center justify-center text-green-100">
                              <div className="text-center">
                                <Satellite className="w-8 h-8 mx-auto mb-2" />
                                <p className="text-sm">Satellite Imagery</p>
                                <p className="text-xs opacity-75">
                                  {satelliteData.station.lat.toFixed(4)}°N, {satelliteData.station.lng.toFixed(4)}°E
                                </p>
                              </div>
                            </div>
                            
                            {/* Station marker */}
                            <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-red-500 rounded-full transform -translate-x-1/2 -translate-y-1/2 ring-2 ring-white shadow-lg"></div>
                          </div>
                          
                          <div className="mt-4 text-xs text-gray-500">
                            Last updated: {new Date(satelliteData.satelliteData.lastUpdated).toLocaleString()}
                          </div>
                        </Card>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Satellite className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600 mb-2">Satellite data temporarily unavailable</p>
                        <p className="text-sm text-gray-500">
                          {satelliteData?.error || 'Unable to fetch satellite imagery'}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'weather' && (
                  <div>
                    {weatherData ? (
                      <div className="space-y-4">
                        <Card className="p-4">
                          <h4 className="flex items-center gap-2 mb-4">
                            <Cloud className="w-4 h-4" />
                            NASA POWER Weather Data
                          </h4>
                          
                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                              <div className="text-xs text-gray-500">Location</div>
                              <div className="text-sm">
                                {weatherData.location.lat.toFixed(4)}°N, {weatherData.location.lon.toFixed(4)}°E
                              </div>
                            </div>
                            <div>
                              <div className="text-xs text-gray-500">Data Range</div>
                              <div className="text-sm">
                                {weatherData.dateRange.start} to {weatherData.dateRange.end}
                              </div>
                            </div>
                          </div>
                          
                          {renderWeatherChart()}
                        </Card>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Cloud className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600">Weather data not available</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'analysis' && renderAnalysis()}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-4 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-500">
              Powered by NASA Earth Data & POWER APIs
            </div>
            <Button onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}