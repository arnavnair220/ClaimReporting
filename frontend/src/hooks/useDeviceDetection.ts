import { useState, useEffect } from 'react';

export interface DeviceInfo {
  isMobile: boolean;
  isDesktop: boolean;
  isTablet: boolean;
  screenWidth: number;
  screenHeight: number;
  userAgent: string;
  hasTouch: boolean;
  isLandscape: boolean;
  devicePixelRatio: number;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  capabilities: {
    hasFinePointer: boolean;
    hasCoarsePointer: boolean;
    hasHover: boolean;
    deviceMemory: number | 'unknown';
    hardwareConcurrency: number | 'unknown';
    maxTouchPoints: number;
  };
}

export const useDeviceDetection = (): DeviceInfo => {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>({
    isMobile: false,
    isDesktop: false,
    isTablet: false,
    screenWidth: 0,
    screenHeight: 0,
    userAgent: '',
    hasTouch: false,
    isLandscape: false,
    devicePixelRatio: 1,
    deviceType: 'desktop',
    capabilities: {
      hasFinePointer: false,
      hasCoarsePointer: false,
      hasHover: false,
      deviceMemory: 'unknown',
      hardwareConcurrency: 'unknown',
      maxTouchPoints: 0,
    },
  });

  useEffect(() => {
    const detectDevice = () => {
      const userAgent = navigator.userAgent;
      const screenWidth = window.innerWidth;
      const screenHeight = window.innerHeight;
      
      // Enhanced touch detection using multiple methods
      const hasTouch = (
        'ontouchstart' in window || 
        navigator.maxTouchPoints > 0 ||
        window.matchMedia('(pointer: coarse)').matches ||
        window.matchMedia('(hover: none)').matches
      );
      
      // Orientation detection
      const isLandscape = screenWidth > screenHeight;
      
      // Device pixel ratio for high-DPI displays
      const devicePixelRatio = window.devicePixelRatio || 1;

      // Enhanced mobile detection using comprehensive methods
      const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet/i;
      const isMobileByUserAgent = mobileRegex.test(userAgent);
      
      // Pointer and hover detection
      const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
      const hasCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
      const hasHover = window.matchMedia('(hover: hover)').matches;
      
      // Hardware capabilities
      const deviceMemory = (navigator as any).deviceMemory || 'unknown';
      const hardwareConcurrency = (navigator as any).hardwareConcurrency || 'unknown';
      const maxTouchPoints = navigator.maxTouchPoints || 0;

      // Enhanced tablet detection
      const isTabletByUserAgent = /iPad|Android(?=.*\bMobile\b)(?=.*\bSafari\b)|Tablet/i.test(userAgent);
      
      // Determine device type with improved logic
      let isMobile = false;
      let isTablet = false;
      let isDesktop = false;
      let deviceType: 'mobile' | 'tablet' | 'desktop' = 'desktop';

      // Primary detection: User agent + Touch capabilities
      if (isMobileByUserAgent || (hasTouch && (hasCoarsePointer || !hasHover))) {
        isMobile = true;
        deviceType = 'mobile';
      }
      // Secondary detection: Hardware + small screen
      else if (
        (deviceMemory !== 'unknown' && deviceMemory < 4) || 
        (hardwareConcurrency !== 'unknown' && hardwareConcurrency < 4)
      ) {
        if (screenWidth <= 768) {
          isMobile = true;
          deviceType = 'mobile';
        }
      }
      // Tablet detection
      else if (isTabletByUserAgent && hasTouch) {
        isTablet = true;
        deviceType = 'tablet';
      }
      // Touch device with tablet characteristics
      else if (hasTouch && hasCoarsePointer && screenWidth > 768 && screenWidth <= 1366) {
        isTablet = true;
        deviceType = 'tablet';
      }
      // Desktop detection
      else if (!hasTouch && hasFinePointer && hasHover) {
        isDesktop = true;
        deviceType = 'desktop';
      }
      // Good hardware + large screen
      else if (
        (deviceMemory !== 'unknown' && deviceMemory >= 8) || 
        (hardwareConcurrency !== 'unknown' && hardwareConcurrency >= 4)
      ) {
        if (screenWidth > 1024) {
          isDesktop = true;
          deviceType = 'desktop';
        }
      }
      // Fallback based on screen size
      else {
        if (screenWidth <= 480) {
          isMobile = true;
          deviceType = 'mobile';
        } else if (screenWidth > 1366) {
          isDesktop = true;
          deviceType = 'desktop';
        } else {
          isTablet = true;
          deviceType = 'tablet';
        }
      }

      setDeviceInfo({
        isMobile,
        isDesktop,
        isTablet,
        screenWidth,
        screenHeight,
        userAgent,
        hasTouch,
        isLandscape,
        devicePixelRatio,
        deviceType,
        capabilities: {
          hasFinePointer,
          hasCoarsePointer,
          hasHover,
          deviceMemory,
          hardwareConcurrency,
          maxTouchPoints,
        },
      });
    };

    // Initial detection
    detectDevice();

    // Listen for window resize and orientation change
    const handleResize = () => {
      detectDevice();
    };

    const handleOrientationChange = () => {
      // Small delay to ensure orientation change is complete
      setTimeout(detectDevice, 100);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientationChange);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientationChange);
    };
  }, []);

  return deviceInfo;
};

// Enhanced utility functions for easy use
export const isMobile = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  const userAgent = navigator.userAgent;
  const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet/i;
  const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const hasCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const hasNoHover = window.matchMedia('(hover: none)').matches;
  
  return (
    mobileRegex.test(userAgent) || 
    (hasTouch && (hasCoarsePointer || hasNoHover)) ||
    window.innerWidth <= 480
  );
};

export const isDesktop = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
  const hasHover = window.matchMedia('(hover: hover)').matches;
  const width = window.innerWidth;
  
  return (!hasTouch && hasFinePointer && hasHover) || width > 1366;
};

export const isTablet = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  const userAgent = navigator.userAgent;
  const width = window.innerWidth;
  const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const isTabletByUserAgent = /iPad|Android(?=.*\bMobile\b)(?=.*\bSafari\b)|Tablet/i.test(userAgent);
  
  return (isTabletByUserAgent && hasTouch) || (hasTouch && width > 768 && width <= 1366);
};

// New utility functions
export const hasTouchSupport = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  return (
    'ontouchstart' in window || 
    navigator.maxTouchPoints > 0 ||
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(hover: none)').matches
  );
};

export const hasFinePointer = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(pointer: fine)').matches;
};

export const hasHoverSupport = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(hover: hover)').matches;
}; 