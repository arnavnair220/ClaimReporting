import React from 'react';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';
import MobileRedirectMessage from './MobileRedirectMessage';

interface DesktopOnlyRouteProps {
  children: React.ReactNode;
}

const DesktopOnlyRoute: React.FC<DesktopOnlyRouteProps> = ({ children }) => {
  const { isMobile } = useDeviceDetection();

  // If user is on mobile, show the mobile redirect message
  if (isMobile) {
    return <MobileRedirectMessage />;
  }

  // If user is on desktop, show the protected content
  return <>{children}</>;
};

export default DesktopOnlyRoute; 