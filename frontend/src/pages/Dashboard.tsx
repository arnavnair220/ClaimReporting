import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { DashboardStats, Role, Incident, IncidentStatus, Severity } from '../types';
import { incidentService } from '../services/incidentService';
import { useNotification } from '../contexts/NotificationContext';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'highlights'>('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Query state
  const [queryFilters, setQueryFilters] = useState({
    status: 'All Statuses',
    injuryType: 'All Types',
    reporter: 'All Reporters',
    severity: 'All Severities'
  });
  const [queryResults, setQueryResults] = useState<Incident[]>([]);
  const [isQuerying, setIsQuerying] = useState(false);
  const [hasQueried, setHasQueried] = useState(false);

  useEffect(() => {
    // Mock data for demo purposes
    setTimeout(() => {
      setStats({
        user: {
          totalReports: 12,
          totalCredits: 450,
          avgReportTime: 2.5,
          rank: 3
        },
        team: user?.role === Role.SUPERVISOR ? {
          totalReports: 45,
          timelyReportRate: 78,
          totalCredits: 2100,
          topReporters: [
            { id: '1', name: 'John Doe', credits: 580 },
            { id: '2', name: 'Jane Smith', credits: 450 },
            { id: '3', name: 'Mike Johnson', credits: 420 }
          ]
        } : undefined
      });
      setLoading(false);
    }, 1000);
  }, [user]);

  const handleRunQuery = async () => {
    try {
      setIsQuerying(true);
      setHasQueried(true);
      
      // Fetch all incidents first
      const allIncidents = await incidentService.getIncidents();
      
      // Apply filters
      let filteredIncidents = allIncidents;
      
      if (queryFilters.status !== 'All Statuses') {
        filteredIncidents = filteredIncidents.filter(incident => 
          incident.status === queryFilters.status.toUpperCase()
        );
      }
      
      if (queryFilters.injuryType !== 'All Types') {
        filteredIncidents = filteredIncidents.filter(incident => 
          incident.injuryType === queryFilters.injuryType
        );
      }
      
      if (queryFilters.severity !== 'All Severities') {
        filteredIncidents = filteredIncidents.filter(incident => 
          incident.severity === queryFilters.severity.toUpperCase()
        );
      }
      
      if (queryFilters.reporter !== 'All Reporters') {
        if (queryFilters.reporter === 'Self Reports') {
          filteredIncidents = filteredIncidents.filter(incident => incident.isSelfReport);
        } else if (queryFilters.reporter === 'Supervisor Reports') {
          filteredIncidents = filteredIncidents.filter(incident => incident.isSupervisorReport);
        } else if (queryFilters.reporter === 'Anonymous') {
          filteredIncidents = filteredIncidents.filter(incident => incident.isAnonymous);
        }
      }
      
      setQueryResults(filteredIncidents);
      showNotification(`Query completed! Found ${filteredIncidents.length} incidents.`, 'success');
    } catch (error) {
      console.error('Error running query:', error);
      showNotification('Failed to run query. Please try again.', 'error');
      setQueryResults([]);
    } finally {
      setIsQuerying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Header */}
      <div className="mb-12 text-center animate-slide-up">
        <h1 className="text-4xl md:text-5xl font-bold text-gradient mb-4">Safety Analytics Dashboard</h1>
        <p className="text-neutral-600 mt-2 text-xl font-medium">
          Analyze incidents and track safety performance
        </p>
        <div className="mt-4 inline-flex items-center px-4 py-2 bg-success-100 text-success-700 rounded-full text-sm font-medium">
          <span className="mr-2">📊</span>
          Query, filter, and aggregate incident data
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-8 text-center animate-slide-up">
        <div className="inline-flex bg-white/10 p-2 rounded-2xl">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
              activeTab === 'dashboard'
                ? 'bg-primary-gradient text-white shadow-smooth'
                : 'text-gray-600 hover:text-primary-600 hover:bg-white/50'
            }`}
          >
            📊 Dashboard
          </button>
          <button
            onClick={() => setActiveTab('highlights')}
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
              activeTab === 'highlights'
                ? 'bg-primary-gradient text-white shadow-smooth'
                : 'text-gray-600 hover:text-primary-600 hover:bg-white/50'
            }`}
          >
            ⭐ Highlights
          </button>
        </div>
      </div>

      {/* Dashboard Tab - Querying System */}
      {activeTab === 'dashboard' && (
        <div className="space-y-8 animate-slide-up">
          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Link
              to="/"
              className="card-hover group bg-primary-gradient text-white p-6 relative overflow-hidden"
            >
              <div className="relative z-10">
                <div className="flex items-center mb-3">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mr-3">
                    <span className="text-xl">⚡</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Quick Report</h3>
                    <p className="text-white/80 text-sm">Report incident</p>
                  </div>
                </div>
              </div>
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-12 translate-x-12"></div>
            </Link>
            
            <div className="card-hover bg-success-gradient text-white p-6 relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center mb-3">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mr-3">
                    <span className="text-xl">📋</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">View Incidents</h3>
                    <p className="text-white/80 text-sm">Manage reports</p>
                  </div>
                </div>
              </div>
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-12 translate-x-12"></div>
            </div>

            <div className="card-hover bg-warning-gradient text-white p-6 relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center mb-3">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mr-3">
                    <span className="text-xl">📊</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Export Data</h3>
                    <p className="text-white/80 text-sm">Download reports</p>
                  </div>
                </div>
              </div>
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-12 translate-x-12"></div>
            </div>

            <div className="card-hover bg-info-gradient text-white p-6 relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center mb-3">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mr-3">
                    <span className="text-xl">🎯</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Set Alerts</h3>
                    <p className="text-white/80 text-sm">Configure notifications</p>
                  </div>
                </div>
              </div>
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-12 translate-x-12"></div>
            </div>
          </div>

          {/* Query Builder */}
          <div className="bg-secondary-gradient p-8 rounded-2xl shadow-smooth-lg text-white">
            <h2 className="text-2xl font-bold text-white mb-6">🔍 Incident Query Builder</h2>
            <p className="text-white/80 mb-6">Filter and aggregate incidents by various criteria</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">Date Range</label>
                <select className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white">
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                  <option>Last 3 months</option>
                  <option>Last year</option>
                  <option>Custom range</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">Department</label>
                <select className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white">
                  <option>All Departments</option>
                  <option>Warehouse</option>
                  <option>Production</option>
                  <option>IT</option>
                  <option>Facilities</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">Status</label>
                <select 
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                  value={queryFilters.status}
                  onChange={(e) => setQueryFilters(prev => ({ ...prev, status: e.target.value }))}
                >
                  <option>All Statuses</option>
                  <option>Reported</option>
                  <option>In Review</option>
                  <option>Validated</option>
                  <option>Escalated</option>
                  <option>Closed</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">Injury Type</label>
                <select 
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                  value={queryFilters.injuryType}
                  onChange={(e) => setQueryFilters(prev => ({ ...prev, injuryType: e.target.value }))}
                >
                  <option value="All Types">All Types</option>
                  <option value="ERGONOMICS">Ergonomics</option>
                  <option value="STRUCK_BY">Struck By</option>
                  <option value="SLIP_TRIP_FALL">Slip/Trip/Fall</option>
                  <option value="CAUGHT_IN">Caught In</option>
                  <option value="CUT_PUNCTURE">Cut/Puncture</option>
                  <option value="MOTOR_VEHICLE">Motor Vehicle</option>
                  <option value="MISC">Miscellaneous</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">Reporter</label>
                <select 
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                  value={queryFilters.reporter}
                  onChange={(e) => setQueryFilters(prev => ({ ...prev, reporter: e.target.value }))}
                >
                  <option>All Reporters</option>
                  <option>Self Reports</option>
                  <option>Supervisor Reports</option>
                  <option>Anonymous</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">Severity</label>
                <select 
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                  value={queryFilters.severity}
                  onChange={(e) => setQueryFilters(prev => ({ ...prev, severity: e.target.value }))}
                >
                  <option>All Severities</option>
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Critical</option>
                </select>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <div className="flex gap-3">
                <button 
                  onClick={handleRunQuery}
                  disabled={isQuerying}
                  className="btn-primary px-6 py-3 rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isQuerying ? '⏳ Querying...' : '🔍 Run Query'}
                </button>
                <button 
                  onClick={() => {
                    setQueryFilters({
                      status: 'All Statuses',
                      injuryType: 'All Types',
                      reporter: 'All Reporters',
                      severity: 'All Severities'
                    });
                    setQueryResults([]);
                    setHasQueried(false);
                  }}
                  className="px-4 py-3 bg-gray-600 text-white rounded-xl font-medium hover:bg-gray-700 transition-colors"
                >
                  🔄 Reset
                </button>
              </div>
              <button 
                className="btn-secondary px-6 py-3 rounded-xl font-medium"
                disabled={queryResults.length === 0}
              >
                📊 Export Results
              </button>
            </div>
          </div>

          {/* Results Preview */}
          <div className="bg-white/5 p-8 rounded-2xl border border-white/10">
            <h3 className="text-xl font-semibold text-white mb-4">Query Results Preview</h3>
            
            {!hasQueried ? (
              <>
                <p className="text-white/70 mb-6">Run a query above to see results here</p>
                <div className="text-center py-12">
                  <span className="text-6xl mb-4 block">🔍</span>
                  <p className="text-white/60">Select your criteria and run a query to analyze incident data</p>
                </div>
              </>
            ) : queryResults.length === 0 ? (
              <div className="text-center py-12">
                <span className="text-6xl mb-4 block">📭</span>
                <p className="text-white/60">No incidents found matching your criteria</p>
                <p className="text-white/40 text-sm mt-2">Try adjusting your filters and run the query again</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <p className="text-white/70">Found {queryResults.length} incidents</p>
                  <div className="text-sm text-white/50">
                    {isQuerying ? 'Updating...' : 'Last updated: ' + new Date().toLocaleTimeString()}
                  </div>
                </div>
                
                <div className="max-h-96 overflow-y-auto space-y-3">
                  {queryResults.map((incident) => (
                    <div key={incident.id} className="bg-white/5 p-4 rounded-lg border border-white/10">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-medium text-white mb-1">{incident.title}</h4>
                          <p className="text-sm text-white/70 mb-2">{incident.description}</p>
                          <div className="flex items-center gap-4 text-xs text-white/50">
                            <span>📍 {incident.location || 'Unknown'}</span>
                            <span>📅 {new Date(incident.incidentDate).toLocaleDateString()}</span>
                            <span>⚠️ {incident.severity}</span>
                            <span>🏷️ {incident.status}</span>
                          </div>
                        </div>
                        <div className="text-right text-xs text-white/50">
                          <div>Reported: {new Date(incident.reportedAt).toLocaleDateString()}</div>
                          {incident.reporterName && (
                            <div>By: {incident.reporterName}</div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Aggregation Options */}
          <div className="bg-secondary-gradient p-8 rounded-2xl shadow-smooth-lg text-white">
            <h3 className="text-xl font-semibold text-white mb-6">📈 Aggregation Options</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white/5 p-6 rounded-xl border border-white/10">
                <h4 className="font-semibold text-white mb-4">Time-based Analysis</h4>
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-3" />
                    <span className="text-white/80">Daily trends</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-3" />
                    <span className="text-white/80">Weekly patterns</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-3" />
                    <span className="text-white/80">Monthly comparisons</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-3" />
                    <span className="text-white/80">Year-over-year growth</span>
                  </label>
                </div>
              </div>
              
              <div className="bg-white/5 p-6 rounded-xl border border-white/10">
                <h4 className="font-semibold text-white mb-4">Grouping Options</h4>
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-3" />
                    <span className="text-white/80">By department</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-3" />
                    <span className="text-white/80">By location</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-3" />
                    <span className="text-white/80">By injury type</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-3" />
                    <span className="text-white/80">By reporter</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Highlights Tab - Notable Numbers */}
      {activeTab === 'highlights' && (
        <div className="space-y-8 animate-slide-up">
          {/* Personal Achievements */}
          <div className="bg-secondary-gradient p-8 rounded-2xl shadow-smooth-lg text-white">
            <h2 className="text-2xl font-bold text-white mb-6">🏆 Your Achievements</h2>
            <p className="text-white/80 mb-6">Celebrating your safety contributions</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white/5 p-6 rounded-xl border border-white/10 text-center">
                <div className="text-4xl font-bold text-green-400 mb-2">{stats?.user.totalReports}</div>
                <p className="text-white/80 text-sm">Safety Reports</p>
                <p className="text-green-300 text-xs mt-1">Proactive safety culture!</p>
              </div>
              
              <div className="bg-white/5 p-6 rounded-xl border border-white/10 text-center">
                <div className="text-4xl font-bold text-blue-400 mb-2">{stats?.user.totalCredits}</div>
                <p className="text-white/80 text-sm">Credits Earned</p>
                <p className="text-blue-300 text-xs mt-1">Safety excellence rewarded!</p>
              </div>
              
              <div className="bg-white/5 p-6 rounded-xl border border-white/10 text-center">
                <div className="text-4xl font-bold text-green-400 mb-2">{stats?.user.avgReportTime}h</div>
                <p className="text-white/80 text-sm">Avg Report Time</p>
                <p className="text-green-300 text-xs mt-1">Quick response saves lives!</p>
              </div>
              
              <div className="bg-white/5 p-6 rounded-xl border border-white/10 text-center">
                <div className="text-4xl font-bold text-purple-400 mb-2">#{stats?.user.rank}</div>
                <p className="text-white/80 text-sm">Department Rank</p>
                <p className="text-purple-300 text-xs mt-1">Safety leader!</p>
              </div>
            </div>
          </div>

          {/* Estimated Savings */}
          <div className="bg-green-gradient p-8 rounded-2xl shadow-smooth-lg text-white">
            <h2 className="text-2xl font-bold text-white mb-6">💰 Financial Impact</h2>
            <p className="text-white/80 mb-6">Your early reporting prevents complications and saves money and health</p>
            
            <div className="text-center mb-6">
              <div className="text-6xl font-bold text-white mb-2">$2,450</div>
              <p className="text-xl text-white/90">Estimated savings from your reports</p>
              <p className="text-white/70 text-sm mt-2">Based on industry claim benchmarks</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white/10 p-4 rounded-xl text-center">
                <div className="text-2xl font-bold text-green-300 mb-1">$720</div>
                <p className="text-white/80 text-sm">Slip & Fall Prevention</p>
                <p className="text-green-200 text-xs">Early warning system</p>
              </div>
              <div className="bg-white/10 p-4 rounded-xl text-center">
                <div className="text-2xl font-bold text-green-300 mb-1">$1,180</div>
                <p className="text-white/80 text-sm">Ergonomic Improvements</p>
                <p className="text-green-200 text-xs">Preventive measures</p>
              </div>
              <div className="bg-white/10 p-4 rounded-xl text-center">
                <div className="text-2xl font-bold text-green-300 mb-1">$550</div>
                <p className="text-white/80 text-sm">Safety Training</p>
                <p className="text-green-200 text-xs">Knowledge is power</p>
              </div>
            </div>
          </div>

          {/* Team Performance (if supervisor) */}
          {user?.role === Role.SUPERVISOR && stats?.team && (
            <div className="bg-secondary-gradient p-8 rounded-2xl shadow-smooth-lg text-white">
              <h2 className="text-2xl font-bold text-white mb-6">👥 Team Performance</h2>
              <p className="text-white/80 mb-6">Your team's safety achievements</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-white/5 p-6 rounded-xl border border-white/10 text-center">
                  <div className="text-4xl font-bold text-green-400 mb-2">{stats.team.totalReports}</div>
                  <p className="text-white/80 text-sm">Safety Reports</p>
                  <p className="text-green-400 text-xs mt-1">Proactive team culture</p>
                </div>
                
                <div className="bg-white/5 p-6 rounded-xl border border-white/10 text-center">
                  <div className="text-4xl font-bold text-success-300 mb-2">{stats.team.timelyReportRate}%</div>
                  <p className="text-white/80 text-sm">Timely Reports</p>
                  <p className="text-success-300 text-xs mt-1">Quick response team</p>
                </div>
                
                <div className="bg-white/5 p-6 rounded-xl border border-white/10 text-center">
                  <div className="text-4xl font-bold text-blue-400 mb-2">{stats.team.totalCredits}</div>
                  <p className="text-white/80 text-sm">Team Credits</p>
                  <p className="text-blue-400 text-xs mt-1">Safety excellence</p>
                </div>
              </div>
              
              <div className="bg-white/5 p-6 rounded-xl border border-white/10">
                <h4 className="font-semibold text-white mb-4">🏆 Safety Champions This Month</h4>
                <div className="space-y-3">
                  {stats.team.topReporters.map((reporter, index) => (
                    <div key={reporter.id} className="flex justify-between items-center">
                      <div className="flex items-center">
                        <span className="text-2xl mr-3">
                          {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                        </span>
                        <span className="text-white/90">{reporter.name}</span>
                      </div>
                      <span className="text-primary-300 font-semibold">{reporter.credits} credits</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}



          {/* Safety Milestones */}
          <div className="bg-secondary-gradient p-8 rounded-2xl shadow-smooth-lg text-white">
            <h2 className="text-2xl font-bold text-white mb-6">🎯 Safety Milestones</h2>
            <p className="text-white/80 mb-6">Key achievements and upcoming goals</p>
            
            <div className="space-y-4">
              <div className="flex items-center p-4 bg-white/5 rounded-lg">
                <span className="text-2xl mr-4">✅</span>
                <div className="flex-1">
                  <h4 className="font-semibold text-white">100 Days Without Major Incidents</h4>
                  <p className="text-white/70 text-sm">Achieved on March 15, 2024</p>
                  <p className="text-green-300 text-xs mt-1">Prevention is working!</p>
                </div>
              </div>
              
              <div className="flex items-center p-4 bg-white/5 rounded-lg">
                <span className="text-2xl mr-4">🎯</span>
                <div className="flex-1">
                  <h4 className="font-semibold text-white">Target: 90% Timely Report Rate</h4>
                  <p className="text-white/70 text-sm">Currently at 78% - 12% to go!</p>
                  <p className="text-blue-300 text-xs mt-1">Quick reporting saves lives</p>
                </div>
              </div>
              
              <div className="flex items-center p-4 bg-white/5 rounded-lg">
                <span className="text-2xl mr-4">🚀</span>
                <div className="flex-1">
                  <h4 className="font-semibold text-white">New Safety Training Program</h4>
                  <p className="text-white/70 text-sm">Launching next month for all employees</p>
                  <p className="text-purple-300 text-xs mt-1">Knowledge prevents incidents</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;