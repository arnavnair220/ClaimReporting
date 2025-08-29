import React from 'react';
import { useNotification } from '../../contexts/NotificationContext';

const NotificationToast: React.FC = () => {
  const { notifications, removeNotification } = useNotification();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 left-4 sm:left-auto sm:max-w-md z-50 space-y-3">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`notification-enter w-full card-glass shadow-smooth-lg pointer-events-auto overflow-hidden ${
            notification.type === 'success' ? 'border-l-4 border-success-500 bg-success-600' :
            notification.type === 'error' ? 'border-l-4 border-danger-500' :
            'border-l-4 border-primary-500'
          }`}
        >
          <div className="p-4 sm:p-5">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                {notification.type === 'success' && (
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-success-100 rounded-full flex items-center justify-center">
                    <span className="text-success-600 text-sm sm:text-lg">✅</span>
                  </div>
                )}
                {notification.type === 'error' && (
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-danger-100 rounded-full flex items-center justify-center">
                    <span className="text-danger-600 text-sm sm:text-lg">❌</span>
                  </div>
                )}
                {notification.type === 'info' && (
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-600 text-sm sm:text-lg">ℹ️</span>
                  </div>
                )}
              </div>
              <div className="ml-3 sm:ml-4 flex-1 min-w-0">
                <p className={`text-xs sm:text-sm font-medium leading-relaxed break-words ${
                  notification.type === 'success' ? 'text-white' :
                  notification.type === 'error' ? 'text-danger-900' :
                  'text-primary-900'
                }`}>
                  {notification.message}
                </p>
              </div>
              <div className="ml-2 sm:ml-3 flex-shrink-0">
                <button
                  onClick={() => removeNotification(notification.id)}
                  className="p-1 rounded-full text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors duration-200"
                >
                  <span className="sr-only">Close</span>
                  <span className="text-base sm:text-lg">×</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default NotificationToast;