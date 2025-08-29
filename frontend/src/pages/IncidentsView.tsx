import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TrashIcon } from '@heroicons/react/24/outline';
import { useNotification } from '../contexts/NotificationContext';
import { incidentService } from '../services/incidentService';
import { Incident, Severity, IncidentStatus } from '../types';

const IncidentsView: React.FC = () => {
  const { showNotification } = useNotification();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [showIncidentModal, setShowIncidentModal] = useState(false);

  const emptyIncidents = [
    {
      id: '1',
      title: 'Employee slipped on recently mopped floor',
      description: 'Employee slipped on recently mopped floor. No warning signs were present.',
      injuryType: 'SLIP_TRIP_FALL' as const,
      severity: Severity.LOW,
      reportedAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
      status: IncidentStatus.REPORTED,
      estimatedSavings: 720,
      reporterName: 'John Smith',
      department: { name: 'Facilities' },
      bodyPart: 'Foot',
      location: 'Break Room',
      isSelfReport: true,
      isSupervisorReport: false,
      incidentDate: new Date(Date.now() - 30 * 60 * 1000),
      reportedById: 'user1',
      companyId: 'company1',
      reportedBy: {
        firstName: 'John',
        lastName: 'Smith',
        email: 'john.smith@company.com'
      },
      company: { name: 'Company Inc' },
      isAnonymous: false,
      isIncidentLog: false,
      photos: [],
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: '2', 
      title: 'Forklift operator did not see pedestrian',
      description: 'Forklift operator did not see pedestrian. Almost collision occurred.',
      injuryType: 'STRUCK_BY' as const,
      severity: Severity.MEDIUM,
      reportedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      status: IncidentStatus.REPORTED,
      estimatedSavings: 2240,
      reporterName: 'Sarah Johnson',
      department: { name: 'Warehouse' },
      bodyPart: 'Head',
      location: 'Warehouse Aisle',
      isSelfReport: false,
      isSupervisorReport: true,
      incidentDate: new Date(Date.now() - 2 * 60 * 60 * 1000),
      reportedById: 'user2',
      companyId: 'company1',
      reportedBy: {
        firstName: 'Sarah',
        lastName: 'Johnson',
        email: 'sarah.johnson@company.com'
      },
      company: { name: 'Company Inc' },
      isAnonymous: false,
      isIncidentLog: false,
      photos: [],
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: '3',
      title: 'Sharp edge on machinery caused minor laceration',
      description: 'Sharp edge on machinery caused minor laceration.',
      injuryType: 'CUT_PUNCTURE' as const,
      severity: Severity.LOW,
      reportedAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      status: IncidentStatus.VALIDATED,
      estimatedSavings: 560,
      reporterName: 'Mike Davis',
      department: { name: 'Production' },
      bodyPart: 'Hand',
      location: 'Production Line',
      isSelfReport: true,
      isSupervisorReport: false,
      incidentDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
      reportedById: 'user3',
      companyId: 'company1',
      reportedBy: {
        firstName: 'Mike',
        lastName: 'Davis',
        email: 'mike.davis@company.com'
      },
      company: { name: 'Company Inc' },
      isAnonymous: false,
      isIncidentLog: false,
      photos: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        setIsLoading(true);
        const fetchedIncidents = await incidentService.getIncidents();
        setIncidents(fetchedIncidents);
      } catch (error) {
        console.error('Error fetching incidents:', error);
        showNotification('Failed to load incidents', 'error');
        setIncidents(emptyIncidents);
      } finally {
        setIsLoading(false);
      }
    };

    fetchIncidents();
  }, [showNotification]);

  const handleStatusChange = (incidentId: string, newStatus: IncidentStatus.VALIDATED | IncidentStatus.IN_REVIEW) => {
    showNotification(
      `Incident ${newStatus === IncidentStatus.VALIDATED ? 'validated' : 'flagged for review'}`,
      newStatus === IncidentStatus.VALIDATED ? 'success' : 'info'
    );
  };

  const handleDelete = async (incidentId: string) => {
    if (!confirm('Are you sure you want to delete this incident? This action cannot be undone.')) {
      return;
    }

    try {
      await incidentService.deleteIncident(incidentId);
      setIncidents(prevIncidents => prevIncidents.filter(incident => incident.id !== incidentId));
      showNotification('Incident deleted successfully', 'success');
    } catch (error) {
      console.error('Error deleting incident:', error);
      showNotification('Failed to delete incident', 'error');
    }
  };

  const handleIncidentClick = (incident: Incident) => {
    setSelectedIncident(incident);
    setShowIncidentModal(true);
  };

  const closeIncidentModal = () => {
    setShowIncidentModal(false);
    setSelectedIncident(null);
  };

  const getSeverityColor = (severity: Severity) => {
    switch (severity) {
      case Severity.LOW: return 'text-green-600 bg-green-50';
      case Severity.MEDIUM: return 'text-yellow-600 bg-yellow-50';
      case Severity.HIGH: return 'text-orange-600 bg-orange-50';
      case Severity.CRITICAL: return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusColor = (status: IncidentStatus) => {
    switch (status) {
      case IncidentStatus.REPORTED: return 'text-yellow-600 bg-yellow-50';
      case IncidentStatus.VALIDATED: return 'text-green-600 bg-green-50';
      case IncidentStatus.IN_REVIEW: return 'text-blue-600 bg-blue-50';
      case IncidentStatus.ESCALATED: return 'text-orange-600 bg-orange-50';
      case IncidentStatus.CLOSED: return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const formatInjuryType = (injuryType: string | null | undefined) => {
    // Handle null/undefined cases
    if (!injuryType) {
      return 'Unknown';
    }
    
    // Handle specific cases
    switch (injuryType) {
      case 'ERGONOMICS':
        return 'Ergonomic';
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
      case 'MISC':
        return 'Miscellaneous';
      default:
        // For other cases, capitalize first letter of each word
        return injuryType
          .split('_')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join(' ');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Header */}
      <div className="mb-12 text-center animate-slide-up">
        <h1 className="text-4xl md:text-5xl font-bold text-gradient mb-4">Incident Reports</h1>
        <p className="text-neutral-600 mt-2 text-xl font-medium">
          Review and validate incident reports from your team
        </p>
        <div className="mt-4 inline-flex items-center px-4 py-2 bg-success-100 text-success-700 rounded-full text-sm font-medium">
          <span className="mr-2">📋</span>
          Manage and track all reported incidents
        </div>
      </div>

      {/* Incidents Table */}
      <div className="space-y-8 animate-slide-up">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600">Loading incidents...</p>
          </div>
        ) : (
        <>
        <div className="bg-secondary-gradient p-8 rounded-2xl shadow-smooth-lg text-white">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">All Incidents</h2>
              <p className="text-white/80">Complete overview of all reported incidents</p>
            </div>
            <Link
              to="/"
              className="btn-primary px-6 py-3 rounded-xl font-medium flex items-center space-x-2 hover:scale-105 transition-transform duration-200"
            >
              <span className="text-xl">➕</span>
              <span>Add Incident</span>
            </Link>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/20">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-white">Incident Date</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-white">Affected Person</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-white">Description</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-white">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-white">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/20">
                {incidents.map((incident) => (
                  <tr 
                    key={incident.id} 
                    className="hover:bg-white/5 transition-colors duration-200 cursor-pointer"
                    onClick={() => handleIncidentClick(incident)}
                  >
                    <td className="px-6 py-4">
                      <span className="text-sm text-white/80">
                        {new Date(incident.incidentDate).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-white/80">
                        {(incident as any).affectedParty || 'Unknown'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-xs">
                        <p className="text-xs text-white/70 line-clamp-2">{incident.description}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(incident.status)}`}>
                        {incident.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2" onClick={(e) => e.stopPropagation()}>
                        {incident.status === IncidentStatus.REPORTED && (
                          <>
                            <button
                              onClick={() => handleStatusChange(incident.id, IncidentStatus.VALIDATED)}
                              className="btn-success px-3 py-1 text-xs font-medium rounded-lg"
                            >
                              ✅
                            </button>
                            <button
                              onClick={() => handleStatusChange(incident.id, IncidentStatus.IN_REVIEW)}
                              className="btn-warning px-3 py-1 text-xs font-medium rounded-lg"
                            >
                              ❓
                            </button>
                          </>
                        )}
                        {incident.status === IncidentStatus.VALIDATED && (
                          <span className="inline-flex items-center px-2 py-1 text-xs font-medium text-green-600 bg-green-50 rounded-full">
                            ✅ Validated
                          </span>
                        )}
                        {incident.status === IncidentStatus.IN_REVIEW && (
                          <span className="inline-flex items-center px-2 py-1 text-xs font-medium text-blue-600 bg-green-50 rounded-full">
                            ❓ In Review
                          </span>
                        )}
                        <Link
                          to={`/incidents/${incident.id}`}
                          className="btn-primary p-2 text-xs font-medium rounded-lg hover:scale-110 transition-transform duration-200"
                          title="View full details"
                          onClick={(e) => e.stopPropagation()}
                        >
                          👁️
                        </Link>
                        <button
                          onClick={() => handleDelete(incident.id)}
                          className="btn-danger p-2 text-xs font-medium rounded-lg hover:scale-110 transition-transform duration-200"
                          title="Delete incident"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        </>
        )}
      </div>

      {/* Incident Detail Modal */}
      {showIncidentModal && selectedIncident && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Incident Details</h2>
                  <p className="text-gray-600">Complete information about this incident</p>
                </div>
                <button
                  onClick={closeIncidentModal}
                  className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Basic Information</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Title</label>
                      <p className="text-gray-900">{selectedIncident.title || 'No title provided'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Description</label>
                      <p className="text-gray-900">{selectedIncident.description}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Status</label>
                      <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(selectedIncident.status)}`}>
                        {selectedIncident.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Severity</label>
                      <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${getSeverityColor(selectedIncident.severity)}`}>
                        {selectedIncident.severity}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Timeline</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Incident Date</label>
                      <p className="text-gray-900">{new Date(selectedIncident.incidentDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Reported At</label>
                      <p className="text-gray-900">{new Date(selectedIncident.reportedAt).toLocaleDateString()}</p>
                    </div>
                    {selectedIncident.validatedAt && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Validated At</label>
                        <p className="text-gray-900">{new Date(selectedIncident.validatedAt).toLocaleDateString()}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Additional Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Location & Type</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Location</label>
                      <p className="text-gray-900">{selectedIncident.location || 'Not specified'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Injury Type</label>
                      <p className="text-gray-900">{formatInjuryType((selectedIncident as any).injuryType) || 'Not specified'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Body Part</label>
                      <p className="text-gray-900">{selectedIncident.bodyPart || 'Not specified'}</p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Reporting Details</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Reporter</label>
                      <p className="text-gray-900">
                        {selectedIncident.isAnonymous ? 
                          (selectedIncident.reporterName || 'Anonymous') :
                          selectedIncident.reportedBy ? 
                            `${selectedIncident.reportedBy.firstName} ${selectedIncident.reportedBy.lastName}` : 
                            selectedIncident.reporterName || 'Unknown'
                        }
                      </p>
                    </div>
                    {!selectedIncident.isAnonymous && selectedIncident.reportedBy && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Reporter Email</label>
                        <p className="text-gray-900">{selectedIncident.reportedBy.email}</p>
                      </div>
                    )}
                    <div>
                      <label className="text-sm font-medium text-gray-500">Affected Party</label>
                      <p className="text-gray-900">{(selectedIncident as any).affectedParty || 'Unknown'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Anonymous Report</label>
                      <p className="text-gray-900">{selectedIncident.isAnonymous ? 'Yes' : 'No'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Incident Log</label>
                      <p className="text-gray-900">{selectedIncident.isIncidentLog ? 'Yes' : 'No'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Self Report</label>
                      <p className="text-gray-900">{(selectedIncident as any).isSelfReport ? 'Yes' : 'No'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Supervisor Report</label>
                      <p className="text-gray-900">{(selectedIncident as any).isSupervisorReport ? 'Yes' : 'No'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Triage Results */}
              {(selectedIncident as any).aiTriageResult && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">AI Triage Results</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-500">Risk Score</label>
                        <p className="text-gray-900">{(selectedIncident as any).aiTriageResult.riskScore || 'Not available'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Urgency</label>
                        <p className="text-gray-900">{(selectedIncident as any).aiTriageResult.urgency || 'Not available'}</p>
                      </div>
                    </div>
                    {(selectedIncident as any).aiTriageResult.recommendations && (
                      <div className="mt-4">
                        <label className="text-sm font-medium text-gray-500">Recommendations</label>
                        <ul className="list-disc list-inside text-gray-900 mt-2">
                          {(selectedIncident as any).aiTriageResult.recommendations.map((rec: string, index: number) => (
                            <li key={index}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Estimated Savings */}
              {selectedIncident.estimatedSavings && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Financial Impact</h3>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="flex items-center">
                      <span className="text-2xl mr-3">💰</span>
                      <div>
                        <label className="text-sm font-medium text-green-700">Estimated Savings</label>
                        <p className="text-2xl font-bold text-green-800">${selectedIncident.estimatedSavings.toLocaleString()}</p>
                        <p className="text-sm text-green-600">From early reporting and prevention</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                {selectedIncident.status === IncidentStatus.REPORTED && (
                  <>
                    <button
                      onClick={() => {
                        handleStatusChange(selectedIncident.id, IncidentStatus.VALIDATED);
                        closeIncidentModal();
                      }}
                      className="btn-success px-6 py-3 rounded-xl font-medium"
                    >
                      ✅ Validate Incident
                    </button>
                    <button
                      onClick={() => {
                        handleStatusChange(selectedIncident.id, IncidentStatus.IN_REVIEW);
                        closeIncidentModal();
                      }}
                      className="btn-warning px-6 py-3 rounded-xl font-medium"
                    >
                      ❓ Flag for Review
                    </button>
                  </>
                )}
                <button
                  onClick={closeIncidentModal}
                  className="btn-secondary px-6 py-3 rounded-xl font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IncidentsView; 