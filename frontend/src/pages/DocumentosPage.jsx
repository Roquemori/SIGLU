import React, { useState, useEffect, useRef } from 'react';
import { useFetch } from '../hooks/useFetch';
import { documentoApi } from '../api/documentoApi';
import { colaboradorApi } from '../api/colaboradorApi';

/* ── Celda con truncado + tooltip nativo ── */
const TruncCell = ({ text, color }) => (
  <td
    title={text}
    style={{
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      color: color || 'inherit',
      padding: '10px 12px',
    }}
  >
    {text}
  </td>
);

/* ── Buscador de colaborador con autocomplete ── */
const ColaboradorSearch = ({ onSelect }) => {
  const [query, setQuery]           = useState('');
  const [resultados, setResultados] = useState([]);
  const [loading, setLoading]       = useState(false);
  const [open, setOpen]             = useState(false);
  const [seleccionado, setSeleccionado] = useState(null);
  const debounceRef = useRef(null);
  const wrapRef     = useRef(null);

  // Cierra el dropdown al hacer click fuera
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const buscar = (valor) => {
    clearTimeout(debounceRef.current);
    setQuery(valor);
    setSeleccionado(null);
    onSelect(null);

    if (!valor.trim()) {
      setResultados([]);
      setOpen(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const esDni = /^\d{6,8}$/.test(valor.trim());
        if (esDni && valor.trim().length === 8) {
          // Búsqueda exacta por DNI
          const res = await colaboradorApi.getByDni(valor.trim());
          // getByDni devuelve un objeto, no una lista
          setResultados(res ? [res] : []);
        } else {
          // Búsqueda por nombre
          const res = await colaboradorApi.getAll(0, 8, valor.trim());
          setResultados(res?.content || res?.data?.content || []);
        }
        setOpen(true);
      } catch {
        setResultados([]);
        setOpen(false);
      } finally {
        setLoading(false);
      }
    }, 350);
  };

  const elegir = (col) => {
    const nombre = `${col.nombres} ${col.apellidoPaterno} ${col.apellidoMaterno || ''}`.trim();
    setQuery(`${col.dni} — ${nombre}`);
    setSeleccionado(col);
    setResultados([]);
    setOpen(false);
    onSelect(col.id);
  };

  const limpiar = () => {
    setQuery('');
    setResultados([]);
    setSeleccionado(null);
    setOpen(false);
    onSelect(null);
  };

  return (
    <div ref={wrapRef} style={{ position: 'relative', minWidth: '320px', maxWidth: '480px', flex: 1 }}>
      <div className="input-group">
        <span className="input-group-text bg-white border-end-0 text-muted" style={{ fontSize: '13px' }}>
          {loading
            ? <i className="fas fa-circle-notch fa-spin"></i>
            : <i className="fas fa-search"></i>}
        </span>
        <input
          type="text"
          className="form-control border-start-0 border-end-0 ps-1"
          placeholder="Buscar por DNI o nombre del servidor..."
          value={query}
          onChange={(e) => buscar(e.target.value)}
          onFocus={() => resultados.length > 0 && setOpen(true)}
          style={{ fontSize: '13px' }}
          autoComplete="off"
        />
        {query && (
          <button
            className="btn btn-outline-secondary border-start-0"
            onClick={limpiar}
            title="Limpiar"
            style={{ fontSize: '12px' }}
          >
            <i className="fas fa-times"></i>
          </button>
        )}
      </div>

      {/* Dropdown de resultados */}
      {open && (
        <div
          className="border rounded-2 shadow-sm bg-white"
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            zIndex: 1000,
            maxHeight: '260px',
            overflowY: 'auto',
          }}
        >
          {resultados.length === 0 ? (
            <div className="px-3 py-2 text-muted small">No se encontraron servidores</div>
          ) : (
            resultados.map((col) => {
              const nombre = `${col.nombres} ${col.apellidoPaterno} ${col.apellidoMaterno || ''}`.trim();
              return (
                <button
                  key={col.id}
                  className="d-flex align-items-center gap-2 w-100 text-start px-3 py-2 border-0 bg-transparent"
                  style={{ cursor: 'pointer', fontSize: '13px' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#f0f7ff'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  onClick={() => elegir(col)}
                >
                  {/* Avatar inicial */}
                  <span
                    className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{
                      width: '30px', height: '30px',
                      background: '#185FA5', color: '#fff',
                      fontSize: '12px', fontWeight: '600',
                    }}
                  >
                    {col.nombres?.[0]}{col.apellidoPaterno?.[0]}
                  </span>
                  <div>
                    <div className="fw-medium" style={{ color: '#1e293b' }}>{nombre}</div>
                    <div className="text-muted" style={{ fontSize: '11px' }}>
                      DNI: {col.dni}
                      {!col.activo && (
                        <span className="badge ms-2 rounded-pill" style={{ background: '#fee2e2', color: '#dc2626', fontSize: '10px' }}>
                          Inactivo
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

/* ── Página principal ── */
const DocumentosPage = () => {
  const [page, setPage]                       = useState(0);
  const [search, setSearch]                   = useState('');
  const [selectedColaboradorId, setSelectedColaboradorId] = useState(null);
  const [downloading, setDownloading]         = useState(false);

  const { data, loading } = useFetch(
    async () => {
      if (selectedColaboradorId) {
        return await documentoApi.getByColaborador(selectedColaboradorId, page, 10);
      }
      return { data: { content: [], totalElements: 0, totalPages: 0 } };
    },
    [page, selectedColaboradorId]
  );

  // Resetear página al cambiar colaborador
  useEffect(() => { setPage(0); }, [selectedColaboradorId]);

  const documentos    = data?.data?.content      || [];
  const totalPages    = data?.data?.totalPages    || 0;
  const totalElements = data?.data?.totalElements || 0;

  const documentosFiltrados = documentos.filter((doc) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      doc.nombreArchivo?.toLowerCase().includes(q) ||
      doc.tipoDocumentoNombre?.toLowerCase().includes(q)
    );
  });

  const handleDownload = async (id) => {
    setDownloading(true);
    try {
      await documentoApi.download(id);
    } catch {
      alert('Error al descargar el documento');
    } finally {
      setDownloading(false);
    }
  };

  const formatBytes = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024, sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const from = totalElements === 0 ? 0 : page * 10 + 1;
  const to   = Math.min((page + 1) * 10, totalElements);

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i)
    .filter((i) => i === 0 || i === totalPages - 1 || Math.abs(i - page) <= 1)
    .reduce((acc, i, idx, arr) => {
      if (idx > 0 && i - arr[idx - 1] > 1) acc.push('...');
      acc.push(i);
      return acc;
    }, []);

  const subtitulo = loading
    ? 'Cargando...'
    : selectedColaboradorId
      ? `${totalElements} documento${totalElements !== 1 ? 's' : ''} encontrado${totalElements !== 1 ? 's' : ''}`
      : 'Busca un servidor por DNI o nombre para ver su legajo';

  return (
    <div className="container-fluid px-0">

      {/* Encabezado */}
      <div className="mb-3">
        <h1 className="fs-5 fw-semibold text-dark mb-0">Documentos</h1>
        <p className="text-muted small mb-0">{subtitulo}</p>
      </div>

      {/* Barra de herramientas */}
      <div className="d-flex flex-wrap gap-2 mb-3 align-items-center">
        {/* Buscador de colaborador con autocomplete */}
        <ColaboradorSearch onSelect={(id) => setSelectedColaboradorId(id)} />

        {/* Filtro local por archivo/tipo — solo visible si hay colaborador seleccionado */}
        {selectedColaboradorId && (
          <div className="input-group" style={{ minWidth: '200px', maxWidth: '300px' }}>
            <span className="input-group-text bg-white border-end-0 text-muted" style={{ fontSize: '13px' }}>
              <i className="fas fa-filter"></i>
            </span>
            <input
              type="text"
              className="form-control border-start-0 ps-1"
              placeholder="Filtrar por archivo o tipo..."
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
        )}
      </div>

      {/* Tarjeta con tabla */}
      <div className="card border-0 shadow-sm rounded-3" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
            <i className="fas fa-circle-notch fa-spin fs-4" style={{ color: '#185FA5' }}></i>
            <span className="small">Cargando documentos...</span>
          </div>

        ) : !selectedColaboradorId ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
            <i className="fas fa-id-card fs-1" style={{ color: '#d1d5db' }}></i>
            <span className="small fw-medium">Ningún servidor seleccionado</span>
            <span className="small">Usa el buscador para encontrar a un servidor por DNI o nombre</span>
          </div>

        ) : documentosFiltrados.length === 0 ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
            <i className="fas fa-folder-open fs-1" style={{ color: '#d1d5db' }}></i>
            <span className="small">No se encontraron documentos</span>
            {search && (
              <button className="btn btn-link btn-sm p-0" onClick={() => setSearch('')}>
                Limpiar filtro
              </button>
            )}
          </div>

        ) : (
          <>
            <div className="table-responsive">
              <table
                className="table table-hover align-middle mb-0"
                style={{ fontSize: '13px', tableLayout: 'fixed', width: '100%' }}
              >
                <colgroup>
                  <col style={{ width: '36px' }} />
                  <col style={{ width: '60px' }} />
                  <col style={{ width: '20%' }} />
                  <col style={{ width: '28%' }} />
                  <col style={{ width: '70px' }} />
                  <col style={{ width: '90px' }} />
                  <col style={{ width: '80px' }} />
                  <col style={{ width: '60px' }} />
                </colgroup>
                <thead style={{ background: '#f8f9fa' }}>
                  <tr>
                    {['#', 'Sección', 'Tipo', 'Nombre del Archivo', 'Tamaño', 'Subido', 'Usuario', '⬇'].map((h, i) => (
                      <th
                        key={h}
                        className={`text-muted fw-semibold${i === 7 ? ' text-center' : ''}`}
                        style={{ fontSize: '12px', padding: '10px 12px', whiteSpace: 'nowrap' }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {documentosFiltrados.map((doc, idx) => (
                    <tr key={doc.id}>
                      <td className="text-muted" style={{ padding: '10px 12px' }}>
                        {page * 10 + idx + 1}
                      </td>
                      <td style={{ padding: '10px 12px' }}>
                        <span
                          className="badge rounded-1 fw-normal"
                          style={{ background: '#EAF3DE', color: '#27500A', fontSize: '11px', padding: '3px 7px' }}
                        >
                          {doc.tipoDocumentoSeccion}
                        </span>
                      </td>
                      <TruncCell text={doc.tipoDocumentoNombre} />
                      <TruncCell text={doc.nombreArchivo} color="#185FA5" />
                      <td className="text-muted" style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                        {formatBytes(doc.tamanoBytes)}
                      </td>
                      <td className="text-muted" style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                        {new Date(doc.fechaSubida ?? doc.createdAt).toLocaleDateString('es-PE')}
                      </td>
                      <td className="text-muted" style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                        {doc.usuarioSubida}
                      </td>
                      <td className="text-center" style={{ padding: '10px 12px' }}>
                        <button
                          className="btn btn-sm"
                          title={`Descargar ${doc.nombreArchivo}`}
                          disabled={downloading}
                          onClick={() => handleDownload(doc.id)}
                          style={{
                            width: '30px', height: '30px', padding: 0,
                            color: '#185FA5', background: 'transparent',
                            border: '1px solid #185FA5', borderRadius: '6px',
                          }}
                        >
                          <i className="fas fa-download" style={{ fontSize: '11px' }}></i>
                        </button>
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
    </div>
  );
};

export default DocumentosPage;