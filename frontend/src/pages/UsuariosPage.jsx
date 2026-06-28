import React, { useState, useEffect } from 'react';
import { useFetch } from '../hooks/useFetch';
import { usuarioApi } from '../api/usuarioApi';
import { rolApi } from '../api/rolApi';

/* ── Badge de rol ── */
const RolBadge = ({ rol }) => {
  const cfg = {
    ADMIN:    { bg: '#fee2e2', color: '#dc2626' },
    OPERADOR: { bg: '#e0f2fe', color: '#0369a1' },
    CONSULTA: { bg: '#f3f4f6', color: '#374151' },
  };
  const s = cfg[rol?.toUpperCase()] || cfg.CONSULTA;
  return (
    <span className="badge rounded-1 fw-normal" style={{ background: s.bg, color: s.color, fontSize: '11px', padding: '3px 8px' }}>
      {rol}
    </span>
  );
};

/* ── Badge de estado ── */
const EstadoBadge = ({ activo }) => (
  <span
    className="badge rounded-1 fw-normal"
    style={{
      background: activo ? '#dcfce7' : '#fee2e2',
      color:      activo ? '#166534' : '#991b1b',
      fontSize: '11px', padding: '3px 8px',
    }}
  >
    {activo ? 'Activo' : 'Inactivo'}
  </span>
);

/* ── Página principal ── */
const UsuariosPage = () => {
  const [page, setPage]             = useState(0);
  const [search, setSearch]         = useState('');
  const [showModal, setShowModal]   = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [saving, setSaving]         = useState(false);
  const [roles, setRoles]           = useState([]);
  const [formData, setFormData]     = useState({
    nombreUsuario: '', correo: '', password: '', rolId: '', activo: true,
  });

  const { data, loading, refetch } = useFetch(
    () => usuarioApi.getAll(page, 10, search),
    [page, search]
  );

  useEffect(() => {
    rolApi.getAll()
      .then((res) => setRoles(res?.data || []))
      .catch((err) => console.error('Error cargando roles:', err));
  }, []);

  const usuarios      = data?.data?.content      || [];
  const totalPages    = data?.data?.totalPages    || 0;
  const totalElements = data?.data?.totalElements || 0;
  const from = totalElements === 0 ? 0 : page * 10 + 1;
  const to   = Math.min((page + 1) * 10, totalElements);

  /* Modal */
  const handleOpenModal = (user = null) => {
    setEditingUser(user);
    setFormData(user
      ? { nombreUsuario: user.nombreUsuario, correo: user.correo, password: '', rolId: user.rolId || '', activo: user.activo }
      : { nombreUsuario: '', correo: '', password: '', rolId: '', activo: true }
    );
    setShowModal(true);
  };

  const handleCloseModal = () => { setShowModal(false); setEditingUser(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      editingUser
        ? await usuarioApi.update(editingUser.id, formData)
        : await usuarioApi.create(formData);
      handleCloseModal();
      refetch();
    } catch (err) {
      alert(err.response?.data?.message || 'Error al guardar usuario');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, nombre) => {
    if (!window.confirm(`¿Desactivar al usuario "${nombre}"?`)) return;
    try { await usuarioApi.delete(id); refetch(); }
    catch { alert('Error al desactivar usuario'); }
  };

  const handleActivate = async (id) => {
    try { await usuarioApi.activate(id); refetch(); }
    catch { alert('Error al activar usuario'); }
  };

  const field = (key, value) => setFormData((f) => ({ ...f, [key]: value }));

  return (
    <div className="container-fluid px-0">

      {/* Encabezado */}
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div>
          <h1 className="fs-5 fw-semibold text-dark mb-0">Usuarios del Sistema</h1>
          <p className="text-muted small mb-0">
            {loading ? 'Cargando...' : `${totalElements} usuario${totalElements !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button className="btn btn-sm btn-primary d-flex align-items-center gap-1" onClick={() => handleOpenModal()}>
          <i className="fas fa-plus" style={{ fontSize: '12px' }}></i> Nuevo Usuario
        </button>
      </div>

      {/* Buscador */}
      <div className="input-group mb-3" style={{ maxWidth: '360px' }}>
        <span className="input-group-text bg-white border-end-0 text-muted" style={{ fontSize: '13px' }}>
          <i className="fas fa-search"></i>
        </span>
        <input
          type="text"
          className="form-control border-start-0 ps-1"
          placeholder="Buscar por usuario o correo..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          style={{ fontSize: '13px' }}
        />
        {search && (
          <button className="btn btn-outline-secondary border-start-0" onClick={() => setSearch('')} style={{ fontSize: '12px' }}>
            <i className="fas fa-times"></i>
          </button>
        )}
      </div>

      {/* Tabla */}
      <div className="card border-0 shadow-sm rounded-3" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
            <i className="fas fa-circle-notch fa-spin fs-4" style={{ color: '#185FA5' }}></i>
            <span className="small">Cargando usuarios...</span>
          </div>
        ) : usuarios.length === 0 ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
            <i className="fas fa-users fs-1" style={{ color: '#d1d5db' }}></i>
            <span className="small">No hay usuarios registrados</span>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0" style={{ fontSize: '13px' }}>
                <thead style={{ background: '#f8f9fa' }}>
                  <tr>
                    <th className="text-muted fw-semibold" style={{ fontSize: '12px', padding: '10px 12px', width: '40px' }}>#</th>
                    <th className="text-muted fw-semibold" style={{ fontSize: '12px', padding: '10px 12px' }}>Usuario</th>
                    <th className="text-muted fw-semibold" style={{ fontSize: '12px', padding: '10px 12px' }}>Correo</th>
                    <th className="text-muted fw-semibold" style={{ fontSize: '12px', padding: '10px 12px', width: '110px' }}>Rol</th>
                    <th className="text-muted fw-semibold" style={{ fontSize: '12px', padding: '10px 12px', width: '90px' }}>Estado</th>
                    <th className="text-muted fw-semibold text-center" style={{ fontSize: '12px', padding: '10px 12px', width: '90px' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((user, idx) => (
                    <tr key={user.id}>
                      <td className="text-muted" style={{ padding: '10px 12px' }}>{page * 10 + idx + 1}</td>
                      <td style={{ padding: '10px 12px', fontWeight: '500' }}>{user.nombreUsuario}</td>
                      <td className="text-muted" style={{ padding: '10px 12px' }}>{user.correo}</td>
                      <td style={{ padding: '10px 12px' }}><RolBadge rol={user.rol} /></td>
                      <td style={{ padding: '10px 12px' }}><EstadoBadge activo={user.activo} /></td>
                      <td className="text-center" style={{ padding: '10px 12px' }}>
                        <div className="d-flex gap-1 justify-content-center">
                          <button
                            className="btn btn-sm"
                            title="Editar"
                            onClick={() => handleOpenModal(user)}
                            style={{ width: '30px', height: '30px', padding: 0, color: '#6b7280', border: '1px solid #e5e7eb', borderRadius: '6px' }}
                          >
                            <i className="fas fa-edit" style={{ fontSize: '12px' }}></i>
                          </button>
                          {user.activo ? (
                            <button
                              className="btn btn-sm"
                              title="Desactivar"
                              onClick={() => handleDelete(user.id, user.nombreUsuario)}
                              style={{ width: '30px', height: '30px', padding: 0, color: '#dc2626', border: '1px solid #fecaca', borderRadius: '6px' }}
                            >
                              <i className="fas fa-ban" style={{ fontSize: '12px' }}></i>
                            </button>
                          ) : (
                            <button
                              className="btn btn-sm"
                              title="Activar"
                              onClick={() => handleActivate(user.id)}
                              style={{ width: '30px', height: '30px', padding: 0, color: '#16a34a', border: '1px solid #bbf7d0', borderRadius: '6px' }}
                            >
                              <i className="fas fa-check-circle" style={{ fontSize: '12px' }}></i>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="d-flex justify-content-between align-items-center px-3 py-2" style={{ borderTop: '1px solid #f0f0f0' }}>
                <span className="text-muted small">Mostrando {from}–{to} de {totalElements}</span>
                <nav>
                  <ul className="pagination pagination-sm mb-0">
                    <li className={`page-item ${page === 0 ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setPage((p) => Math.max(0, p - 1))}>
                        <i className="fas fa-chevron-left" style={{ fontSize: '11px' }}></i>
                      </button>
                    </li>
                    <li className="page-item disabled">
                      <span className="page-link text-muted" style={{ fontSize: '12px' }}>
                        {page + 1} / {totalPages}
                      </span>
                    </li>
                    <li className={`page-item ${page + 1 >= totalPages ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}>
                        <i className="fas fa-chevron-right" style={{ fontSize: '11px' }}></i>
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Modal ── */}
      {showModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{ background: 'rgba(0,0,0,0.45)', zIndex: 1050 }}
          onClick={handleCloseModal}
        >
          <div
            className="bg-white rounded-3 shadow"
            style={{ width: '440px', maxWidth: '94vw', padding: '24px' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-semibold mb-0">{editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}</h5>
              <button className="btn-close" onClick={handleCloseModal}></button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-medium">Nombre de Usuario <span className="text-danger">*</span></label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={formData.nombreUsuario}
                  onChange={(e) => field('nombreUsuario', e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-medium">Correo Electrónico <span className="text-danger">*</span></label>
                <input
                  type="email"
                  className="form-control form-control-sm"
                  value={formData.correo}
                  onChange={(e) => field('correo', e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-medium">
                  {editingUser ? 'Nueva Contraseña (opcional)' : <>Contraseña <span className="text-danger">*</span></>}
                </label>
                <input
                  type="password"
                  className="form-control form-control-sm"
                  value={formData.password}
                  onChange={(e) => field('password', e.target.value)}
                  required={!editingUser}
                  autoComplete="new-password"
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-medium">Rol <span className="text-danger">*</span></label>
                <select
                  className="form-select form-select-sm"
                  value={formData.rolId}
                  onChange={(e) => field('rolId', e.target.value)}
                  required
                >
                  <option value="">Seleccionar rol</option>
                  {roles.map((rol) => (
                    <option key={rol.id} value={rol.id}>{rol.nombre}</option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="chk-activo"
                    checked={formData.activo}
                    onChange={(e) => field('activo', e.target.checked)}
                  />
                  <label className="form-check-label small" htmlFor="chk-activo">Usuario activo</label>
                </div>
              </div>

              {/* Footer */}
              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleCloseModal}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-sm btn-primary" disabled={saving}>
                  {saving
                    ? <><i className="fas fa-circle-notch fa-spin me-1" style={{ fontSize: '11px' }}></i>Guardando...</>
                    : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsuariosPage;