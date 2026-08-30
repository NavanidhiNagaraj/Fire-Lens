import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SystemStatusProvider } from './context/SystemStatusContext';
import { AppLayout } from './components/layout/AppLayout';

// Pages
import { CommandCenterPage } from './pages/CommandCenterPage';
import { LiveDetectionsPage } from './pages/LiveDetectionsPage';
import { IncidentsPage } from './pages/IncidentsPage';
import { IncidentDetailPage } from './pages/IncidentDetailPage';
import { ResponseOperationsPage } from './pages/ResponseOperationsPage';
import { AlertCenterPage } from './pages/AlertCenterPage';
import { FieldReportsPage } from './pages/FieldReportsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SystemStatusProvider>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Main Application Shell */}
            <Route element={<AppLayout />}>
              <Route path="/" element={<CommandCenterPage />} />
              <Route path="/dashboard" element={<CommandCenterPage />} />
              <Route path="/detections" element={<LiveDetectionsPage />} />
              <Route path="/incidents" element={<IncidentsPage />} />
              <Route path="/incidents/:id" element={<IncidentDetailPage />} />
              <Route path="/response" element={<ResponseOperationsPage />} />
              <Route path="/alerts" element={<AlertCenterPage />} />
              <Route path="/reports" element={<FieldReportsPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
            </Route>

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </SystemStatusProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
