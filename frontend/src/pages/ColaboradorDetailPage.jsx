import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Tabs, Tab } from 'react-bootstrap';
import { colaboradorApi } from '../api/colaboradorApi';
import FamiliaresList    from '../components/FamiliaresList';
import EducacionList     from '../components/EducacionList';
import CapacitacionList  from '../components/CapacitacionList';
import DocumentoLista    from '../components/DocumentoLista';
import ContratoList      from '../components/ContratoList';

/* ─── Avatar con foto o iniciales ─── */
const Avatar = ({ nombre, apellido, fotoUrl, onChange }) => {
  const inputRef = useRef(null);
  const initials = `${nombre?.[0] || ''}${apellido?.[0] || ''}`.toUpperCase() || '??';

  return (
    <div
      style={{ position: 'relative', width: '96px', height: '96px', flexShrink: 0, cursor: 'pointer' }}
      onClick={() => inputRef.current?.click()}
      title="Cambiar foto"
    >
      {fotoUrl ? (
        <img
          src={fotoUrl}
          alt="Foto de perfil"
          style={{ width: '96px', height: '96px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #fff', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}
        />
      ) : (
        <div
          style={{
            width: '96px', height: '96px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #185FA5 0%, #0e3d6e 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '28px', fontWeight: '700', color: '#fff',
            border: '3px solid #fff', boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          }}
        >
          {initials}
        </div>
      )}
      {/* Overlay cámara */}
      <div
        style={{
          position: 'absolute', bottom: 0, right: 0,
          width: '28px', height: '28px', borderRadius: '50%',
          background: '#185FA5', border: '2px solid #fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        <i className="fas fa-camera" style={{ fontSize: '11px', color: '#fff' }}></i>
      </div>
      <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onChange} />
    </div>
  );
};

/* ─── Chip de información ─── */
const InfoChip = ({ icon, text, color = '#166534', bg = '#f0fdf4' }) => (
  <span
    className="d-inline-flex align-items-center gap-1 badge fw-normal"
    style={{ background: bg, color, fontSize: '12px', padding: '5px 12px', borderRadius: '20px' }}
  >
    <i className={`fas ${icon}`} style={{ fontSize: '11px' }}></i> {text}
  </span>
);

/* ─── Campo de formulario Bootstrap ─── */
const Field = ({ label, error, required, children }) => (
  <div className="mb-3">
    <label className="form-label small fw-medium mb-1">
      {label} {required && <span className="text-danger">*</span>}
    </label>
    {children}
    {error && <div className="text-danger" style={{ fontSize: '11px', marginTop: '3px' }}>{error}</div>}
  </div>
);

/* ═══════════════════════════════════════════════════
   PÁGINA PRINCIPAL
═══════════════════════════════════════════════════ */
export default function ColaboradorDetailPage() {
  const { id }   = useParams();          // undefined → modo creación
  const navigate = useNavigate();
  const isNew    = !id;

  const [colaborador,    setColaborador]    = useState(null);
  const [contratoActivo, setContratoActivo] = useState(null);
  const [loading,        setLoading]        = useState(!isNew);
  const [saving,         setSaving]         = useState(false);
  const [saved,          setSaved]          = useState(false);
  const [serverError,    setServerError]    = useState('');
  const [fotoUrl,        setFotoUrl]        = useState(null);
  const [fotoFile,       setFotoFile]       = useState(null);

  // ── Informe escalafonario ──
  const [generandoInforme, setGenerandoInforme] = useState(false);

  const handleDescargarInforme = async () => {
    setGenerandoInforme(true);
    try {
      const token = localStorage.getItem('siglu_token');
      const res   = await fetch(`http://localhost:8080/api/informe-escalafonario/${id}/pdf`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Error al generar informe');
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `informe_escalafonario_${colaborador?.dni || id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Error al generar el Informe Escalafonario');
    } finally {
      setGenerandoInforme(false);
    }
  };

  const {
    register, handleSubmit, reset, watch,
    formState: { errors, isDirty },
  } = useForm();

  const nombres        = watch('nombres')        || '';
  const apellidoPaterno = watch('apellidoPaterno') || '';

  /* ── Carga de datos (modo edición) ── */
  useEffect(() => {
    if (isNew) return;
    const fetchData = async () => {
      try {
        const res = await colaboradorApi.getById(id);
        const col = res.data;
        setColaborador(col);
        setFotoUrl(col.fotoUrl || null);
        reset({
          dni:            col.dni            || '',
          nombres:        col.nombres        || '',
          apellidoPaterno: col.apellidoPaterno || '',
          apellidoMaterno: col.apellidoMaterno || '',
          correoPersonal: col.correoPersonal  || '',
          telefono:       col.telefono        || '',
          fechaNacimiento: col.fechaNacimiento || '',
          sexo:           col.sexo            || '',
          estadoCivil:    col.estadoCivil     || '',
          direccion:      col.direccion       || '',
        });
        try {
          const cr = await colaboradorApi.getContratoActivo(id);
          setContratoActivo(cr.data);
        } catch { /* sin contrato activo */ }
      } catch {
        alert('Error al cargar colaborador');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  /* ── Guardar (crear o actualizar) ── */
  const onSubmit = async (data) => {
    setSaving(true);
    setServerError('');
    try {
      let savedId = id;
      if (isNew) {
        const res = await colaboradorApi.create(data);
        savedId = res.data?.id || res.data?.data?.id;
      } else {
        await colaboradorApi.update(id, data);
      }
      /* Subir foto si se seleccionó */
      if (fotoFile && savedId && colaboradorApi.uploadFoto) {
        const fd = new FormData();
        fd.append('foto', fotoFile);
        await colaboradorApi.uploadFoto(savedId, fd);
      }
      if (isNew) {
        navigate(`/colaboradores/${savedId}`);
      } else {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      }
    } catch (err) {
      setServerError(err.response?.data?.message || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  /* ── Cambio de foto ── */
  const handleFotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFotoFile(file);
    setFotoUrl(URL.createObjectURL(file));
  };

  const nombreCompleto = [colaborador?.nombres, colaborador?.apellidoPaterno, colaborador?.apellidoMaterno]
    .filter(Boolean).join(' ');

  /* ── Loading ── */
  if (loading) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
        <i className="fas fa-circle-notch fa-spin fs-4" style={{ color: '#185FA5' }}></i>
        <span className="small">Cargando colaborador...</span>
      </div>
    );
  }

  /* ─────────────────────────────────────────────────
     RENDER
  ───────────────────────────────────────────────── */
  return (
    <div className="container-fluid px-0">

      {/* ── Botón volver ── */}
      <button
        className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1 mb-3"
        onClick={() => navigate('/colaboradores')}
      >
        <i className="fas fa-arrow-left" style={{ fontSize: '11px' }}></i> Colaboradores
      </button>

      <form onSubmit={handleSubmit(onSubmit)}>

        {/* ══ HEADER ESTILO ODOO ══ */}
        <div
          className="card border-0 shadow-sm rounded-3 mb-3"
          style={{ background: 'linear-gradient(to right, #f8fafc, #fff)' }}
        >
          <div className="card-body p-4">
            <div className="d-flex align-items-start gap-4 flex-wrap">

              {/* Avatar */}
              <Avatar
                nombre={nombres}
                apellido={apellidoPaterno}
                fotoUrl={fotoUrl}
                onChange={handleFotoChange}
              />

              {/* Info principal */}
              <div className="flex-grow-1 min-width-0">
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                  <div>
                    {/* Nombre (editable inline) */}
                    {isNew || isDirty ? (
                      <div className="d-flex gap-2 flex-wrap mb-1">
                        <input
                          {...register('nombres', { required: 'Requerido' })}
                          className="form-control form-control-sm"
                          placeholder="Nombres *"
                          style={{ maxWidth: '200px', fontWeight: '600', fontSize: '15px' }}
                        />
                        <input
                          {...register('apellidoPaterno', { required: 'Requerido' })}
                          className="form-control form-control-sm"
                          placeholder="Ap. Paterno *"
                          style={{ maxWidth: '160px', fontWeight: '600', fontSize: '15px' }}
                        />
                        <input
                          {...register('apellidoMaterno')}
                          className="form-control form-control-sm"
                          placeholder="Ap. Materno"
                          style={{ maxWidth: '160px', fontSize: '15px' }}
                        />
                      </div>
                    ) : (
                      <h2 className="fw-semibold mb-1" style={{ fontSize: '22px', color: '#1e293b' }}>
                        {nombreCompleto || 'Nuevo Colaborador'}
                        {colaborador?.activo === false && (
                          <span className="badge ms-2 fw-normal" style={{ background: '#FCEBEB', color: '#791F1F', fontSize: '12px', verticalAlign: 'middle' }}>
                            Inactivo
                          </span>
                        )}
                      </h2>
                    )}

                    {/* DNI + correo + teléfono */}
                    <div className="d-flex flex-wrap gap-3 mt-1" style={{ fontSize: '13px', color: '#6b7280' }}>
                      {colaborador?.dni && (
                        <span><i className="fas fa-id-card me-1"></i>{colaborador.dni}</span>
                      )}
                      {colaborador?.correoPersonal && (
                        <span><i className="fas fa-envelope me-1"></i>{colaborador.correoPersonal}</span>
                      )}
                      {colaborador?.telefono && (
                        <span><i className="fas fa-phone me-1"></i>{colaborador.telefono}</span>
                      )}
                    </div>

                    {/* Chips de contrato activo */}
                    {contratoActivo && (
                      <div className="d-flex flex-wrap gap-2 mt-2">
                        <InfoChip icon="fa-briefcase" text={contratoActivo.puestoTrabajoNombre || 'Sin puesto'} />
                        <InfoChip icon="fa-building"  text={contratoActivo.areaNombre          || 'Sin área'  } />
                        {contratoActivo.regimenLaboral && (
                          <InfoChip icon="fa-file-contract" text={contratoActivo.regimenLaboral} bg="#eff6ff" color="#1d4ed8" />
                        )}
                        {contratoActivo.fechaInicio && (
                          <InfoChip icon="fa-calendar-alt" text={`Desde: ${new Date(contratoActivo.fechaInicio).toLocaleDateString('es-PE')}`} bg="#fefce8" color="#854d0e" />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Botones de acción */}
                  <div className="d-flex gap-2 align-items-center">
                    {saved && (
                      <span className="text-success small d-flex align-items-center gap-1">
                        <i className="fas fa-check-circle"></i> Guardado
                      </span>
                    )}
                    {serverError && (
                      <span className="text-danger small">{serverError}</span>
                    )}
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => navigate('/colaboradores')}
                    >
                      Descartar
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
                      onClick={handleDescargarInforme}
                      disabled={generandoInforme || isNew}
                      title="Descargar Informe Escalafonario (Directiva N°236-MINSA)"
                    >
                      {generandoInforme
                        ? <><i className="fas fa-circle-notch fa-spin" style={{ fontSize: '11px' }}></i> Generando...</>
                        : <><i className="fas fa-file-pdf" style={{ fontSize: '11px' }}></i> Informe Escalafonario</>
                      }
                    </button>

                    <button
                      type="submit"
                      className="btn btn-sm btn-primary d-flex align-items-center gap-1"
                      disabled={saving}
                    >
                      {saving
                        ? <><i className="fas fa-circle-notch fa-spin" style={{ fontSize: '11px' }}></i> Guardando...</>
                        : isNew ? 'Crear Colaborador' : 'Guardar Cambios'
                      }
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ══ TABS ══ */}
        <div className="card border-0 shadow-sm rounded-3">
          <div className="card-body p-3 p-md-4">
            <Tabs defaultActiveKey="personal" id="colaborador-tabs" className="mb-4">

              {/* ── TAB: PERSONAL ── */}
              <Tab eventKey="personal" title="Personal">
                <div className="row g-3 mt-1">

                  {/* Columna izquierda */}
                  <div className="col-12 col-md-6">
                    <p className="text-muted fw-semibold small text-uppercase mb-3" style={{ letterSpacing: '0.05em' }}>
                      Identificación
                    </p>

                    <Field label="DNI" required error={errors.dni?.message}>
                      <input
                        {...register('dni', {
                          required: 'El DNI es requerido',
                          pattern: { value: /^\d{8}$/, message: 'Debe tener 8 dígitos' },
                        })}
                        className={`form-control form-control-sm ${errors.dni ? 'is-invalid' : ''}`}
                        placeholder="12345678"
                        maxLength={8}
                      />
                    </Field>

                    <Field label="Nombres" required error={errors.nombres?.message}>
                      <input
                        {...register('nombres', { required: 'Requerido' })}
                        className={`form-control form-control-sm ${errors.nombres ? 'is-invalid' : ''}`}
                      />
                    </Field>

                    <Field label="Apellido Paterno" required error={errors.apellidoPaterno?.message}>
                      <input
                        {...register('apellidoPaterno', { required: 'Requerido' })}
                        className={`form-control form-control-sm ${errors.apellidoPaterno ? 'is-invalid' : ''}`}
                      />
                    </Field>

                    <Field label="Apellido Materno">
                      <input
                        {...register('apellidoMaterno')}
                        className="form-control form-control-sm"
                      />
                    </Field>

                    <Field label="Fecha de Nacimiento">
                      <input
                        type="date"
                        {...register('fechaNacimiento')}
                        className="form-control form-control-sm"
                      />
                    </Field>

                    <div className="row g-3">
                      <div className="col-6">
                        <Field label="Sexo">
                          <select {...register('sexo')} className="form-select form-select-sm">
                            <option value="">—</option>
                            <option value="M">Masculino</option>
                            <option value="F">Femenino</option>
                          </select>
                        </Field>
                      </div>
                      <div className="col-6">
                        <Field label="Estado Civil">
                          <select {...register('estadoCivil')} className="form-select form-select-sm">
                            <option value="">—</option>
                            <option value="SOLTERO">Soltero/a</option>
                            <option value="CASADO">Casado/a</option>
                            <option value="CONVIVIENTE">Conviviente</option>
                            <option value="DIVORCIADO">Divorciado/a</option>
                            <option value="VIUDO">Viudo/a</option>
                          </select>
                        </Field>
                      </div>
                    </div>
                  </div>

                  {/* Columna derecha */}
                  <div className="col-12 col-md-6">
                    <p className="text-muted fw-semibold small text-uppercase mb-3" style={{ letterSpacing: '0.05em' }}>
                      Contacto
                    </p>

                    <Field label="Correo Electrónico">
                      <div className="input-group input-group-sm">
                        <span className="input-group-text text-muted bg-white">
                          <i className="fas fa-envelope" style={{ fontSize: '12px' }}></i>
                        </span>
                        <input
                          type="email"
                          {...register('correoPersonal')}
                          className="form-control"
                          placeholder="correo@ejemplo.com"
                        />
                      </div>
                    </Field>

                    <Field label="Teléfono">
                      <div className="input-group input-group-sm">
                        <span className="input-group-text text-muted bg-white">
                          <i className="fas fa-phone" style={{ fontSize: '12px' }}></i>
                        </span>
                        <input
                          {...register('telefono')}
                          className="form-control"
                          placeholder="999 999 999"
                        />
                      </div>
                    </Field>

                    <Field label="Dirección">
                      <textarea
                        {...register('direccion')}
                        className="form-control form-control-sm"
                        rows={4}
                        placeholder="Jr. Ejemplo 123, Yurimaguas..."
                      />
                    </Field>
                  </div>
                </div>

                {/* Alerta de error global */}
                {serverError && (
                  <div className="alert alert-danger alert-sm mt-3 py-2" style={{ fontSize: '13px' }}>
                    <i className="fas fa-exclamation-circle me-2"></i>{serverError}
                  </div>
                )}
              </Tab>

              {/* ── TAB: CONTRATO ── */}
              <Tab eventKey="contrato" title="Contrato" disabled={isNew}>
                {!isNew && (
                  <ContratoList
                    colaboradorId={parseInt(id)}
                    colaboradorNombre={nombreCompleto}
                  />
                )}
              </Tab>

              {/* ── TAB: FAMILIARES ── */}
              <Tab eventKey="familiares" title="Familiares" disabled={isNew}>
                {!isNew && <FamiliaresList colaboradorId={parseInt(id)} />}
              </Tab>

              {/* ── TAB: EDUCACIÓN ── */}
              <Tab eventKey="educacion" title="Educación" disabled={isNew}>
                {!isNew && <EducacionList colaboradorId={parseInt(id)} />}
              </Tab>

              {/* ── TAB: CAPACITACIÓN ── */}
              <Tab eventKey="capacitacion" title="Capacitación" disabled={isNew}>
                {!isNew && <CapacitacionList colaboradorId={parseInt(id)} />}
              </Tab>

              {/* ── TAB: DOCUMENTOS ── */}
              <Tab eventKey="documentos" title="Documentos" disabled={isNew}>
                {!isNew && <DocumentoLista colaboradorId={parseInt(id)} />}
              </Tab>

            </Tabs>
          </div>
        </div>

      </form>
    </div>
  );
}