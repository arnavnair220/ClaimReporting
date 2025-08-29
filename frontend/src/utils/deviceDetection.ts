/**
 * Enhanced device detection utilities using multiple detection methods
 * These functions work both in browser and SSR environments
 */

// Check if running in browser environment
const isBrowser = typeof window !== 'undefined';

/**
 * Detect if the device has touch capabilities using multiple methods
 */
export const hasTouchSupport = (): boolean => {
  if (!isBrowser) return false;
  
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(hover: none)').matches
  );
};

/**
 * Detect if the device is mobile using comprehensive detection
 */
export const isMobileDevice = (): boolean => {
  if (!isBrowser) return false;
  
  // Method 1: User Agent Detection (most reliable for mobile)
  const userAgent = navigator.userAgent;
  const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet/i;
  const isMobileByUserAgent = mobileRegex.test(userAgent);
  
  // Method 2: Touch + Pointer Detection
  const isTouchDevice = hasTouchSupport();
  const hasCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const hasNoHover = window.matchMedia('(hover: none)').matches;
  
  // Method 3: Hardware Capabilities
  const hasLowMemory = (navigator as any).deviceMemory && (navigator as any).deviceMemory < 4;
  const hasLowCPU = (navigator as any).hardwareConcurrency && (navigator as any).hardwareConcurrency < 4;
  
  // Method 4: Screen size as fallback (but not primary)
  const screenWidth = window.innerWidth;
  const isSmallScreen = screenWidth <= 768;
  
  // Primary detection: User agent + Touch capabilities
  if (isMobileByUserAgent || (isTouchDevice && (hasCoarsePointer || hasNoHover))) {
    return true;
  }
  
  // Secondary detection: Hardware + small screen
  if ((hasLowMemory || hasLowCPU) && isSmallScreen) {
    return true;
  }
  
  // Fallback: Very small screens (likely mobile)
  return screenWidth <= 480;
};

/**
 * Detect if the device is desktop using comprehensive detection
 */
export const isDesktopDevice = (): boolean => {
  if (!isBrowser) return false;
  
  // Method 1: Non-touch + Fine pointer detection
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
  const hasHover = window.matchMedia('(hover: hover)').matches;
  const isTouchDevice = hasTouchSupport();
  
  // Method 2: Hardware capabilities
  const hasGoodMemory = (navigator as any).deviceMemory && (navigator as any).deviceMemory >= 8;
  const hasGoodCPU = (navigator as any).hardwareConcurrency && (navigator as any).hardwareConcurrency >= 4;
  
  // Method 3: Screen size (but not primary)
  const screenWidth = window.innerWidth;
  const isLargeScreen = screenWidth > 1024;
  
  // Primary detection: Non-touch with fine pointer control
  if (!isTouchDevice && hasFinePointer && hasHover) {
    return true;
  }
  
  // Secondary detection: Good hardware + large screen
  if ((hasGoodMemory || hasGoodCPU) && isLargeScreen) {
    return true;
  }
  
  // Fallback: Very large screens (likely desktop)
  return screenWidth > 1366;
};

/**
 * Detect if the device is tablet using comprehensive detection
 */
export const isTabletDevice = (): boolean => {
  if (!isBrowser) return false;
  
  // Method 1: User Agent + Touch detection
  const userAgent = navigator.userAgent;
  const isTabletByUserAgent = /iPad|Android(?=.*\bMobile\b)(?=.*\bSafari\b)|Tablet/i.test(userAgent);
  const isTouchDevice = hasTouchSupport();
  
  // Method 2: Pointer and hover characteristics
  const hasCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const hasLimitedHover = window.matchMedia('(hover: hover)').matches && hasCoarsePointer;
  
  // Method 3: Screen size range
  const screenWidth = window.innerWidth;
  const isTabletSize = screenWidth > 768 && screenWidth <= 1366;
  
  // Primary detection: Tablet user agent + touch
  if (isTabletByUserAgent && isTouchDevice) {
    return true;
  }
  
  // Secondary detection: Touch device with tablet characteristics
  if (isTouchDevice && (hasCoarsePointer || hasLimitedHover) && isTabletSize) {
    return true;
  }
  
  // Fallback: Touch device in tablet size range
  return isTouchDevice && isTabletSize;
};

/**
 * Get the current device type using comprehensive detection
 */
export const getDeviceType = (): 'mobile' | 'tablet' | 'desktop' => {
  if (isMobileDevice()) return 'mobile';
  if (isTabletDevice()) return 'tablet';
  return 'desktop';
};

/**
 * Check if the device is in landscape orientation
 */
export const isLandscape = (): boolean => {
  if (!isBrowser) return false;
  return window.innerWidth > window.innerHeight;
};

/**
 * Check if the device is in portrait orientation
 */
export const isPortrait = (): boolean => {
  if (!isBrowser) return false;
  return window.innerWidth <= window.innerHeight;
};

/**
 * Check if the display is high DPI
 */
export const isHighDPIDisplay = (): boolean => {
  if (!isBrowser) return false;
  return (window.devicePixelRatio || 1) > 1;
};

/**
 * Get screen dimensions
 */
export const getScreenDimensions = () => {
  if (!isBrowser) return { width: 0, height: 0 };
  
  return {
    width: window.innerWidth,
    height: window.innerHeight,
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
    availWidth: window.screen.availWidth,
    availHeight: window.screen.availHeight,
  };
};

/**
 * Get comprehensive device capabilities
 */
export const getDeviceCapabilities = () => {
  if (!isBrowser) return {};
  
  return {
    hasTouch: hasTouchSupport(),
    hasFinePointer: window.matchMedia('(pointer: fine)').matches,
    hasCoarsePointer: window.matchMedia('(pointer: coarse)').matches,
    hasHover: window.matchMedia('(hover: hover)').matches,
    hasNoHover: window.matchMedia('(hover: none)').matches,
    deviceMemory: (navigator as any).deviceMemory || 'unknown',
    hardwareConcurrency: (navigator as any).hardwareConcurrency || 'unknown',
    maxTouchPoints: navigator.maxTouchPoints || 0,
    devicePixelRatio: window.devicePixelRatio || 1,
    colorDepth: window.screen.colorDepth || 0,
    orientation: window.screen.orientation?.type || 'unknown',
  };
};

/**
 * Check if running as PWA (Progressive Web App)
 */
export const isPWA = (): boolean => {
  if (!isBrowser) return false;
  
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true ||
    document.referrer.includes('android-app://')
  );
};

/**
 * Check if running in iframe
 */
export const isInIframe = (): boolean => {
  if (!isBrowser) return false;
  return window.self !== window.top;
};

/**
 * Get user agent string
 */
export const getUserAgent = (): string => {
  if (!isBrowser) return '';
  return navigator.userAgent;
};

/**
 * Detect specific browser types
 */
export const getBrowserInfo = () => {
  if (!isBrowser) return {};
  
  const userAgent = navigator.userAgent;
  
  return {
    isChrome: /Chrome/.test(userAgent) && !/Edge/.test(userAgent),
    isFirefox: /Firefox/.test(userAgent),
    isSafari: /Safari/.test(userAgent) && !/Chrome/.test(userAgent),
    isEdge: /Edge/.test(userAgent),
    isIE: /MSIE|Trident/.test(userAgent),
    isOpera: /Opera|OPR/.test(userAgent),
    isMobile: /Mobile|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent),
  };
};

/**
 * Get connection information (if available)
 */
export const getConnectionInfo = () => {
  if (!isBrowser) return {};
  
  const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
  
  if (connection) {
    return {
      effectiveType: connection.effectiveType,
      downlink: connection.downlink,
      rtt: connection.rtt,
      saveData: connection.saveData,
    };
  }
  
  return {};
};

/**
 * Check if device supports specific features
 */
export const hasFeature = (feature: string): boolean => {
  if (!isBrowser) return false;
  
  const features: { [key: string]: boolean } = {
    webgl: 'WebGLRenderingContext' in window,
    webgl2: 'WebGL2RenderingContext' in window,
    webp: (() => {
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    })(),
    avif: (() => {
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      return canvas.toDataURL('image/avif').indexOf('data:image/avif') === 0;
    })(),
    serviceWorker: 'serviceWorker' in navigator,
    pushManager: 'PushManager' in window,
    geolocation: 'geolocation' in navigator,
    camera: 'mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices,
    microphone: 'mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices,
    speechRecognition: 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window,
  };
  
  return features[feature] || false;
}; 