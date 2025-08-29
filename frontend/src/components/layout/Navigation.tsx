import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';

const Navigation: React.FC = () => {
  const location = useLocation();
  const { isMobile } = useDeviceDetection();

  const navItems = [
    { path: '/', icon: '📝', label: 'Report Incident' },
    { path: '/dashboard', icon: '📊', label: 'Dashboard', desktopOnly: true },
    { path: '/incidents', icon: '👥', label: 'Incidents', desktopOnly: true },
  ];

  // Filter navigation items based on device type
  const getNavItems = () => {
    if (isMobile) {
      // Mobile users only see the claim reporting page
      return navItems.filter(item => !item.desktopOnly);
    }
    // Desktop users see all navigation items
    return navItems;
  };

  const filteredNavItems = getNavItems();

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden md:flex bg-pale/80 backdrop-blur-lg shadow-smooth border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <div className="h-10 w-10 bg-primary-gradient rounded-xl flex items-center justify-center shadow-glow">
                  <span className="text-white font-bold text-sm">CR</span>
                </div>
                <span className="ml-3 text-xl font-bold text-gradient">ClaimReporting</span>
              </div>
              <div className="ml-12 flex items-baseline space-x-2">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`nav-link px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                      location.pathname === item.path
                        ? 'nav-link-active bg-primary-100/80 text-primary-700 shadow-smooth'
                        : 'text-neutral-600 hover:text-primary-600 hover:bg-pale-secondary/60'
                    }`}
                  >
                    <span className="mr-2 text-lg">{item.icon}</span>
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            
            {/* Right Side - User Actions */}
            <div className="flex items-center space-x-4">
              <button className="p-2 rounded-xl text-neutral-600 hover:text-primary-600 hover:bg-pale-secondary/60 transition-all duration-200">
                <span className="text-lg">🔔</span>
              </button>
              <button className="p-2 rounded-xl text-neutral-600 hover:text-primary-600 hover:bg-pale-secondary/60 transition-all duration-200">
                <span className="text-lg">👤</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation - Hidden on mobile */}
      {/* <nav className="md:hidden fixed bottom-4 left-4 right-4 z-50">
        <div className="bg-white/95 backdrop-blur-sm border border-gray-200/50 rounded-2xl shadow-lg px-6 py-3 mx-auto max-w-sm">
          <div className="flex items-center justify-center">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 bg-primary-gradient rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xs">CR</span>
              </div>
              <span className="font-semibold text-neutral-700">Report Incident</span>
            </div>
          </div>
        </div>
      </nav> */}
    </>
  );
};

export default Navigation;