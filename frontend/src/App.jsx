import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/Common/ProtectedRoute';
import Navbar from './components/Common/Navbar';
import LoadingSpinner from './components/Common/LoadingSpinner';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import RecruiterDashboard from './pages/RecruiterDashboard';
import ProfileSetup from './pages/ProfileSetup';
import PostInternship from './pages/PostInternship';
import MyInternships from './pages/MyInternships';
import MatchedInternships from './pages/MatchedInternships';
import MatchedStudents from './pages/MatchedStudents';

const Layout = ({ children }) => (
  <>
    <Navbar />
    <main className="min-h-[calc(100vh-4rem)]">{children}</main>
  </>
);

const App = () => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <Routes>
      {/* Public routes */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to={user?.role === 'student' ? '/student/dashboard' : '/recruiter/dashboard'} replace />
          ) : (
            <Login />
          )
        }
      />
      <Route
        path="/register"
        element={
          isAuthenticated ? (
            <Navigate to={user?.role === 'student' ? '/student/dashboard' : '/recruiter/dashboard'} replace />
          ) : (
            <Register />
          )
        }
      />

      {/* Student-only routes */}
      <Route element={<ProtectedRoute allowedRole="student" />}>
        <Route
          path="/student/dashboard"
          element={<Layout><StudentDashboard /></Layout>}
        />
        <Route
          path="/student/profile"
          element={<Layout><ProfileSetup /></Layout>}
        />
        <Route
          path="/student/matches"
          element={<Layout><MatchedInternships /></Layout>}
        />
      </Route>

      {/* Recruiter-only routes */}
      <Route element={<ProtectedRoute allowedRole="recruiter" />}>
        <Route
          path="/recruiter/dashboard"
          element={<Layout><RecruiterDashboard /></Layout>}
        />
        <Route
          path="/recruiter/post-internship"
          element={<Layout><PostInternship /></Layout>}
        />
        <Route
          path="/recruiter/internships"
          element={<Layout><MyInternships /></Layout>}
        />
        <Route
          path="/recruiter/internships/:id/matches"
          element={<Layout><MatchedStudents /></Layout>}
        />
      </Route>

      {/* Default redirect */}
      <Route
        path="/"
        element={
          isAuthenticated
            ? <Navigate to={user?.role === 'student' ? '/student/dashboard' : '/recruiter/dashboard'} replace />
            : <Navigate to="/login" replace />
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
