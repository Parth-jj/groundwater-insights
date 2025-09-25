import React, { useState, useEffect } from 'react';
import { X, Droplets, TrendingUp, Calendar, MapPin } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { api } from '../utils/api';
import { useTranslation } from '../contexts/LanguageContext';

interface StationDetailModalProps {
  stationId: number;
  stationName: string;
  onClose: () => void;
}

interface StationData {
  station: any;
  history: any[];
  error?: string;
}

export function StationDetailModal({ stationId, stationName, onClose }: StationDetailModalProps) {
  const [stationData, setStationData] = useState<StationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'details' | 'history' | 'analysis'>('details');
  const { t } = useTranslation();

  useEffect(() => {
    loadStationData();
  }, [stationId]);

  const loadStationData = async () => {
    try {
      setLoading(true);
      
      // Load station details and history
      const [station, history] = await Promise.all([
        api.getStation(stationId),
        api.getStationHistory(stationId)
      ]);
      
      setStationData({
        station: station.station,
        history: history.history || []
      });
    } catch (error) {
      console.error('Failed to load station data:', error);
      setStationData({
        station: null,
        history: [],
        error: 'Failed to load station details'
      });
    } finally {
      setLoading(false);
    }
  };

  const renderChart = () => {
    if (!stationData?.history || stationData.history.length === 0) return null;

    const data = stationData.history.slice(-7); // Last 7 days
    const maxLevel = Math.max(...data.map(d => d.level));
    const minLevel = Math.min(...data.map(d => d.level));

    return (
      <div className="mt-4">
        <h4 className="text-sm mb-2 flex items-center gap-2">
          <TrendingUp className="w-4 h-4" />
          Water Level Trend (Last 7 Days)
        </h4>
        <div className="h-32 flex items-end gap-1">
          {data.map((point, index) => (
            <div key={index} className="flex-1 flex flex-col items-center">
              <div 
                className="w-full bg-blue-500 rounded-t transition-all duration-300 hover:bg-blue-600"
                style={{ 
                  height: `${Math.max(8, ((point.level - minLevel) / (maxLevel - minLevel || 1)) * 100)}px`,
                }}
                title={`${new Date(point.date).toLocaleDateString()}: ${point.level}m`}
              />
              <div className="text-xs text-gray-500 mt-1">
                {new Date(point.date).getDate()}
              </div>
            </div>
          ))}
        </div>
        <div className="text-xs text-gray-500 mt-2">
          Range: {minLevel.toFixed(1)}m - {maxLevel.toFixed(1)}m
        </div>
      </div>
    );
  };

  const renderAnalysis = () => {
    if (!stationData?.station) return null;

    const station = stationData.station;
    const riskLevel = station.level < 6 ? 'High Risk' : station.level < 12 ? 'Moderate Risk' : 'Low Risk';
    const utilizationRate = ((station.capacity - station.level) / station.capacity * 100).toFixed(1);

    return (
      <div className="space-y-4">
        <Card className="p-4">
          <h4 className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4" />
            Current Analysis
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
              <div className="text-xs text-gray-500">Capacity</div>
              <div className="text-lg">{station.capacity}m</div>
              <div className="text-xs text-gray-500">
                {utilizationRate}% utilized
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <h4 className="flex items-center gap-2 mb-3">
            <Droplets className="w-4 h-4" />
            Water Management
          </h4>
          
          <div className="space-y-3">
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
              <span className="text-sm">Recharge Rate</span>
              <span className="text-sm font-medium">
                {station.rechargeRate?.toFixed(1) || 'N/A'} m/day
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm">Trend</span>
              <span className={`text-sm font-medium ${
                station.trend === 'increasing' ? 'text-green-600' :
                station.trend === 'decreasing' ? 'text-red-600' :
                'text-yellow-600'
              }`}>
                {station.trend}
              </span>
            </div>
          </div>
        </Card>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h5 className="text-sm mb-2">💡 Recommendations</h5>
          <p className="text-sm text-gray-700">
            {station.level < 6 
              ? "Water level is critically low. Implement immediate conservation measures and consider alternative water sources."
              : station.level < 12
              ? "Monitor water usage closely and implement conservation practices to maintain sustainable levels."
              : "Current water levels are adequate. Continue regular monitoring and maintain conservation practices."
            }
          </p>
        </div>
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
              <Droplets className="w-5 h-5" />
              Station Details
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
              <p className="text-gray-600">Loading station details...</p>
            </div>
          ) : (
            <>
              {/* Tabs */}
              <div className="border-b">
                <div className="flex">
                  {[
                    { id: 'details', label: 'Details', icon: MapPin },
                    { id: 'history', label: 'History', icon: Calendar },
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
                {activeTab === 'details' && (
                  <div>
                    {stationData?.station ? (
                      <div className="space-y-4">
                        <Card className="p-4">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              Station Information
                            </h4>
                            <Badge className="bg-blue-100 text-blue-700">
                              Active
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <div className="text-xs text-gray-500">Location</div>
                              <div className="text-sm">{stationData.station.state}</div>
                            </div>
                            <div>
                              <div className="text-xs text-gray-500">Coordinates</div>
                              <div className="text-sm">
                                {stationData.station.lat.toFixed(4)}°N, {stationData.station.lng.toFixed(4)}°E
                              </div>
                            </div>
                            <div>
                              <div className="text-xs text-gray-500">Last Updated</div>
                              <div className="text-sm">
                                {new Date(stationData.station.lastUpdated).toLocaleString()}
                              </div>
                            </div>
                            <div>
                              <div className="text-xs text-gray-500">Station ID</div>
                              <div className="text-sm">DWLR-{stationData.station.id}</div>
                            </div>
                          </div>
                        </Card>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Droplets className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600 mb-2">Station details unavailable</p>
                        <p className="text-sm text-gray-500">
                          {stationData?.error || 'Unable to fetch station information'}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'history' && (
                  <div>
                    {stationData?.history && stationData.history.length > 0 ? (
                      <div className="space-y-4">
                        <Card className="p-4">
                          <h4 className="flex items-center gap-2 mb-4">
                            <Calendar className="w-4 h-4" />
                            Historical Data
                          </h4>
                          {renderChart()}
                        </Card>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600">No historical data available</p>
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
              Digital Water Level Recorder (DWLR) Station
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