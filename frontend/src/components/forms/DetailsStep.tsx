import React, { useState, useEffect } from 'react';
import { CreateIncidentRequest, InjuryType } from '../../types';

interface DetailsStepProps {
  formData: CreateIncidentRequest & { photos: File[]; voiceRecording: File | null };
  updateFormData: (updates: Partial<CreateIncidentRequest & { photos: File[]; voiceRecording: File | null }>) => void;
  onNext: () => void;
  onPrevious: () => void;
}

const DetailsStep: React.FC<DetailsStepProps> = ({ formData, updateFormData, onNext, onPrevious }) => {
  const [locationSuggestions] = useState([
    'Break Room', 'Warehouse Floor 1', 'Office Area', 'Parking Lot', 
    'Loading Dock', 'Conference Room A', 'Stairwell', 'Reception Area'
  ]);

  useEffect(() => {
    // Try to get current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = `${position.coords.latitude},${position.coords.longitude}`;
          updateFormData({ coordinates: coords });
        },
        (error) => {
          console.log('Location access denied or unavailable');
        }
      );
    }
  }, [updateFormData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext();
  };

  const handleDateTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateTime = new Date(e.target.value);
    updateFormData({ incidentDate: dateTime });
  };

  const formatDateTimeLocal = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">When and where did this happen?</h2>
        <p className="text-gray-600 text-sm mb-6">
          Help us understand the context of the incident.
        </p>
      </div>

      <div>
        <label htmlFor="incidentDate" className="block text-sm font-medium text-gray-700 mb-2">
          When did this happen? <span className="text-red-500">*</span>
        </label>
        <input
          type="datetime-local"
          id="incidentDate"
          value={formatDateTimeLocal(formData.incidentDate)}
          onChange={handleDateTimeChange}
          max={formatDateTimeLocal(new Date())}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          required
        />
        <p className="text-sm text-gray-500 mt-1">
          Select the date and time the incident occurred
        </p>
      </div>

      <div>
        <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
          Where did this happen?
        </label>
        <input
          type="text"
          id="location"
          value={formData.location || ''}
          onChange={(e) => updateFormData({ location: e.target.value })}
          placeholder="e.g., Near the main entrance, 2nd floor hallway"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          list="location-suggestions"
        />
        <datalist id="location-suggestions">
          {locationSuggestions.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
        
        {formData.coordinates && (
          <div className="mt-2 flex items-center text-sm text-green-600">
            <span className="mr-1">📍</span>
            Location captured automatically
          </div>
        )}
      </div>

      <div>
        <label htmlFor="injuryType" className="block text-sm font-medium text-gray-700 mb-2">
          What type of injury occurred?
        </label>
            <select
              id="injuryType"
              value={formData.injuryType || ''}
              onChange={(e) => updateFormData({ injuryType: e.target.value as InjuryType | undefined })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">Select injury type...</option>
              <option value="ERGONOMICS">Ergonomics (Repetitive motion, posture)</option>
              <option value="STRUCK_BY">Struck By (Hit by object, vehicle)</option>
              <option value="SLIP_TRIP_FALL">Slip, Trip, or Fall</option>
              <option value="CAUGHT_IN">Caught In/Between (Machinery, equipment)</option>
              <option value="CUT_PUNCTURE">Cut or Puncture</option>
              <option value="MOTOR_VEHICLE">Motor Vehicle Accident</option>
              <option value="MISC">Other/Miscellaneous</option>
            </select>
          </div>

          <div>
            <label htmlFor="bodyPart" className="block text-sm font-medium text-gray-700 mb-2">
              Which part of the body was affected?
            </label>
            <select
              id="bodyPart"
              value={formData.bodyPart || ''}
              onChange={(e) => updateFormData({ bodyPart: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">Select body part...</option>
              <option value="Head">Head</option>
              <option value="Neck">Neck</option>
              <option value="Shoulder">Shoulder</option>
              <option value="Arm">Arm</option>
              <option value="Elbow">Elbow</option>
              <option value="Wrist">Wrist</option>
              <option value="Hand">Hand</option>
              <option value="Finger">Finger</option>
              <option value="Back">Back</option>
              <option value="Chest">Chest</option>
              <option value="Abdomen">Abdomen</option>
              <option value="Hip">Hip</option>
              <option value="Leg">Leg</option>
              <option value="Knee">Knee</option>
              <option value="Ankle">Ankle</option>
              <option value="Foot">Foot</option>
              <option value="Toe">Toe</option>
              <option value="Multiple">Multiple areas</option>
            </select>
      </div>

      {/* Time-based encouragement */}
      <div className="bg-green-50 border-l-4 border-green-400 p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <span className="text-green-600 text-lg">⏰</span>
          </div>
          <div className="ml-3">
            <p className="text-sm text-green-800 font-medium">Great timing!</p>
            <p className="text-xs text-green-600 mt-1">
              You're reporting this quickly, which helps us respond faster and potentially prevents similar incidents.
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
          Next: Assessment →
        </button>
      </div>
    </form>
  );
};

export default DetailsStep;