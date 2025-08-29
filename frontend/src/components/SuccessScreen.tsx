import React from 'react';
import { Severity } from '../types';

interface SuccessScreenProps {
  incident: {
    severity: Severity;
    description: string;
    reportedAt: Date;
    estimatedSavings?: number;
  };
  onBackToDashboard: () => void;
  onReportAnother: () => void;
}

const SuccessScreen: React.FC<SuccessScreenProps> = ({ 
  incident, 
  onBackToDashboard, 
  onReportAnother 
}) => {
  // Calculate time since incident occurred (in minutes)
  const timeSinceIncident = Math.max(0, (Date.now() - incident.reportedAt.getTime()) / (1000 * 60));
  
  // Enhanced savings calculation based on severity and timing
  const calculateSavings = () => {
    const baseSavings = {
      [Severity.LOW]: 800,
      [Severity.MEDIUM]: 3200,
      [Severity.HIGH]: 18000,
      [Severity.CRITICAL]: 65000
    };

    // Time multiplier: earlier reporting = higher savings
    let timeMultiplier = 1.0;
    if (timeSinceIncident < 1) {
      timeMultiplier = 1.2; // 20% bonus for reporting within 1 minute
    } else if (timeSinceIncident < 5) {
      timeMultiplier = 1.0; // Full savings for reporting within 5 minutes
    } else if (timeSinceIncident < 15) {
      timeMultiplier = 0.8; // 80% savings for reporting within 15 minutes
    } else if (timeSinceIncident < 60) {
      timeMultiplier = 0.6; // 60% savings for reporting within 1 hour
    } else {
      timeMultiplier = 0.4; // 40% savings for reporting after 1 hour
    }

    // Severity bonus: higher severity incidents have more potential savings
    const severityBonus = {
      [Severity.LOW]: 1.0,
      [Severity.MEDIUM]: 1.1,
      [Severity.HIGH]: 1.3,
      [Severity.CRITICAL]: 1.5
    };

    const finalSavings = Math.round(
      baseSavings[incident.severity] * 
      timeMultiplier * 
      severityBonus[incident.severity]
    );

    return {
      baseAmount: baseSavings[incident.severity],
      timeMultiplier,
      severityBonus: severityBonus[incident.severity],
      finalAmount: finalSavings
    };
  };

  const savings = calculateSavings();
  
  // Get severity color and icon
  const getSeverityInfo = (severity: Severity) => {
    switch (severity) {
      case Severity.LOW:
        return { color: 'text-green-600', bgColor: 'bg-green-100', icon: '🟢', label: 'Low Risk' };
      case Severity.MEDIUM:
        return { color: 'text-yellow-600', bgColor: 'bg-yellow-100', icon: '🟡', label: 'Medium Risk' };
      case Severity.HIGH:
        return { color: 'text-orange-600', bgColor: 'bg-orange-100', icon: '🟠', label: 'High Risk' };
      case Severity.CRITICAL:
        return { color: 'text-red-600', bgColor: 'bg-red-100', icon: '🔴', label: 'Critical Risk' };
      default:
        return { color: 'text-gray-600', bgColor: 'bg-gray-100', icon: '⚪', label: 'Unknown Risk' };
    }
  };

  const severityInfo = getSeverityInfo(incident.severity);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Success Header */}
      <div className="text-center mb-12 animate-slide-up">
        <div className="inline-flex items-center justify-center w-24 h-24 bg-success-100 rounded-full mb-6">
          <span className="text-5xl">🎉</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-gradient mb-4">
          Incident Reported Successfully!
        </h1>
        <p className="text-neutral-600 mt-2 text-xl font-medium">
          Thank you for your quick response and commitment to workplace safety
        </p>
      </div>

      {/* Savings Card */}
      <div className="bg-success-50 border-2 border-success-200 p-8 rounded-2xl shadow-smooth-lg mb-8 animate-slide-up">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-success-800 mb-2">
            💰 You Saved an Estimated
          </h2>
          <div className="text-6xl font-bold text-success-600 mb-4">
            ${savings.finalAmount.toLocaleString()}
          </div>
          <p className="text-success-700 text-lg">
            by reporting this incident early
          </p>
        </div>
      </div>

      {/* Incident Details */}
      <div className="bg-white border border-gray-200 p-6 rounded-xl mb-8 animate-slide-up">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">📋 Incident Summary</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Description:</span>
            <span className="text-gray-800 font-medium max-w-xs text-right">
              {incident.description.length > 60 
                ? `${incident.description.substring(0, 60)}...` 
                : incident.description
              }
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Severity:</span>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${severityInfo.bgColor} ${severityInfo.color}`}>
              {severityInfo.icon} {severityInfo.label}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Reported:</span>
            <span className="text-gray-800 font-medium">
              {incident.reportedAt.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Savings Breakdown */}
      <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl mb-8 animate-slide-up">
        <h3 className="text-xl font-semibold text-blue-800 mb-4">🧮 Savings Breakdown</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-blue-600">Base Savings ({incident.severity}):</span>
            <span className="text-blue-800 font-medium">${savings.baseAmount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-blue-600">Time Multiplier:</span>
            <span className="text-blue-800 font-medium">
              {timeSinceIncident < 1 ? '1.2x (Super Early!)' : 
               timeSinceIncident < 5 ? '1.0x (Excellent)' :
               timeSinceIncident < 15 ? '0.8x (Good)' :
               timeSinceIncident < 60 ? '0.6x (Fair)' : '0.4x (Late)'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-blue-600">Severity Bonus:</span>
            <span className="text-blue-800 font-medium">{savings.severityBonus}x</span>
          </div>
          <hr className="border-blue-200" />
          <div className="flex justify-between items-center text-lg font-semibold">
            <span className="text-blue-800">Total Estimated Savings:</span>
            <span className="text-blue-900">${savings.finalAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Why Early Reporting Matters */}
      <div className="bg-amber-50 border border-amber-200 p-6 rounded-xl mb-8 animate-slide-up">
        <h3 className="text-xl font-semibold text-amber-800 mb-4">💡 Why Early Reporting Matters</h3>
        <div className="space-y-3 text-amber-700">
          <div className="flex items-start space-x-3">
            <span className="text-amber-600 text-lg">⚡</span>
            <p>Immediate response prevents complications and reduces recovery time</p>
          </div>
          <div className="flex items-start space-x-3">
            <span className="text-amber-600 text-lg">🔍</span>
            <p>Early investigation helps identify root causes and prevent future incidents</p>
          </div>
          <div className="flex items-start space-x-3">
            <span className="text-amber-600 text-lg">💰</span>
            <p>Quick action saves money on medical costs, lost time, and potential legal issues</p>
          </div>
          <div className="flex items-start space-x-3">
            <span className="text-amber-600 text-lg">👥</span>
            <p>Protects your colleagues by addressing safety concerns promptly</p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up">
        {/* Desktop: Show both buttons */}
        <button
          onClick={onBackToDashboard}
          className="hidden sm:inline-flex btn-secondary px-8 py-3 text-lg font-semibold"
        >
          🏠 Back to Dashboard
        </button>
        {/* Mobile: Show only Report Another, Desktop: Show both */}
        <button
          onClick={onReportAnother}
          className="btn-primary px-8 py-3 text-lg font-semibold"
        >
          📝 Report Another Incident
        </button>
      </div>

      {/* Footer Message */}
      <div className="text-center mt-8 text-gray-500">
        <p className="text-sm">
          Your report has been submitted and is being reviewed by the safety team.
          <br />
          You will receive updates on any actions taken.
        </p>
      </div>
    </div>
  );
};

export default SuccessScreen;
