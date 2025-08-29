// API Configuration
let cachedBackendUrl: string | null = null;

const getApiBaseUrl = async (): Promise<string> => {
  // Check if we're running on ngrok (for mobile testing)
  if (window.location.hostname.includes('ngrok') || window.location.hostname.includes('ngrok.io')) {
    // Try to fetch the backend URL from the config file created by ngrok script
    if (!cachedBackendUrl) {
      try {
        const response = await fetch('/ngrok-config.json');
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        const config = await response.json();
        cachedBackendUrl = config.backendUrl;
        console.log('✅ Loaded backend URL from config:', cachedBackendUrl);
      } catch (error) {
        console.warn('Could not fetch ngrok config:', error);
        // For mobile devices, try to construct the backend URL from the frontend URL
        const frontendUrl = window.location.origin;
        if (frontendUrl.includes('ngrok')) {
          // Extract the ngrok domain and construct backend URL
          const ngrokDomain = frontendUrl.replace('https://', '').replace('http://', '');
          // Try different patterns for backend URL construction
          const possibleBackendUrls = [
            `https://${ngrokDomain.replace(/^[^.]+/, 'claimreporting-api')}`,
            `https://${ngrokDomain.replace(/^[^.]+/, 'backend')}`,
            `https://${ngrokDomain.replace(/^[^.]+/, 'api')}`,
            `https://${ngrokDomain.replace(/^[^.]+/, 'claimreporting-api')}.ngrok.io`
          ];
          
          // Test each possible URL to see which one works
          for (const url of possibleBackendUrls) {
            try {
              const testResponse = await fetch(`${url}/api/health`, { 
                method: 'GET',
                mode: 'cors',
                signal: AbortSignal.timeout(5000) // 5 second timeout
              });
              if (testResponse.ok) {
                cachedBackendUrl = url;
                console.log('🔧 Found working backend URL:', cachedBackendUrl);
                break;
              }
            } catch (testError) {
              console.log(`Backend URL test failed for ${url}:`, testError);
            }
          }
          
          if (!cachedBackendUrl) {
            console.warn('⚠️ Could not find working backend URL, using fallback');
            cachedBackendUrl = null;
          }
        } else {
          cachedBackendUrl = null;
        }
      }
    }
    
    if (cachedBackendUrl) {
      return `${cachedBackendUrl}/api`;
    }
    
    // If no config available, fall back to localhost
    console.warn('⚠️ No ngrok config found, falling back to localhost');
    return 'http://localhost:3001/api';
  }
  
  // Local development
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:3001/api';
  }
  
  // Production or other environments
  return `${window.location.protocol}//${window.location.hostname}:3001/api`;
};

// For synchronous usage, we'll use a sync version with fallbacks
const getApiBaseUrlSync = (): string => {
  // Check if we're running on ngrok (for mobile testing)
  if (window.location.hostname.includes('ngrok') || window.location.hostname.includes('ngrok.io')) {
    // Use cached value if available
    if (cachedBackendUrl) {
      return `${cachedBackendUrl}/api`;
    }
    
    // For sync function, we can't fetch the config, so fall back to localhost
    console.warn('⚠️ No cached backend URL, using localhost fallback');
    return 'http://localhost:3001/api';
  }
  
  // Local development
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:3001/api';
  }
  
  // Production or other environments
  return `${window.location.protocol}//${window.location.hostname}:3001/api`;
};

// Enhanced automatic URL detection for ngrok
const autoDetectNgrokUrls = async (): Promise<void> => {
  if (window.location.hostname.includes('ngrok')) {
    try {
      // Try to fetch the config file
      const response = await fetch('/ngrok-config.json');
      if (response.ok) {
        const config = await response.json();
        if (config.backendUrl) {
          cachedBackendUrl = config.backendUrl;
          console.log('✅ Auto-detected backend URL:', cachedBackendUrl);
        }
      }
    } catch (error) {
      console.log('Auto-detection failed, will retry on first API call');
    }
  }
};

// Initialize the backend URL on app load - CRITICAL FIX
if (window.location.hostname.includes('ngrok')) {
  // IMMEDIATELY try to load the config file synchronously if possible
  // This is a workaround for the async/sync timing issue
  try {
    // Use a synchronous XMLHttpRequest to get the config immediately
    const xhr = new XMLHttpRequest();
    xhr.open('GET', '/ngrok-config.json', false); // false = synchronous
    xhr.send();
    
    if (xhr.status === 200) {
      const config = JSON.parse(xhr.responseText);
      if (config.backendUrl) {
        cachedBackendUrl = config.backendUrl;
        console.log('✅ SYNC-loaded backend URL:', cachedBackendUrl);
      }
    }
  } catch (syncError) {
    console.log('Sync loading failed, falling back to async:', syncError);
  }
  
  // Also try async as backup
  autoDetectNgrokUrls().then(() => {
    if (cachedBackendUrl) {
      console.log('✅ API Base URL auto-detected:', `${cachedBackendUrl}/api`);
    } else {
      // Fallback to manual detection
      getApiBaseUrl().then(url => {
        console.log('✅ API Base URL loaded manually:', url);
      }).catch(error => {
        console.error('❌ Failed to load API Base URL:', error);
      });
    }
  });
}

export const API_BASE_URL = getApiBaseUrlSync();

export { API_BASE_URL as API_BASE, getApiBaseUrl };