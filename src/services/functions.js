// Mock Firebase Functions service for anomaly detection and alerts
class FunctionsService {
  constructor() {
    this.anomalyThreshold = 2.0; // 2 standard deviations
  }

  // Simulate Firebase Function for anomaly detection
  async detectTrafficAnomaly(trafficData) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const anomalies = [];
        
        // Group data by page URL
        const pageData = {};
        trafficData.forEach(log => {
          if (!pageData[log.page_url]) {
            pageData[log.page_url] = [];
          }
          pageData[log.page_url].push(log);
        });

        // Check each page for anomalies
        Object.keys(pageData).forEach(pageUrl => {
          const pageLogs = pageData[pageUrl];
          if (pageLogs.length < 3) return; // Need at least 3 data points

          const recentLog = pageLogs[pageLogs.length - 1];
          const previousLogs = pageLogs.slice(0, -1);

          const avgSessions = previousLogs.reduce((sum, log) => sum + log.sessions, 0) / previousLogs.length;
          const stdDev = Math.sqrt(
            previousLogs.reduce((sum, log) => sum + Math.pow(log.sessions - avgSessions, 2), 0) / previousLogs.length
          );

          const zScore = Math.abs((recentLog.sessions - avgSessions) / stdDev);

          if (zScore > this.anomalyThreshold) {
            anomalies.push({
              page_url: pageUrl,
              timestamp: recentLog.date,
              sessions: recentLog.sessions,
              average_sessions: avgSessions,
              z_score: zScore,
              type: recentLog.sessions > avgSessions ? 'spike' : 'drop'
            });
          }
        });

        resolve(anomalies);
      }, 1000);
    });
  }

  // Simulate email alert function
  async sendEmailAlert(alertData) {
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log('Email alert sent:', alertData);
        resolve({ success: true, messageId: `mock-${Date.now()}` });
      }, 500);
    });
  }

  // Simulate SMS alert function
  async sendSMSAlert(alertData) {
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log('SMS alert sent:', alertData);
        resolve({ success: true, messageId: `mock-sms-${Date.now()}` });
      }, 500);
    });
  }
}

export const functionsService = new FunctionsService();