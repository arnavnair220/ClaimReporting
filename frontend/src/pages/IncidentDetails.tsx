import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { incidentService } from '../services/incidentService';
import { Incident, Severity, IncidentStatus } from '../types';

const IncidentDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [incident, setIncident] = useState<Incident | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchIncident = async () => {
      if (!id) return;
      
      try {
        setIsLoading(true);
        const data = await incidentService.getIncidentById(id);
        console.log('Fetched incident data:', data);
        console.log('Reporter fields:', {
          isAnonymous: data.isAnonymous,
          reporterName: data.reporterName,
          reportedBy: data.reportedBy,
          reportedById: data.reportedById
        });
        setIncident(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch incident');
      } finally {
        setIsLoading(false);
      }
    };

    fetchIncident();
  }, [id]);

  const getStatusColor = (status: IncidentStatus) => {
    switch (status) {
      case IncidentStatus.REPORTED:
        return 'bg-blue-100 text-blue-800';
      case IncidentStatus.VALIDATED:
        return 'bg-green-100 text-green-800';
      case IncidentStatus.IN_REVIEW:
        return 'bg-yellow-100 text-yellow-800';
      case IncidentStatus.CLOSED:
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityColor = (severity: Severity) => {
    switch (severity) {
      case Severity.LOW:
        return 'bg-green-100 text-green-800';
      case Severity.MEDIUM:
        return 'bg-yellow-100 text-yellow-800';
      case Severity.HIGH:
        return 'bg-red-100 text-red-800';
      case Severity.CRITICAL:
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatInjuryType = (injuryType: string) => {
    if (!injuryType) return 'Not specified';
    return injuryType.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-pale-secondary rounded-lg shadow-md p-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-300 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !incident) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-pale-secondary rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Error</h1>
          <p className="text-red-600">{error || 'Incident not found'}</p>
          <button
            onClick={() => navigate('/incidents')}
            className="mt-4 btn-secondary px-4 py-2 rounded-lg"
          >
            Back to Incidents
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/incidents')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Back to Incidents
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Incident Details</h1>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Basic Information */}
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">Description</label>
                <p className="text-gray-900">{incident.description}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Status</label>
                <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(incident.status)}`}>
                  {incident.status.replace('_', ' ')}
                </span>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Severity</label>
                <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${getSeverityColor(incident.severity)}`}>
                  {incident.severity}
                </span>
              </div>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">Incident Date</label>
                <p className="text-gray-900">{new Date(incident.incidentDate).toLocaleDateString()}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Reported At</label>
                <p className="text-gray-900">{new Date(incident.reportedAt).toLocaleDateString()}</p>
              </div>
              {incident.validatedAt && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Validated At</label>
                  <p className="text-gray-900">{new Date(incident.validatedAt).toLocaleDateString()}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Reporter Information */}
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Reporter Information</h2>
          
          {/* Debug Information */}
          <div className="mb-4 p-3 bg-gray-100 rounded text-xs">
            <p><strong>Debug Info:</strong></p>
            <p>isAnonymous: {String(incident.isAnonymous)}</p>
            <p>reporterName: {String(incident.reporterName)}</p>
            <p>reportedBy: {JSON.stringify(incident.reportedBy)}</p>
            <p>reportedById: {String(incident.reportedById)}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">Reporter</label>
                <p className="text-gray-900">
                  {incident.isAnonymous ? 
                    (incident.reporterName || 'Anonymous') :
                    incident.reportedBy ? 
                      `${incident.reportedBy.firstName} ${incident.reportedBy.lastName}` : 
                      incident.reporterName || 'Unknown'
                  }
                </p>
              </div>
              {!incident.isAnonymous && incident.reportedBy && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Reporter Email</label>
                  <p className="text-gray-900">{incident.reportedBy.email}</p>
                </div>
              )}
              {incident.reportedById && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Reporter ID</label>
                  <p className="text-gray-900">{incident.reportedById}</p>
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-gray-500">Anonymous Report</label>
                <p className="text-gray-900">{incident.isAnonymous ? 'Yes' : 'No'}</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">Report Type</label>
                <p className="text-gray-900">
                  {incident.isSelfReport ? 'Self Report' : 
                   incident.isSupervisorReport ? 'Supervisor Report' : 'Standard Report'}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Affected Party</label>
                <p className="text-gray-900">{(incident as any).affectedParty || 'Unknown'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Incident Log</label>
                <p className="text-gray-900">{incident.isIncidentLog ? 'Yes' : 'No'}</p>
              </div>
              {incident.company && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Company</label>
                  <p className="text-gray-900">{incident.company.name}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Location & Type */}
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Location & Type</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">Location</label>
                <p className="text-gray-900">{incident.location || 'Not specified'}</p>
              </div>
              {incident.coordinates && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Coordinates</label>
                  <p className="text-gray-900">{incident.coordinates}</p>
                </div>
              )}
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">Injury Type</label>
                <p className="text-gray-900">{formatInjuryType((incident as any).injuryType) || 'Not specified'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Body Part</label>
                <p className="text-gray-900">{incident.bodyPart || 'Not specified'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* AI Triage Results */}
        {(incident as any).aiTriageResult && (
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">AI Triage Results</h2>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Risk Score</label>
                  <p className="text-gray-900">{(incident as any).aiTriageResult.riskScore || 'Not available'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Urgency</label>
                  <p className="text-gray-900">{(incident as any).aiTriageResult.urgency || 'Not available'}</p>
                </div>
              </div>
              {(incident as any).aiTriageResult.recommendations && (
                <div className="mt-4">
                  <label className="text-sm font-medium text-gray-500">Recommendations</label>
                  <ul className="list-disc list-inside text-gray-900 mt-2">
                    {(incident as any).aiTriageResult.recommendations.map((rec: string, index: number) => (
                      <li key={index}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Estimated Savings */}
        {incident.estimatedSavings && (
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Financial Impact</h2>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center">
                <span className="text-2xl mr-3">💰</span>
                <div>
                  <label className="text-sm font-medium text-green-700">Estimated Savings</label>
                  <p className="text-2xl font-bold text-green-800">${incident.estimatedSavings.toLocaleString()}</p>
                  <p className="text-sm text-green-600">From early reporting and prevention</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default IncidentDetails;