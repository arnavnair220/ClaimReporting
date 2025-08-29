import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { NotificationProvider } from './contexts/NotificationContext';
import { AuthProvider } from './contexts/AuthContext';
import ReportIncident from './pages/ReportIncident';
import Login from './pages/Login';
import IncidentsView from './pages/IncidentsView';
import IncidentDetails from './pages/IncidentDetails';
import Dashboard from './pages/Dashboard';

import Navigation from './components/layout/Navigation';
import NotificationToast from './components/common/NotificationToast';
import DesktopOnlyRoute from './components/common/DesktopOnlyRoute';
import ProtectedRoute from './components/auth/ProtectedRoute';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <div className="min-h-screen bg-pale relative overflow-hidden">
            {/* Modern Background Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary-100/40 via-transparent to-transparent"></div>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-success-100/30 via-transparent to-transparent"></div>
            
            {/* Animated Background Elements */}
            <div className="absolute top-20 left-10 w-32 h-32 bg-primary-200/20 rounded-full blur-xl animate-pulse-soft"></div>
            <div className="absolute bottom-20 right-10 w-40 h-40 bg-success-200/20 rounded-full blur-xl animate-float"></div>
            <div className="absolute top-1/2 left-1/3 w-24 h-24 bg-warning-200/20 rounded-full blur-xl animate-bounce-subtle"></div>
            
            <div className="relative z-10">
              <Navigation />
              <main className="animate-fade-in">
                <Routes>
                  {/* Claim Reporting - accessible on all devices */}
                  <Route path="/" element={<ReportIncident />} />
                  
                  {/* Login - accessible on all devices */}
                  <Route path="/login" element={<Login />} />
                  
                  {/* Dashboard - desktop only, authenticated users only */}
                  <Route 
                    path="/dashboard" 
                    element={
                      <DesktopOnlyRoute>
                        <ProtectedRoute requiredRole={['SUPERVISOR']}>
                          <Dashboard />
                        </ProtectedRoute>
                      </DesktopOnlyRoute>
                    } 
                  />
                  
                  {/* Incidents View - desktop only, authenticated users only */}
                  <Route 
                    path="/incidents" 
                    element={
                      <DesktopOnlyRoute>
                        <ProtectedRoute requiredRole={['SUPERVISOR']}>
                          <IncidentsView />
                        </ProtectedRoute>
                      </DesktopOnlyRoute>
                    } 
                  />
                  
                  {/* Incident Details - desktop only, authenticated users only */}
                  <Route 
                    path="/incidents/:id" 
                    element={
                      <DesktopOnlyRoute>
                        <ProtectedRoute requiredRole={['SUPERVISOR']}>
                          <IncidentDetails />
                        </ProtectedRoute>
                      </DesktopOnlyRoute>
                    } 
                  />
                  

                </Routes>
              </main>
              <NotificationToast />
            </div>
          </div>
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
