import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form } from 'react-bootstrap';
import { getCapacitaciones, createCapacitacion, updateCapacitacion, deleteCapacitacion } from '../api/capacitacionApi';

export default function CapacitacionList({ colaboradorId }) {
  const [items, setItems] = useState([]);
  const [show, setShow] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ cursoNombre: '', institucion: '', horas: '', fechaInicio: '', fechaFin: '', certificadoArchivo: '' });

  const load = () => {
    getCapacitaciones(colaboradorId).then(res => setItems(res.data));
  };

  useEffect(() => { load(); }, [colaboradorId]);

  const handleSave = () => {
    const request = editItem
      ? updateCapacitacion(colaboradorId, editItem.id, form)
      : createCapacitacion(colaboradorId, form);
    request.then(() => { load(); setShow(false); setEditItem(null); setForm({}); });
  };

  const handleDelete = (id) => {
    if (window.confirm('¿Eliminar capacitación?')) deleteCapacitacion(colaboradorId, id).then(load);
  };

  const openModal = (item = null) => {
    if (item) {
      setEditItem(item);
      setForm(item);
    } else {
      setEditItem(null);
      setForm({ cursoNombre: '', institucion: '', horas: '', fechaInicio: '', fechaFin: '', certificadoArchivo: '' });
    }
    setShow(true);
  };

  return (
    <>
      <Button className="mb-2" onClick={() => openModal()}>Agregar Capacitación</Button>
      <Table striped bordered hover>
        <thead>
          <tr><th>Curso</th><th>Institución</th><th>Horas</th><th>Fecha Inicio</th><th>Fecha Fin</th><th></th></tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id}>
              <td>{item.cursoNombre}</td><td>{item.institucion}</td><td>{item.horas}</td>
              <td>{item.fechaInicio}</td><td>{item.fechaFin}</td>
              <td>
                <Button variant="warning" size="sm" onClick={() => openModal(item)}>Editar</Button>{' '}
                <Button variant="danger" size="sm" onClick={() => handleDelete(item.id)}>Eliminar</Button>
              </td>
            </tr>

          ))}
        </tbody>
      </Table>

      <Modal show={show} onHide={() => setShow(false)}>
        <Modal.Header closeButton><Modal.Title>{editItem ? 'Editar' : 'Nueva'} Capacitación</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group><Form.Label>Curso</Form.Label><Form.Control value={form.cursoNombre || ''} onChange={e => setForm({...form, cursoNombre: e.target.value})} /></Form.Group>
            <Form.Group><Form.Label>Institución</Form.Label><Form.Control value={form.institucion || ''} onChange={e => setForm({...form, institucion: e.target.value})} /></Form.Group>
            <Form.Group><Form.Label>Horas</Form.Label><Form.Control type="number" value={form.horas || ''} onChange={e => setForm({...form, horas: e.target.value})} /></Form.Group>
            <Form.Group><Form.Label>Fecha Inicio</Form.Label><Form.Control type="date" value={form.fechaInicio || ''} onChange={e => setForm({...form, fechaInicio: e.target.value})} /></Form.Group>
            <Form.Group><Form.Label>Fecha Fin</Form.Label><Form.Control type="date" value={form.fechaFin || ''} onChange={e => setForm({...form, fechaFin: e.target.value})} /></Form.Group>
            <Form.Group><Form.Label>Certificado (ruta)</Form.Label><Form.Control value={form.certificadoArchivo || ''} onChange={e => setForm({...form, certificadoArchivo: e.target.value})} /></Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer><Button variant="secondary" onClick={() => setShow(false)}>Cancelar</Button><Button variant="primary" onClick={handleSave}>Guardar</Button></Modal.Footer>
      </Modal>
    </>
  );
}