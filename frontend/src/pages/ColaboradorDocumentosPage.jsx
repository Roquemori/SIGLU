import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { documentoApi } from '../api/documentoApi';
import { colaboradorApi } from '../api/colaboradorApi';
import { tipoDocumentoApi } from '../api/tipoDocumentoApi';

/* ── Uploader inline (sin modal externo) ── */
const UploaderPanel = ({ colaboradorId, onSuccess, onCancel }) => {
  const [tipoDocumentoId, setTipoDocumentoId] = useState('');
  const [selectedFile,    setSelectedFile]    = useState(null);
  const [uploading,       setUploading]       = useState(false);
  const [error,           setError]           = useState('');
  const { data: tiposData } = useFetch(() => tipoDocumentoApi.getAll(), []);
  const tiposDocumento = tiposData?.data || tiposData || [];

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { setError('El archivo no puede superar 10 MB'); return; }
    const allowed = ['application/pdf','image/jpeg','image/png','application/msword',
                     'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(file.type)) { setError('Solo PDF, JPEG, PNG, DOC, DOCX'); return; }
    setSelectedFile(file); setError('');
  };

  const handleUpload = async () => {
    if (!selectedFile)    { setError('Selecciona un archivo'); return; }
    if (!tipoDocumentoId) { setError('Selecciona el tipo de documento'); return; }
    setUploading(true); setError('');
    try {
      await documentoApi.upload(selectedFile, colaboradorId, tipoDocumentoId);
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al subir el documento');
      setUploading(false);
    }
  };

  return (
    <div className="rounded-3 mb-3 p-3" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
      <div className="d-flex align-items-center gap-2 mb-3 pb-2" style={{ borderBottom: '1px solid #e5e7eb' }}>
        <i className="fas fa-cloud-upload-alt" style={{ color: '#185FA5' }}></i>
        <span className="fw-semibold small">Subir nuevo documento</span>
      </div>
      {error && (
        <div className="alert alert-danger py-2 small mb-3">
          <i className="fas fa-exclamation-circle me-2"></i>{error}
        </div>
      )}
      <div className="row g-3">
        <div className="col-12 col-md-5">
          <label className="form-label small fw-medium mb-1">Tipo de documento <span className="text-danger">*</span></label>
          <select className="form-select form-select-sm" value={tipoDocumentoId}
            onChange={(e) => setTipoDocumentoId(e.target.value)} disabled={uploading}>
            <option value="">Seleccionar tipo...</option>
            {tiposDocumento.map((t) => (
              <option key={t.id} value={t.id}>[{t.seccion}] {t.nombre}</option>
            ))}
          </select>
        </div>
        <div className="col-12 col-md-5">
          <label className="form-label small fw-medium mb-1">Archivo <span className="text-danger">*</span></label>
          <label className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
            htmlFor="cdp-upload-input" style={{ cursor: 'pointer', fontSize: '12px' }}>
            <i className="fas fa-folder-open" style={{ fontSize: '11px' }}></i>
            {selectedFile ? 'Cambiar archivo' : 'Seleccionar archivo'}
          </label>
          <input id="cdp-upload-input" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            onChange={handleFile} disabled={uploading} style={{ display: 'none' }} />
          {selectedFile && (
            <div className="mt-1 small text-success d-flex align-items-center gap-1">
              <i className="fas fa-check-circle"></i>
              <span className="text-truncate" style={{ maxWidth: '240px' }} title={selectedFile.name}>
                {selectedFile.name}
              </span>
              <span className="text-muted">({(selectedFile.size / 1024).toFixed(1)} KB)</span>
            </div>
          )}
        </div>
        <div className="col-12 col-md-2 d-flex align-items-end gap-2 justify-content-md-end">
          <button className="btn btn-sm btn-outline-secondary" onClick={onCancel} disabled={uploading}>Cancelar</button>
          <button className="btn btn-sm btn-primary d-flex align-items-center gap-1"
            onClick={handleUpload} disabled={uploading || !selectedFile || !tipoDocumentoId}>
            {uploading
              ? <><i className="fas fa-circle-notch fa-spin" style={{ fontSize: '11px' }}></i> Subiendo...</>
              : <><i className="fas fa-upload" style={{ fontSize: '11px' }}></i> Subir</>}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Celda con truncado + tooltip ── */
const TruncCell = ({ text, color }) => (
  <td
    title={text}
    style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: color || 'inherit', padding: '10px 12px' }}
  >
    {text}
  </td>
);

const ColaboradorDocumentosPage = () => {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const [page, setPage]                   = useState(0);
  const [search, setSearch]               = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [downloading, setDownloading]     = useState(false);

  const { data: colaboradorData, loading: loadingColab } = useFetch(
    () => colaboradorApi.getById(id), [id]
  );
  const colaborador = colaboradorData?.data;

  const { data, loading, refetch } = useFetch(
    () => documentoApi.getByColaborador(id, page, 10), [id, page]
  );

  const documentos    = data?.data?.content      || [];
  const totalPages    = data?.data?.totalPages    || 0;
  const totalElements = data?.data?.totalElements || 0;

  const documentosFiltrados = documentos.filter((doc) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return doc.nombreArchivo?.toLowerCase().includes(q) || doc.tipoDocumentoNombre?.toLowerCase().includes(q);
  });

  const handleDownload = async (docId) => {
    setDownloading(true);
    try { await documentoApi.download(docId); }
    catch { alert('Error al descargar el documento'); }
    finally { setDownloading(false); }
  };

  const handleDelete = async (docId, docName) => {
    if (!window.confirm(`¿Eliminar el documento "${docName}"?`)) return;
    try { await documentoApi.delete(docId); refetch(); }
    catch { alert('Error al eliminar el documento'); }
  };

  const formatBytes = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024, sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const from = totalElements === 0 ? 0 : page * 10 + 1;
  const to   = Math.min((page + 1) * 10, totalElements);

  const nombreCompleto = colaborador
    ? [colaborador.nombres, colaborador.apellidoPaterno, colaborador.apellidoMaterno].filter(Boolean).join(' ')
    : 'Cargando...';

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i)
    .filter((i) => i === 0 || i === totalPages - 1 || Math.abs(i - page) <= 1)
    .reduce((acc, i, idx, arr) => {
      if (idx > 0 && i - arr[idx - 1] > 1) acc.push('...');
      acc.push(i);
      return acc;
    }, []);

  return (
    <div className="container-fluid px-0">

      {/* Botón volver */}
      <button
        className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1 mb-3"
        onClick={() => navigate('/colaboradores')}
      >
        <i className="fas fa-arrow-left" style={{ fontSize: '11px' }}></i> Volver a Colaboradores
      </button>

      {/* Encabezado */}
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div>
          <h1 className="fs-5 fw-semibold text-dark mb-0">
            <i className="fas fa-folder-open me-2" style={{ color: '#185FA5' }}></i>
            {nombreCompleto}
          </h1>
          <p className="text-muted small mb-0">
            {loading ? 'Cargando...' : `${totalElements} documento${totalElements !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button
          className="btn btn-sm btn-primary d-flex align-items-center gap-1"
          onClick={() => setShowUploadModal(true)}
        >
          <i className="fas fa-plus" style={{ fontSize: '12px' }}></i> Subir Documento
        </button>
      </div>

      {/* Buscador */}
      <div className="input-group mb-3" style={{ maxWidth: '420px' }}>
        <span className="input-group-text bg-white border-end-0 text-muted" style={{ fontSize: '13px' }}>
          <i className="fas fa-search"></i>
        </span>
        <input
          type="text"
          className="form-control border-start-0 ps-1"
          placeholder="Buscar por nombre de archivo o tipo..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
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
        {loading || loadingColab ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
            <i className="fas fa-circle-notch fa-spin fs-4" style={{ color: '#185FA5' }}></i>
            <span className="small">Cargando documentos...</span>
          </div>

        ) : documentosFiltrados.length === 0 ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
            <i className="fas fa-folder-open fs-1" style={{ color: '#d1d5db' }}></i>
            <span className="small">No hay documentos subidos</span>
            <button
              className="btn btn-sm btn-primary d-flex align-items-center gap-1 mt-2"
              onClick={() => setShowUploadModal(true)}
            >
              <i className="fas fa-plus" style={{ fontSize: '11px' }}></i> Subir primer documento
            </button>
          </div>

        ) : (
          <>
            <div className="table-responsive">
              <table
                className="table table-hover align-middle mb-0"
                style={{ fontSize: '13px', tableLayout: 'fixed', width: '100%' }}
              >
                <colgroup>
                  <col style={{ width: '36px'  }} />
                  <col style={{ width: '60px'  }} />
                  <col style={{ width: '22%'   }} />
                  <col />
                  <col style={{ width: '70px'  }} />
                  <col style={{ width: '90px'  }} />
                  <col style={{ width: '80px'  }} />
                  <col style={{ width: '72px'  }} />
                </colgroup>
                <thead style={{ background: '#f8f9fa' }}>
                  <tr>
                    {['#', 'Sección', 'Tipo', 'Nombre del Archivo', 'Tamaño', 'Subido', 'Usuario', 'Acciones'].map((h, i) => (
                      <th
                        key={h}
                        className="text-muted fw-semibold"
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
                      <td className="text-muted" style={{ padding: '10px 12px' }}>{page * 10 + idx + 1}</td>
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
                      <td style={{ padding: '10px 12px' }}>
                        <div className="d-flex gap-1">
                          <button
                            className="btn btn-sm"
                            title="Descargar"
                            disabled={downloading}
                            onClick={() => handleDownload(doc.id)}
                            style={{ width: '28px', height: '28px', padding: 0, color: '#185FA5', border: '1px solid #185FA5', borderRadius: '6px' }}
                          >
                            <i className="fas fa-download" style={{ fontSize: '11px' }}></i>
                          </button>
                          <button
                            className="btn btn-sm"
                            title="Eliminar"
                            onClick={() => handleDelete(doc.id, doc.nombreArchivo)}
                            style={{ width: '28px', height: '28px', padding: 0, color: '#dc2626', border: '1px solid #fecaca', borderRadius: '6px' }}
                          >
                            <i className="fas fa-trash-alt" style={{ fontSize: '11px' }}></i>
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
              <div className="d-flex justify-content-between align-items-center px-3 py-2" style={{ borderTop: '1px solid #f0f0f0' }}>
                <span className="text-muted small">Mostrando {from}–{to} de {totalElements}</span>
                <nav>
                  <ul className="pagination pagination-sm mb-0">
                    <li className={`page-item ${page === 0 ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setPage((p) => Math.max(0, p - 1))}>
                        <i className="fas fa-chevron-left" style={{ fontSize: '11px' }}></i>
                      </button>
                    </li>
                    {pageNumbers.map((i, idx) =>
                      i === '...' ? (
                        <li key={`dots-${idx}`} className="page-item disabled"><span className="page-link">…</span></li>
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

      {/* Modal de subida */}
      {showUploadModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{ background: 'rgba(0,0,0,0.45)', zIndex: 1050 }}
          onClick={() => setShowUploadModal(false)}
        >
          <div
            className="bg-white rounded-3 shadow"
            style={{ width: '560px', maxWidth: '94vw', padding: '28px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-semibold mb-0">Subir Documento</h5>
              <button className="btn-close" onClick={() => setShowUploadModal(false)}></button>
            </div>
            <UploaderPanel
              colaboradorId={id}
              onSuccess={() => { setShowUploadModal(false); refetch(); }}
              onCancel={() => setShowUploadModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ColaboradorDocumentosPage;