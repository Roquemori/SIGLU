// frontend/src/components/ContratoForm.jsx
import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { contratoApi } from '../api/contratoApi';
import { getAreas } from '../api/areaApi';
import { getPuestos } from '../api/puestoApi';

export default function ContratoForm({ show, onHide, colaboradorId, colaboradorNombre, onSuccess }) {
    const [loading, setLoading] = useState(false);
    const [areas, setAreas] = useState([]);
    const [puestos, setPuestos] = useState([]);
    const [form, setForm] = useState({
        colaboradorId: colaboradorId,
        tipoContratoId: '',
        puestoTrabajoId: '',
        areaId: '',
        fechaInicio: '',
        fechaFin: '',
        sueldoBase: '',
        regimenLaboral: '',
        regimenPensionario: ''
    });

    useEffect(() => {
        const loadData = async () => {
            try {
                const [areasRes, puestosRes] = await Promise.all([
                    getAreas(),
                    getPuestos()
                ]);
                setAreas(areasRes.data || []);
                setPuestos(puestosRes.data || []);
            } catch (error) {
                console.error('Error cargando datos:', error);
            }
        };
        if (show) {
            loadData();
            setForm(prev => ({ ...prev, colaboradorId }));
        }
    }, [show, colaboradorId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await contratoApi.create(form);
            onSuccess();
            onHide();
            resetForm();
        } catch (error) {
            console.error('Error guardando contrato:', error);
            alert(error.response?.data?.message || 'Error al guardar contrato');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setForm({
            colaboradorId: colaboradorId,
            tipoContratoId: '',
            puestoTrabajoId: '',
            areaId: '',
            fechaInicio: '',
            fechaFin: '',
            sueldoBase: '',
            regimenLaboral: '',
            regimenPensionario: ''
        });
    };

    return (
        <Modal show={show} onHide={onHide} size="lg">
            <Modal.Header closeButton>
                <Modal.Title>Nuevo Contrato - {colaboradorNombre}</Modal.Title>
            </Modal.Header>
            <Form onSubmit={handleSubmit}>
                <Modal.Body>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <Form.Group>
                            <Form.Label>Tipo de Contrato *</Form.Label>
                            <Form.Select
                                value={form.tipoContratoId}
                                onChange={e => setForm({ ...form, tipoContratoId: e.target.value })}
                                required
                            >
                                <option value="">Seleccionar...</option>
                                <option value="1">CAS</option>
                                <option value="2">Decreto Legislativo 276</option>
                                <option value="3">Decreto Legislativo 728</option>
                                <option value="4">Ley 30057 - SERVIR</option>
                                <option value="5">Otro</option>
                            </Form.Select>
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Régimen Laboral</Form.Label>
                            <Form.Select
                                value={form.regimenLaboral}
                                onChange={e => setForm({ ...form, regimenLaboral: e.target.value })}
                            >
                                <option value="">Seleccionar...</option>
                                <option value="D.LEG. 728">D.LEG. 728</option>
                                <option value="D.LEG. 1057 (CAS)">D.LEG. 1057 (CAS)</option>
                                <option value="D.LEG. 276">D.LEG. 276</option>
                                <option value="LEY 30057 (SERVIR)">LEY 30057 (SERVIR)</option>
                                <option value="OTRO">OTRO</option>
                            </Form.Select>
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Puesto de Trabajo *</Form.Label>
                            <Form.Select
                                value={form.puestoTrabajoId}
                                onChange={e => setForm({ ...form, puestoTrabajoId: e.target.value })}
                                required
                            >
                                <option value="">Seleccionar...</option>
                                {puestos.map(p => (
                                    <option key={p.id} value={p.id}>{p.nombre}</option>
                                ))}
                            </Form.Select>
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Régimen Pensionario</Form.Label>
                            <Form.Select
                                value={form.regimenPensionario}
                                onChange={e => setForm({ ...form, regimenPensionario: e.target.value })}
                            >
                                <option value="">Seleccionar...</option>
                                <option value="ONP">ONP</option>
                                <option value="AFP">AFP</option>
                                <option value="NINGUNO">NINGUNO</option>
                                <option value="OTRO">OTRO</option>
                            </Form.Select>
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Área *</Form.Label>
                            <Form.Select
                                value={form.areaId}
                                onChange={e => setForm({ ...form, areaId: e.target.value })}
                                required
                            >
                                <option value="">Seleccionar...</option>
                                {areas.map(a => (
                                    <option key={a.id} value={a.id}>{a.nombre}</option>
                                ))}
                            </Form.Select>
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Sueldo Base</Form.Label>
                            <Form.Control
                                type="number"
                                step="0.01"
                                value={form.sueldoBase}
                                onChange={e => setForm({ ...form, sueldoBase: e.target.value })}
                                placeholder="0.00"
                            />
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Fecha Inicio *</Form.Label>
                            <Form.Control
                                type="date"
                                value={form.fechaInicio}
                                onChange={e => setForm({ ...form, fechaInicio: e.target.value })}
                                required
                            />
                        </Form.Group>

                        <Form.Group>
                            <Form.Label>Fecha Fin</Form.Label>
                            <Form.Control
                                type="date"
                                value={form.fechaFin}
                                onChange={e => setForm({ ...form, fechaFin: e.target.value })}
                            />
                        </Form.Group>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={onHide}>
                        Cancelar
                    </Button>
                    <Button variant="primary" type="submit" disabled={loading}>
                        {loading ? 'Guardando...' : 'Guardar Contrato'}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
}