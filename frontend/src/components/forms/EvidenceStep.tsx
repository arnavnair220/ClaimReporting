import React, { useState, useRef } from 'react';
import { CreateIncidentRequest } from '../../types';

interface EvidenceStepProps {
  formData: CreateIncidentRequest & { photos: File[]; voiceRecording: File | null };
  updateFormData: (updates: Partial<CreateIncidentRequest & { photos: File[]; voiceRecording: File | null }>) => void;
  onNext: () => void;
  onPrevious: () => void;
}

const EvidenceStep: React.FC<EvidenceStepProps> = ({ formData, updateFormData, onNext, onPrevious }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext();
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(file => file.type.startsWith('image/'));
    updateFormData({ photos: [...formData.photos, ...validFiles].slice(0, 5) });
  };

  const removePhoto = (index: number) => {
    const newPhotos = formData.photos.filter((_, i) => i !== index);
    updateFormData({ photos: newPhotos });
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const file = new File([blob], 'voice-recording.webm', { type: 'audio/webm' });
        updateFormData({ voiceRecording: file });
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      intervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Unable to access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
  };

  const removeRecording = () => {
    updateFormData({ voiceRecording: null });
    setRecordingTime(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Add Evidence (Optional)</h2>
        <p className="text-gray-600 text-sm mb-6">
          Photos and voice notes help provide context and can speed up the review process.
        </p>
      </div>

      {/* Photo Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Photos (up to 5)
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
          {formData.photos.map((photo, index) => (
            <div key={index} className="relative">
              <img
                src={URL.createObjectURL(photo)}
                alt={`Evidence ${index + 1}`}
                className="w-full h-24 object-cover rounded-lg border"
              />
              <button
                type="button"
                onClick={() => removePhoto(index)}
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600"
              >
                ×
              </button>
            </div>
          ))}
          {formData.photos.length < 5 && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-24 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center hover:border-primary-500 hover:bg-primary-50"
            >
              <span className="text-2xl mb-1">📷</span>
              <span className="text-xs text-gray-600">Add Photo</span>
            </button>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handlePhotoUpload}
          className="hidden"
        />
        <p className="text-xs text-gray-500">
          Take photos of the incident location, any damage, or relevant conditions.
        </p>
      </div>

      {/* Voice Recording */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Voice Note
        </label>
        {!formData.voiceRecording ? (
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            {!isRecording ? (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={startRecording}
                  className="inline-flex items-center px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  <span className="text-xl mr-2">🎤</span>
                  Start Recording
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-center space-x-4">
                  <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-lg font-mono">{formatTime(recordingTime)}</span>
                </div>
                <button
                  type="button"
                  onClick={stopRecording}
                  className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                >
                  Stop Recording
                </button>
              </div>
            )}
            <p className="text-xs text-gray-500 mt-2">
              Describe what happened in your own words (up to 2 minutes)
            </p>
          </div>
        ) : (
          <div className="border border-gray-300 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <span className="text-xl mr-2">🎵</span>
                <span className="text-sm text-gray-700">Voice recording captured</span>
              </div>
              <button
                type="button"
                onClick={removeRecording}
                className="text-red-500 hover:text-red-700 text-sm"
              >
                Remove
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Skip Option */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <span className="text-gray-600 text-lg">💡</span>
          </div>
          <div className="ml-3">
            <p className="text-sm text-gray-800 font-medium">Don't have time for evidence?</p>
            <p className="text-xs text-gray-600 mt-1">
              That's okay! You can always add photos and details later. The important thing is getting the incident reported quickly.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-between">
        <button
          type="button"
          onClick={onPrevious}
          className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          ← Previous
        </button>
        <button
          type="submit"
          className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          Next: Review & Submit →
        </button>
      </div>
    </form>
  );
};

export default EvidenceStep;