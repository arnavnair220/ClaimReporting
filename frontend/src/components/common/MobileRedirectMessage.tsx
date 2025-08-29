import React from 'react';
import { Link } from 'react-router-dom';

const MobileRedirectMessage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-pale-secondary rounded-lg shadow-lg p-8 text-center">
        <div className="mb-6">
          <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <span className="text-3xl">💻</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Desktop Only Feature
          </h2>
          <p className="text-gray-600">
            This feature is only available on desktop devices. Please use a computer or tablet to access supervisor features.
          </p>
        </div>
        
        <div className="space-y-3">
          <Link
            to="/"
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-medium hover:bg-blue-700 transition-colors block"
          >
            📝 Report a Claim
          </Link>
          
          <p className="text-sm text-gray-500">
            You can still report claims on mobile devices
          </p>
        </div>
        
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500">
            Need help? Contact support for assistance.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MobileRedirectMessage; 