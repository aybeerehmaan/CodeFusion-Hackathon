import { anomalyDetection } from '../utils/anomalyDetection';

// Mock Firestore service
class FirestoreService {
  constructor() {
    this.trafficLogs = this.generateInitialData();
    this.alerts = [];
    this.users = [];
    this.listeners = [];
  }

  generateInitialData() {
    const pages = ['/home', '/products', '/about', '/contact', '/blog'];
    const logs = [];
    const now = new Date();

    for (let i = 30; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);

      pages.forEach(page => {
        const sessions = Math.floor(Math.random() * 1000) + 100;
        const views = Math.floor(sessions * (Math.random() * 3 + 1));
        const bounceRate = Math.random() * 0.5 + 0.2; // 20% - 70%

        logs.push({
          id: `${page}-${date.toISOString()}`,
          page_url: page,
          date: date.toISOString(),
          sessions,
          views,
          bounce_rate: bounceRate,
          avg_time_on_page: Math.floor(Math.random() * 300) + 30 // 30s - 330s
        });
      });
    }

    return logs;
  }

  // Simulate real-time traffic updates
  simulateTrafficUpdate() {
    const pages = ['/home', '/products', '/about', '/contact', '/blog'];
    const now = new Date();
    
    pages.forEach(page => {
      // Occasionally create anomalies
      const shouldCreateAnomaly = Math.random() < 0.1; // 10% chance
      
      const sessions = shouldCreateAnomaly 
        ? Math.floor(Math.random() * 5000) + 1000 // Spike
        : Math.floor(Math.random() * 100) + 50; // Normal
      
      const views = Math.floor(sessions * (Math.random() * 3 + 1));
      const bounceRate = Math.random() * 0.5 + 0.2;

      const newLog = {
        id: `${page}-${now.toISOString()}`,
        page_url: page,
        date: now.toISOString(),
        sessions,
        views,
        bounce_rate: bounceRate,
        avg_time_on_page: Math.floor(Math.random() * 300) + 30
      };

      this.trafficLogs.push(newLog);

      // Check for anomalies
      const isAnomaly = anomalyDetection.detectAnomaly(this.trafficLogs, newLog);
      if (isAnomaly) {
        this.createAlert({
          message: `Traffic anomaly detected on ${page}: ${sessions} sessions (${isAnomaly.type})`,
          timestamp: now.toISOString(),
          status: 'unread',
          type: isAnomaly.type,
          page_url: page,
          value: sessions,
          severity: isAnomaly.severity || 'medium'
        });
      }
    });

    // Notify listeners
    this.listeners.forEach(listener => {
      listener(this.trafficLogs);
    });
  }

  // Collection methods
  collection(collectionName) {
    return {
      where: (field, operator, value) => this.where(collectionName, field, operator, value),
      orderBy: (field, direction) => this.orderBy(collectionName, field, direction),
      limit: (count) => this.limit(collectionName, count),
      get: () => this.get(collectionName),
      add: (data) => this.add(collectionName, data),
      onSnapshot: (callback) => this.onSnapshot(collectionName, callback)
    };
  }

  where(collectionName, field, operator, value) {
    this.currentQuery = { collectionName, field, operator, value };
    return this.collection(collectionName);
  }

  orderBy(collectionName, field, direction = 'asc') {
    this.currentOrder = { field, direction };
    return this.collection(collectionName);
  }

  limit(collectionName, count) {
    this.currentLimit = count;
    return this.collection(collectionName);
  }

  get(collectionName) {
    return new Promise((resolve) => {
      setTimeout(() => {
        let data = this[collectionName] || [];
        
        // Apply query filters
        if (this.currentQuery) {
          const { field, operator, value } = this.currentQuery;
          data = data.filter(item => {
            switch (operator) {
              case '==':
                return item[field] === value;
              case '>=':
                return item[field] >= value;
              case '<=':
                return item[field] <= value;
              default:
                return true;
            }
          });
          this.currentQuery = null;
        }

        // Apply sorting
        if (this.currentOrder) {
          const { field, direction } = this.currentOrder;
          data.sort((a, b) => {
            if (a[field] < b[field]) return direction === 'asc' ? -1 : 1;
            if (a[field] > b[field]) return direction === 'asc' ? 1 : -1;
            return 0;
          });
          this.currentOrder = null;
        }

        // Apply limit
        if (this.currentLimit) {
          data = data.slice(0, this.currentLimit);
          this.currentLimit = null;
        }

        resolve({
          docs: data.map(item => ({
            id: item.id,
            data: () => item
          }))
        });
      }, 500);
    });
  }

  add(collectionName, data) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newItem = {
          id: Math.random().toString(36).substr(2, 9),
          ...data,
          createdAt: new Date().toISOString()
        };
        this[collectionName].push(newItem);
        resolve({ id: newItem.id });
      }, 500);
    });
  }

  onSnapshot(collectionName, callback) {
    const listener = (data) => {
      callback({
        docs: data.map(item => ({
          id: item.id,
          data: () => item
        }))
      });
    };
    
    this.listeners.push(listener);
    
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  // Specific methods for our app
  getTrafficLogs(dateRange = '7d') {
    const now = new Date();
    let startDate = new Date(now);
    
    switch (dateRange) {
      case 'today':
        startDate.setHours(0, 0, 0, 0);
        break;
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      default:
        startDate.setDate(now.getDate() - 7);
    }

    const filteredLogs = this.trafficLogs.filter(log => 
      new Date(log.date) >= startDate
    );

    return Promise.resolve(filteredLogs);
  }

  getTopPages(limit = 10) {
    const pageStats = {};
    
    this.trafficLogs.forEach(log => {
      if (!pageStats[log.page_url]) {
        pageStats[log.page_url] = {
          page_url: log.page_url,
          total_views: 0,
          total_sessions: 0
        };
      }
      pageStats[log.page_url].total_views += log.views;
      pageStats[log.page_url].total_sessions += log.sessions;
    });

    const sortedPages = Object.values(pageStats)
      .sort((a, b) => b.total_views - a.total_views)
      .slice(0, limit);

    return Promise.resolve(sortedPages);
  }

  createAlert(alertData) {
    const newAlert = {
      id: Math.random().toString(36).substr(2, 9),
      ...alertData,
      status: 'unread'
    };
    this.alerts.unshift(newAlert);
    
    // Limit alerts to 100
    if (this.alerts.length > 100) {
      this.alerts = this.alerts.slice(0, 100);
    }
    
    return Promise.resolve(newAlert);
  }

  getAlerts(limit = 50) {
    const sortedAlerts = this.alerts
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
    
    return Promise.resolve(sortedAlerts);
  }

  markAlertAsRead(alertId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const alertIndex = this.alerts.findIndex(a => a.id === alertId);
        if (alertIndex !== -1) {
          this.alerts[alertIndex].status = 'read';
          console.log(`Alert ${alertId} marked as read`);
          resolve(this.alerts[alertIndex]);
        } else {
          resolve(null);
        }
      }, 100);
    });
  }

  markAllAlertsAsRead() {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.alerts.forEach(alert => {
          alert.status = 'read';
        });
        console.log('All alerts marked as read');
        resolve(this.alerts);
      }, 100);
    });
  }
}

export const firestoreService = new FirestoreService();