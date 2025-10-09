import React, { useState, useEffect } from 'react';
import { TrafficStats } from '../types/analytics';
import { dataStorage } from '../utils/dataStorage';

interface AnalyticsDashboardProps {
  isVisible: boolean;
  onClose: () => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ isVisible, onClose }) => {
  const [stats, setStats] = useState<TrafficStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d'>('24h');
  const [activeTab, setActiveTab] = useState<'overview' | 'performance' | 'users'>('overview');

  useEffect(() => {
    if (isVisible) {
      loadStats();
    }
  }, [isVisible, timeRange]);

  const loadStats = async () => {
    setLoading(true);
    try {
      const endDate = new Date();
      const startDate = new Date();
      
      switch (timeRange) {
        case '24h':
          startDate.setDate(startDate.getDate() - 1);
          break;
        case '7d':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(startDate.getDate() - 30);
          break;
      }

      const trafficStats = await dataStorage.getTrafficStats(startDate, endDate);
      setStats(trafficStats);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const formatDuration = (ms: number): string => {
    if (ms < 1000) return `${ms.toFixed(0)}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-semibold text-gray-800">Analytics Dashboard</h2>
            <div className="flex space-x-2">
              {(['24h', '7d', '30d'] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                    timeRange === range
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl"
          >
            ×
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'performance', label: 'Performance' },
              { id: 'users', label: 'Users' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              <span className="ml-3 text-gray-600">Loading analytics...</span>
            </div>
          ) : stats ? (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Key Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {formatNumber(stats.totalRequests)}
                      </div>
                      <div className="text-sm text-blue-800">Total Requests</div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {formatNumber(stats.uniqueUsers)}
                      </div>
                      <div className="text-sm text-green-800">Unique Users</div>
                    </div>
                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">
                        {formatDuration(stats.averageResponseTime)}
                      </div>
                      <div className="text-sm text-yellow-800">Avg Response Time</div>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-red-600">
                        {(stats.errorRate * 100).toFixed(1)}%
                      </div>
                      <div className="text-sm text-red-800">Error Rate</div>
                    </div>
                  </div>

                  {/* Top Pages */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Pages</h3>
                    <div className="space-y-2">
                      {stats.topPages.slice(0, 5).map((page, index) => (
                        <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                          <div className="text-sm text-gray-700 truncate flex-1 mr-4">
                            {page.page}
                          </div>
                          <div className="text-sm font-medium text-gray-900">
                            {formatNumber(page.views)} views
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Hourly Distribution */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Traffic by Hour</h3>
                    <div className="grid grid-cols-12 gap-1">
                      {stats.hourlyDistribution.map((hour, index) => (
                        <div key={index} className="text-center">
                          <div 
                            className="bg-blue-500 rounded-sm mb-1"
                            style={{ 
                              height: `${Math.max(4, (hour.requests / Math.max(...stats.hourlyDistribution.map(h => h.requests))) * 100)}px` 
                            }}
                          ></div>
                          <div className="text-xs text-gray-600">{hour.hour}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'performance' && (
                <div className="space-y-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Performance Metrics</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="text-2xl font-bold text-gray-800">
                          {formatDuration(stats.averageResponseTime)}
                        </div>
                        <div className="text-sm text-gray-600">Average Response Time</div>
                      </div>
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="text-2xl font-bold text-gray-800">
                          {(stats.errorRate * 100).toFixed(1)}%
                        </div>
                        <div className="text-sm text-gray-600">Error Rate</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'users' && (
                <div className="space-y-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">User Statistics</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="text-2xl font-bold text-gray-800">
                          {formatNumber(stats.uniqueUsers)}
                        </div>
                        <div className="text-sm text-gray-600">Unique Users</div>
                      </div>
                      <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="text-2xl font-bold text-gray-800">
                          {stats.totalRequests > 0 ? (stats.totalRequests / stats.uniqueUsers).toFixed(1) : '0'}
                        </div>
                        <div className="text-sm text-gray-600">Requests per User</div>
                      </div>
                    </div>
                  </div>

                  {/* Top User Agents */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Top User Agents</h3>
                    <div className="space-y-2">
                      {stats.topUserAgents.slice(0, 5).map((ua, index) => (
                        <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                          <div className="text-sm text-gray-700 truncate flex-1 mr-4">
                            {ua.userAgent.length > 50 ? ua.userAgent.substring(0, 50) + '...' : ua.userAgent}
                          </div>
                          <div className="text-sm font-medium text-gray-900">
                            {formatNumber(ua.count)} requests
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-500 mb-4">No analytics data available</div>
              <button
                onClick={loadStats}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Refresh Data
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
