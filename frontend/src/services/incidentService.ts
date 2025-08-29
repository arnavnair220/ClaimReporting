import { API_BASE_URL } from '../config/api';
import { Incident } from '../types';

// Debug: Log the API URL on module load
console.log('Incident Service - API_BASE_URL:', API_BASE_URL);

// Define the request interface without title field
interface CreateIncidentRequest {
  description: string;
  severity: string;
  incidentDate: Date;
  location?: string;
  coordinates?: string;
  injuryType?: string;
  bodyPart?: string;
  isAnonymous?: boolean;
  isIncidentLog?: boolean;
  photos?: File[];
  voiceRecording?: File | null;
  voiceTranscript?: string;
  estimatedSavings?: number;
  riskLevel?: string;
  reporterName?: string;
  affectedParty: string;

}

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

const getOptionalAuthHeaders = () => {
  const token = localStorage.getItem('token');
  const headers: any = {
    'Content-Type': 'application/json'
  };
  
  // Only add Authorization header if token exists
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
};

export const incidentService = {
  async createIncident(incidentData: CreateIncidentRequest): Promise<Incident> {
    // Try to get the correct API URL, with fallbacks
    let url = `${API_BASE_URL}/incidents`;
    
    // If we're on ngrok and the API_BASE_URL is localhost, try to fix it
    if (window.location.hostname.includes('ngrok') && API_BASE_URL.includes('localhost')) {
      console.warn('⚠️ API_BASE_URL is localhost on ngrok, attempting to fix...');
      
      try {
        // Try to fetch the config file to get the correct backend URL
        const response = await fetch('/ngrok-config.json');
        if (response.ok) {
          const config = await response.json();
          if (config.backendUrl) {
            url = `${config.backendUrl}/api/incidents`;
            console.log('🔧 Fixed API URL to:', url);
          }
        }
      } catch (error) {
        console.warn('Could not fetch ngrok config for URL fix:', error);
      }
    }
    
    console.log('Making request to:', url);
    console.log('Request data:', incidentData);
    console.log('Request headers:', getOptionalAuthHeaders());
    console.log('Device info:', {
      userAgent: navigator.userAgent,
      isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
      hostname: window.location.hostname,
      protocol: window.location.protocol,
      apiBaseUrl: API_BASE_URL,
      actualUrl: url
    });
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: getOptionalAuthHeaders(),
        body: JSON.stringify(incidentData)
      });
      
      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
          console.log('Error response data:', errorData);
        } catch (e) {
          console.error('Could not parse error response as JSON:', e);
          errorData = { error: `HTTP ${response.status}: ${response.statusText}` };
        }
        
        // Enhanced error logging for mobile debugging
        const errorMessage = errorData.error || 'Failed to create incident';
        console.error('Mobile incident creation failed:', {
          status: response.status,
          statusText: response.statusText,
          error: errorMessage,
          url: url,
          data: incidentData
        });
        
        // Provide mobile-specific error messages
        let userFriendlyError = errorMessage;
        if (response.status === 0) {
          userFriendlyError = 'Network error: Cannot reach the server. Please check your internet connection.';
        } else if (response.status === 404) {
          userFriendlyError = 'API endpoint not found. Please refresh the page and try again.';
        } else if (response.status >= 500) {
          userFriendlyError = 'Server error. Please try again in a few minutes.';
        } else if (response.status === 403) {
          userFriendlyError = 'Access denied. Please check your permissions.';
        }
        
        throw new Error(userFriendlyError);
      }

      const result = await response.json();
      console.log('Success response:', result);
      return result.incident;
    } catch (error) {
      console.error('Network or other error creating incident:', error);
      
      // Enhanced error handling for mobile devices
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Network error: Cannot reach the server. Please check your internet connection and try again.');
      } else if (error instanceof Error) {
        throw error;
      } else {
        throw new Error('An unexpected error occurred while submitting the incident report.');
      }
    }
  },

  async getIncidents(): Promise<Incident[]> {
    const response = await fetch(`${API_BASE_URL}/incidents`, {
      method: 'GET',
      headers: getOptionalAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to fetch incidents');
    }

    return await response.json();
  },

  async getIncidentById(id: string): Promise<Incident> {
    const response = await fetch(`${API_BASE_URL}/incidents/${id}`, {
      method: 'GET',
      headers: getOptionalAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to fetch incident');
    }

    return await response.json();
  },

  async deleteIncident(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/incidents/${id}`, {
      method: 'DELETE',
      headers: getOptionalAuthHeaders()
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to delete incident');
    }
  }
}; 