import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, TrendingDown, TrendingUp, Droplets, Cloud, RefreshCw } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Area, AreaChart, ComposedChart } from 'recharts';
import { Screen } from '../App';
import { api } from '../utils/api';
import { ErrorBoundary } from './ErrorBoundary';

interface DataVisualizationScreenProps {
  onNavigate: (screen: Screen) => void;
}

// Mock data for charts
const waterLevelData = [
  { month: 'Jan', level: 12.5, rainfall: 15 },
  { month: 'Feb', level: 11.8, rainfall: 10 },
  { month: 'Mar', level: 10.2, rainfall: 8 },
  { month: 'Apr', level: 8.5, rainfall: 5 },
  { month: 'May', level: 6.8, rainfall: 12 },
  { month: 'Jun', level: 8.2, rainfall: 85 },
  { month: 'Jul', level: 12.1, rainfall: 120 },
  { month: 'Aug', level: 14.5, rainfall: 110 },
  { month: 'Sep', level: 13.8, rainfall: 95 },
  { month: 'Oct', level: 12.2, rainfall: 45 },
  { month: 'Nov', level: 11.5, rainfall: 20 },
  { month: 'Dec', level: 12.1, rainfall: 12 }
];

const dailyData = [
  { day: 'Mon', level: 12.1 },
  { day: 'Tue', level: 12.3 },
  { day: 'Wed', level: 12.0 },
  { day: 'Thu', level: 11.8 },
  { day: 'Fri', level: 11.9 },
  { day: 'Sat', level: 12.2 },
  { day: 'Sun', level: 12.4 }
];

const rechargeData = [
  { month: 'Jan', recharge: 45, usage: 78 },
  { month: 'Feb', recharge: 38, usage: 82 },
  { month: 'Mar', recharge: 32, usage: 95 },
  { month: 'Apr', recharge: 28, usage: 110 },
  { month: 'May', recharge: 35, usage: 125 },
  { month: 'Jun', recharge: 180, usage: 115 },
  { month: 'Jul', recharge: 220, usage: 105 },
  { month: 'Aug', recharge: 205, usage: 98 },
  { month: 'Sep', recharge: 165, usage: 88 },
  { month: 'Oct', recharge: 85, usage: 92 },
  { month: 'Nov', recharge: 55, usage: 85 },
  { month: 'Dec', recharge: 48, usage: 80 }
];

const regions = [
  'Delhi NCR',
  'Mumbai Metropolitan',
  'Bangalore Urban',
  'Chennai Region',
  'Hyderabad Zone'
];

export function DataVisualizationScreen({ onNavigate }: DataVisualizationScreenProps) {
  const [selectedPeriod, setSelectedPeriod] = useState('monthly');
  const [selectedRegion, setSelectedRegion] = useState('Delhi NCR');
  const [compareMode, setCompareMode] = useState(false);
  const [stations, setStations] = useState<any[]>([]);
  const [historicalData, setHistoricalData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedStationId, setSelectedStationId] = useState<number>(1);

  useEffect(() => {
    loadData();
  }, [selectedStationId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [stationsResponse, historyResponse] = await Promise.all([
        api.getStations(),
        api.getStationHistory(selectedStationId)
      ]);
      
      setStations(stationsResponse.stations || []);
      setHistoricalData(historyResponse);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Transform backend data for charts
  const currentData = historicalData ? 
    historicalData.history.map((item: any) => ({
      day: new Date(item.date).toLocaleDateString('en', { weekday: 'short' }),
      month: new Date(item.date).toLocaleDateString('en', { month: 'short' }),
      level: item.level,
      rainfall: Math.random() * 100 + 20, // Mock rainfall data
      recharge: item.rechargeRate
    })) : 
    (selectedPeriod === 'daily' ? dailyData : waterLevelData);

  if (loading) {
    return (
      <ErrorBoundary>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-[#0077B6]" />
            <p className="text-gray-600">Loading analysis data...</p>
          </div>
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 pb-20">
        {/* Header */}
        <div className="bg-[#0077B6] text-white px-6 py-6">
          <div className="flex items-center mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate('home')}
              className="text-white hover:bg-white/20 mr-3 p-2"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-xl">Data Visualization</h1>
              <p className="text-blue-100 text-sm">Water level trends & analysis</p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="text-white hover:bg-white/20"
              onClick={loadData}
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

      {/* Controls */}
      <div className="px-6 py-4 bg-white border-b">
        <div className="flex items-center justify-between mb-4">
          <h3>Analysis Controls</h3>
          <Button
            size="sm"
            variant={compareMode ? "default" : "outline"}
            onClick={() => setCompareMode(!compareMode)}
          >
            Compare Regions
          </Button>
        </div>
        <div className="flex space-x-3">
          <Select value={selectedStationId.toString()} onValueChange={(value) => setSelectedStationId(parseInt(value))}>
            <SelectTrigger className="flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {stations.slice(0, 10).map((station) => (
                <SelectItem key={station.id} value={station.id.toString()}>
                  {station.name}, {station.state}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="px-6 py-4">
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-lg">+12.3%</div>
            <div className="text-xs text-gray-500">vs Last Month</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <Droplets className="w-5 h-5 text-blue-500" />
            </div>
            <div className="text-lg">12.4m</div>
            <div className="text-xs text-gray-500">Current Level</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <Cloud className="w-5 h-5 text-gray-500" />
            </div>
            <div className="text-lg">185mm</div>
            <div className="text-xs text-gray-500">This Month</div>
          </Card>
        </div>
      </div>

      {/* Charts */}
      <div className="px-6">
        <Tabs defaultValue="levels" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="levels">Water Levels</TabsTrigger>
            <TabsTrigger value="recharge">Recharge</TabsTrigger>
            <TabsTrigger value="rainfall">Rainfall</TabsTrigger>
          </TabsList>

          <TabsContent value="levels">
            <Card className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h4>Water Level Fluctuations</h4>
                <div className="flex items-center space-x-2 text-xs text-gray-500">
                  <Calendar className="w-4 h-4" />
                  <span>{selectedPeriod} view</span>
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={currentData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey={selectedPeriod === 'daily' ? 'day' : 'month'} 
                      fontSize={12}
                    />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="level" 
                      stroke="#0077B6" 
                      strokeWidth={3}
                      dot={{ fill: '#0077B6', strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="recharge">
            <Card className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h4>Recharge vs Usage Analysis</h4>
                <div className="flex items-center space-x-4 text-xs">
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-[#2ECC71] rounded-full"></div>
                    <span>Recharge</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-[#E74C3C] rounded-full"></div>
                    <span>Usage</span>
                  </div>
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rechargeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="recharge" fill="#2ECC71" />
                    <Bar dataKey="usage" fill="#E74C3C" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="rainfall">
            <Card className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h4>Water Level with Rainfall Overlay</h4>
                <div className="flex items-center space-x-4 text-xs">
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-[#0077B6] rounded-full"></div>
                    <span>Water Level</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-[#F1C40F] rounded-full"></div>
                    <span>Rainfall</span>
                  </div>
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={waterLevelData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis yAxisId="left" fontSize={12} />
                    <YAxis yAxisId="right" orientation="right" fontSize={12} />
                    <Tooltip />
                    <Bar yAxisId="right" dataKey="rainfall" fill="#F1C40F" opacity={0.7} />
                    <Line yAxisId="left" type="monotone" dataKey="level" stroke="#0077B6" strokeWidth={3} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Export Options */}
      <div className="px-6 py-6">
        <Card className="p-4">
          <h4 className="mb-4">Export & Share</h4>
          <div className="space-y-3">
            <Button className="w-full justify-start" variant="outline">
              📊 Export as PDF Report
            </Button>
            <Button className="w-full justify-start" variant="outline">
              📈 Download Chart Data (CSV)
            </Button>
            <Button className="w-full justify-start" variant="outline">
              🔗 Share Analysis Link
            </Button>
          </div>
        </Card>
      </div>
    </div>
    </ErrorBoundary>
  );
}