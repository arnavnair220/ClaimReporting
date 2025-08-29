import React from 'react';
import { CreateIncidentRequest } from '../../types';

interface BasicInfoStepProps {
  formData: CreateIncidentRequest & { photos: File[]; voiceRecording: File | null };
  updateFormData: (updates: Partial<CreateIncidentRequest & { photos: File[]; voiceRecording: File | null }>) => void;
  onNext: () => void;
}

const BasicInfoStep: React.FC<BasicInfoStepProps> = ({ formData, updateFormData, onNext }) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.description.trim()) {
      onNext();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">What happened?</h2>
        <p className="text-gray-600 text-sm mb-6">
          Describe what happened in your own words. We'll get the specific details in the next steps.
        </p>
      </div>



      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
          Incident Description <span className="text-red-500">*</span>
        </label>
        <textarea
          id="description"
          rows={4}
          value={formData.description}
          onChange={(e) => updateFormData({ description: e.target.value })}
          placeholder="e.g., I slipped on a wet floor near the break room. There were no warning signs posted..."
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          required
        />
        <p className="text-sm text-gray-500 mt-1">
          {formData.description.length}/500 characters
        </p>
      </div>

      {/* Quick Tips */}
      <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <span className="text-blue-600 text-lg">💡</span>
          </div>
          <div className="ml-3">
            <p className="text-sm text-blue-800 font-medium">Quick Tip:</p>
            <p className="text-xs text-blue-600 mt-1">
              Even if you think "it might be nothing," it's better to report it. Minor incidents help prevent major ones!
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={!formData.description.trim()}
          className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next: When & Where? →
        </button>
      </div>
    </form>
  );
};

export default BasicInfoStep;