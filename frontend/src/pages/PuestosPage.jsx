import React, { useState, useEffect } from 'react';
import { getPuestos, createPuesto, updatePuesto, deletePuesto } from '../api/puestoApi';

const PuestosPage = () => {
  const [allItems, setAllItems] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [search, setSearch] = useState('');           // <-- Buscador
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({ nombre: '', codigo: '' });
  const [saving, setSaving] = useState(false);
  const size = 10;

  const loadAll = async () => {
    setLoading(true);
    try {
      const res = await getPuestos();
      setAllItems(res.data || []);
    } catch {
      alert('Error al cargar puestos');
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndPagination = (pageNum = 0, searchTerm = search) => {
    const filtered = allItems.filter(item => {
      const matchNombre = item.nombre?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCodigo = item.codigo?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchNombre || matchCodigo;
    });

    setTotalElements(filtered.length);
    setTotalPages(Math.ceil(filtered.length / size));
    const start = pageNum * size;
    const end = start + size;
    setItems(filtered.slice(start, end));
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (allItems.length > 0) {
      applyFiltersAndPagination(page);
    }
  }, [allItems, search, page]);

  useEffect(() => {
    setPage(0);
  }, [search]);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editingItem) {
        await updatePuesto(editingItem.id, formData);
      } else {
        await createPuesto(formData);
      }
      setShowModal(false);
      setEditingItem(null);
      setFormData({ nombre: '', codigo: '' });
      await loadAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, nombre) => {
    if (!window.confirm(`¿Eliminar el puesto "${nombre}"?`)) return;
    try {
      await deletePuesto(id);
      await loadAll();
    } catch {
      alert('Error al eliminar');
    }
  };

  const openModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        nombre: item.nombre,
        codigo: item.codigo || '',
      });
    } else {
      setEditingItem(null);
      setFormData({ nombre: '', codigo: '' });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingItem(null);
  };

  const field = (key, value) => setFormData((f) => ({ ...f, [key]: value }));

  const from = totalElements === 0 ? 0 : page * size + 1;
  const to = Math.min((page + 1) * size, totalElements);

  return (
    <div className="container-fluid px-0">
      {/* Encabezado */}
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div>
          <h5 className="fw-semibold text-dark mb-0">Puestos de Trabajo</h5>
          <p className="text-muted small mb-0">
            {loading ? 'Cargando...' : `${totalElements} puesto${totalElements !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button
          className="btn btn-sm btn-primary d-flex align-items-center gap-1"
          onClick={() => openModal()}
        >
          <i className="fas fa-plus" style={{ fontSize: '12px' }}></i> Nuevo puesto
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
          placeholder="Buscar por nombre o código..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ fontSize: '13px' }}
        />
        {search && (
          <button
            className="btn btn-outline-secondary border-start-0"
            onClick={() => setSearch('')}
            style={{ fontSize: '12px' }}
          >
            <i className="fas fa-times"></i>
          </button>
        )}
      </div>

      {/* Tabla */}
      <div className="card border-0 shadow-sm rounded-3 overflow-hidden">
        {loading ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
            <i className="fas fa-circle-notch fa-spin fs-4" style={{ color: '#185FA5' }}></i>
            <span className="small">Cargando puestos...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
            <i className="fas fa-briefcase fs-1" style={{ color: '#d1d5db' }}></i>
            <span className="small">
              {search ? 'No hay puestos que coincidan con la búsqueda' : 'No hay puestos registrados'}
            </span>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0" style={{ fontSize: '13px' }}>
                <thead style={{ background: '#f8f9fa' }}>
                  <tr>
                    <th
                      className="text-muted fw-semibold"
                      style={{ fontSize: '12px', padding: '10px 12px', width: '40px' }}
                    >
                      #
                    </th>
                    <th className="text-muted fw-semibold" style={{ fontSize: '12px', padding: '10px 12px' }}>
                      Nombre
                    </th>
                    <th className="text-muted fw-semibold" style={{ fontSize: '12px', padding: '10px 12px' }}>
                      Código
                    </th>
                    <th
                      className="text-muted fw-semibold text-center"
                      style={{ fontSize: '12px', padding: '10px 12px', width: '90px' }}
                    >
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => (
                    <tr key={item.id}>
                      <td className="text-muted" style={{ padding: '10px 12px' }}>
                        {page * size + idx + 1}
                      </td>
                      <td style={{ padding: '10px 12px', fontWeight: '500' }}>{item.nombre}</td>
                      <td className="text-muted" style={{ padding: '10px 12px' }}>
                        {item.codigo || '-'}
                      </td>
                      <td className="text-center" style={{ padding: '10px 12px' }}>
                        <div className="d-flex gap-1 justify-content-center">
                          <button
                            className="btn btn-sm"
                            title="Editar"
                            onClick={() => openModal(item)}
                            style={{
                              width: '30px',
                              height: '30px',
                              padding: 0,
                              color: '#6b7280',
                              border: '1px solid #e5e7eb',
                              borderRadius: '6px',
                            }}
                          >
                            <i className="fas fa-edit" style={{ fontSize: '12px' }}></i>
                          </button>
                          <button
                            className="btn btn-sm"
                            title="Eliminar"
                            onClick={() => handleDelete(item.id, item.nombre)}
                            style={{
                              width: '30px',
                              height: '30px',
                              padding: 0,
                              color: '#dc2626',
                              border: '1px solid #fecaca',
                              borderRadius: '6px',
                            }}
                          >
                            <i className="fas fa-trash" style={{ fontSize: '12px' }}></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Paginación */}
            {totalPages > 1 && (
              <div
                className="d-flex justify-content-between align-items-center px-3 py-2"
                style={{ borderTop: '1px solid #f0f0f0' }}
              >
                <span className="text-muted small">
                  Mostrando {from}–{to} de {totalElements}
                </span>
                <nav>
                  <ul className="pagination pagination-sm mb-0">
                    <li className={`page-item ${page === 0 ? 'disabled' : ''}`}>
                      <button
                        className="page-link"
                        onClick={() => setPage((p) => Math.max(0, p - 1))}
                      >
                        <i className="fas fa-chevron-left" style={{ fontSize: '11px' }}></i>
                      </button>
                    </li>
                    <li className="page-item disabled">
                      <span className="page-link text-muted" style={{ fontSize: '12px' }}>
                        {page + 1} / {totalPages}
                      </span>
                    </li>
                    <li className={`page-item ${page + 1 >= totalPages ? 'disabled' : ''}`}>
                      <button
                        className="page-link"
                        onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                      >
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

      {/* Modal */}
      {showModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{ background: 'rgba(0,0,0,0.45)', zIndex: 1050 }}
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-3 shadow"
            style={{ width: '440px', maxWidth: '94vw', padding: '24px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-semibold mb-0">
                {editingItem ? 'Editar Puesto' : 'Nuevo Puesto'}
              </h5>
              <button className="btn-close" onClick={closeModal}></button>
            </div>

            <form onSubmit={handleSave}>
              <div className="mb-3">
                <label className="form-label small fw-medium">
                  Nombre <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={formData.nombre}
                  onChange={(e) => field('nombre', e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-medium">Código</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={formData.codigo}
                  onChange={(e) => field('codigo', e.target.value)}
                />
              </div>

              <div className="d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={closeModal}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-sm btn-primary"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <i
                        className="fas fa-circle-notch fa-spin me-1"
                        style={{ fontSize: '11px' }}
                      ></i>
                      Guardando...
                    </>
                  ) : (
                    'Guardar'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PuestosPage;