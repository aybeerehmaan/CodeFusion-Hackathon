import React, { useState, useEffect } from 'react';
import { firestoreService } from '../../services/firestore';

const Alerts = ({ alerts: initialAlerts }) => {
  const [alerts, setAlerts] = useState(initialAlerts);
  const [filter, setFilter] = useState('all'); // all, unread, read

  // Update alerts when props change
  useEffect(() => {
    setAlerts(initialAlerts);
  }, [initialAlerts]);

  const filteredAlerts = alerts.filter(alert => {
    if (filter === 'unread') return alert.status === 'unread';
    if (filter === 'read') return alert.status === 'read';
    return true;
  });

  const handleMarkAsRead = async (alertId) => {
    try {
      await firestoreService.markAlertAsRead(alertId);
      // Update local state
      setAlerts(prevAlerts => 
        prevAlerts.map(alert => 
          alert.id === alertId ? { ...alert, status: 'read' } : alert
        )
      );
    } catch (error) {
      console.error('Error marking alert as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await firestoreService.markAllAlertsAsRead();
      // Update all alerts to read
      setAlerts(prevAlerts => 
        prevAlerts.map(alert => ({ ...alert, status: 'read' }))
      );
    } catch (error) {
      console.error('Error marking all alerts as read:', error);
    }
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'spike':
        return '📈';
      case 'drop':
        return '📉';
      default:
        return '⚠️';
    }
  };

  const getAlertColor = (type) => {
    switch (type) {
      case 'spike':
        return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800';
      case 'drop':
        return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800';
    }
  };

  const getSeverityBadge = (severity) => {
    const colors = {
      high: 'bg-red-500 text-white',
      medium: 'bg-yellow-500 text-white',
      low: 'bg-green-500 text-white'
    };
    return colors[severity] || 'bg-gray-500 text-white';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Alerts</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Real-time traffic anomaly notifications
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          >
            <option value="all">All Alerts</option>
            <option value="unread">Unread Only</option>
            <option value="read">Read Only</option>
          </select>
          
          <button
            onClick={handleMarkAllAsRead}
            disabled={!alerts.some(alert => alert.status === 'unread')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            Mark All as Read
          </button>
        </div>
      </div>

      {/* Alert Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="metric-card">
          <div className="flex items-center">
            <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/30">
              <span className="text-2xl">📊</span>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Alerts</h3>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {alerts.length}
              </p>
            </div>
          </div>
        </div>

        <div className="metric-card">
          <div className="flex items-center">
            <div className="p-2 rounded-full bg-yellow-100 dark:bg-yellow-900/30">
              <span className="text-2xl">👁️</span>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Unread</h3>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {alerts.filter(alert => alert.status === 'unread').length}
              </p>
            </div>
          </div>
        </div>

        <div className="metric-card">
          <div className="flex items-center">
            <div className="p-2 rounded-full bg-green-100 dark:bg-green-900/30">
              <span className="text-2xl">📈</span>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Spikes</h3>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {alerts.filter(alert => alert.type === 'spike').length}
              </p>
            </div>
          </div>
        </div>

        <div className="metric-card">
          <div className="flex items-center">
            <div className="p-2 rounded-full bg-red-100 dark:bg-red-900/30">
              <span className="text-2xl">📉</span>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Drops</h3>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {alerts.filter(alert => alert.type === 'drop').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="card">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Recent Alerts ({filteredAlerts.length})
            </h3>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Updated: {new Date().toLocaleTimeString()}
            </span>
          </div>
          
          {filteredAlerts.length === 0 ? (
            <div className="text-center py-12">
              <span className="text-6xl">🎉</span>
              <p className="mt-4 text-gray-500 dark:text-gray-400 text-lg">No alerts found</p>
              <p className="text-sm text-gray-400 dark:text-gray-500">
                {filter !== 'all' ? `Try changing the filter to "All Alerts"` : 'New anomalies will appear here automatically'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-4 rounded-xl border-l-4 transition-all duration-200 ${
                    alert.status === 'unread'
                      ? 'bg-blue-50/50 border-blue-400 dark:bg-blue-900/20 dark:border-blue-600 shadow-sm'
                      : 'bg-gray-50/50 border-gray-300 dark:bg-gray-800/50 dark:border-gray-600'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      <span className="text-2xl mt-1">{getAlertIcon(alert.type)}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {alert.message}
                          </p>
                          {alert.severity && (
                            <span className={`px-2 py-1 text-xs rounded-full ${getSeverityBadge(alert.severity)}`}>
                              {alert.severity}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                          <span>🕒 {new Date(alert.timestamp).toLocaleString()}</span>
                          {alert.page_url && (
                            <span className={`px-2 py-1 rounded-full ${getAlertColor(alert.type)}`}>
                              📄 {alert.page_url}
                            </span>
                          )}
                          {alert.value && (
                            <span className="font-mono">Value: {alert.value.toLocaleString()}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      {alert.status === 'unread' && (
                        <button
                          onClick={() => handleMarkAsRead(alert.id)}
                          className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200"
                        >
                          Mark Read
                        </button>
                      )}
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        alert.status === 'unread' 
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                      }`}>
                        {alert.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Alerts;