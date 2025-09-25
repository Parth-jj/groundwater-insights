import React, { useState, useEffect } from 'react';
import { X, TrendingUp, BarChart3, Droplets, AlertTriangle, Loader2, Brain, Volume2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { useTranslation, useLanguage } from '../contexts/LanguageContext';
import { EnhancedVoiceHelper } from './EnhancedVoiceHelper';
import { api } from '../utils/api';

interface SummaryModalProps {
  stationData: any;
  environmentalData: any;
  onClose: () => void;
}

interface SummaryData {
  summary: string;
  language: string;
  dataTimestamp: string;
  keyMetrics: {
    totalStations: number;
    criticalStations: number;
    safeStations: number;
    rechargeScore: number;
  };
  error?: string;
}

export function SummaryModal({ stationData, environmentalData, onClose }: SummaryModalProps) {
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'summary' | 'metrics' | 'insights'>('summary');
  const { t } = useTranslation();
  const { currentLanguage, simplifiedMode } = useLanguage();

  useEffect(() => {
    generateSummary();
  }, [currentLanguage, stationData, environmentalData]);

  const generateSummary = async () => {
    try {
      setLoading(true);
      
      // Create a timeout promise to prevent hanging
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout')), 10000); // 10 second timeout
      });
      
      const apiPromise = api.generateSummary(stationData, environmentalData, currentLanguage);
      
      const response = await Promise.race([apiPromise, timeoutPromise]);
      setSummaryData(response);
      
    } catch (error) {
      console.error('Failed to generate summary:', error);
      
      // Generate a basic summary based on the data
      const criticalRate = stationData?.critical ? (stationData.critical / stationData.total * 100).toFixed(1) : '0';
      const safeRate = stationData?.safe ? (stationData.safe / stationData.total * 100).toFixed(1) : '0';
      
      let basicSummary = `Current groundwater monitoring shows ${stationData?.total || 0} stations across India. `;
      
      if (stationData?.critical > 0) {
        basicSummary += `${stationData.critical} stations (${criticalRate}%) are in critical condition and require immediate attention. `;
      }
      
      if (stationData?.safe > 0) {
        basicSummary += `${stationData.safe} stations (${safeRate}%) show safe water levels. `;
      }
      
      basicSummary += `Regular monitoring and water conservation measures are recommended to maintain sustainable groundwater levels.`;
      
      setSummaryData({
        summary: basicSummary,
        language: currentLanguage,
        dataTimestamp: new Date().toISOString(),
        keyMetrics: {
          totalStations: stationData?.total || 0,
          criticalStations: stationData?.critical || 0,
          safeStations: stationData?.safe || 0,
          rechargeScore: environmentalData?.overview?.highRechargePotential || 0
        },
        error: error.message.includes('timeout') ? 'AI service timeout - showing basic analysis' : 'AI analysis temporarily unavailable'
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (value: number, total: number, type: 'critical' | 'safe') => {
    const percentage = (value / total) * 100;
    if (type === 'critical') {
      return percentage > 20 ? 'text-red-600' : percentage > 10 ? 'text-yellow-600' : 'text-green-600';
    } else {
      return percentage > 70 ? 'text-green-600' : percentage > 50 ? 'text-yellow-600' : 'text-red-600';
    }
  };

  const renderKeyInsights = () => {
    if (!summaryData) return null;

    const { keyMetrics } = summaryData;
    const criticalPercentage = ((keyMetrics.criticalStations / keyMetrics.totalStations) * 100).toFixed(1);
    const safePercentage = ((keyMetrics.safeStations / keyMetrics.totalStations) * 100).toFixed(1);

    const insights = [
      {
        icon: AlertTriangle,
        title: 'Critical Status',
        value: `${criticalPercentage}%`,
        description: `${keyMetrics.criticalStations} out of ${keyMetrics.totalStations} stations`,
        color: keyMetrics.criticalStations > keyMetrics.totalStations * 0.2 ? 'text-red-600' : 'text-green-600',
        bgColor: keyMetrics.criticalStations > keyMetrics.totalStations * 0.2 ? 'bg-red-50' : 'bg-green-50'
      },
      {
        icon: Droplets,
        title: 'Safe Stations',
        value: `${safePercentage}%`,
        description: `${keyMetrics.safeStations} stations with adequate water`,
        color: keyMetrics.safeStations > keyMetrics.totalStations * 0.7 ? 'text-green-600' : 'text-yellow-600',
        bgColor: keyMetrics.safeStations > keyMetrics.totalStations * 0.7 ? 'bg-green-50' : 'bg-yellow-50'
      },
      {
        icon: TrendingUp,
        title: 'Recharge Potential',
        value: `${keyMetrics.rechargeScore}`,
        description: 'Areas with high recharge potential',
        color: keyMetrics.rechargeScore > 5 ? 'text-green-600' : 'text-yellow-600',
        bgColor: keyMetrics.rechargeScore > 5 ? 'bg-green-50' : 'bg-yellow-50'
      }
    ];

    return (
      <div className="space-y-4">
        {insights.map((insight, index) => (
          <Card key={index} className={`p-4 ${insight.bgColor}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full bg-white flex items-center justify-center ${insight.color}`}>
                  <insight.icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-medium flex items-center gap-2">
                    {insight.title}
                    <EnhancedVoiceHelper text={`${insight.title}: ${insight.value}`} />
                  </h4>
                  <p className="text-sm text-gray-600">{insight.description}</p>
                </div>
              </div>
              <div className={`text-2xl ${insight.color}`}>
                {insight.value}
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  };

  const renderQuickActions = () => {
    if (!summaryData) return null;

    const criticalRate = (summaryData.keyMetrics.criticalStations / summaryData.keyMetrics.totalStations) * 100;
    
    const actions = [];
    
    if (criticalRate > 20) {
      actions.push({
        title: 'Emergency Response',
        description: 'Immediate attention required for critical stations',
        action: 'View Critical Stations',
        priority: 'high'
      });
    }
    
    if (summaryData.keyMetrics.rechargeScore > 5) {
      actions.push({
        title: 'Optimize Recharge',
        description: 'High potential areas identified for water conservation',
        action: 'View Recharge Areas',
        priority: 'medium'
      });
    }
    
    actions.push({
      title: 'Regular Monitoring',
      description: 'Continue monitoring all stations for trend analysis',
      action: 'Set Alerts',
      priority: 'low'
    });

    return (
      <div className="space-y-3">
        <h4 className="flex items-center gap-2 mb-4">
          <Brain className="w-5 h-5" />
          AI Recommendations
          <EnhancedVoiceHelper text="AI Recommendations" />
        </h4>
        
        {actions.map((action, index) => (
          <Card key={index} className={`p-4 border-l-4 ${
            action.priority === 'high' ? 'border-red-500 bg-red-50' :
            action.priority === 'medium' ? 'border-yellow-500 bg-yellow-50' :
            'border-green-500 bg-green-50'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h5 className="font-medium flex items-center gap-2">
                  {action.title}
                  <EnhancedVoiceHelper text={`${action.title}: ${action.description}`} />
                </h5>
                <p className="text-sm text-gray-600 mt-1">{action.description}</p>
              </div>
              <Badge className={`ml-4 ${
                action.priority === 'high' ? 'bg-red-100 text-red-700' :
                action.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                'bg-green-100 text-green-700'
              }`}>
                {action.priority.toUpperCase()}
              </Badge>
            </div>
          </Card>
        ))}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-[#0077B6] text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl flex items-center gap-3">
                <Brain className="w-6 h-6" />
                AI-Powered Summary
                <EnhancedVoiceHelper text="AI-Powered Summary" size="md" />
              </h2>
              <p className="text-blue-100 mt-1">
                Groundwater insights and recommendations
              </p>
            </div>
            <div className="flex items-center gap-3">
              {summaryData && !summaryData.error && (
                <Badge className="bg-green-100 text-green-700">
                  <Brain className="w-3 h-3 mr-1" />
                  AI Analysis
                </Badge>
              )}
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onClose}
                className="text-white hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-12 text-center">
              <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-[#0077B6]" />
              <p className="text-gray-600 mb-2">Generating AI summary...</p>
              <p className="text-sm text-gray-500">
                Analyzing {stationData?.total || 0} groundwater monitoring stations
              </p>
            </div>
          ) : (
            <>
              {/* Tabs */}
              <div className="border-b">
                <div className="flex">
                  {[
                    { id: 'summary', label: 'AI Summary', icon: Brain },
                    { id: 'metrics', label: 'Key Metrics', icon: BarChart3 },
                    { id: 'insights', label: 'Recommendations', icon: TrendingUp }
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
              <div className={`p-6 ${simplifiedMode ? 'text-lg' : ''}`}>
                {activeTab === 'summary' && (
                  <div className="space-y-6">
                    {summaryData?.error && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertTriangle className="w-5 h-5 text-yellow-600" />
                          <span className="text-yellow-800">AI Analysis Limited</span>
                        </div>
                        <p className="text-yellow-700 text-sm">{summaryData.error}</p>
                      </div>
                    )}

                    <Card className="p-6 bg-gradient-to-r from-blue-50 to-green-50">
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="text-lg flex items-center gap-2">
                          <Brain className="w-5 h-5 text-[#0077B6]" />
                          Analysis Summary
                        </h3>
                        <div className="flex items-center gap-2">
                          <EnhancedVoiceHelper 
                            text={summaryData?.summary || ''} 
                            size="lg"
                          />
                          <Badge className="bg-blue-100 text-blue-700">
                            {summaryData?.language || currentLanguage}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className={`text-gray-700 leading-relaxed ${simplifiedMode ? 'text-xl' : 'text-base'}`}>
                        {summaryData?.summary || 'Loading analysis...'}
                      </div>
                      
                      <div className="mt-4 text-xs text-gray-500">
                        Generated on: {summaryData?.dataTimestamp ? new Date(summaryData.dataTimestamp).toLocaleString() : 'Unknown'}
                      </div>
                    </Card>

                    {/* Quick stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <Card className="p-4 text-center">
                        <div className="text-2xl text-[#0077B6] mb-1">
                          {summaryData?.keyMetrics.totalStations || 0}
                        </div>
                        <div className="text-sm text-gray-600">Total Stations</div>
                      </Card>
                      <Card className="p-4 text-center">
                        <div className="text-2xl text-red-600 mb-1">
                          {summaryData?.keyMetrics.criticalStations || 0}
                        </div>
                        <div className="text-sm text-gray-600">Critical</div>
                      </Card>
                      <Card className="p-4 text-center">
                        <div className="text-2xl text-green-600 mb-1">
                          {summaryData?.keyMetrics.safeStations || 0}
                        </div>
                        <div className="text-sm text-gray-600">Safe</div>
                      </Card>
                      <Card className="p-4 text-center">
                        <div className="text-2xl text-blue-600 mb-1">
                          {summaryData?.keyMetrics.rechargeScore || 0}
                        </div>
                        <div className="text-sm text-gray-600">Recharge Areas</div>
                      </Card>
                    </div>
                  </div>
                )}

                {activeTab === 'metrics' && renderKeyInsights()}
                {activeTab === 'insights' && renderQuickActions()}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-4 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-500 flex items-center gap-4">
              <span>Powered by Gemini AI</span>
              {summaryData && (
                <span>Language: {summaryData.language}</span>
              )}
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={generateSummary}
                disabled={loading}
                className="text-sm"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-1" />
                ) : (
                  <Brain className="w-4 h-4 mr-1" />
                )}
                Refresh
              </Button>
              <Button onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}