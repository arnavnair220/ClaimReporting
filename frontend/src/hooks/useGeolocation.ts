import { useState, useEffect } from 'react';

export interface LocationData {
  latitude: number | null;
  longitude: number | null;
  address: string;
  isDetecting: boolean;
  error: string | null;
  hasPrompted: boolean;
}

export const useGeolocation = () => {
  const [locationData, setLocationData] = useState<LocationData>({
    latitude: null,
    longitude: null,
    address: '',
    isDetecting: false,
    error: null,
    hasPrompted: false,
  });

  // Detect Safari on iOS
  const isSafariOnIOS = () => {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) && 
           /Safari/.test(navigator.userAgent) && 
           !/CriOS|FxiOS|OPiOS|mercury/.test(navigator.userAgent);
  };

  // Check if we're in a secure context (required for geolocation)
  const isSecureContext = () => {
    return window.isSecureContext || 
           window.location.protocol === 'https:' || 
           window.location.hostname === 'localhost' ||
           window.location.hostname === '127.0.0.1';
  };

  // Check if we're in an iframe (iOS Safari blocks geolocation in iframes)
  const isInIframe = () => {
    try {
      return window !== window.top;
    } catch (e) {
      return true;
    }
  };

  // Handle location permission changes
  const handlePermissionChange = (permission: PermissionState) => {
    if (permission === 'denied') {
      localStorage.setItem('locationPermission', 'denied');
      setLocationData(prev => ({
        ...prev,
        error: 'Location access denied. You can still manually enter your location.',
        isDetecting: false,
      }));
    } else if (permission === 'granted') {
      localStorage.setItem('locationPermission', 'granted');
      // Try to detect location again
      detectLocation().catch(() => {
        // Silently fail
      });
    }
  };

  // Check and monitor location permission
  useEffect(() => {
    if ('permissions' in navigator) {
      navigator.permissions.query({ name: 'geolocation' }).then((permissionStatus) => {
        // Listen for permission changes
        permissionStatus.addEventListener('change', () => {
          handlePermissionChange(permissionStatus.state);
        });
      }).catch(() => {
        // Fallback for browsers that don't support permissions API
        console.log('Permissions API not supported, using direct geolocation');
      });
    }
  }, []);

  // Convert coordinates to readable address using reverse geocoding
  const getAddressFromCoordinates = async (lat: number, lng: number): Promise<string> => {
    try {
      // Try using the browser's built-in reverse geocoding first
      if ('Geocoder' in window) {
        const geocoder = new (window as any).Geocoder();
        return new Promise((resolve, reject) => {
          geocoder.geocode({ location: { lat, lng } }, (results: any, status: any) => {
            if (status === 'OK' && results[0]) {
              resolve(results[0].formatted_address);
            } else {
              reject(new Error('Geocoding failed'));
            }
          });
        });
      }
      
      // Fallback: Use OpenStreetMap Nominatim API (free, no API key required)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch address');
      }
      
      const data = await response.json();
      
      if (data.display_name) {
        // Extract the most relevant parts of the address
        const addressParts = data.display_name.split(', ');
        const relevantParts = addressParts.slice(0, 3); // Take first 3 parts
        return relevantParts.join(', ');
      }
      
      return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    } catch (error) {
      console.warn('Failed to get address from coordinates:', error);
      // Return coordinates as fallback
      return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    }
  };

  const detectLocation = async () => {
    if (!navigator.geolocation) {
      setLocationData(prev => ({
        ...prev,
        error: 'Geolocation is not supported by this browser.',
        isDetecting: false,
      }));
      return;
    }

    setLocationData(prev => ({
      ...prev,
      isDetecting: true,
      error: null,
    }));

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000, // Cache for 1 minute
        });
      });

      const { latitude, longitude } = position.coords;
      
      // Get readable address from coordinates
      const address = await getAddressFromCoordinates(latitude, longitude);
      
      setLocationData(prev => ({
        ...prev,
        latitude,
        longitude,
        address,
        isDetecting: false,
        error: null,
      }));

      return { latitude, longitude, address };
    } catch (error: any) {
      let errorMessage = 'Failed to detect location.';
      
      if (error.code === 1) {
        errorMessage = 'Location access denied. You can still manually enter your location.';
        localStorage.setItem('locationPermission', 'denied');
      } else if (error.code === 2) {
        errorMessage = 'Location unavailable. Please try again.';
      } else if (error.code === 3) {
        errorMessage = 'Location request timed out. Please try again.';
      }
      
      setLocationData(prev => ({
        ...prev,
        error: errorMessage,
        isDetecting: false,
      }));
      
      throw error;
    }
  };

  // Proactively prompt for location access - ALWAYS triggers permission popup
  const promptForLocation = async () => {
    if (!navigator.geolocation) {
      setLocationData(prev => ({
        ...prev,
        error: 'Geolocation is not supported by this browser.',
        isDetecting: false,
      }));
      return;
    }

    // Check secure context first
    if (!isSecureContext()) {
      setLocationData(prev => ({
        ...prev,
        error: 'Geolocation requires a secure connection (HTTPS). Please access this site via HTTPS.',
        isDetecting: false,
      }));
      return;
    }

    // Check if we're in an iframe
    if (isInIframe()) {
      setLocationData(prev => ({
        ...prev,
        error: 'Geolocation is blocked in iframes. Please open this page directly in Safari.',
        isDetecting: false,
      }));
      return;
    }

    setLocationData(prev => ({
      ...prev,
      hasPrompted: true,
      isDetecting: true,
      error: null,
    }));

    try {
      // Clear any cached location data to force fresh permission request
      localStorage.removeItem('locationPermission');
      
      // Clear any previous error state to ensure clean retry
      setLocationData(prev => ({
        ...prev,
        error: null,
      }));
      
      console.log('iOS Safari detected:', isSafariOnIOS());
      console.log('Secure context:', isSecureContext());
      console.log('In iframe:', isInIframe());
      console.log('Attempting to get location...');
      
      // Safari on iOS needs special handling - it's more restrictive
      const options = {
        enableHighAccuracy: true,
        timeout: isSafariOnIOS() ? 20000 : 15000, // Longer timeout for iOS Safari
        maximumAge: 0, // Don't use cached position - force fresh request
      };

      console.log('Geolocation options:', options);

      // This will ALWAYS trigger the browser's location permission popup
      // even if permission was previously granted/denied
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, options);
      });

      console.log('Location obtained successfully:', position.coords);
      const { latitude, longitude } = position.coords;
      
      // Get readable address from coordinates
      const address = await getAddressFromCoordinates(latitude, longitude);
      
      setLocationData(prev => ({
        ...prev,
        latitude,
        longitude,
        address,
        isDetecting: false,
        error: null,
      }));

      return { latitude, longitude, address };
    } catch (error: any) {
      console.error('Geolocation error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      
      let errorMessage = 'Failed to detect location.';
      
      if (error.code === 1) {
        if (isSafariOnIOS()) {
          if (error.message.includes('origin does not have permission')) {
            errorMessage = 'iOS Safari: Origin permission error. This usually means: 1) You need to access via HTTPS, 2) You cannot be in an iframe, 3) Try opening this page directly in Safari (not from another app).';
          } else {
            errorMessage = `Location access denied on iOS (Error ${error.code}). Please ensure Location Services are enabled in Settings, then click the "Request Location Access" button below. Error details: ${error.message}`;
          }
        } else {
          errorMessage = 'Location access denied. You can still manually enter your location.';
        }
        localStorage.setItem('locationPermission', 'denied');
      } else if (error.code === 2) {
        errorMessage = `Location unavailable (Error ${error.code}). Please try again. Error details: ${error.message}`;
      } else if (error.code === 3) {
        errorMessage = `Location request timed out (Error ${error.code}). Please try again. Error details: ${error.message}`;
      }
      
      setLocationData(prev => ({
        ...prev,
        error: errorMessage,
        isDetecting: false,
      }));
      
      throw error;
    }
  };

  // Alternative method for iOS Safari using watchPosition
  const promptForLocationIOS = async () => {
    if (!navigator.geolocation) {
      setLocationData(prev => ({
        ...prev,
        error: 'Geolocation is not supported by this browser.',
        isDetecting: false,
      }));
      return;
    }

    // Check secure context first
    if (!isSecureContext()) {
      setLocationData(prev => ({
        ...prev,
        error: 'Geolocation requires a secure connection (HTTPS). Please access this site via HTTPS.',
        isDetecting: false,
      }));
      return;
    }

    // Check if we're in an iframe
    if (isInIframe()) {
      setLocationData(prev => ({
        ...prev,
        error: 'Geolocation is blocked in iframes. Please open this page directly in Safari.',
        isDetecting: false,
      }));
      return;
    }

    setLocationData(prev => ({
      ...prev,
      hasPrompted: true,
      isDetecting: true,
      error: null,
    }));

    try {
      console.log('Trying iOS-specific location method...');
      console.log('Secure context:', isSecureContext());
      console.log('In iframe:', isInIframe());
      
      const options = {
        enableHighAccuracy: true,
        timeout: 30000, // Very long timeout for iOS
        maximumAge: 0,
      };

      // Try watchPosition as an alternative for iOS Safari
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        const watchId = navigator.geolocation.watchPosition(
          (pos) => {
            navigator.geolocation.clearWatch(watchId);
            resolve(pos);
          },
          (err) => {
            navigator.geolocation.clearWatch(watchId);
            reject(err);
          },
          options
        );
        
        // Fallback timeout
        setTimeout(() => {
          navigator.geolocation.clearWatch(watchId);
          reject(new Error('iOS location request timed out'));
        }, 30000);
      });

      console.log('iOS location obtained successfully:', position.coords);
      const { latitude, longitude } = position.coords;
      
      // Get readable address from coordinates
      const address = await getAddressFromCoordinates(latitude, longitude);
      
      setLocationData(prev => ({
        ...prev,
        latitude,
        longitude,
        address,
        isDetecting: false,
        error: null,
      }));

      return { latitude, longitude, address };
    } catch (error: any) {
      console.error('iOS geolocation error:', error);
      
      let errorMessage = 'Failed to detect location on iOS.';
      
      if (error.code === 1) {
        if (error.message.includes('origin does not have permission')) {
          errorMessage = 'iOS Safari: Origin permission error. This usually means: 1) You need to access via HTTPS, 2) You cannot be in an iframe, 3) Try opening this page directly in Safari (not from another app).';
        } else {
          errorMessage = `Location access denied on iOS (Error ${error.code}). Please check: 1) Location Services are ON in Settings, 2) Safari has location permission set to "While Using App" or "Ask Next Time", 3) Try refreshing the page and clicking the button again. Error details: ${error.message}`;
        }
      } else if (error.code === 2) {
        errorMessage = `Location unavailable on iOS (Error ${error.code}). Please try again. Error details: ${error.message}`;
      } else if (error.code === 3) {
        errorMessage = `Location request timed out on iOS (Error ${error.code}). Please try again. Error details: ${error.message}`;
      } else {
        errorMessage = `iOS location error: ${error.message || 'Unknown error'}`;
      }
      
      setLocationData(prev => ({
        ...prev,
        error: errorMessage,
        isDetecting: false,
      }));
      
      throw error;
    }
  };

  const clearLocation = () => {
    setLocationData(prev => ({
      ...prev,
      latitude: null,
      longitude: null,
      address: '',
      isDetecting: false,
      error: null,
    }));
  };

  // Auto-prompt for location on mount - ALWAYS triggers permission popup
  useEffect(() => {
    // Clear any previous cached state on fresh page load
    localStorage.removeItem('locationPermission');
    
    // Small delay to let the page load first, then ALWAYS prompt for ALL browsers
    const timer = setTimeout(() => {
      promptForLocation().catch(() => {
        // Silently fail on auto-prompt
      });
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  return {
    ...locationData,
    detectLocation,
    promptForLocation,
    promptForLocationIOS,
    clearLocation,
    isSafariOnIOS: isSafariOnIOS(),
  };
}; 