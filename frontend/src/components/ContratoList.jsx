// frontend/src/components/ContratoList.jsx
import React, { useState, useEffect } from 'react';
import { Table, Button, Badge, Modal } from 'react-bootstrap';
import { contratoApi } from '../api/contratoApi';
import ContratoForm from './ContratoForm';

export default function ContratoList({ colaboradorId, colaboradorNombre }) {
    const [contratos, setContratos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [showFinalizar, setShowFinalizar] = useState(false);
    const [selectedContrato, setSelectedContrato] = useState(null);
    const [motivoSalidaId, setMotivoSalidaId] = useState('');
    const [fechaCese, setFechaCese] = useState('');

    const loadContratos = async () => {
        setLoading(true);
        try {
            const res = await contratoApi.getAllByColaborador(colaboradorId);
            setContratos(res.data.data || []);
        } catch (error) {
            console.error('Error cargando contratos:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (colaboradorId) {
            loadContratos();
        }
    }, [colaboradorId]);

    const handleFinalizar = async () => {
        if (!motivoSalidaId || !fechaCese) {
            alert('Debe seleccionar motivo de salida y fecha de cese');
            return;
        }
        try {
            await contratoApi.finalizar(selectedContrato.id, motivoSalidaId, fechaCese);
            setShowFinalizar(false);
            setMotivoSalidaId('');
            setFechaCese('');
            loadContratos();
        } catch (error) {
            console.error('Error finalizando contrato:', error);
            alert('Error al finalizar contrato');
        }
    };

    const getEstadoBadge = (contrato) => {
        if (contrato.estado) {
            return <Badge bg="success">Activo</Badge>;
        } else {
            return <Badge bg="secondary">Finalizado</Badge>;
        }
    };

    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('es-PE');
    };

    const formatCurrency = (amount) => {
        if (!amount) return '-';
        return new Intl.NumberFormat('es-PE', {
            style: 'currency',
            currency: 'PEN'
        }).format(amount);
    };

    const tieneContratoActivo = contratos.some(c => c.estado === true);

    if (loading) {
        return <div style={styles.loadingState}>Cargando contratos...</div>;
    }

    return (
        <div>
            <div style={styles.headerActions}>
                <h4 style={styles.subtitle}>Historial de Contratos</h4>
                <Button 
                    variant="primary" 
                    size="sm"
                    onClick={() => setShowForm(true)}
                    disabled={tieneContratoActivo}
                >
                    <i className="fas fa-plus"></i> Nuevo Contrato
                </Button>
            </div>

            {tieneContratoActivo && (
                <div style={styles.warningInfo}>
                    <i className="fas fa-info-circle"></i> El colaborador tiene un contrato activo. 
                    Debe finalizarlo antes de crear uno nuevo.
                </div>
            )}

            {contratos.length === 0 ? (
                <div style={styles.emptyState}>No hay contratos registrados</div>
            ) : (
                <div style={{ overflowX: 'auto' }}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Tipo Contrato</th>
                                <th>Puesto</th>
                                <th>Área</th>
                                <th>Fecha Inicio</th>
                                <th>Fecha Fin</th>
                                <th>Sueldo</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {contratos.map(contrato => (
                                <tr key={contrato.id}>
                                    <td>{contrato.id}</td>
                                    <td>{contrato.tipoContratoNombre || '-'}</td>
                                    <td>{contrato.puestoTrabajoNombre || '-'}</td>
                                    <td>{contrato.areaNombre || '-'}</td>
                                    <td>{formatDate(contrato.fechaInicio)}</td>
                                    <td>{formatDate(contrato.fechaFin)}</td>
                                    <td>{formatCurrency(contrato.sueldoBase)}</td>
                                    <td>{getEstadoBadge(contrato)}</td>
                                    <td>
                                        {contrato.estado && (
                                            <Button 
                                                variant="warning" 
                                                size="sm"
                                                onClick={() => {
                                                    setSelectedContrato(contrato);
                                                    setShowFinalizar(true);
                                                }}
                                                title="Finalizar contrato"
                                            >
                                                <i className="fas fa-check-double"></i>
                                            </Button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <ContratoForm
                show={showForm}
                onHide={() => setShowForm(false)}
                colaboradorId={colaboradorId}
                colaboradorNombre={colaboradorNombre}
                onSuccess={loadContratos}
            />

            <Modal show={showFinalizar} onHide={() => setShowFinalizar(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Finalizar Contrato</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>Motivo de Salida</label>
                        <select 
                            className="form-select"
                            value={motivoSalidaId}
                            onChange={(e) => setMotivoSalidaId(e.target.value)}
                            required
                        >
                            <option value="">Seleccionar...</option>
                            <option value="1">FALLECIMIENTO</option>
                            <option value="2">RENUNCIA VOLUNTARIA</option>
                            <option value="3">CESE POR LÍMITE DE EDAD</option>
                            <option value="4">CESE POR PÉRDIDA DE NACIONALIDAD</option>
                            <option value="5">CESE POR INCAPACIDAD PERMANENTE</option>
                            <option value="6">CESE POR INEFICIENCIA</option>
                            <option value="7">DESTITUCIÓN</option>
                            <option value="8">LIQUIDACIÓN POR BENEFICIOS SOCIALES</option>
                            <option value="9">FIN DE CONTRATO CAS</option>
                            <option value="10">TÉRMINO DE CONTRATO</option>
                            <option value="11">OTRO</option>
                        </select>
                    </div>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>Fecha de Cese</label>
                        <input 
                            type="date"
                            className="form-control"
                            value={fechaCese}
                            onChange={(e) => setFechaCese(e.target.value)}
                            required
                        />
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowFinalizar(false)}>
                        Cancelar
                    </Button>
                    <Button variant="danger" onClick={handleFinalizar}>
                        Finalizar Contrato
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}

const styles = {
    headerActions: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
    },
    subtitle: {
        fontSize: '16px',
        fontWeight: '600',
        color: '#1e293b',
        margin: 0,
    },
    warningInfo: {
        backgroundColor: '#fef3c7',
        color: '#92400e',
        padding: '10px 15px',
        borderRadius: '8px',
        marginBottom: '16px',
        fontSize: '13px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    loadingState: {
        textAlign: 'center',
        padding: '48px',
        color: '#6b7280',
    },
    emptyState: {
        textAlign: 'center',
        padding: '48px',
        color: '#6b7280',
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
    },
    formGroup: {
        marginBottom: '15px',
    },
    label: {
        display: 'block',
        marginBottom: '5px',
        fontWeight: '500',
        fontSize: '13px',
        color: '#374151',
    },
};