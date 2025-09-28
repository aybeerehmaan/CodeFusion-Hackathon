import React, { useState } from 'react';
import Papa from 'papaparse';
import { authService } from '../../services/auth';

const DataExport = ({ data, user }) => {
  const [exportFormat, setExportFormat] = useState('csv');
  const [dateRange, setDateRange] = useState('7d');
  const [isExporting, setIsExporting] = useState(false);

  const filterDataByDateRange = (data, range) => {
    const now = new Date();
    let startDate = new Date(now);
    
    switch (range) {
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

    return data.filter(item => new Date(item.date) >= startDate);
  };

  const exportData = () => {
    if (!authService.isAdmin() && user.role !== 'admin') {
      alert('Only administrators can export data.');
      return;
    }

    setIsExporting(true);
    
    try {
      const filteredData = filterDataByDateRange(data, dateRange);
      
      if (exportFormat === 'csv') {
        exportToCSV(filteredData);
      } else if (exportFormat === 'json') {
        exportToJSON(filteredData);
      }
    } catch (error) {
      console.error('Export error:', error);
      alert('Error exporting data. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const exportToCSV = (dataToExport) => {
    const csv = Papa.unparse(dataToExport.map(item => ({
      'Page URL': item.page_url,
      'Date': new Date(item.date).toLocaleString(),
      'Sessions': item.sessions,
      'Views': item.views,
      'Bounce Rate': `${(item.bounce_rate * 100).toFixed(1)}%`,
      'Avg Time on Page': `${item.avg_time_on_page}s`
    })));

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `traffic-data-${dateRange}-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToJSON = (dataToExport) => {
    const jsonData = {
      exportInfo: {
        exportedAt: new Date().toISOString(),
        dateRange: dateRange,
        totalRecords: dataToExport.length,
        exportedBy: user.email
      },
      data: dataToExport
    };

    const jsonString = JSON.stringify(jsonData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `traffic-data-${dateRange}-${new Date().toISOString().split('T')[0]}.json`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (user.role !== 'admin') {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="text-center py-12">
          <span className="text-6xl">🔒</span>
          <h3 className="mt-4 text-xl font-medium text-gray-900 dark:text-white">
            Access Restricted
          </h3>
          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Data export functionality is available for administrators only.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Data Export</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Export traffic data for analysis and reporting
        </p>
      </div>

      {/* Export Controls */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Date Range
            </label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
            >
              <option value="today">Today</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Export Format
            </label>
            <select
              value={exportFormat}
              onChange={(e) => setExportFormat(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
            >
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={exportData}
              disabled={isExporting || data.length === 0}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isExporting ? 'Exporting...' : `Export Data (${filterDataByDateRange(data, dateRange).length} records)`}
            </button>
          </div>
        </div>
      </div>

      {/* Data Preview */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Data Preview ({filterDataByDateRange(data, dateRange).length} records)
          </h3>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Page URL
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Sessions
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Views
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Bounce Rate
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filterDataByDateRange(data, dateRange)
                  .slice(0, 10)
                  .map((item, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {item.page_url}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                      {new Date(item.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                      {item.sessions.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                      {item.views.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                      {(item.bounce_rate * 100).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filterDataByDateRange(data, dateRange).length > 10 && (
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 text-center">
              Showing 10 of {filterDataByDateRange(data, dateRange).length} records
            </p>
          )}
        </div>
      </div>

      {/* Export Information */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
        <h4 className="text-lg font-medium text-blue-900 dark:text-blue-100 mb-2">
          Export Information
        </h4>
        <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
          <li>• CSV format is recommended for spreadsheet applications</li>
          <li>• JSON format preserves all data fields and metadata</li>
          <li>• Exports include timestamps and user information for audit purposes</li>
          <li>• Data is filtered based on the selected date range</li>
        </ul>
      </div>
    </div>
  );
};

export default DataExport;