import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import { AdminRoute, ProtectedRoute } from './components/ProtectedRoute.jsx';

import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import BrowsePackagesPage from './pages/BrowsePackagesPage.jsx';
import PackageDetailPage from './pages/PackageDetailPage.jsx';
import PreferencesPage from './pages/PreferencesPage.jsx';
import RecommendationsPage from './pages/RecommendationsPage.jsx';
import ItinerariesPage from './pages/ItinerariesPage.jsx';
import BookPackagePage from './pages/BookPackagePage.jsx';
import MyBookingsPage from './pages/MyBookingsPage.jsx';
import AdminPage from './pages/AdminPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/packages" element={<BrowsePackagesPage />} />
              <Route path="/packages/:id" element={<PackageDetailPage />} />

              <Route
                path="/preferences"
                element={
                  <ProtectedRoute>
                    <PreferencesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/recommendations"
                element={
                  <ProtectedRoute>
                    <RecommendationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/itineraries"
                element={
                  <ProtectedRoute>
                    <ItinerariesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/book/:packageId"
                element={
                  <ProtectedRoute>
                    <BookPackagePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bookings"
                element={
                  <ProtectedRoute>
                    <MyBookingsPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminPage />
                  </AdminRoute>
                }
              />
            </Route>
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
