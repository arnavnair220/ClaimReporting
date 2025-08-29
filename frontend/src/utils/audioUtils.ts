/**
 * Audio utility functions for better mobile compatibility
 */

export interface AudioConstraints {
  echoCancellation?: boolean;
  noiseSuppression?: boolean;
  autoGainControl?: boolean;
  sampleRate?: number;
  channelCount?: number;
}

/**
 * Check if the device supports audio recording
 */
export const isAudioRecordingSupported = (): boolean => {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
};

/**
 * Check if the device is mobile
 */
export const isMobileDevice = (): boolean => {
  const userAgent = navigator.userAgent;
  const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet/i;
  return mobileRegex.test(userAgent);
};

/**
 * Get optimal audio constraints for the current device
 */
export const getOptimalAudioConstraints = (): MediaStreamConstraints => {
  const isMobile = isMobileDevice();
  
  if (isMobile) {
    // Mobile-optimized settings
    return {
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        sampleRate: 44100,
        channelCount: 1
      }
    };
  } else {
    // Desktop settings
    return {
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }
    };
  }
};

/**
 * Get the best supported MIME type for MediaRecorder
 */
export const getSupportedMimeType = (): string => {
  const types = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/wav'
  ];
  
  for (const type of types) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  
  return 'audio/webm'; // Fallback
};

/**
 * Create a MediaRecorder with optimal settings for the device
 */
export const createOptimizedMediaRecorder = (stream: MediaStream): MediaRecorder => {
  const mimeType = getSupportedMimeType();
  
  try {
    return new MediaRecorder(stream, { mimeType });
  } catch (error) {
    console.warn('Failed to create MediaRecorder with preferred settings, using default:', error);
    return new MediaRecorder(stream);
  }
};

/**
 * Get user-friendly error message for audio errors
 */
export const getAudioErrorMessage = (error: any): string => {
  if (!error || !error.name) {
    return 'An unknown error occurred while accessing the microphone.';
  }
  
  switch (error.name) {
    case 'NotAllowedError':
      return 'Microphone access denied. Please grant microphone permissions in your browser settings and refresh the page.';
    case 'NotFoundError':
      return 'No microphone found. Please check your device microphone.';
    case 'NotReadableError':
      return 'Microphone is busy or not available. Please close other apps using the microphone and try again.';
    case 'OverconstrainedError':
      return 'Microphone requirements not met. Please try a different device or browser.';
    case 'TypeError':
      return 'Audio recording not supported. Please use a modern browser.';
    case 'AbortError':
      return 'Audio recording was aborted. Please try again.';
    case 'NotSupportedError':
      return 'Audio recording format not supported. Please try a different browser.';
    case 'SecurityError':
      return 'Audio recording blocked for security reasons. Please check your browser settings.';
    default:
      return `Audio recording error: ${error.name}. Please try again.`;
  }
};

/**
 * Safely stop all tracks in a MediaStream
 */
export const safelyStopMediaStream = (stream: MediaStream | null): void => {
  if (!stream) return;
  
  try {
    stream.getTracks().forEach(track => {
      try {
        track.stop();
      } catch (error) {
        console.warn('Error stopping track:', error);
      }
    });
  } catch (error) {
    console.warn('Error stopping MediaStream:', error);
  }
};

/**
 * Safely stop a MediaRecorder
 */
export const safelyStopMediaRecorder = (recorder: MediaRecorder | null): void => {
  if (!recorder) return;
  
  try {
    if (recorder.state === 'recording') {
      recorder.stop();
    }
  } catch (error) {
    console.warn('Error stopping MediaRecorder:', error);
  }
};

/**
 * Reset audio permissions (useful for mobile recovery)
 */
export const resetAudioPermissions = async (): Promise<void> => {
  try {
    // Try to get a new audio stream to reset permissions
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    safelyStopMediaStream(stream);
  } catch (error) {
    console.log('Audio permission reset attempt failed:', error);
  }
};

/**
 * Check if audio is currently being used by another application
 */
export const isAudioInUse = async (): Promise<boolean> => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    safelyStopMediaStream(stream);
    return false;
  } catch (error: any) {
    return error.name === 'NotReadableError';
  }
};

/**
 * Get audio device information for debugging
 */
export const getAudioDeviceInfo = async (): Promise<any> => {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const audioDevices = devices.filter(device => device.kind === 'audioinput');
    
    return {
      audioDevices: audioDevices.map(device => ({
        deviceId: device.deviceId,
        label: device.label,
        groupId: device.groupId
      })),
      totalAudioDevices: audioDevices.length,
      userAgent: navigator.userAgent,
      isSecureContext: window.isSecureContext,
      protocol: window.location.protocol,
      hostname: window.location.hostname
    };
  } catch (error) {
    console.error('Error getting audio device info:', error);
    return { error: error instanceof Error ? error.message : 'Unknown error' };
  }
};
