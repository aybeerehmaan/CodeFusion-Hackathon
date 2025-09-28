// Simple anomaly detection logic
export const anomalyDetection = {
  detectAnomaly(trafficLogs, newLog) {
    // Get recent traffic for this page (last 7 days)
    const recentLogs = trafficLogs
      .filter(log => 
        log.page_url === newLog.page_url && 
        log.id !== newLog.id && // Exclude current log
        new Date(log.date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      )
      .map(log => log.sessions);

    if (recentLogs.length < 3) {
      return null; // Not enough data
    }

    // Calculate average and standard deviation
    const avg = recentLogs.reduce((sum, val) => sum + val, 0) / recentLogs.length;
    const variance = recentLogs.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / recentLogs.length;
    const stdDev = Math.sqrt(variance);

    // Define threshold (2 standard deviations)
    const threshold = 2 * stdDev;
    
    if (newLog.sessions > avg + threshold) {
      return { type: 'spike', severity: 'high' };
    } else if (newLog.sessions < avg - threshold) {
      return { type: 'drop', severity: 'high' };
    }

    return null;
  },

  calculatePercentageChange(current, previous) {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  }
};