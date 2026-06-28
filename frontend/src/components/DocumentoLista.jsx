import React, { useState } from 'react';
import { documentoApi } from '../api/documentoApi';
import { tipoDocumentoApi } from '../api/tipoDocumentoApi';
import { useFetch } from '../hooks/useFetch';

/* ─── Celda con truncado + tooltip ─── */
const TruncCell = ({ text, color }) => (
  <td
    title={text}
    style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: color || 'inherit', padding: '10px 12px' }}
  >
    {text}
  </td>
);

/* ─── Icono según tipo de archivo ─── */
const fileIcon = (mimeType, nombre) => {
  if (mimeType === 'application/pdf')    return 'fa-file-pdf';
  if (mimeType?.startsWith('image/'))    return 'fa-file-image';
  if (mimeType?.includes('word'))        return 'fa-file-word';
  if (nombre?.toLowerCase().includes('.xls')) return 'fa-file-excel';
  return 'fa-file-alt';
};

/* ═══════════════════════════════════════════
   UPLOADER — panel inline (sin modal)
═══════════════════════════════════════════ */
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
    setSelectedFile(file);
    setError('');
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
    <div
      className="rounded-3 mb-3 p-3"
      style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}
    >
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
        {/* Tipo de documento */}
        <div className="col-12 col-md-5">
          <label className="form-label small fw-medium mb-1">
            <i className="fas fa-tag me-1 text-muted"></i>Tipo de documento <span className="text-danger">*</span>
          </label>
          <select
            className="form-select form-select-sm"
            value={tipoDocumentoId}
            onChange={(e) => setTipoDocumentoId(e.target.value)}
            disabled={uploading}
          >
            <option value="">Seleccionar tipo...</option>
            {tiposDocumento.map((t) => (
              <option key={t.id} value={t.id}>[{t.seccion}] {t.nombre}</option>
            ))}
          </select>
        </div>

        {/* Selector de archivo */}
        <div className="col-12 col-md-5">
          <label className="form-label small fw-medium mb-1">
            <i className="fas fa-file me-1 text-muted"></i>Archivo <span className="text-danger">*</span>
          </label>
          <div>
            <label
              className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
              htmlFor="doc-upload-input"
              style={{ cursor: 'pointer', fontSize: '12px' }}
            >
              <i className="fas fa-folder-open" style={{ fontSize: '11px' }}></i>
              {selectedFile ? 'Cambiar archivo' : 'Seleccionar archivo'}
            </label>
            <input
              id="doc-upload-input"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              onChange={handleFile}
              disabled={uploading}
              style={{ display: 'none' }}
            />
            {selectedFile && (
              <div className="mt-1 small text-success d-flex align-items-center gap-1">
                <i className="fas fa-check-circle"></i>
                <span className="text-truncate" style={{ maxWidth: '260px' }} title={selectedFile.name}>
                  {selectedFile.name}
                </span>
                <span className="text-muted">({(selectedFile.size / 1024).toFixed(1)} KB)</span>
              </div>
            )}
          </div>
        </div>

        {/* Botones */}
        <div className="col-12 col-md-2 d-flex align-items-end gap-2 justify-content-md-end">
          <button
            className="btn btn-sm btn-outline-secondary"
            onClick={onCancel}
            disabled={uploading}
          >
            Cancelar
          </button>
          <button
            className="btn btn-sm btn-primary d-flex align-items-center gap-1"
            onClick={handleUpload}
            disabled={uploading || !selectedFile || !tipoDocumentoId}
          >
            {uploading
              ? <><i className="fas fa-circle-notch fa-spin" style={{ fontSize: '11px' }}></i> Subiendo...</>
              : <><i className="fas fa-upload" style={{ fontSize: '11px' }}></i> Subir</>
            }
          </button>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════
   LISTA PRINCIPAL
═══════════════════════════════════════════ */
const DocumentoLista = ({ colaboradorId, onRefresh }) => {
  const [page, setPage]             = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [showUploader, setShowUploader] = useState(false);
  const [previewDoc,   setPreviewDoc]   = useState(null);
  const [previewUrl,   setPreviewUrl]   = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  const { data, loading, refetch } = useFetch(
    () => documentoApi.getByColaborador(colaboradorId, page, 10),
    [colaboradorId, page]
  );

  const documentos    = data?.data?.content      || [];
  const totalPages    = data?.data?.totalPages    || 0;
  const totalElements = data?.data?.totalElements || 0;
  const from = totalElements === 0 ? 0 : page * 10 + 1;
  const to   = Math.min((page + 1) * 10, totalElements);

  /* Acciones */
  const handleDownload = async (id) => {
    setDownloading(true);
    try { await documentoApi.download(id); }
    catch { alert('Error al descargar el documento'); }
    finally { setDownloading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este documento?')) return;
    try { await documentoApi.delete(id); refetch(); if (onRefresh) onRefresh(); }
    catch { alert('Error al eliminar el documento'); }
  };

  const handlePreview = async (doc) => {
    setPreviewDoc(doc);
    setLoadingPreview(true);
    try {
      const token = localStorage.getItem('siglu_token');
      const res   = await fetch(`http://localhost:8080/api/documentos/view/${doc.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const blob = await res.blob();
        setPreviewUrl(URL.createObjectURL(blob));
      } else {
        alert('No se pudo cargar la vista previa');
        setPreviewDoc(null);
      }
    } catch { alert('Error al cargar el documento'); setPreviewDoc(null); }
    finally { setLoadingPreview(false); }
  };

  const closePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewDoc(null);
    setPreviewUrl(null);
  };

  const handleUploadSuccess = () => {
    setShowUploader(false);
    refetch();
    if (onRefresh) onRefresh();
  };

  /* Paginación con elipsis */
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i)
    .filter((i) => i === 0 || i === totalPages - 1 || Math.abs(i - page) <= 1)
    .reduce((acc, i, idx, arr) => {
      if (idx > 0 && i - arr[idx - 1] > 1) acc.push('...');
      acc.push(i);
      return acc;
    }, []);

  if (loading) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
        <i className="fas fa-circle-notch fa-spin fs-4" style={{ color: '#185FA5' }}></i>
        <span className="small">Cargando documentos...</span>
      </div>
    );
  }

  return (
    <div>
      {/* ── Barra superior ── */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="text-muted small">
          <i className="fas fa-file-alt me-1"></i>
          {totalElements} documento{totalElements !== 1 ? 's' : ''}
        </span>
        {!showUploader && (
          <button
            className="btn btn-sm btn-primary d-flex align-items-center gap-1"
            onClick={() => setShowUploader(true)}
          >
            <i className="fas fa-plus" style={{ fontSize: '11px' }}></i> Subir Documento
          </button>
        )}
      </div>

      {/* ── Panel uploader (inline) ── */}
      {showUploader && (
        <UploaderPanel
          colaboradorId={colaboradorId}
          onSuccess={handleUploadSuccess}
          onCancel={() => setShowUploader(false)}
        />
      )}

      {/* ── Tabla ── */}
      {documentos.length === 0 ? (
        <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2 text-muted">
          <i className="fas fa-folder-open fs-1" style={{ color: '#d1d5db' }}></i>
          <span className="small">No hay documentos subidos</span>
          {!showUploader && (
            <button
              className="btn btn-sm btn-primary d-flex align-items-center gap-1 mt-1"
              onClick={() => setShowUploader(true)}
            >
              <i className="fas fa-plus" style={{ fontSize: '11px' }}></i> Subir primer documento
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
                <col style={{ width: '36px'  }} />
                <col style={{ width: '60px'  }} />
                <col style={{ width: '20%'   }} />
                <col />
                <col style={{ width: '75px'  }} />
                <col style={{ width: '90px'  }} />
                <col style={{ width: '90px'  }} />
              </colgroup>
              <thead style={{ background: '#f8f9fa' }}>
                <tr>
                  {['#','Sección','Tipo','Nombre','Tamaño','Subido','Acciones'].map((h) => (
                    <th key={h} className="text-muted fw-semibold" style={{ fontSize: '12px', padding: '10px 12px', whiteSpace: 'nowrap' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {documentos.map((doc, idx) => (
                  <tr key={doc.id}>
                    <td className="text-muted" style={{ padding: '10px 12px' }}>{page * 10 + idx + 1}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <span
                        className="badge rounded-1 fw-normal"
                        style={{ background: '#EAF3DE', color: '#27500A', fontSize: '11px', padding: '3px 7px' }}
                      >
                        {doc.tipoDocumentoSeccion || 'SEC'}
                      </span>
                    </td>
                    <TruncCell text={doc.tipoDocumentoNombre || '-'} />
                    <td
                      title={doc.nombreArchivo}
                      style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', padding: '10px 12px', color: '#185FA5' }}
                    >
                      <i className={`fas ${fileIcon(doc.mimeType, doc.nombreArchivo)} me-1`} style={{ fontSize: '12px' }}></i>
                      {doc.nombreArchivo}
                    </td>
                    <td className="text-muted" style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                      {doc.tamanoBytes
                        ? (() => { const k=1024,s=['B','KB','MB','GB'],i=Math.floor(Math.log(doc.tamanoBytes)/Math.log(k)); return parseFloat((doc.tamanoBytes/Math.pow(k,i)).toFixed(1))+' '+s[i]; })()
                        : '—'}
                    </td>
                    <td className="text-muted" style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                      {doc.fechaSubida || doc.createdAt
                        ? new Date(doc.fechaSubida ?? doc.createdAt).toLocaleDateString('es-PE')
                        : '—'}
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <div className="d-flex gap-1">
                        {/* Vista previa */}
                        <button
                          className="btn btn-sm"
                          title="Vista previa"
                          onClick={() => handlePreview(doc)}
                          style={{ width: '28px', height: '28px', padding: 0, color: '#6b7280', border: '1px solid #e5e7eb', borderRadius: '6px' }}
                        >
                          <i className="fas fa-eye" style={{ fontSize: '11px' }}></i>
                        </button>
                        {/* Descargar */}
                        <button
                          className="btn btn-sm"
                          title="Descargar"
                          disabled={downloading}
                          onClick={() => handleDownload(doc.id)}
                          style={{ width: '28px', height: '28px', padding: 0, color: '#185FA5', border: '1px solid #185FA5', borderRadius: '6px' }}
                        >
                          <i className="fas fa-download" style={{ fontSize: '11px' }}></i>
                        </button>
                        {/* Eliminar */}
                        <button
                          className="btn btn-sm"
                          title="Eliminar"
                          onClick={() => handleDelete(doc.id)}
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
            <div className="d-flex justify-content-between align-items-center px-1 pt-2 mt-1" style={{ borderTop: '1px solid #f0f0f0' }}>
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
                      <li key={`d-${idx}`} className="page-item disabled"><span className="page-link">…</span></li>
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

      {/* ── Modal vista previa ── */}
      {previewDoc && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{ background: 'rgba(0,0,0,0.7)', zIndex: 1055 }}
          onClick={closePreview}
        >
          <div
            className="bg-white rounded-3 shadow d-flex flex-column"
            style={{ width: '92%', maxWidth: '1000px', maxHeight: '90vh', overflow: 'hidden' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header modal */}
            <div className="d-flex justify-content-between align-items-center px-4 py-3" style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              <h6 className="fw-semibold mb-0 text-truncate" style={{ maxWidth: '80%' }}>
                <i className={`fas ${fileIcon(previewDoc.mimeType, previewDoc.nombreArchivo)} me-2`} style={{ color: '#185FA5' }}></i>
                {previewDoc.nombreArchivo}
              </h6>
              <button className="btn-close" onClick={closePreview}></button>
            </div>

            {/* Body modal */}
            <div className="d-flex align-items-center justify-content-center flex-grow-1 p-3" style={{ minHeight: '400px', overflow: 'auto' }}>
              {loadingPreview ? (
                <div className="d-flex flex-column align-items-center gap-2 text-muted">
                  <i className="fas fa-circle-notch fa-spin fs-4" style={{ color: '#185FA5' }}></i>
                  <span className="small">Cargando...</span>
                </div>
              ) : previewDoc.mimeType === 'application/pdf' && previewUrl ? (
                <iframe src={previewUrl} style={{ width: '100%', height: '600px', border: 'none', borderRadius: '8px' }} title="Vista previa PDF" />
              ) : previewDoc.mimeType?.startsWith('image/') && previewUrl ? (
                <img src={previewUrl} alt={previewDoc.nombreArchivo} style={{ maxWidth: '100%', maxHeight: '500px', objectFit: 'contain' }} />
              ) : (
                <div className="text-center text-muted">
                  <i className="fas fa-file-alt" style={{ fontSize: '48px', color: '#9ca3af', marginBottom: '16px' }}></i>
                  <p className="small">Vista previa no disponible para este tipo de archivo</p>
                  <button
                    className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1 mt-2"
                    onClick={() => handleDownload(previewDoc.id)}
                  >
                    <i className="fas fa-download" style={{ fontSize: '11px' }}></i> Descargar archivo
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentoLista;
