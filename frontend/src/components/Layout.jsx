import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = () => {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const [configOpen, setConfigOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: '260px',
        backgroundColor: '#1e293b',
        color: 'white',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between'
      }}>
        <div>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <img src="/assets/img/logo_diredsaa.webp" alt="Logo" style={{ width: '80px', borderRadius: '50%' }} />
            <h3 style={{ marginTop: '10px', fontSize: '14px' }}>DIRESA Alto Amazonas</h3>
          </div>
          
          <nav>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {/* Menú principal */}
              <li style={{ marginBottom: '8px' }}>
                <button onClick={() => navigate('/')} style={{ ...navButtonStyle, ...(window.location.pathname === '/' ? navButtonActive : {}) }}>
                  <i className="fas fa-tachometer-alt" style={{ marginRight: '10px', width: '20px' }}></i>
                  Dashboard
                </button>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <button onClick={() => navigate('/colaboradores')} style={{ ...navButtonStyle, ...(window.location.pathname === '/colaboradores' ? navButtonActive : {}) }}>
                  <i className="fas fa-users" style={{ marginRight: '10px', width: '20px' }}></i>
                  Colaboradores
                </button>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <button onClick={() => navigate('/documentos')} style={{ ...navButtonStyle, ...(window.location.pathname === '/documentos' ? navButtonActive : {}) }}>
                  <i className="fas fa-folder-open" style={{ marginRight: '10px', width: '20px' }}></i>
                  Documentos
                </button>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <button onClick={() => navigate('/reportes')} style={{ ...navButtonStyle, ...(window.location.pathname === '/reportes' ? navButtonActive : {}) }}>
                  <i className="fas fa-chart-bar" style={{ marginRight: '10px', width: '20px' }}></i>
                  Reportes
                </button>
              </li>
              
              {/* Submenú Configuración (solo admin) */}
              {hasRole('ADMIN') && (
                <>
                  <li style={{ marginTop: '20px', marginBottom: '4px' }}>
                    <button
                      onClick={() => setConfigOpen(!configOpen)}
                      style={{ ...navButtonStyle, ...(configOpen ? navButtonActive : {}) }}
                    >
                      <i className="fas fa-cog" style={{ marginRight: '10px', width: '20px' }}></i>
                      <span style={{ flex: 1, textAlign: 'left' }}>Configuración</span>
                      <i className={`fas fa-chevron-${configOpen ? 'down' : 'right'}`} style={{ fontSize: '12px' }}></i>
                    </button>
                  </li>
                  {configOpen && (
                    <>
                      <li style={{ marginBottom: '4px', marginLeft: '20px' }}>
                        <button onClick={() => navigate('/usuarios')} style={{ ...navButtonStyle, ...(window.location.pathname === '/usuarios' ? navButtonActive : {}) }}>
                          <i className="fas fa-user-shield" style={{ marginRight: '10px', width: '20px' }}></i>
                          Usuarios
                        </button>
                      </li>
                      <li style={{ marginBottom: '4px', marginLeft: '20px' }}>
                        <button onClick={() => navigate('/admin/areas')} style={{ ...navButtonStyle, ...(window.location.pathname === '/admin/areas' ? navButtonActive : {}) }}>
                          <i className="fas fa-building" style={{ marginRight: '10px', width: '20px' }}></i>
                          Áreas
                        </button>
                      </li>
                      <li style={{ marginBottom: '4px', marginLeft: '20px' }}>
                        <button onClick={() => navigate('/admin/puestos')} style={{ ...navButtonStyle, ...(window.location.pathname === '/admin/puestos' ? navButtonActive : {}) }}>
                          <i className="fas fa-briefcase" style={{ marginRight: '10px', width: '20px' }}></i>
                          Puestos
                        </button>
                      </li>
                    </>
                  )}
                </>
              )}
            </ul>
          </nav>
        </div>
        
        <div style={{ borderTop: '1px solid #334155', paddingTop: '20px', marginTop: '20px' }}>
          <div style={{ marginBottom: '15px' }}>
            <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '5px' }}>
              <i className="fas fa-user-circle" style={{ marginRight: '6px' }}></i>
              {user?.nombreUsuario || 'Usuario'}
            </p>
            <p style={{ fontSize: '11px', color: '#64748b' }}>
              <i className="fas fa-tag" style={{ marginRight: '6px' }}></i>
              Rol: {user?.rol || 'admin'}
            </p>
          </div>
          <button onClick={handleLogout} style={logoutButtonStyle}>
            <i className="fas fa-sign-out-alt" style={{ marginRight: '8px' }}></i>
            Cerrar Sesión
          </button>
        </div>
      </aside>
      
      {/* Main Content */}
      <main style={{ flex: 1, padding: '24px', backgroundColor: '#f1f5f9', overflowY: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
};

// Estilos
const navButtonStyle = {
  width: '100%',
  padding: '10px 12px',
  backgroundColor: 'transparent',
  color: '#cbd5e1',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  textAlign: 'left',
  fontSize: '14px',
  fontWeight: '500',
  transition: 'all 0.2s',
  display: 'flex',
  alignItems: 'center'
};

const navButtonActive = {
  backgroundColor: '#334155',
  color: 'white'
};

const logoutButtonStyle = {
  width: '100%',
  padding: '10px 12px',
  backgroundColor: '#ef4444',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontSize: '14px',
  fontWeight: '500',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'background 0.2s'
};

export default Layout;
