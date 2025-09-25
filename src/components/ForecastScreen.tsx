import React, { useState } from 'react';
import { ArrowLeft, TrendingUp, AlertTriangle, CheckCircle, Calendar, Brain, Target } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { Screen } from '../App';

interface ForecastScreenProps {
  onNavigate: (screen: Screen) => void;
}

// Mock forecast data
const forecastData = [
  { period: 'Week 1', predicted: 12.4, confidence: 92 },
  { period: 'Week 2', predicted: 11.8, confidence: 88 },
  { period: 'Week 3', predicted: 11.2, confidence: 84 },
  { period: 'Week 4', predicted: 10.6, confidence: 80 },
  { period: 'Month 2', predicted: 9.8, confidence: 75 },
  { period: 'Month 3', predicted: 8.9, confidence: 68 }
];

const scenarioData = [
  { month: 'Current', normal: 12.4, drought: 12.4, heavy: 12.4 },
  { month: 'Month 1', normal: 11.2, drought: 9.8, heavy: 14.1 },
  { month: 'Month 2', normal: 9.8, drought: 7.2, heavy: 15.8 },
  { month: 'Month 3', normal: 8.9, drought: 5.1, heavy: 16.2 }
];

const recommendations = [
  {
    id: 1,
    priority: 'high',
    title: 'Critical decline in Gujarat region',
    description: 'Water levels dropping 15% faster than seasonal average. Immediate conservation measures recommended.',
    action: 'Implement water rationing',
    impact: 'Could prevent 30% further decline',
    confidence: 85
  },
  {
    id: 2,
    priority: 'medium',
    title: 'Monsoon preparation needed',
    description: 'Pre-monsoon levels are 8% below optimal. Prepare recharge infrastructure.',
    action: 'Clear recharge wells',
    impact: 'Improve recharge efficiency by 25%',
    confidence: 78
  },
  {
    id: 3,
    priority: 'low',
    title: 'Seasonal monitoring adjustment',
    description: 'Current monitoring frequency sufficient for stable regions.',
    action: 'Continue monthly monitoring',
    impact: 'Maintain data accuracy',
    confidence: 95
  }
];

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'high': return 'bg-red-100 text-red-700 border-red-200';
    case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    case 'low': return 'bg-green-100 text-green-700 border-green-200';
    default: return 'bg-gray-100 text-gray-700 border-gray-200';
  }
};

export function ForecastScreen({ onNavigate }: ForecastScreenProps) {
  const [selectedTimeframe, setSelectedTimeframe] = useState('30');

  return (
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
          <div>
            <h1 className="text-xl">Decision Support</h1>
            <p className="text-blue-100 text-sm">AI-powered forecasts & recommendations</p>
          </div>
        </div>
      </div>

      {/* AI Forecast Summary */}
      <div className="px-6 py-4">
        <Card className="p-4 bg-gradient-to-r from-blue-50 to-green-50 border-l-4 border-[#0077B6]">
          <div className="flex items-start space-x-3">
            <Brain className="w-6 h-6 text-[#0077B6] mt-1" />
            <div className="flex-1">
              <h3 className="mb-2">AI Forecast Summary</h3>
              <p className="text-sm text-gray-600 mb-3">
                Based on historical patterns, current conditions, and weather forecasts, water levels are expected to decline by 12-18% over the next 30 days in monitored regions.
              </p>
              <div className="flex items-center space-x-4 text-xs">
                <div className="flex items-center space-x-1">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>82% Confidence</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span>Updated 2 hours ago</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Forecast Tabs */}
      <div className="px-6">
        <Tabs defaultValue="forecast" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="forecast">Forecasts</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          </TabsList>

          <TabsContent value="forecast">
            {/* Timeframe Selection */}
            <div className="flex space-x-2 mb-4">
              {['30', '60', '90'].map((days) => (
                <Button
                  key={days}
                  size="sm"
                  variant={selectedTimeframe === days ? "default" : "outline"}
                  onClick={() => setSelectedTimeframe(days)}
                  className={selectedTimeframe === days ? "bg-[#0077B6]" : ""}
                >
                  {days} Days
                </Button>
              ))}
            </div>

            {/* Forecast Chart */}
            <Card className="p-4 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h4>Water Level Forecast</h4>
                <div className="text-xs text-gray-500">Next {selectedTimeframe} days</div>
              </div>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={forecastData.slice(0, selectedTimeframe === '30' ? 4 : 6)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="predicted" 
                      stroke="#0077B6" 
                      strokeWidth={3}
                      strokeDasharray="5 5"
                      dot={{ fill: '#0077B6', strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-4 text-center text-xs">
                <div>
                  <div className="text-lg">-12%</div>
                  <div className="text-gray-500">Expected decline</div>
                </div>
                <div>
                  <div className="text-lg">82%</div>
                  <div className="text-gray-500">Avg confidence</div>
                </div>
                <div>
                  <div className="text-lg">15</div>
                  <div className="text-gray-500">Regions at risk</div>
                </div>
              </div>
            </Card>

            {/* Scenario Analysis */}
            <Card className="p-4">
              <h4 className="mb-4">Scenario Analysis</h4>
              <div className="mb-4 text-xs text-gray-600">
                Projected water levels under different weather conditions
              </div>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={scenarioData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Area type="monotone" dataKey="heavy" stackId="1" stroke="#2ECC71" fill="#2ECC71" fillOpacity={0.3} />
                    <Area type="monotone" dataKey="normal" stackId="2" stroke="#0077B6" fill="#0077B6" fillOpacity={0.5} />
                    <Area type="monotone" dataKey="drought" stackId="3" stroke="#E74C3C" fill="#E74C3C" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center space-x-6 mt-4 text-xs">
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-[#E74C3C] rounded-full"></div>
                  <span>Drought scenario</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-[#0077B6] rounded-full"></div>
                  <span>Normal rainfall</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-[#2ECC71] rounded-full"></div>
                  <span>Heavy rainfall</span>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="recommendations">
            <div className="space-y-4">
              {recommendations.map((rec) => (
                <Card key={rec.id} className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <Badge className={getPriorityColor(rec.priority)}>
                        {rec.priority.toUpperCase()}
                      </Badge>
                      {rec.priority === 'high' && <AlertTriangle className="w-4 h-4 text-red-500" />}
                    </div>
                    <div className="text-xs text-gray-500">
                      {rec.confidence}% confidence
                    </div>
                  </div>
                  
                  <h4 className="mb-2">{rec.title}</h4>
                  <p className="text-sm text-gray-600 mb-3">{rec.description}</p>
                  
                  <div className="space-y-3">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center space-x-2 mb-1">
                        <Target className="w-4 h-4 text-[#0077B6]" />
                        <span className="text-sm">Recommended Action</span>
                      </div>
                      <p className="text-sm">{rec.action}</p>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Expected Impact:</span>
                      <span className="text-green-600">{rec.impact}</span>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span>Implementation Priority</span>
                        <span>{rec.confidence}%</span>
                      </div>
                      <Progress value={rec.confidence} className="h-2" />
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 mt-4">
                    <Button size="sm" className="flex-1 bg-[#0077B6]">
                      Implement
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      More Details
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Export Options */}
      <div className="px-6 py-6">
        <Card className="p-4">
          <h4 className="mb-4">Export Forecast Report</h4>
          <div className="space-y-3">
            <Button className="w-full justify-start" variant="outline">
              📋 Executive Summary (PDF)
            </Button>
            <Button className="w-full justify-start" variant="outline">
              📊 Detailed Analysis Report
            </Button>
            <Button className="w-full justify-start" variant="outline">
              🔔 Setup Alert Notifications
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}