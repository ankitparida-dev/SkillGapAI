import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';

// Layout
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Pages
import Home from './pages/Home';
import ResumeAnalysis from './pages/ResumeAnalysis';
import RoleExplorer from './pages/RoleExplorer';
import LearningRoadmap from './pages/LearningRoadmap';
import SavedPlans from './pages/SavedPlans';
import Results from './pages/Results';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Profile from './pages/Profile';
import ApplicationTracker from './pages/ApplicationTracker';
import AdminDashboard from './pages/AdminDashboard'; // 🚨 NEW: Admin Dashboard

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="*"
        element={
          <ProtectedRoute>
            <div className="flex h-screen bg-slate-50 dark:bg-slate-950 font-sans">
              
              <div className="hidden lg:flex shrink-0">
                <Sidebar />
              </div>

              {sidebarOpen && (
                <div
                  onClick={() => setSidebarOpen(false)}
                  className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
                  aria-hidden="true"
                />
              )}
              <div
                className={`fixed top-0 left-0 z-50 h-full transform transition-transform duration-300 ease-in-out lg:hidden ${
                  sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
              >
                <Sidebar onClose={() => setSidebarOpen(false)} />
              </div>

              <main className="flex-1 flex flex-col overflow-hidden">
                <Navbar onMenuClick={() => setSidebarOpen(true)} />

                <div className="flex-1 overflow-auto flex flex-col">
                  <div className="flex-1 p-4 sm:p-6 lg:p-8">
                    <div className="max-w-7xl mx-auto">
                      <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/resume-analysis" element={<ResumeAnalysis />} />
                        <Route path="/role-explorer" element={<RoleExplorer />} />
                        <Route path="/roadmap" element={<LearningRoadmap />} />
                        <Route path="/saved" element={<SavedPlans />} />
                        <Route path="/results" element={<Results />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/applications" element={<ApplicationTracker />} />
                        <Route
                          path="/admin"
                          element={
                            <ProtectedRoute allowedRoles={['admin']}>
                              <AdminDashboard />
                            </ProtectedRoute>
                          }
                        />
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </div>
                  </div>
                  <Footer />
                </div>
              </main>
            </div>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}