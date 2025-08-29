import React from 'react';
import { CreateIncidentRequest, formatCurrency, getSeverityColor } from '../../types';

interface ReviewStepProps {
  formData: CreateIncidentRequest & { photos: File[]; voiceRecording: File | null; estimatedSavings?: number };
  onSubmit: () => void;
  onPrevious: () => void;
  estimatedTime: number;
}

const ReviewStep: React.FC<ReviewStepProps> = ({ formData, onSubmit, onPrevious, estimatedTime }) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  const formatIncidentType = (type: string) => {
    // Handle specific cases
    switch (type) {
      case 'STRUCK_BY':
        return 'Struck By';
      case 'SLIP_TRIP_FALL':
        return 'Slip/Trip/Fall';
      case 'CAUGHT_IN':
        return 'Caught In';
      case 'CUT_PUNCTURE':
        return 'Cut/Puncture';
      case 'MOTOR_VEHICLE':
        return 'Motor Vehicle';
      case 'ERGONOMICS':
        return 'Ergonomics';
      case 'MISC':
        return 'Miscellaneous';
      default:
        // For other cases, capitalize first letter of each word
        return type
          .split('_')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join(' ');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Review Your Report</h2>
        <p className="text-gray-600 text-sm mb-6">
          Please review your incident report before submitting. You can go back to edit any section.
        </p>
      </div>

      {/* Summary Card */}
      <div className="bg-pale-secondary border border-gray-200 rounded-lg p-6 space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center mb-2">
              <span className="text-2xl mr-2">📋</span>
              <h3 className="text-lg font-medium text-gray-900">Incident Report</h3>
            </div>
            <p className="text-gray-600 text-sm mb-3">{formData.description}</p>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              {formData.injuryType && (
                <div>
                  <span className="text-gray-500">Injury Type:</span>
                  <span className="ml-2 font-medium">{formatIncidentType(formData.injuryType)}</span>
                </div>
              )}
              <div>
                <span className="text-gray-500">Severity:</span>
                <span className={`ml-2 px-2 py-1 text-xs rounded-full ${getSeverityColor(formData.severity)}`}>
                  {formData.severity}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Date:</span>
                <span className="ml-2 font-medium">
                  {formData.incidentDate.toLocaleDateString()} at {formData.incidentDate.toLocaleTimeString()}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Location:</span>
                <span className="ml-2 font-medium">{formData.location || 'Not specified'}</span>
              </div>
            </div>

            {formData.bodyPart && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Body Part:</span>
                    <span className="ml-2 font-medium">{formData.bodyPart}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Evidence Summary */}
        {(formData.photos.length > 0 || formData.voiceRecording) && (
          <div className="pt-4 border-t border-gray-200">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Evidence Attached:</h4>
            <div className="flex items-center space-x-4">
              {formData.photos.length > 0 && (
                <div className="flex items-center text-sm text-gray-600">
                  <span className="mr-1">📷</span>
                  {formData.photos.length} photo{formData.photos.length > 1 ? 's' : ''}
                </div>
              )}
              {formData.voiceRecording && (
                <div className="flex items-center text-sm text-gray-600">
                  <span className="mr-1">🎵</span>
                  Voice recording
                </div>
              )}
            </div>
          </div>
        )}

        {/* Status Indicators */}
        <div className="pt-4 border-t border-gray-200 flex flex-wrap gap-2">
          {formData.isIncidentLog && (
            <span className="inline-flex px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
              📋 Incident Log Only
            </span>
          )}
          {formData.isAnonymous && (
            <span className="inline-flex px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded-full">
              🕵️ Anonymous Report
            </span>
          )}
        </div>
      </div>

      {/* Impact Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <span className="text-2xl mr-3">💰</span>
            <div>
              <h4 className="text-sm font-medium text-green-800">Estimated Savings</h4>
              <p className="text-lg font-bold text-green-900">
                {formData.estimatedSavings ? formatCurrency(formData.estimatedSavings) : '$0'}
              </p>
              <p className="text-xs text-green-600">From early reporting</p>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <span className="text-2xl mr-3">⏱️</span>
            <div>
              <h4 className="text-sm font-medium text-blue-800">Reporting Time</h4>
              <p className="text-lg font-bold text-blue-900">
                {Math.round(estimatedTime * 10) / 10} minutes
              </p>
              <p className="text-xs text-blue-600">
                {estimatedTime < 2 ? 'Excellent timing!' : estimatedTime < 5 ? 'Great job!' : 'Thanks for reporting!'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* What Happens Next */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-gray-900 mb-2">What happens next?</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li className="flex items-center">
            <span className="text-green-500 mr-2">✓</span>
            Your report will be reviewed by a supervisor
          </li>
          <li className="flex items-center">
            <span className="text-green-500 mr-2">✓</span>
            You'll receive credits for timely reporting
          </li>
          <li className="flex items-center">
            <span className="text-green-500 mr-2">✓</span>
            Follow-up actions will be taken if needed
          </li>
          <li className="flex items-center">
            <span className="text-green-500 mr-2">✓</span>
            You can track the status in your dashboard
          </li>
        </ul>
      </div>

      <form onSubmit={handleSubmit}>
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
            className="px-8 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 font-medium"
          >
            ✓ Submit Report
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReviewStep;