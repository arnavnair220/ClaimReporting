import { useDeviceDetection } from './useDeviceDetection';

export const useDeviceRestrictions = () => {
  const { isMobile, isDesktop, isTablet } = useDeviceDetection();

  return {
    // Device type
    isMobile,
    isDesktop,
    isTablet,
    
    // Feature access
    canAccessSupervisor: isDesktop,
  
    canAccessClaimReporting: true, // Available on all devices
    
    // Conditional rendering helpers
    showOnMobile: (component: React.ReactNode) => isMobile ? component : null,
    showOnDesktop: (component: React.ReactNode) => isDesktop ? component : null,
    showOnTablet: (component: React.ReactNode) => isTablet ? component : null,
    
    // Conditional classes
    getMobileClasses: (mobileClasses: string, desktopClasses: string) => 
      isMobile ? mobileClasses : desktopClasses,
    
    // Conditional styles
    getMobileStyles: (mobileStyles: React.CSSProperties, desktopStyles: React.CSSProperties) => 
      isMobile ? mobileStyles : desktopStyles,
  };
}; 