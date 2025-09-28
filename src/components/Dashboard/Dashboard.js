import React, { useState, useEffect } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import Analytics from './Analytics';
import Alerts from './Alerts';
import DataExport from './DataExport';
import { firestoreService } from '../../services/firestore';

const Dashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('analytics');
  const [trafficData, setTrafficData] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('7d');

  useEffect(() => {
    loadData();
    
    // Subscribe to real-time updates
    const unsubscribe = firestoreService.onSnapshot('trafficLogs', (snapshot) => {
      const logs = snapshot.docs.map(doc => doc.data());
      setTrafficData(logs);
    });

    return unsubscribe;
  }, [dateRange]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [logs, alertData] = await Promise.all([
        firestoreService.getTrafficLogs(dateRange),
        firestoreService.getAlerts()
      ]);
      setTrafficData(logs);
      setAlerts(alertData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'analytics':
        return <Analytics data={trafficData} dateRange={dateRange} onDateRangeChange={setDateRange} />;
      case 'alerts':
        return <Alerts alerts={alerts} />;
      case 'export':
        return <DataExport data={trafficData} user={user} />;
      default:
        return <Analytics data={trafficData} dateRange={dateRange} onDateRangeChange={setDateRange} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} user={user} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header user={user} onLogout={onLogout} alerts={alerts} />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            renderContent()
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;