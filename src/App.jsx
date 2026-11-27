import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import StudentDashboard from './pages/StudentDashboard';
import Dashboard from './pages/Dashboard';
import QuestionPractice from './pages/QuestionPractice';
import FinalResult from './pages/FinalResult';
import TestHistory from './pages/TestHistory';
import TestDetail from './pages/TestDetail';
import PerformanceDashboard from './pages/PerformanceDashboard';
import ContestsList from './pages/ContestsList';
import ContestDetail from './pages/ContestDetail';
import ContestWorkspace from './pages/ContestWorkspace';
import ContestResult from './pages/ContestResult';
import ContestLeaderboard from './pages/ContestLeaderboard';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminContestsDashboard from './pages/AdminContestsDashboard';
import AdminRoute from './components/AdminRoute';
import ProtectedRoute from './components/ProtectedRoute';
import { PracticeProvider } from './context/PracticeContext';
import { AuthProvider } from './context/AuthContext';
import './redesign.css';
import './index.css';

function App() {
  return (
    <AuthProvider>
      <PracticeProvider>
        <div className="app-container">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/admin/login" element={<Navigate to="/login" replace />} />

            {/* Protected Student Routes — require login */}
            <Route path="/dashboard" element={<ProtectedRoute><StudentDashboard /></ProtectedRoute>} />
            <Route path="/subjects" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/practice/:subjectId" element={<ProtectedRoute><QuestionPractice /></ProtectedRoute>} />
            <Route path="/results" element={<ProtectedRoute><FinalResult /></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><TestHistory /></ProtectedRoute>} />
            <Route path="/history/:id" element={<ProtectedRoute><TestDetail /></ProtectedRoute>} />
            <Route path="/performance" element={<ProtectedRoute><PerformanceDashboard /></ProtectedRoute>} />

            {/* Protected Contest Routes — require login */}
            <Route path="/contests" element={<ProtectedRoute><ContestsList /></ProtectedRoute>} />
            <Route path="/contests/:id" element={<ProtectedRoute><ContestDetail /></ProtectedRoute>} />
            <Route path="/contests/:id/workspace" element={<ProtectedRoute><ContestWorkspace /></ProtectedRoute>} />
            <Route path="/contests/:id/result" element={<ProtectedRoute><ContestResult /></ProtectedRoute>} />
            <Route path="/contests/:id/leaderboard" element={<ProtectedRoute><ContestLeaderboard /></ProtectedRoute>} />

            {/* Admin Routes */}
            <Route
              path="/admin/contests"
              element={
                <AdminRoute>
                  <AdminContestsDashboard />
                </AdminRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </PracticeProvider>
    </AuthProvider>
  );
}

export default App;
