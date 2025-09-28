import React from 'react';

const Sidebar = ({ activeTab, setActiveTab, user }) => {
  const menuItems = [
    { id: 'analytics', label: 'Analytics', icon: '📊', adminOnly: false },
    { id: 'alerts', label: 'Alerts', icon: '🚨', adminOnly: false },
    { id: 'export', label: 'Data Export', icon: '📥', adminOnly: true },
  ];

  const filteredMenuItems = menuItems.filter(item => 
    !item.adminOnly || user.role === 'admin'
  );

  return (
    <div className="w-64 bg-white dark:bg-gray-800 shadow-sm border-r border-gray-200 dark:border-gray-700">
      <div className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Navigation</h2>
      </div>
      
      <nav className="mt-6">
        <ul className="space-y-2 px-4">
          {filteredMenuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                  activeTab === item.id
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
                }`}
              >
                <span className="mr-3 text-lg">{item.icon}</span>
                {item.label}
                {item.adminOnly && (
                  <span className="ml-auto bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full dark:bg-blue-900 dark:text-blue-300">
                    Admin
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* System Status */}
      <div className="mt-8 px-4">
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
            <span className="text-sm font-medium text-green-800 dark:text-green-400">
              System Online
            </span>
          </div>
          <p className="text-xs text-green-600 dark:text-green-500 mt-1">
            Real-time monitoring active
          </p>
        </div>
      </div>

      {/* User Info */}
      <div className="mt-auto p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
            <span className="text-white font-semibold">
              {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {user.name || user.email}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
              {user.role} • v1.0.0
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;