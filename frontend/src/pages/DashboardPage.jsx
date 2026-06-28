import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/* ── Colores institucionales ── */
const AZUL   = '#185FA5';
const VERDE  = '#27500A';
const ROJO   = '#791F1F';
const AMBER  = '#854d0e';
const GRIS   = '#6b7280';

/* ── Paleta para el gráfico de barras ── */
const PALETTE = ['#185FA5','#0e3d6e','#2d7dd2','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4'];

/* ─── KPI Card ─── */
const KpiCard = ({ icon, label, value, color = AZUL, bg = '#eff6ff', loading }) => (
  <div className="card border-0 shadow-sm rounded-3 h-100">
    <div className="card-body d-flex align-items-center gap-3 p-3">
      <div
        style={{ width: 48, height: 48, borderRadius: 12, background: bg,
                 display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
      >
        <i className={`fas ${icon}`} style={{ fontSize: 20, color }}></i>
      </div>
      <div>
        <div className="text-muted small mb-0" style={{ fontSize: 12 }}>{label}</div>
        {loading
          ? <div className="placeholder-glow"><span className="placeholder col-6 rounded"></span></div>
          : <div className="fw-bold" style={{ fontSize: 26, color, lineHeight: 1.1 }}>{value ?? 0}</div>
        }
      </div>
    </div>
  </div>
);

/* ─── Barra horizontal SVG simple ─── */
const BarChart = ({ data = [], loading }) => {
  if (loading) return (
    <div className="d-flex flex-column gap-2 mt-2">
      {[1,2,3,4].map(i => (
        <div key={i} className="placeholder-glow">
          <span className="placeholder col-12 rounded" style={{ height: 28 }}></span>
        </div>
      ))}
    </div>
  );
  if (!data.length) return <p className="text-muted small text-center py-3">Sin datos</p>;

  const max = Math.max(...data.map(d => d.cantidad));
  return (
    <div className="d-flex flex-column gap-2 mt-2">
      {data.map((d, i) => (
        <div key={i}>
          <div className="d-flex justify-content-between mb-1" style={{ fontSize: 12 }}>
            <span className="text-truncate" style={{ maxWidth: '70%' }} title={d.area || d.tipoContrato || d.seccion}>
              {d.area || d.tipoContrato || d.seccion}
            </span>
            <span className="fw-semibold">{d.cantidad}</span>
          </div>
          <div className="rounded" style={{ height: 8, background: '#f1f5f9' }}>
            <div
              className="rounded"
              style={{
                height: 8,
                width: `${max > 0 ? (d.cantidad / max) * 100 : 0}%`,
                background: PALETTE[i % PALETTE.length],
                transition: 'width 0.6s ease',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

/* ─── Badge de tipo de alerta ─── */
const AlertaBadge = ({ tipo }) => {
  const cfg = {
    SIN_DOCUMENTOS:  { label: 'Sin documentos',  bg: '#fef3c7', color: '#92400e', icon: 'fa-file-exclamation' },
    SIN_CONTRATO:    { label: 'Sin contrato',     bg: '#fee2e2', color: '#991b1b', icon: 'fa-file-contract'    },
    CONTRATO_VENCIDO:{ label: 'Contrato por vencer', bg: '#fde8d8', color: '#7c3c00', icon: 'fa-clock'         },
  };
  const s = cfg[tipo] || { label: tipo, bg: '#f3f4f6', color: '#374151', icon: 'fa-bell' };
  return (
    <span className="badge fw-normal d-inline-flex align-items-center gap-1"
      style={{ background: s.bg, color: s.color, fontSize: 11, padding: '3px 8px', borderRadius: 6 }}
    >
      <i className={`fas ${s.icon}`} style={{ fontSize: 10 }}></i> {s.label}
    </span>
  );
};

/* ═══════════════════════════════════════════════
   PÁGINA PRINCIPAL
═══════════════════════════════════════════════ */
export default function DashboardPage() {
  const { user }    = useAuth();
  const navigate    = useNavigate();
  const [kpis,    setKpis]    = useState(null);
  const [alertas, setAlertas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingAlertas, setLoadingAlertas] = useState(true);
  const [errorKpis,    setErrorKpis]    = useState(false);
  const [errorAlertas, setErrorAlertas] = useState(false);

  const token = localStorage.getItem('siglu_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    /* KPIs */
    fetch('http://localhost:8080/api/dashboard/indicadores', { headers })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(res => setKpis(res.data))
      .catch(() => setErrorKpis(true))
      .finally(() => setLoading(false));

    /* Alertas (solo ADMIN/OPERADOR) */
    const rol = user?.rol?.toUpperCase();
    if (rol === 'ADMIN' || rol === 'OPERADOR') {
      fetch('http://localhost:8080/api/dashboard/alertas', { headers })
        .then(r => r.ok ? r.json() : Promise.reject())
        .then(res => setAlertas(res.data || []))
        .catch(() => setErrorAlertas(true))
        .finally(() => setLoadingAlertas(false));
    } else {
      setLoadingAlertas(false);
    }
  }, []);

  const rol = user?.rol?.toUpperCase();
  const esAdmin = rol === 'ADMIN' || rol === 'OPERADOR';

  return (
    <div className="container-fluid px-0">

      {/* ── Encabezado ── */}
      <div className="mb-4">
        <h1 className="fs-5 fw-semibold text-dark mb-0">Dashboard</h1>
        <p className="text-muted small mb-0">
          Bienvenido, <strong>{user?.nombreUsuario}</strong> — {new Date().toLocaleDateString('es-PE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* ── KPI Cards ── */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-4 col-xl-2">
          <KpiCard icon="fa-users" label="Total Legajos"      value={kpis?.totalLegajos}     color={AZUL}  bg="#eff6ff" loading={loading} />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <KpiCard icon="fa-user-check" label="Activos"       value={kpis?.legajosActivos}   color="#166534" bg="#f0fdf4" loading={loading} />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <KpiCard icon="fa-user-slash" label="Inactivos"     value={kpis?.legajosInactivos} color="#991b1b" bg="#fef2f2" loading={loading} />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <KpiCard icon="fa-file-alt" label="Documentos"      value={kpis?.totalDocumentos}  color="#6d28d9" bg="#f5f3ff" loading={loading} />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <KpiCard icon="fa-file-contract" label="Contratos Activos" value={kpis?.contratosActivos} color="#0e7490" bg="#ecfeff" loading={loading} />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <KpiCard icon="fa-bell" label="Alertas"             value={alertas.length}         color="#92400e" bg="#fffbeb" loading={loadingAlertas} />
        </div>
      </div>

      {errorKpis && (
        <div className="alert alert-warning small py-2 mb-3">
          <i className="fas fa-exclamation-triangle me-2"></i>
          No se pudieron cargar los indicadores. Verifica que el backend esté corriendo.
        </div>
      )}

      {/* ── Gráficos ── */}
      <div className="row g-3 mb-4">

        {/* Legajos por Área */}
        <div className="col-12 col-md-6 col-xl-4">
          <div className="card border-0 shadow-sm rounded-3 h-100">
            <div className="card-body p-3">
              <div className="d-flex align-items-center gap-2 mb-1">
                <i className="fas fa-building" style={{ color: AZUL, fontSize: 14 }}></i>
                <span className="fw-semibold small">Legajos por Área</span>
              </div>
              <p className="text-muted" style={{ fontSize: 11 }}>Servidores activos con contrato vigente</p>
              <BarChart data={kpis?.porArea || []} loading={loading} />
            </div>
          </div>
        </div>

        {/* Por Tipo de Contrato */}
        <div className="col-12 col-md-6 col-xl-4">
          <div className="card border-0 shadow-sm rounded-3 h-100">
            <div className="card-body p-3">
              <div className="d-flex align-items-center gap-2 mb-1">
                <i className="fas fa-file-contract" style={{ color: '#0e7490', fontSize: 14 }}></i>
                <span className="fw-semibold small">Por Tipo de Contrato</span>
              </div>
              <p className="text-muted" style={{ fontSize: 11 }}>Contratos vigentes clasificados por régimen</p>
              <BarChart data={(kpis?.porTipoContrato || []).map(d => ({ ...d, area: d.tipoContrato }))} loading={loading} />
            </div>
          </div>
        </div>

        {/* Documentos por Sección */}
        <div className="col-12 col-md-6 col-xl-4">
          <div className="card border-0 shadow-sm rounded-3 h-100">
            <div className="card-body p-3">
              <div className="d-flex align-items-center gap-2 mb-1">
                <i className="fas fa-folder-open" style={{ color: '#6d28d9', fontSize: 14 }}></i>
                <span className="fw-semibold small">Documentos por Sección</span>
              </div>
              <p className="text-muted" style={{ fontSize: 11 }}>Total de archivos digitalizados por sección del legajo</p>
              <BarChart data={(kpis?.porSeccion || []).map(d => ({ ...d, area: `Sección ${d.seccion}` }))} loading={loading} />
            </div>
          </div>
        </div>
      </div>

      {/* ── Panel de Alertas (solo ADMIN/OPERADOR) ── */}
      {esAdmin && (
        <div className="card border-0 shadow-sm rounded-3">
          <div
            className="d-flex justify-content-between align-items-center px-4 py-3"
            style={{ borderBottom: '1px solid #f0f0f0' }}
          >
            <div className="d-flex align-items-center gap-2">
              <i className="fas fa-bell" style={{ color: '#92400e', fontSize: 14 }}></i>
              <span className="fw-semibold small">Alertas del Sistema</span>
              {alertas.length > 0 && (
                <span className="badge rounded-pill" style={{ background: '#fef3c7', color: '#92400e', fontSize: 11 }}>
                  {alertas.length}
                </span>
              )}
            </div>
            <span className="text-muted" style={{ fontSize: 11 }}>
              Servidores que requieren atención
            </span>
          </div>

          {loadingAlertas ? (
            <div className="d-flex align-items-center justify-content-center py-5 gap-2 text-muted">
              <i className="fas fa-circle-notch fa-spin" style={{ color: AZUL }}></i>
              <span className="small">Verificando alertas...</span>
            </div>
          ) : errorAlertas ? (
            <div className="px-4 py-3">
              <p className="text-muted small mb-0">No se pudieron cargar las alertas.</p>
            </div>
          ) : alertas.length === 0 ? (
            <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
              <i className="fas fa-check-circle fs-1" style={{ color: '#bbf7d0' }}></i>
              <span className="small fw-medium text-success">Sin alertas pendientes</span>
              <span className="small">Todos los legajos están en orden</span>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0" style={{ fontSize: 13 }}>
                <thead style={{ background: '#f8f9fa' }}>
                  <tr>
                    {['DNI','Servidor','Área','Tipo de Alerta','Detalle','Acción'].map(h => (
                      <th key={h} className="text-muted fw-semibold" style={{ fontSize: 12, padding: '10px 14px', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {alertas.map((a, idx) => (
                    <tr key={idx}>
                      <td style={{ padding: '10px 14px', fontFamily: 'monospace' }}>{a.dni}</td>
                      <td style={{ padding: '10px 14px', fontWeight: 500 }}>{a.nombreCompleto}</td>
                      <td className="text-muted" style={{ padding: '10px 14px' }}>{a.area || '—'}</td>
                      <td style={{ padding: '10px 14px' }}><AlertaBadge tipo={a.tipoAlerta} /></td>
                      <td className="text-muted" style={{ padding: '10px 14px', fontSize: 12 }}>{a.descripcion}</td>
                      <td style={{ padding: '10px 14px' }}>
                        <button
                          className="btn btn-sm"
                          style={{ fontSize: 11, padding: '3px 10px', color: AZUL, border: `1px solid ${AZUL}`, borderRadius: 6 }}
                          onClick={() => navigate(`/colaboradores/${a.colaboradorId}`)}
                        >
                          <i className="fas fa-arrow-right me-1" style={{ fontSize: 10 }}></i>Ver legajo
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}