import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage                 from './pages/LoginPage';
import DashboardPage             from './pages/DashboardPage';
import ColaboradoresPage         from './pages/ColaboradoresPage';
import ColaboradorDetailPage     from './pages/ColaboradorDetailPage';
import ColaboradorDocumentosPage from './pages/ColaboradorDocumentosPage';
import DocumentosPage            from './pages/DocumentosPage';
import UsuariosPage              from './pages/UsuariosPage';
import ReportesPage              from './pages/ReportesPage';
import AreasPage                 from './pages/AreasPage';
import PuestosPage               from './pages/PuestosPage';
import Layout                    from './components/Layout';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const token = localStorage.getItem('siglu_token');

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <i className="fas fa-circle-notch fa-spin" style={{ fontSize: '32px', color: '#185FA5' }}></i>
      </div>
    );
  }

  return (user || token) ? children : <Navigate to="/login" />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index                                    element={<DashboardPage />} />

        {/* Colaboradores — /nuevo ANTES de /:id */}
        <Route path="colaboradores"                     element={<ColaboradoresPage />} />
        <Route path="colaboradores/nuevo"               element={<ColaboradorDetailPage />} />
        <Route path="colaboradores/:id"                 element={<ColaboradorDetailPage />} />
        <Route path="colaboradores/:id/documentos"      element={<ColaboradorDocumentosPage />} />

        {/* Resto de páginas */}
        <Route path="documentos"                        element={<DocumentosPage />} />
        <Route path="usuarios"                          element={<UsuariosPage />} />
        <Route path="reportes"                          element={<ReportesPage />} />
        <Route path="admin/areas"                       element={<AreasPage />} />
        <Route path="admin/puestos"                     element={<PuestosPage />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;