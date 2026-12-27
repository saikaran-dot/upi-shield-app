import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import HybridLayout from './components/HybridLayout';

import LandingPage from './pages/LandingPage';
import { LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage } from './pages/AuthPages';
import DashboardPage from './pages/DashboardPage';
import ScamDetectorPage from './pages/ScamDetectorPage';
import SimulationLabPage from './pages/SimulationLabPage';
import QuizPage from './pages/QuizPage';
import LearningHubPage from './pages/LearningHubPage';
import FraudReportPage from './pages/FraudReportPage';
import EmergencyPage from './pages/EmergencyPage';
import QrSafetyPage from './pages/QrSafetyPage';
import AlertsPage from './pages/AlertsPage';
import ChatbotPage from './pages/ChatbotPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public pages */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Accessible to both guests and signed-in users (critical for emergencies & public awareness) */}
          <Route element={<HybridLayout />}>
            <Route path="/emergency" element={<EmergencyPage />} />
            <Route path="/alerts" element={<AlertsPage />} />
          </Route>

          {/* Protected Application Shell */}
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/detector" element={<ScamDetectorPage />} />
            <Route path="/simulations" element={<SimulationLabPage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/learning" element={<LearningHubPage />} />
            <Route path="/report" element={<FraudReportPage />} />
            <Route path="/qr-safety" element={<QrSafetyPage />} />
            <Route path="/chatbot" element={<ChatbotPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminPage />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
