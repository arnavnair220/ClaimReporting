import React from 'react';
import { CreateIncidentRequest, Severity } from '../../types';

interface AssessmentStepProps {
  formData: CreateIncidentRequest & { photos: File[]; voiceRecording: File | null };
  updateFormData: (updates: Partial<CreateIncidentRequest & { photos: File[]; voiceRecording: File | null }>) => void;
  onNext: () => void;
  onPrevious: () => void;
}

const AssessmentStep: React.FC<AssessmentStepProps> = ({ formData, updateFormData, onNext, onPrevious }) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext();
  };

  const severityOptions = [
    { value: Severity.LOW, label: 'Low', description: 'Minor issue, no injury or minimal impact', color: 'text-green-600 bg-green-50' },
    { value: Severity.MEDIUM, label: 'Medium', description: 'Moderate issue, some injury or impact', color: 'text-yellow-600 bg-yellow-50' },
    { value: Severity.HIGH, label: 'High', description: 'Serious issue, significant injury or impact', color: 'text-orange-600 bg-orange-50' },
    { value: Severity.CRITICAL, label: 'Critical', description: 'Life-threatening or major impact', color: 'text-red-600 bg-red-50' }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">How serious was this incident?</h2>
        <p className="text-gray-600 text-sm mb-6">
          Help us understand the severity so we can respond appropriately.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-4">
          Severity Level <span className="text-red-500">*</span>
        </label>
        <div className="space-y-3">
          {severityOptions.map((option) => (
            <div key={option.value}>
              <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="severity"
                  value={option.value}
                  checked={formData.severity === option.value}
                  onChange={(e) => updateFormData({ severity: e.target.value as Severity })}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                />
                <div className="ml-3 flex-1">
                  <div className="flex items-center">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${option.color}`}>
                      {option.label}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{option.description}</p>
                </div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* AI Triage Preview */}
      <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <span className="text-blue-600 text-lg">🤖</span>
          </div>
          <div className="ml-3">
            <p className="text-sm text-blue-800 font-medium">AI Assessment Preview:</p>
            <p className="text-xs text-blue-600 mt-1">
              {formData.severity === Severity.LOW && "Based on your description, this appears to be a minor incident that should be monitored."}
              {formData.severity === Severity.MEDIUM && "This incident may require follow-up. Consider seeking medical attention if symptoms worsen."}
              {formData.severity === Severity.HIGH && "This is a significant incident. Medical evaluation is recommended."}
              {formData.severity === Severity.CRITICAL && "This is a serious incident requiring immediate medical attention and investigation."}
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
          Next: Add Evidence →
        </button>
      </div>
    </form>
  );
};

export default AssessmentStep;