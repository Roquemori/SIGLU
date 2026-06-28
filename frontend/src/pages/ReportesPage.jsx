import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { reporteApi } from '../api/reporteApi';
import { getAreas } from '../api/areaApi';

/* ── Tipos de contrato hardcodeados (no hay endpoint) ── */
const TIPOS_CONTRATO = [
  { id: 1, nombre: 'CAS' },
  { id: 2, nombre: 'Decreto Legislativo 276' },
  { id: 3, nombre: 'Decreto Legislativo 728' },
  { id: 4, nombre: 'Ley 30057 - SERVIR' },
  { id: 5, nombre: 'Otro' },
];

/* ── Badge de tipo de alerta ── */
const AlertaBadge = ({ tipo }) => {
  const cfg = {
    SIN_DOCUMENTOS:   { label: 'Sin documentos',      bg: '#fef3c7', color: '#92400e' },
    SIN_CONTRATO:     { label: 'Sin contrato',         bg: '#fee2e2', color: '#991b1b' },
    CONTRATO_VENCIDO: { label: 'Contrato por vencer',  bg: '#fde8d8', color: '#7c3c00' },
  };
  const s = cfg[tipo] || { label: tipo, bg: '#f3f4f6', color: '#374151' };
  return (
    <span className="badge fw-normal rounded-1"
      style={{ background: s.bg, color: s.color, fontSize: '11px', padding: '3px 8px' }}>
      {s.label}
    </span>
  );
};

const ReportesPage = () => {
  const navigate = useNavigate();
  const [page, setPage]         = useState(0);
  const [aplicar, setAplicar]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const [exporting, setExporting] = useState('');
  const [reportes, setReportes]   = useState([]);
  const [totalPages, setTotalPages]       = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [areas, setAreas]   = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [loadingAlertas, setLoadingAlertas] = useState(true);
  const [error, setError]   = useState('');
  const [filtros, setFiltros] = useState({
    area: '', estado: '', tipoContratoNombre: '', fechaInicio: '', fechaFin: '',
  });

  /* ── Cargar áreas y alertas al montar ── */
  useEffect(() => {
    // Áreas: getAreas() devuelve response donde response.data es el array directo
    getAreas()
      .then(res => setAreas(Array.isArray(res.data) ? res.data : res.data?.data || []))
      .catch(console.error);

    // Alertas de contratos próximos a vencer
    const token = localStorage.getItem('siglu_token');
    fetch('http://localhost:8080/api/dashboard/alertas', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.ok ? r.json() : null)
      .then(res => {
        if (res) {
          // Filtrar solo contratos por vencer
          const porVencer = (res.data || []).filter(a => a.tipoAlerta === 'CONTRATO_VENCIDO');
          setAlertas(res.data || []);
        }
      })
      .catch(console.error)
      .finally(() => setLoadingAlertas(false));
  }, []);

  /* ── Construir body del POST ── */
  const buildBody = (f) => ({
    area:           f.area               || null,
    estado:         f.estado !== ''      ? f.estado === 'true' : null,
    // Filtrar por nombre de tipo contrato: buscar el id correspondiente
    tipoContratoId: f.tipoContratoNombre
      ? (TIPOS_CONTRATO.find(t => t.nombre === f.tipoContratoNombre)?.id || null)
      : null,
    fechaInicio:    f.fechaInicio        || null,
    fechaFin:       f.fechaFin           || null,
  });

  /* ── Ejecutar reporte ── */
  const ejecutarReporte = (filtrosActuales, paginaActual) => {
    setLoading(true);
    setError('');
    reporteApi.generar(buildBody(filtrosActuales), paginaActual, 10)
      .then(res => {
        const d = res?.data?.data || res?.data || res;
        setReportes(d.content          || []);
        setTotalPages(d.totalPages     || 0);
        setTotalElements(d.totalElements || 0);
      })
      .catch(() => setError('Error al generar el reporte.'))
      .finally(() => setLoading(false));
  };

  /* Paginación */
  useEffect(() => {
    if (!aplicar) return;
    ejecutarReporte(filtros, page);
  }, [page]);

  const handleGenerar = () => {
    setPage(0);
    setAplicar(true);
    ejecutarReporte(filtros, 0);
  };

  const handleLimpiar = () => {
    setFiltros({ area: '', estado: '', tipoContratoNombre: '', fechaInicio: '', fechaFin: '' });
    setAplicar(false);
    setReportes([]);
    setTotalPages(0);
    setTotalElements(0);
    setError('');
  };

  const setFiltro = (k, v) => setFiltros(f => ({ ...f, [k]: v }));

  /* ── Exportar ── */
  const handleExport = async (tipo) => {
    setExporting(tipo);
    try {
      const body = buildBody(filtros);
      if (tipo === 'excel') await reporteApi.exportarExcel(body);
      else                  await reporteApi.exportarPdf(body);
    } catch {
      alert(`Error al exportar ${tipo.toUpperCase()}`);
    } finally {
      setExporting('');
    }
  };

  const from = totalElements === 0 ? 0 : page * 10 + 1;
  const to   = Math.min((page + 1) * 10, totalElements);
  const filtrosActivos = Object.values(filtros).filter(Boolean).length;

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i)
    .filter(i => i === 0 || i === totalPages - 1 || Math.abs(i - page) <= 1)
    .reduce((acc, i, idx, arr) => {
      if (idx > 0 && i - arr[idx - 1] > 1) acc.push('...');
      acc.push(i);
      return acc;
    }, []);

  /* Alertas separadas por tipo */
  const contratosVencer  = alertas.filter(a => a.tipoAlerta === 'CONTRATO_VENCIDO');
  const sinContrato      = alertas.filter(a => a.tipoAlerta === 'SIN_CONTRATO');
  const sinDocumentos    = alertas.filter(a => a.tipoAlerta === 'SIN_DOCUMENTOS');

  return (
    <div className="container-fluid px-0">

      {/* ── Encabezado ── */}
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div>
          <h1 className="fs-5 fw-semibold text-dark mb-0">Reportes de Legajos</h1>
          <p className="text-muted small mb-0">Genera y exporta reportes filtrados de servidores</p>
        </div>
        {aplicar && totalElements > 0 && (
          <div className="d-flex gap-2">
            <button className="btn btn-sm btn-outline-success d-flex align-items-center gap-1"
              onClick={() => handleExport('excel')} disabled={!!exporting}>
              {exporting === 'excel'
                ? <i className="fas fa-circle-notch fa-spin" style={{ fontSize: '11px' }}></i>
                : <i className="fas fa-file-excel" style={{ fontSize: '11px' }}></i>}
              Excel
            </button>
            <button className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1"
              onClick={() => handleExport('pdf')} disabled={!!exporting}>
              {exporting === 'pdf'
                ? <i className="fas fa-circle-notch fa-spin" style={{ fontSize: '11px' }}></i>
                : <i className="fas fa-file-pdf" style={{ fontSize: '11px' }}></i>}
              PDF
            </button>
          </div>
        )}
      </div>

      {/* ══ PANEL ALERTAS — Contratos próximos a vencer ══ */}
      {!loadingAlertas && alertas.length > 0 && (
        <div className="card border-0 shadow-sm rounded-3 mb-3"
          style={{ borderLeft: '4px solid #f59e0b !important' }}>
          <div className="card-body p-0">
            {/* Header alertas */}
            <div className="d-flex align-items-center gap-2 px-3 py-2"
              style={{ borderBottom: '1px solid #f0f0f0', background: '#fffbeb' }}>
              <i className="fas fa-bell" style={{ color: '#92400e', fontSize: '14px' }}></i>
              <span className="fw-semibold small" style={{ color: '#92400e' }}>
                Alertas del Sistema
              </span>
              <span className="badge rounded-pill ms-1"
                style={{ background: '#fef3c7', color: '#92400e', fontSize: '10px' }}>
                {alertas.length}
              </span>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0" style={{ fontSize: '13px' }}>
                <thead style={{ background: '#fafafa' }}>
                  <tr>
                    {['DNI','Servidor','Área','Tipo de Alerta','Detalle',''].map(h => (
                      <th key={h} className="text-muted fw-semibold"
                        style={{ fontSize: '12px', padding: '8px 12px', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {alertas.map((a, idx) => (
                    <tr key={idx}>
                      <td style={{ padding: '8px 12px', fontFamily: 'monospace', fontSize: '12px' }}>{a.dni}</td>
                      <td className="fw-medium" style={{ padding: '8px 12px' }}>{a.nombreCompleto}</td>
                      <td className="text-muted" style={{ padding: '8px 12px', fontSize: '12px' }}>{a.area || '—'}</td>
                      <td style={{ padding: '8px 12px' }}><AlertaBadge tipo={a.tipoAlerta} /></td>
                      <td className="text-muted" style={{ padding: '8px 12px', fontSize: '12px' }}>{a.descripcion}</td>
                      <td style={{ padding: '8px 12px' }}>
                        {a.colaboradorId && (
                          <button className="btn btn-sm"
                            style={{ fontSize: '11px', padding: '2px 8px', color: '#185FA5',
                                     border: '1px solid #185FA5', borderRadius: '6px' }}
                            onClick={() => navigate(`/colaboradores/${a.colaboradorId}`)}>
                            Ver legajo
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── Filtros ── */}
      <div className="card border-0 shadow-sm rounded-3 mb-3">
        <div className="card-body p-3 p-md-4">
          <div className="d-flex align-items-center gap-2 mb-3">
            <i className="fas fa-filter" style={{ color: '#185FA5', fontSize: '14px' }}></i>
            <span className="fw-semibold small">Filtros</span>
            {filtrosActivos > 0 && (
              <span className="badge rounded-pill"
                style={{ background: '#185FA5', color: '#fff', fontSize: '10px' }}>
                {filtrosActivos}
              </span>
            )}
          </div>

          <div className="row g-3 mb-3">
            {/* Área */}
            <div className="col-12 col-sm-6 col-lg-4">
              <label className="form-label small fw-medium mb-1">Área</label>
              <select className="form-select form-select-sm" value={filtros.area}
                onChange={e => setFiltro('area', e.target.value)}>
                <option value="">Todas las áreas</option>
                {areas.map(a => <option key={a.id} value={a.nombre}>{a.nombre}</option>)}
              </select>
            </div>

            {/* Estado */}
            <div className="col-12 col-sm-6 col-lg-4">
              <label className="form-label small fw-medium mb-1">Estado</label>
              <select className="form-select form-select-sm" value={filtros.estado}
                onChange={e => setFiltro('estado', e.target.value)}>
                <option value="">Todos</option>
                <option value="true">Activos</option>
                <option value="false">Inactivos</option>
              </select>
            </div>

            {/* Tipo de contrato */}
            <div className="col-12 col-sm-6 col-lg-4">
              <label className="form-label small fw-medium mb-1">Tipo de Contrato</label>
              <select className="form-select form-select-sm" value={filtros.tipoContratoNombre}
                onChange={e => setFiltro('tipoContratoNombre', e.target.value)}>
                <option value="">Todos</option>
                {TIPOS_CONTRATO.map(t => (
                  <option key={t.id} value={t.nombre}>{t.nombre}</option>
                ))}
              </select>
            </div>

            {/* Fecha inicio */}
            <div className="col-12 col-sm-6 col-lg-4">
              <label className="form-label small fw-medium mb-1">Fecha de Inicio del Contrato (desde)</label>
              <input type="date" className="form-control form-control-sm"
                value={filtros.fechaInicio} onChange={e => setFiltro('fechaInicio', e.target.value)} />
            </div>

            {/* Fecha fin */}
            <div className="col-12 col-sm-6 col-lg-4">
              <label className="form-label small fw-medium mb-1">Fecha de Fin del Contrato (hasta)</label>
              <input type="date" className="form-control form-control-sm"
                value={filtros.fechaFin} min={filtros.fechaInicio || undefined}
                onChange={e => setFiltro('fechaFin', e.target.value)} />
            </div>
          </div>

          <div className="d-flex gap-2 justify-content-end">
            <button className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
              onClick={handleLimpiar} disabled={!filtrosActivos && !aplicar}>
              <i className="fas fa-eraser" style={{ fontSize: '11px' }}></i> Limpiar
            </button>
            <button className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={handleGenerar} disabled={loading}>
              {loading
                ? <><i className="fas fa-circle-notch fa-spin" style={{ fontSize: '11px' }}></i> Generando...</>
                : <><i className="fas fa-chart-bar" style={{ fontSize: '11px' }}></i> Generar Reporte</>}
            </button>
          </div>
        </div>
      </div>

      {/* ── Resultados ── */}
      <div className="card border-0 shadow-sm rounded-3" style={{ overflow: 'hidden' }}>
        <div className="d-flex justify-content-between align-items-center px-4 py-2"
          style={{ borderBottom: '1px solid #f0f0f0', background: '#fafafa' }}>
          <span className="small fw-semibold text-dark">
            <i className="fas fa-list me-2 text-muted"></i>
            Resultados
            {!loading && totalElements > 0 && (
              <span className="text-muted fw-normal ms-1">({totalElements} registros)</span>
            )}
          </span>
        </div>

        {error && (
          <div className="alert alert-danger m-3 py-2 small">
            <i className="fas fa-exclamation-circle me-2"></i>{error}
          </div>
        )}

        {loading ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
            <i className="fas fa-circle-notch fa-spin fs-4" style={{ color: '#185FA5' }}></i>
            <span className="small">Generando reporte...</span>
          </div>

        ) : !aplicar ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
            <i className="fas fa-chart-pie fs-1" style={{ color: '#d1d5db' }}></i>
            <span className="small fw-medium">Ningún reporte generado</span>
            <span className="small">Aplica filtros y presiona <strong>Generar Reporte</strong></span>
          </div>

        ) : reportes.length === 0 ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
            <i className="fas fa-search fs-1" style={{ color: '#d1d5db' }}></i>
            <span className="small">Sin resultados con los filtros aplicados</span>
            <button className="btn btn-sm btn-link p-0" onClick={handleLimpiar}>Limpiar filtros</button>
          </div>

        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0"
                style={{ fontSize: '13px', tableLayout: 'fixed', width: '100%' }}>
                <colgroup>
                  <col style={{ width: '36px' }} />
                  <col style={{ width: '88px' }} />
                  <col style={{ width: '20%'  }} />
                  <col style={{ width: '16%'  }} />
                  <col style={{ width: '18%'  }} />
                  <col style={{ width: '16%'  }} />
                  <col style={{ width: '85px' }} />
                  <col style={{ width: '75px' }} />
                </colgroup>
                <thead style={{ background: '#f8f9fa' }}>
                  <tr>
                    {['#','DNI','Nombre Completo','Área','Tipo Contrato','Puesto','F. Inicio','Estado'].map(h => (
                      <th key={h} className="text-muted fw-semibold"
                        style={{ fontSize: '12px', padding: '10px 12px', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reportes.map((item, idx) => (
                    <tr key={item.id ?? idx} style={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/colaboradores/${item.id}`)}>
                      <td className="text-muted" style={{ padding: '10px 12px' }}>{page * 10 + idx + 1}</td>
                      <td style={{ padding: '10px 12px', fontFamily: 'monospace' }}>{item.dni}</td>
                      <td className="fw-medium"
                        title={`${item.nombres} ${item.apellidoPaterno} ${item.apellidoMaterno || ''}`}
                        style={{ padding: '10px 12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.nombres} {item.apellidoPaterno} {item.apellidoMaterno || ''}
                      </td>
                      <td className="text-muted" title={item.area}
                        style={{ padding: '10px 12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.area || '—'}
                      </td>
                      <td className="text-muted" title={item.tipoContrato}
                        style={{ padding: '10px 12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.tipoContrato || '—'}
                      </td>
                      <td className="text-muted" title={item.puesto}
                        style={{ padding: '10px 12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.puesto || '—'}
                      </td>
                      <td className="text-muted" style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                        {item.fechaInicio ? new Date(item.fechaInicio).toLocaleDateString('es-PE') : '—'}
                      </td>
                      <td style={{ padding: '10px 12px' }}>
                        <span className="badge rounded-pill fw-normal"
                          style={{
                            background: item.estado ? '#EAF3DE' : '#FCEBEB',
                            color:      item.estado ? '#27500A' : '#791F1F',
                            fontSize: '11px', padding: '3px 9px',
                          }}>
                          {item.estado ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="d-flex justify-content-between align-items-center px-3 py-2"
                style={{ borderTop: '1px solid #f0f0f0' }}>
                <span className="text-muted small">Mostrando {from}–{to} de {totalElements}</span>
                <nav>
                  <ul className="pagination pagination-sm mb-0">
                    <li className={`page-item ${page === 0 ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setPage(p => Math.max(0, p - 1))}>
                        <i className="fas fa-chevron-left" style={{ fontSize: '11px' }}></i>
                      </button>
                    </li>
                    {pageNumbers.map((i, idx) =>
                      i === '...' ? (
                        <li key={`d-${idx}`} className="page-item disabled"><span className="page-link">…</span></li>
                      ) : (
                        <li key={i} className={`page-item ${page === i ? 'active' : ''}`}>
                          <button className="page-link" onClick={() => setPage(i)}>{i + 1}</button>
                        </li>
                      )
                    )}
                    <li className={`page-item ${page + 1 >= totalPages ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}>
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

export default ReportesPage;