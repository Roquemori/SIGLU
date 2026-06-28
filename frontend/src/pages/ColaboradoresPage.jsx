import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { colaboradorApi } from '../api/colaboradorApi';
import HistorialModal from '../components/HistorialModal';

/* ── Icono de ordenamiento ── */
const SortIcon = ({ col, sortCol, sortAsc }) => {
  if (sortCol !== col)
    return <i className="fas fa-sort ms-1" style={{ fontSize: '10px', color: '#d1d5db' }}></i>;
  return (
    <i
      className={`fas fa-sort-${sortAsc ? 'up' : 'down'} ms-1`}
      style={{ fontSize: '10px', color: '#185FA5' }}
    ></i>
  );
};

const ColaboradoresPage = () => {
  const navigate = useNavigate();
  const [page, setPage]     = useState(0);
  const [search, setSearch] = useState('');
  const [activo, setActivo] = useState(true);
  const [sortCol, setSortCol] = useState(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [showHistorialModal, setShowHistorialModal] = useState(false);
  const [selectedColaborador, setSelectedColaborador] = useState(null);

  const { data, loading, refetch } = useFetch(
    () => colaboradorApi.getAll(page, 10, search, activo),
    [page, search, activo]
  );

  const colaboradores  = data?.data?.content      || [];
  const totalPages     = data?.data?.totalPages    || 0;
  const totalElements  = data?.data?.totalElements || 0;
  const from = totalElements === 0 ? 0 : page * 10 + 1;
  const to   = Math.min((page + 1) * 10, totalElements);

  const handleSearch = (e) => { setSearch(e.target.value); setPage(0); };
  const handleActivoFilter = (value) => { setActivo(value); setPage(0); };

  const handleSort = (col) => {
    if (sortCol === col) setSortAsc((v) => !v);
    else { setSortCol(col); setSortAsc(true); }
  };

  const sortedColaboradores = useMemo(() => {
    if (!sortCol) return colaboradores;
    return [...colaboradores].sort((a, b) => {
      let av = a[sortCol] ?? '', bv = b[sortCol] ?? '';
      if (typeof av === 'boolean') { av = av ? 1 : 0; bv = bv ? 1 : 0; }
      if (av < bv) return sortAsc ? -1 : 1;
      if (av > bv) return sortAsc ?  1 : -1;
      return 0;
    });
  }, [colaboradores, sortCol, sortAsc]);

  const handleDelete = async (id) => {
    if (!window.confirm('¿Desactivar este colaborador?')) return;
    try { await colaboradorApi.delete(id); refetch(); }
    catch { alert('Error al desactivar el colaborador'); }
  };

  const handleReactivar = async (id) => {
    if (!window.confirm('¿Reactivar este colaborador?')) return;
    try { await colaboradorApi.reactivar(id); refetch(); }
    catch { alert('Error al reactivar el colaborador'); }
  };

  const nombreCompleto = (col) =>
    [col.nombres, col.apellidoPaterno, col.apellidoMaterno].filter(Boolean).join(' ');

  /* Iniciales para mini-avatar */
  const initials = (col) =>
    `${col.nombres?.[0] || ''}${col.apellidoPaterno?.[0] || ''}`.toUpperCase();

  /* Columnas */
  const columnas = [
    { label: '#',               col: null,            width: '44px'  },
    { label: 'Servidor',        col: 'nombres'                       },
    { label: 'DNI',             col: 'dni',           width: '96px'  },
    { label: 'Correo',          col: 'correoPersonal', width: '190px'},
    { label: 'Teléfono',        col: null,            width: '110px' },
    { label: 'Estado',          col: 'activo',        width: '90px'  },
    { label: 'Acciones',        col: null,            width: '120px' },
  ];

  /* Paginación con elipsis */
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i)
    .filter((i) => i === 0 || i === totalPages - 1 || Math.abs(i - page) <= 1)
    .reduce((acc, i, idx, arr) => {
      if (idx > 0 && i - arr[idx - 1] > 1) acc.push('...');
      acc.push(i);
      return acc;
    }, []);

  const filtros = [
    { label: 'Activos',   value: true  },
    { label: 'Inactivos', value: false },
    { label: 'Todos',     value: null  },
  ];

  return (
    <div className="container-fluid px-0">

      {/* Encabezado */}
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div>
          <h1 className="fs-5 fw-semibold text-dark mb-0">Servidores</h1>
          <p className="text-muted small mb-0">
            {loading
              ? 'Cargando...'
              : `${totalElements} registro${totalElements !== 1 ? 's' : ''}`}
          </p>
        </div>
        {/* ← Navega a /colaboradores/nuevo en lugar de abrir modal */}
        <button
          className="btn btn-sm btn-primary d-flex align-items-center gap-1"
          onClick={() => navigate('/colaboradores/nuevo')}
        >
          <i className="fas fa-plus" style={{ fontSize: '12px' }}></i> Nuevo servidor
        </button>
      </div>

      {/* Barra de herramientas */}
      <div className="d-flex flex-wrap gap-2 mb-3 align-items-center">
        <div className="input-group flex-grow-1" style={{ minWidth: '220px', maxWidth: '420px' }}>
          <span className="input-group-text bg-white border-end-0 text-muted" style={{ fontSize: '13px' }}>
            <i className="fas fa-search"></i>
          </span>
          <input
            type="text"
            className="form-control border-start-0 ps-1"
            placeholder="Buscar por DNI, nombres o apellidos..."
            value={search}
            onChange={handleSearch}
            style={{ fontSize: '13px' }}
          />
          {search && (
            <button
              className="btn btn-outline-secondary border-start-0"
              onClick={() => { setSearch(''); setPage(0); }}
              style={{ fontSize: '12px' }}
            >
              <i className="fas fa-times"></i>
            </button>
          )}
        </div>

        <div className="btn-group btn-group-sm">
          {filtros.map(({ label, value }) => (
            <button
              key={label}
              className={`btn ${activo === value ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => handleActivoFilter(value)}
              style={{ fontSize: '13px' }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla */}
      <div className="card border-0 shadow-sm rounded-3" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
            <i className="fas fa-circle-notch fa-spin fs-4" style={{ color: '#185FA5' }}></i>
            <span className="small">Cargando servidores...</span>
          </div>
        ) : colaboradores.length === 0 ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
            <i className="fas fa-users fs-1" style={{ color: '#d1d5db' }}></i>
            <span className="small">No se encontraron servidores</span>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table
                className="table table-hover align-middle mb-0"
                style={{ fontSize: '13px', tableLayout: 'fixed', width: '100%' }}
              >
                <colgroup>
                  <col style={{ width: '44px'  }} />
                  <col />
                  <col style={{ width: '96px'  }} />
                  <col style={{ width: '190px' }} />
                  <col style={{ width: '110px' }} />
                  <col style={{ width: '90px'  }} />
                  <col style={{ width: '120px' }} />
                </colgroup>
                <thead style={{ background: '#f8f9fa' }}>
                  <tr>
                    {columnas.map(({ label, col }) => (
                      <th
                        key={label}
                        className="text-muted fw-semibold"
                        style={{ fontSize: '12px', padding: '10px 12px', whiteSpace: 'nowrap', cursor: col ? 'pointer' : 'default', userSelect: 'none' }}
                        onClick={() => col && handleSort(col)}
                      >
                        {label}
                        {col && <SortIcon col={col} sortCol={sortCol} sortAsc={sortAsc} />}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedColaboradores.map((col, idx) => (
                    <tr
                      key={col.id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/colaboradores/${col.id}`)}
                    >
                      <td className="text-muted" style={{ padding: '10px 12px' }}>
                        {page * 10 + idx + 1}
                      </td>

                      {/* Columna nombre con mini-avatar */}
                      <td style={{ padding: '10px 12px' }}>
                        <div className="d-flex align-items-center gap-2">
                          <div
                            style={{
                              width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
                              background: col.activo
                                ? 'linear-gradient(135deg,#185FA5,#0e3d6e)'
                                : '#e5e7eb',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: '11px', fontWeight: '700',
                              color: col.activo ? '#fff' : '#9ca3af',
                            }}
                          >
                            {col.fotoUrl
                              ? <img src={col.fotoUrl} alt="" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                              : initials(col)
                            }
                          </div>
                          <span
                            className="fw-medium text-truncate"
                            style={{ color: '#1e293b', maxWidth: '200px' }}
                          >
                            {nombreCompleto(col)}
                          </span>
                        </div>
                      </td>

                      <td style={{ padding: '10px 12px' }}>{col.dni}</td>

                      <td
                        style={{ padding: '10px 12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: col.correoPersonal ? '#185FA5' : '#9ca3af' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {col.correoPersonal || '—'}
                      </td>

                      <td className="text-muted" style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                        {col.telefono || '—'}
                      </td>

                      <td style={{ padding: '10px 12px' }}>
                        <span
                          className="badge rounded-pill fw-normal"
                          style={{
                            background: col.activo ? '#EAF3DE' : '#FCEBEB',
                            color:      col.activo ? '#27500A' : '#791F1F',
                            fontSize: '11px', padding: '3px 9px',
                          }}
                        >
                          {col.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>

                      {/* Acciones — stopPropagation para no navegar al hacer click en botones */}
                      <td style={{ padding: '10px 12px' }} onClick={(e) => e.stopPropagation()}>
                        <div className="d-flex gap-1">
                          <button
                            className="btn btn-sm"
                            title="Historial"
                            onClick={() => { setSelectedColaborador(col); setShowHistorialModal(true); }}
                            style={{ width: '28px', height: '28px', padding: 0, color: '#6b7280', border: '1px solid #e5e7eb', borderRadius: '6px' }}
                          >
                            <i className="fas fa-history" style={{ fontSize: '11px' }}></i>
                          </button>
                          <button
                            className="btn btn-sm"
                            title="Documentos"
                            onClick={() => navigate(`/colaboradores/${col.id}/documentos`)}
                            style={{ width: '28px', height: '28px', padding: 0, color: '#6b7280', border: '1px solid #e5e7eb', borderRadius: '6px' }}
                          >
                            <i className="fas fa-folder-open" style={{ fontSize: '11px' }}></i>
                          </button>
                          {col.activo ? (
                            <button
                              className="btn btn-sm"
                              title="Desactivar"
                              onClick={() => handleDelete(col.id)}
                              style={{ width: '28px', height: '28px', padding: 0, color: '#dc2626', border: '1px solid #fecaca', borderRadius: '6px' }}
                            >
                              <i className="fas fa-ban" style={{ fontSize: '11px' }}></i>
                            </button>
                          ) : (
                            <button
                              className="btn btn-sm"
                              title="Reactivar"
                              onClick={() => handleReactivar(col.id)}
                              style={{ width: '28px', height: '28px', padding: 0, color: '#16a34a', border: '1px solid #bbf7d0', borderRadius: '6px' }}
                            >
                              <i className="fas fa-rotate-right" style={{ fontSize: '11px' }}></i>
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
              <div
                className="d-flex justify-content-between align-items-center px-3 py-2"
                style={{ borderTop: '1px solid #f0f0f0' }}
              >
                <span className="text-muted small">
                  Mostrando {from}–{to} de {totalElements} registros
                </span>
                <nav>
                  <ul className="pagination pagination-sm mb-0">
                    <li className={`page-item ${page === 0 ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setPage((p) => Math.max(0, p - 1))}>
                        <i className="fas fa-chevron-left" style={{ fontSize: '11px' }}></i>
                      </button>
                    </li>
                    {pageNumbers.map((i, idx) =>
                      i === '...' ? (
                        <li key={`dots-${idx}`} className="page-item disabled">
                          <span className="page-link">…</span>
                        </li>
                      ) : (
                        <li key={i} className={`page-item ${page === i ? 'active' : ''}`}>
                          <button className="page-link" onClick={() => setPage(i)}>{i + 1}</button>
                        </li>
                      )
                    )}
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

      {/* Modal historial */}
      {showHistorialModal && selectedColaborador && (
        <HistorialModal
          isOpen={showHistorialModal}
          onClose={() => setShowHistorialModal(false)}
          colaboradorId={selectedColaborador.id}
          colaboradorNombre={nombreCompleto(selectedColaborador)}
        />
      )}
    </div>
  );
};

export default ColaboradoresPage;
