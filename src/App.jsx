import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { AuthProvider, useAuth } from './services/AuthContext';
import { ProductProvider } from './services/ProductContext';
import { UserProvider } from './services/UserContext';
import Home from './pages/Home';
import Marketplace from './pages/Marketplace';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Cuaca from './pages/Cuaca';
import Edukasi from './pages/Edukasi';
import Profil from './pages/Profil';
import JualPanen from './pages/JualPanen';
import AdminDashboard from './pages/AdminDashboard';
import './App.css';

const ProtectedRoute = ({ children, role }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const userRole = (user.role || 'petani').toLowerCase();

  if (role && userRole !== role.toLowerCase()) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/marketplace" element={<Marketplace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/cuaca" element={<Cuaca />} />
      <Route path="/edukasi" element={<Edukasi />} />
      <Route
        path="/profil"
        element={
          <ProtectedRoute>
            <Profil />
          </ProtectedRoute>
        }
      />
      <Route
        path="/jual-panen"
        element={
          <ProtectedRoute role="petani">
            <JualPanen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/petani/produk"
        element={
          <ProtectedRoute role="petani">
            <JualPanen />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/petani"
        element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/add-farmer"
        element={
          <ProtectedRoute role="admin">
            <Signup />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ProductProvider>
        <UserProvider>
          <BrowserRouter>
            <Navbar />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <AppRoutes />
            </div>
            <Footer />
          </BrowserRouter>
        </UserProvider>
      </ProductProvider>
    </AuthProvider>
  );
}