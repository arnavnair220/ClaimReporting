import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../contexts/NotificationContext';
import { useAuth } from '../contexts/AuthContext';
import { useGeolocation } from '../hooks/useGeolocation';
import { Severity, InjuryType } from '../types';
import { incidentService } from '../services/incidentService';
import { getApiBaseUrl } from '../config/api';
import SuccessScreen from '../components/SuccessScreen';

// TypeScript declarations for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const ReportIncident: React.FC = () => {
  const { showNotification } = useNotification();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { 
    latitude, 
    longitude, 
    address, 
    isDetecting, 
    error: locationError, 
    hasPrompted,
    isSafariOnIOS,
    detectLocation, 
    promptForLocation,
    promptForLocationIOS,
    clearLocation 
  } = useGeolocation();
  
  const [startTime] = useState(Date.now());
  const [showSuccess, setShowSuccess] = useState(false);
  const [submittedIncident, setSubmittedIncident] = useState<any>(null);
  const [formData, setFormData] = useState<{
    description: string;
    severity: Severity;
    incidentDate: Date;
    location: string;
    coordinates: string;
    injuryType: InjuryType;
    bodyPart: string;
    isAnonymous: boolean;
    isIncidentLog: boolean;
    photos: File[];
    voiceRecording: File | null;
    voiceTranscript: string;
    estimatedSavings?: number;
    riskLevel?: string;
    similarCases?: string[];
    reporterName: string;
    affectedParty: string;
  }>({
    description: '',
    severity: Severity.LOW,
    incidentDate: new Date(),
    location: '',
    coordinates: '',
    injuryType: 'ERGONOMICS',
    bodyPart: '',
    isAnonymous: false,
    isIncidentLog: false,
    photos: [],
    voiceRecording: null,
    voiceTranscript: '',
    reporterName: user ? `${user.firstName} ${user.lastName}` : '',
    affectedParty: ''
  });

  // Debug: Monitor form data changes
  useEffect(() => {
    console.log('Form data changed:', formData);
    console.log('Affected party value:', formData.affectedParty);
  }, [formData]);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [microphonePermissionDenied, setMicrophonePermissionDenied] = useState(false);
  const [llmDebugOutput, setLlmDebugOutput] = useState<any>(null);
  const [speechDebugInfo, setSpeechDebugInfo] = useState<any>(null);

  // Test debug section visibility
  useEffect(() => {
    // Uncomment this to test debug section display
    // setLlmDebugOutput({
    //   transcript: "Test transcript",
    //   extractedData: { title: "Test title", injuryType: "slip-trip-fall" },
    //   timestamp: new Date().toISOString()
    // });
  }, []);

  // Update reporter name when user changes (login/logout)
  useEffect(() => {
    const newReporterName = user ? `${user.firstName} ${user.lastName}` : '';
    updateFormData({ reporterName: newReporterName });
  }, [user]);



  // Initialize speech recognition
  useEffect(() => {
    // Enhanced device detection and debugging
    const userAgent = navigator.userAgent;
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
    const isIOS = /iPad|iPhone|iPod/.test(userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isSafari = /Safari/.test(userAgent) && !/Chrome/.test(userAgent);
    const isAndroid = /Android/i.test(userAgent);
    const isChrome = /Chrome/.test(userAgent);
    const hasTouch = 'ontouchstart' in window;
    const maxTouchPoints = navigator.maxTouchPoints || 0;
    
    // Check Web Speech API availability
    const hasSpeechRecognition = 'SpeechRecognition' in window;
    const hasWebkitSpeechRecognition = 'webkitSpeechRecognition' in window;
    const speechAPIAvailable = hasSpeechRecognition || hasWebkitSpeechRecognition;
    
    const debugInfo = {
      userAgent,
      isMobile,
      isIOS,
      isSafari,
      isAndroid,
      isChrome,
      hasTouch,
      maxTouchPoints,
      hasSpeechRecognition,
      hasWebkitSpeechRecognition,
      speechAPIAvailable,
      isSecureContext: window.isSecureContext,
      onlineStatus: navigator.onLine,
      language: navigator.language,
      screenWidth: window.innerWidth,
      screenHeight: window.innerHeight
    };
    
    console.log('🔍 Speech Recognition Debug Info:', debugInfo);
    setSpeechDebugInfo(debugInfo);
    
    if (speechAPIAvailable) {
      console.log('🎤 Initializing Speech Recognition...');
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      
      try {
        const recognitionInstance = new SpeechRecognition();
        console.log('✅ Speech Recognition instance created successfully');
      
        // Mobile-specific configuration
        if (isMobile) {
          recognitionInstance.continuous = false; // Disable continuous mode on mobile for better compatibility
          recognitionInstance.interimResults = false; // Disable interim results on mobile
          recognitionInstance.maxAlternatives = 1; // Limit alternatives on mobile
          console.log('📱 Applied mobile configuration');
        } else {
          recognitionInstance.continuous = true;
          recognitionInstance.interimResults = true;
          console.log('🖥️ Applied desktop configuration');
        }
        
        recognitionInstance.lang = 'en-US';
        console.log('🌐 Language set to:', recognitionInstance.lang);
      
        recognitionInstance.onstart = () => {
          console.log('🟢 Speech recognition started successfully');
          setIsRecording(true);
          setSpeechDebugInfo((prev: any) => ({ ...prev, lastEvent: 'started', lastEventTime: new Date().toISOString() }));
        };
      
        let finalTranscript = '';
        
        recognitionInstance.onresult = (event: any) => {
          console.log('🎯 Speech recognition result event:', {
            resultsLength: event.results.length,
            resultIndex: event.resultIndex,
            results: Array.from(event.results).map((result: any, i: number) => ({
              index: i,
              isFinal: result.isFinal,
              transcript: result[0].transcript,
              confidence: result[0].confidence
            }))
          });
          
          let transcript = '';
          for (let i = 0; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              transcript += event.results[i][0].transcript;
            }
          }
          if (transcript.trim()) {
            finalTranscript = transcript;
            setFormData((prev: any) => ({ ...prev, voiceTranscript: transcript }));
            console.log('✅ Transcript captured:', transcript);
            setSpeechDebugInfo((prev: any) => ({ 
              ...prev, 
              lastTranscript: transcript,
              lastEvent: 'result', 
              lastEventTime: new Date().toISOString(),
              totalResults: event.results.length
            }));
          }
        };
      
        recognitionInstance.onend = () => {
          console.log('🔴 Speech recognition ended. Final transcript:', finalTranscript);
          setIsRecording(false);
          setSpeechDebugInfo((prev: any) => ({ 
            ...prev, 
            lastEvent: 'ended', 
            lastEventTime: new Date().toISOString(),
            finalTranscript: finalTranscript || 'none'
          }));
          
          // Process the final transcript with LLM
          if (finalTranscript && finalTranscript.trim()) {
            console.log('🧠 Processing transcript with LLM:', finalTranscript);
            processTranscriptWithLLM(finalTranscript);
          } else {
            console.log('❌ No transcript to process');
            if (isMobile) {
              showNotification('No speech detected. Please try speaking more clearly and ensure microphone permissions are granted.', 'info');
            }
          }
        };
      
        recognitionInstance.onerror = (event: any) => {
          console.error('🚨 Speech recognition error:', {
            error: event.error,
            message: event.message,
            timeStamp: event.timeStamp,
            isMobile,
            isIOS,
            isSafari,
            isAndroid,
            isChrome
          });
          
          setIsRecording(false);
          setSpeechDebugInfo((prev: any) => ({ 
            ...prev, 
            lastEvent: 'error', 
            lastError: event.error,
            lastEventTime: new Date().toISOString()
          }));
          
          // Mobile-specific error handling
          if (isMobile) {
            let errorMessage = 'Speech recognition error occurred.';
            
            switch (event.error) {
              case 'not-allowed':
                errorMessage = 'Microphone access denied. Please grant microphone permissions in your browser settings.';
                break;
              case 'no-speech':
                errorMessage = 'No speech detected. Please try speaking more clearly.';
                break;
              case 'audio-capture':
                errorMessage = 'Microphone not available. Please check your device microphone.';
                break;
              case 'network':
                errorMessage = 'Network error. Please check your internet connection.';
                break;
              case 'aborted':
                errorMessage = 'Speech recognition was aborted.';
                break;
              case 'service-not-allowed':
                errorMessage = 'Speech recognition service not allowed. Please check browser settings.';
                break;
              default:
                errorMessage = `Speech recognition error: ${event.error}`;
            }
            
            showNotification(errorMessage, 'error');
          }
        };
      
        setRecognition(recognitionInstance);
        console.log('✅ Speech recognition initialized successfully');
        
      } catch (initError) {
        console.error('❌ Failed to create Speech Recognition instance:', initError);
        setSpeechDebugInfo((prev: any) => ({ ...prev, initError: initError instanceof Error ? initError.toString() : String(initError) }));
        showNotification('Failed to initialize speech recognition. Please refresh and try again.', 'error');
      }
    } else {
      console.error('❌ Speech recognition not supported in this browser');
      setSpeechDebugInfo((prev: any) => ({ ...prev, notSupported: true }));
      if (isMobile) {
        showNotification('Voice recording is not supported in your mobile browser. Please use a modern browser like Chrome or Safari.', 'error');
      }
    }
  }, []);

  const processTranscriptWithLLM = async (transcript: string) => {
    console.log('Starting transcript processing:', transcript);
    setIsProcessing(true);
    try {
      // Use the dynamic API base URL from config
      const baseUrl = await getApiBaseUrl();
      console.log('Using API URL:', baseUrl);
      console.log('Current hostname:', window.location.hostname);
      console.log('Is ngrok detected:', window.location.hostname.includes('ngrok'));
      
      // Add timeout to the fetch request
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const response = await fetch(`${baseUrl}/process-transcript`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ transcript }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      console.log('API response status:', response.status);

      if (response.ok) {
        const extractedData = await response.json();
        console.log('Extracted data received:', extractedData);
        
        // Store debug output
        setLlmDebugOutput({
          transcript,
          extractedData,
          timestamp: new Date().toISOString()
        });
        console.log('Debug output set:', { transcript, extractedData });
        
        // Prepare updates - only update fields that have values from LLM and don't overwrite existing user input
        const updates: any = { voiceTranscript: transcript };
        
        // Title is now auto-generated from description
        
        // Always update description
        updates.description = extractedData.description && extractedData.description !== null ? extractedData.description : transcript;
        
        // Only update injury type if extracted
        if (extractedData.injuryType && extractedData.injuryType !== null) {
          updates.injuryType = extractedData.injuryType;
        }
        
        // Only update body part if extracted and no existing value
        if (extractedData.bodyPart && extractedData.bodyPart !== null && (!formData.bodyPart || !formData.bodyPart.trim())) {
          updates.bodyPart = extractedData.bodyPart;
        }
        
        // Only update severity if extracted
        if (extractedData.severity && extractedData.severity !== null) {
          updates.severity = extractedData.severity;
        }
        
        // Only update location if extracted and no existing location
        if (extractedData.location && extractedData.location !== null && (!formData.location || !formData.location.trim())) {
          updates.location = extractedData.location;
        }
        
        // Update reporter name if extracted (allow LLM to override existing values)
        if (extractedData.reporterName && extractedData.reporterName !== null) {
          console.log('LLM extracted reporter name:', extractedData.reporterName, 'Current value:', formData.reporterName);
          updates.reporterName = extractedData.reporterName;
        }
        
        // Update affected party if extracted (allow LLM to override existing values)
        if (extractedData.affectedParty && extractedData.affectedParty !== null) {
          console.log('LLM extracted affected party:', extractedData.affectedParty, 'Current value:', formData.affectedParty);
          updates.affectedParty = extractedData.affectedParty;
        }
        
        console.log('Form updates to apply:', updates);
        updateFormData(updates);

        // Show detailed success message
        const extractedFields = [];
        // Title is auto-generated from description
        if (extractedData.injuryType && extractedData.injuryType !== null) extractedFields.push('Injury Type');
        if (extractedData.bodyPart && extractedData.bodyPart !== null) extractedFields.push('Body Part');
        if (extractedData.severity && extractedData.severity !== null) extractedFields.push('Severity');
        if (extractedData.location && extractedData.location !== null) extractedFields.push('Location');
        if (extractedData.reporterName && extractedData.reporterName !== null) extractedFields.push('Reporter Name');
        if (extractedData.affectedParty && extractedData.affectedParty !== null) extractedFields.push('Affected Party');
        
        const message = extractedFields.length > 0 
          ? `Auto-filled: ${extractedFields.join(', ')}`
          : 'Voice transcript added to description';
        
        showNotification(message, 'success');
      } else {
        // Fallback - just put transcript in description
        updateFormData({ 
          description: transcript,
          voiceTranscript: transcript 
        });
        showNotification('Voice added to description', 'info');
      }
    } catch (error) {
      console.error('Error processing transcript:', error);
      
      // Mobile-specific error handling
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      
      if (isMobile) {
        let errorMessage = 'LLM processing failed - voice transcript was saved to description.';
        
        if (error instanceof TypeError && error.message.includes('fetch')) {
          errorMessage = 'LLM processing failed - network error. Voice transcript saved to description.';
        } else if (error instanceof Error) {
          errorMessage = `LLM processing failed - ${error.message}. Voice transcript saved to description.`;
        }
        
        // Check if it's a network timeout or connection issue
        if (error instanceof Error) {
          if (error.name === 'AbortError') {
            errorMessage = 'LLM processing failed - request timed out. Voice transcript saved to description.';
          } else if (error.message.includes('Failed to fetch') || error.message.includes('load failed')) {
            errorMessage = 'LLM processing failed - cannot reach backend server. Voice transcript saved to description.';
          }
        }
        
        showNotification(errorMessage, 'info');
      }
      
      // Fallback - just put transcript in description
      updateFormData({ 
        description: transcript,
        voiceTranscript: transcript 
      });
    } finally {
      setIsProcessing(false);
    }
  };



  const toggleRecording = async () => {
    console.log('Toggle recording called. Recognition object:', recognition);
    console.log('Current recording state:', isRecording);
    
    if (!recognition) {
      console.error('No recognition object available');
      showNotification('Speech recognition is not available. Please refresh the page and try again.', 'error');
      return;
    }
    
    try {
      if (isRecording) {
        console.log('Stopping recording...');
        recognition.stop();
      } else {
        console.log('Starting recording...');
        
        // Start speech recognition directly (Web Speech API handles permissions)
        try {
          recognition.start();
        } catch (error) {
          console.error('Error starting speech recognition:', error);
          showNotification('Error starting recording. Please try again.', 'error');
        }
      }
    } catch (error) {
      console.error('Error toggling recording:', error);
      showNotification('Error starting/stopping recording. Please try again.', 'error');
    }
  };

  // Auto-fill location when geolocation is detected
  useEffect(() => {
    if (address && !formData.location) {
      setFormData(prev => ({
        ...prev,
        location: address,
        coordinates: latitude && longitude ? `${latitude}, ${longitude}` : ''
      }));
    }
  }, [address, latitude, longitude, formData.location]);

  // Simple risk calculator and similar cases
  useEffect(() => {
    const currentTime = Date.now();
    const minutesElapsed = (currentTime - startTime) / (1000 * 60);
    
    // Calculate estimated savings
    const baseSavings = {
      [Severity.LOW]: 800,
      [Severity.MEDIUM]: 3200,
      [Severity.HIGH]: 18000,
      [Severity.CRITICAL]: 65000
    };

    const timeMultiplier = minutesElapsed < 1 ? 0.9 : minutesElapsed < 3 ? 0.7 : 0.5;
    const estimatedSavings = Math.round(baseSavings[formData.severity] * timeMultiplier);
    
    // Simple risk assessment based on injury type and severity
    let riskLevel = 'Low';
    let similarCases = ['No similar cases found'];
    
    if (formData.severity === Severity.HIGH || formData.severity === Severity.CRITICAL) {
      riskLevel = 'High - Medical attention recommended';
      similarCases = [
        `Similar ${formData.injuryType} injury (2023): Worker returned after 1 week`,
        'Comparable case in manufacturing (2023): Required physical therapy'
      ];
    } else if (formData.severity === Severity.MEDIUM) {
      riskLevel = 'Medium - Monitor for 24-48 hours';
      similarCases = [
        `Similar ${formData.injuryType} incident (2023): Resolved with first aid treatment`,
        'Comparable case (2023): Worker returned same day'
      ];
    } else {
      riskLevel = 'Low - First aid may be sufficient';
      similarCases = [
        `Similar minor ${formData.injuryType} incidents typically resolve quickly`,
        'Most cases like this require minimal intervention'
      ];
    }
    
    setFormData(prev => ({ ...prev, estimatedSavings, riskLevel, similarCases }));
  }, [formData.severity, formData.injuryType, startTime]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Prevent submission while LLM processing is happening
      if (isProcessing) {
        showNotification('Please wait for voice processing to complete before submitting', 'info');
        return;
      }

      // Validate required fields
      if (!formData.affectedParty.trim()) {
        showNotification('Please specify who was affected by the incident', 'error');
        return;
      }

      if (!formData.incidentDate) {
        showNotification('Please specify when the incident occurred', 'error');
        return;
      }

      console.log('Submitting incident with data:', formData);
      console.log('Affected party field value:', formData.affectedParty);
      console.log('Affected party field type:', typeof formData.affectedParty);
      console.log('Affected party field length:', formData.affectedParty?.length);

      // Submit incident to backend (no authentication required)
      const response = await incidentService.createIncident({
        description: formData.description,
        severity: formData.severity,
        incidentDate: formData.incidentDate,
        location: formData.location,
        coordinates: formData.coordinates,
        injuryType: formData.injuryType,
        bodyPart: formData.bodyPart,
        isAnonymous: formData.isAnonymous,
        isIncidentLog: formData.isIncidentLog,
        photos: formData.photos,
        voiceRecording: formData.voiceRecording,
        voiceTranscript: formData.voiceTranscript,
        estimatedSavings: formData.estimatedSavings,
        riskLevel: formData.riskLevel,
        reporterName: formData.reporterName,
        affectedParty: formData.affectedParty,

      });

      // Store the submitted incident for the success screen
      setSubmittedIncident({
        severity: formData.severity,
        description: formData.description,
        reportedAt: new Date(),
        estimatedSavings: formData.estimatedSavings
      });

      // Show success screen
      setShowSuccess(true);
    } catch (error) {
      console.error('Error submitting incident:', error);
      
      // More detailed error logging
      if (error instanceof Error) {
        console.error('Error message:', error.message);
        showNotification(`Failed to submit incident report: ${error.message}`, 'error');
      } else {
        console.error('Unknown error:', error);
        showNotification('Failed to submit incident report. Please check console for details.', 'error');
      }
    }
  };

  const updateFormData = (updates: Partial<typeof formData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

  const handleBackToDashboard = () => {
    setShowSuccess(false);
    setSubmittedIncident(null);
    // Reset form
    setFormData({
      description: '',
      severity: Severity.LOW,
      incidentDate: new Date(),
      location: '',
      coordinates: '',
      injuryType: 'ERGONOMICS',
      bodyPart: '',
      isAnonymous: false,
      isIncidentLog: false,
      photos: [],
      voiceRecording: null,
      voiceTranscript: '',
      reporterName: user ? `${user.firstName} ${user.lastName}` : '',
      affectedParty: '',
    });
    // Navigate to dashboard
    navigate('/dashboard');
  };

  const handleReportAnother = () => {
    setShowSuccess(false);
    setSubmittedIncident(null);
    // Reset form
    setFormData({
      description: '',
      severity: Severity.LOW,
      incidentDate: new Date(),
      location: '',
      coordinates: '',
      injuryType: 'ERGONOMICS',
      bodyPart: '',
      isAnonymous: false,
      isIncidentLog: false,
      photos: [],
      voiceRecording: null,
      voiceTranscript: '',
      reporterName: user ? `${user.firstName} ${user.lastName}` : '',
      affectedParty: '',
    });
  };

  // Show success screen if incident was submitted
  if (showSuccess && submittedIncident) {
    return (
      <SuccessScreen
        incident={submittedIncident}
        onBackToDashboard={handleBackToDashboard}
        onReportAnother={handleReportAnother}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Header */}
      <div className="mb-12 text-center animate-slide-up">
        <h1 className="text-4xl md:text-5xl font-bold text-gradient mb-4">Report a Workplace Incident</h1>
        <p className="text-neutral-600 mt-2 text-xl font-medium">
          Quick 2-minute reporting • Help prevent future incidents
        </p>
        <div className="mt-4 inline-flex items-center px-4 py-2 bg-success-100 text-success-700 rounded-full text-sm font-medium">
          <span className="mr-2">🏆</span>
          Early reporting saves an average of $12,000 per incident
        </div>
      </div>



      {/* Voice Recording Section */}
      <div className="text-center mb-8 animate-slide-up">

        
        <div className="bg-secondary-gradient p-8 mb-6 rounded-2xl shadow-smooth-lg">
          {/* Main Microphone Button */}
          <div className="relative mb-6">
            <button
              type="button"
              onClick={toggleRecording}
              disabled={isProcessing}
              className={`inline-flex items-center justify-center w-28 h-28 rounded-full text-5xl transition-all duration-300 shadow-glow-lg ${
                isProcessing
                  ? 'bg-warning-gradient text-white animate-spin scale-110'
                  : isRecording 
                    ? 'bg-danger-gradient text-white scale-125 shadow-glow-lg' 
                    : 'bg-primary-gradient text-white hover:scale-110 hover:shadow-glow-lg'
              }`}
              title={isProcessing ? 'Processing...' : isRecording ? 'Stop recording' : 'Start voice recording'}
            >
              {isProcessing ? '⚙️' : isRecording ? '🎤' : '🎤'}
            </button>
            
            {/* Listening Animation Rings */}
            {isRecording && (
              <>
                <div className="absolute inset-0 rounded-full border-4 border-danger-300/60 animate-ping"></div>
                <div className="absolute inset-0 rounded-full border-2 border-danger-400/40 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
              </>
            )}
          </div>



        {/* Status and Controls */}
        {isRecording ? (
          <div className="space-y-3">
            <div className="flex items-center justify-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              <p className="text-lg font-medium text-red-600">Listening...</p>
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            </div>
            <p className="text-sm text-gray-600">Speak clearly about your incident</p>
            <button
              type="button"
              onClick={toggleRecording}
              className="inline-flex items-center px-4 py-2 bg-red-500 text-white text-sm font-medium rounded-lg hover:bg-red-600 transition-colors"
            >
              <span className="mr-2">⏹️</span>
              Stop Recording
            </button>
          </div>
        ) : isProcessing ? (
          <div className="space-y-2">
            <p className="text-lg font-medium text-yellow-600">Processing voice...</p>
            <p className="text-sm text-white">Auto-filling form with your description</p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-white">Tap to describe what happened</p>
            {formData.voiceTranscript && (
              <p className="text-sm text-white">
                ✅ Voice recorded - check form below
              </p>
            )}
          </div>
        )}
        </div>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="space-y-8 animate-slide-up">
        <div className="bg-secondary-gradient p-8 space-y-8 rounded-2xl shadow-smooth-lg text-white">
          
          {/* Description */}
          <div className="space-y-2">
            <label htmlFor="description" className="block text-sm font-semibold text-white mb-3">
              What happened? <span className="text-danger-300">*</span>
            </label>
            <textarea
              id="description"
              rows={4}
              value={formData.description || formData.voiceTranscript}
              onChange={(e) => updateFormData({ description: e.target.value, voiceTranscript: '' })}
              placeholder="Describe what happened in your own words... or use the microphone above"
              className="form-textarea"
              required
            />
            {formData.voiceTranscript && !formData.description && (
              <p className="text-xs text-primary-600 mt-2 font-medium">
                ✨ Voice transcript added. You can edit it above if needed.
              </p>
            )}
          </div>

          {/* Reporter and Affected Party */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="reporterName" className="block text-sm font-semibold text-white mb-3">
                Reporter Name
              </label>
              <input
                type="text"
                id="reporterName"
                value={formData.reporterName}
                onChange={user ? undefined : (e) => updateFormData({ reporterName: e.target.value })}
                readOnly={!!user}
                placeholder={user ? '' : 'Enter your name'}
                className={`form-input ${
                  user 
                    ? 'bg-gray-100 text-gray-700 cursor-not-allowed' 
                    : llmDebugOutput?.extractedData?.reporterName 
                      ? 'border-green-400 ring-green-400/40'
                      : ''
                }`}
                title={user ? "Reporter name is automatically set for logged-in users" : "Enter the reporter's name"}
              />
              {!user && llmDebugOutput?.extractedData?.reporterName && (
                <p className="text-xs text-green-600 mt-1">
                  ✅ Auto-filled from voice transcript: "{llmDebugOutput.extractedData.reporterName}"
                </p>
              )}
              <p className="text-xs text-gray-400 mt-1">
                ℹ️ {user ? 'Automatically populated from your account' : 'Enter the name of the person reporting this incident'}
                {isProcessing && (
                  <span className="ml-2 text-blue-600">
                    🔄 Processing voice transcript...
                  </span>
                )}
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="affectedParty" className="block text-sm font-semibold text-white mb-3">
                Who was affected? <span className="text-danger-300">*</span>
              </label>
              <input
                type="text"
                id="affectedParty"
                value={formData.affectedParty}
                onChange={(e) => updateFormData({ affectedParty: e.target.value })}
                placeholder="e.g., John Doe, Myself, Visitor, Contractor"
                className={`form-input ${
                  llmDebugOutput?.extractedData?.affectedParty ? 'border-green-400 ring-green-400/40' : ''
                }`}
                required
              />
              {llmDebugOutput?.extractedData?.affectedParty && (
                <p className="text-xs text-green-600 mt-1">
                  ✅ Auto-filled from voice transcript: "{llmDebugOutput.extractedData.affectedParty}"
                </p>
              )}
              <p className="text-xs text-gray-400 mt-1">
                ℹ️ Name of the person who was injured or involved
                {isProcessing && (
                  <span className="ml-2 text-blue-600">
                    🔄 Processing voice transcript...
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="injuryType" className="block text-sm font-semibold text-white mb-3">
                Injury Type
              </label>
              <select
                id="injuryType"
                value={formData.injuryType}
                onChange={(e) => updateFormData({ injuryType: e.target.value as InjuryType })}
                className="form-select"
              >
                <option value="ERGONOMICS">💪 Ergonomics</option>
                <option value="STRUCK_BY">🔨 Struck By</option>
                <option value="SLIP_TRIP_FALL">⚠️ Slip/Trip/Fall</option>
                <option value="CAUGHT_IN">🔒 Caught In</option>
                <option value="CUT_PUNCTURE">✂️ Cut/Puncture</option>
                <option value="MOTOR_VEHICLE">🚗 Motor Vehicle</option>
                <option value="MISC">📋 Miscellaneous</option>
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="severity" className="block text-sm font-semibold text-white mb-3">
                Severity Level
              </label>
              <select
                id="severity"
                value={formData.severity}
                onChange={(e) => updateFormData({ severity: e.target.value as Severity })}
                className="form-select"
              >
                <option value={Severity.LOW}>🟢 Low</option>
                <option value={Severity.MEDIUM}>🟡 Medium</option>
                <option value={Severity.HIGH}>🟠 High</option>
                <option value={Severity.CRITICAL}>🔴 Critical</option>
              </select>
            </div>
          </div>

          {/* Body Part */}
          <div>
            <label htmlFor="bodyPart" className="block text-sm font-medium text-white mb-2">
              Body Part Affected
            </label>
            <select
              id="bodyPart"
              value={formData.bodyPart}
              onChange={(e) => updateFormData({ bodyPart: e.target.value })}
              className="form-select"
            >
              <option value="">Select body part (if applicable)</option>
              <option value="head">👤 Head</option>
              <option value="neck">🦴 Neck</option>
              <option value="shoulder">💪 Shoulder</option>
              <option value="arm">💪 Arm</option>
              <option value="elbow">💪 Elbow</option>
              <option value="wrist">👋 Wrist</option>
              <option value="hand">👋 Hand</option>
              <option value="finger">👆 Finger</option>
              <option value="back">🦴 Back</option>
              <option value="chest">🫁 Chest</option>
              <option value="abdomen">🫄 Abdomen</option>
              <option value="hip">🦴 Hip</option>
              <option value="leg">🦵 Leg</option>
              <option value="knee">🦵 Knee</option>
              <option value="ankle">🦶 Ankle</option>
              <option value="foot">🦶 Foot</option>
              <option value="toe">🦶 Toe</option>
              <option value="multiple">🫂 Multiple body parts</option>
              <option value="other">❓ Other</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="location" className="block text-sm font-medium text-white mb-2">
                Location
              </label>
              <div className="space-y-2">
                <input
                  type="text"
                  id="location"
                  value={formData.location || ''}
                  onChange={(e) => updateFormData({ location: e.target.value })}
                  placeholder="e.g., Break room, Warehouse aisle 3"
                  className="form-input"
                />
                
                                  {/* Location Detection Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        promptForLocation().catch((error) => {
                          console.log('Manual prompt failed:', error);
                        });
                      }}
                      disabled={isDetecting}
                      className={`inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                        isDetecting
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                      }`}
                    >
                      {isDetecting ? (
                        <>
                          <span className="animate-spin mr-1">⏳</span>
                          Requesting Location Access...
                        </>
                      ) : (
                        <>
                          <span className="mr-1">📍</span>
                          {isSafariOnIOS ? 'Request Location Access (iOS)' : 'Request Location Access'}
                        </>
                      )}
                    </button>
                    
                    
                    {formData.location && (
                      <button
                        type="button"
                        onClick={() => {
                          clearLocation();
                          updateFormData({ location: '', coordinates: '' });
                        }}
                        className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
                      >
                        <span className="mr-1">🗑️</span>
                        Clear
                      </button>
                    )}
                  </div>
                
              </div>
            </div>

            <div>
              <label htmlFor="incidentDate" className="block text-sm font-medium text-white mb-2">
                Incident Date <span className="text-danger-300">*</span>
              </label>
              <input
                type="datetime-local"
                id="incidentDate"
                value={formData.incidentDate.toISOString().slice(0, 16)}
                onChange={(e) => updateFormData({ incidentDate: new Date(e.target.value) })}
                max={new Date().toISOString().slice(0, 16)}
                className="form-input"
                required
              />
              <p className="text-xs text-gray-400 mt-1">
                ℹ️ When did the incident occur?
              </p>
            </div>
          </div>

          {/* Quick Options */}
          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              className={`inline-flex items-center px-3 py-2 border rounded-md text-sm font-medium ${
                formData.isIncidentLog
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-[#FD7738]/50 bg-pale-secondary text-gray-700 hover:bg-gray-50'
              }`}
              onClick={() => updateFormData({ isIncidentLog: !formData.isIncidentLog })}
            >
              <span className="mr-2">📝</span>
              {formData.isIncidentLog ? 'Incident Log Mode' : 'Make it just a log'}
            </button>
            
            <button
              type="button"
              className={`inline-flex items-center px-3 py-2 border rounded-md text-sm font-medium ${
                formData.isAnonymous
                  ? 'border-purple-500 bg-purple-50 text-purple-700'
                  : 'border-[#FD7738]/50 bg-pale-secondary text-gray-700 hover:bg-gray-50'
              }`}
              onClick={() => updateFormData({ isAnonymous: !formData.isAnonymous })}
            >
              <span className="mr-2">🕵️</span>
              {formData.isAnonymous ? 'Anonymous Report' : 'Make Anonymous'}
            </button>
            

          </div>
        </div>

        {/* Risk Assessment & Similar Cases */}
        {(formData.description.length > 10) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Risk Calculator */}
            <div className="bg-white/5 p-6 rounded-xl border border-white/10">
              <h4 className="text-lg font-semibold text-white mb-4">🎯 Risk Assessment</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-white/80">Risk Level:</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    formData.severity === Severity.LOW ? 'bg-green-500/20 text-green-400' :
                    formData.severity === Severity.MEDIUM ? 'bg-yellow-500/20 text-yellow-400' :
                    formData.severity === Severity.HIGH ? 'bg-orange-500/20 text-orange-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {formData.severity}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/80">Injury Type:</span>
                  <span className="text-white font-medium">{formData.injuryType}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/80">Body Part:</span>
                  <span className="text-white font-medium">{formData.bodyPart || 'Not specified'}</span>
                </div>
              </div>
            </div>

            {/* Similar Cases */}
            <div className="bg-white/5 p-6 rounded-xl border border-white/10">
              <h4 className="text-lg font-semibold text-white mb-4">📋 Similar Cases</h4>
              <div className="space-y-2 text-sm text-white/80">
                <p>Based on your incident type and severity, here are similar cases:</p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Slip and fall incidents in break rooms</li>
                  <li>Equipment-related injuries in production areas</li>
                  <li>Ergonomic issues with office furniture</li>
                </ul>
              </div>
            </div>
          </div>
        )}



        {/* Important Message */}
        <div className="bg-blue-50 border-l-4 border-blue-400 p-6 rounded-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-blue-600 text-2xl">💡</span>
            </div>
            <div className="ml-3">
              <p className="text-lg font-semibold text-blue-800">Important Reminder:</p>
              <p className="text-blue-700 mt-1">
                Minor reports filed early avoid 80% of complications
              </p>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="text-center">
          <button
            type="submit"
            disabled={!formData.description.trim() || !formData.affectedParty.trim() || !formData.incidentDate}
            className="btn-primary w-full md:w-auto px-12 py-4 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            📤 Submit Incident Report
          </button>
          <p className="mt-4 text-sm text-neutral-500 font-medium">
            🔒 Your report is secure and confidential
            {user?.role === 'SUPERVISOR' && (
              <span className="block mt-1 text-blue-600">
                ✨ Supervisor reports are automatically validated
              </span>
            )}
          </p>
        </div>

        {/* Time Display */}
        <div className="text-center">
          <p className="text-sm text-gray-500">
            Time: {Math.round((Date.now() - startTime) / (1000 * 60) * 10) / 10} minutes
          </p>
        </div>
      </form>

      {/* Debug Section */}
      {llmDebugOutput && (
                  <div className="mt-8 bg-gray-50 border border-[#FD7738]/50 rounded-lg p-4">
            <details className="cursor-pointer">
            <summary className="font-medium text-white mb-2">
              🔍 Debug: LLM Output (Click to expand)
            </summary>
            <div className="mt-3 space-y-3">
              <div>
                <h4 className="text-sm font-medium text-gray-600 mb-1">Original Transcript:</h4>
                <p className="text-sm bg-blue-50 p-2 rounded border italic">
                  "{llmDebugOutput.transcript}"
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-600 mb-1">Perplexity Extracted Data:</h4>
                <pre className="text-xs bg-pale-secondary p-3 rounded border overflow-x-auto">
                  {JSON.stringify(llmDebugOutput.extractedData, null, 2)}
                </pre>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-600 mb-1">Extraction Summary:</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="font-medium">Injury Type:</span> 
                    <span className={llmDebugOutput.extractedData.injuryType ? "text-white" : "text-gray-400"}>
                      {llmDebugOutput.extractedData.injuryType || "null"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Body Part:</span> 
                    <span className={llmDebugOutput.extractedData.bodyPart ? "text-white" : "text-gray-400"}>
                      {llmDebugOutput.extractedData.bodyPart || "null"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Severity:</span> 
                    <span className={llmDebugOutput.extractedData.severity ? "text-white" : "text-gray-400"}>
                      {llmDebugOutput.extractedData.severity || "text-gray-400"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Location:</span> 
                    <span className={llmDebugOutput.extractedData.location ? "text-white" : "text-gray-400"}>
                      {llmDebugOutput.extractedData.location || "null"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Reporter Name:</span> 
                    <span className={llmDebugOutput.extractedData.reporterName ? "text-white" : "text-gray-400"}>
                      {llmDebugOutput.extractedData.reporterName || "null"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Affected Party:</span> 
                    <span className={llmDebugOutput.extractedData.affectedParty ? "text-white" : "text-gray-400"}>
                      {llmDebugOutput.extractedData.affectedParty || "null"}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    Processed: {new Date(llmDebugOutput.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            </div>
          </details>
        </div>
      )}

      {/* Mobile Debug Section */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <details className="cursor-pointer">
          <summary className="font-medium text-blue-800 mb-2">
            📱 Mobile Debug Info (Click to expand)
          </summary>
          <div className="mt-3 space-y-3 text-sm">
            <div>
              <h4 className="font-medium text-blue-700 mb-1">Device Information:</h4>
              <div className="bg-white p-2 rounded border text-xs">
                <p><strong>User Agent:</strong> {navigator.userAgent}</p>
                <p><strong>Platform:</strong> {navigator.platform}</p>
                <p><strong>Language:</strong> {navigator.language}</p>
                <p><strong>Online:</strong> {navigator.onLine ? 'Yes' : 'No'}</p>
                <p><strong>Connection:</strong> {(navigator as any).connection?.effectiveType || 'Unknown'}</p>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-blue-700 mb-1">Location Information:</h4>
              <div className="bg-white p-2 rounded border text-xs">
                <p><strong>Current URL:</strong> {window.location.href}</p>
                <p><strong>Hostname:</strong> {window.location.hostname}</p>
                <p><strong>Protocol:</strong> {window.location.protocol}</p>
                <p><strong>API Base URL:</strong> {window.location.hostname.includes('ngrok') ? 'Dynamic (ngrok)' : 'Static'}</p>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-blue-700 mb-1">Geolocation Status:</h4>
              <div className="bg-white p-2 rounded border text-xs">
                <p><strong>Latitude:</strong> {latitude || 'Not detected'}</p>
                <p><strong>Longitude:</strong> {longitude || 'Not detected'}</p>
                <p><strong>Address:</strong> {address || 'Not detected'}</p>
                <p><strong>Error:</strong> {locationError || 'None'}</p>
                <p><strong>Has Prompted:</strong> {hasPrompted ? 'Yes' : 'No'}</p>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-blue-700 mb-1">Speech Recognition Status:</h4>
              <div className="bg-white p-2 rounded border text-xs">
                <p><strong>Speech API Available:</strong> {window.SpeechRecognition || window.webkitSpeechRecognition ? 'Yes' : 'No'}</p>
                <p><strong>Microphone Permission:</strong> {microphonePermissionDenied ? 'Denied' : 'Unknown/Allowed'}</p>
                <p><strong>Recording State:</strong> {isRecording ? 'Recording' : 'Not Recording'}</p>
                <p><strong>Processing State:</strong> {isProcessing ? 'Processing' : 'Not Processing'}</p>
              </div>
            </div>
          </div>
        </details>
      </div>
    </div>
  );
};

export default ReportIncident;