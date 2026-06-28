import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form } from 'react-bootstrap';
import { getEducaciones, createEducacion, updateEducacion, deleteEducacion } from '../api/educacionApi';

export default function EducacionList({ colaboradorId }) {
  const [items, setItems] = useState([]);
  const [show, setShow] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ nivel: '', institucion: '', tituloObtenido: '', fechaInicio: '', fechaFin: '' });

  const load = () => {
    getEducaciones(colaboradorId).then(res => setItems(res.data));
  };

  useEffect(() => { load(); }, [colaboradorId]);

  const handleSave = () => {
    const request = editItem
      ? updateEducacion(colaboradorId, editItem.id, form)
      : createEducacion(colaboradorId, form);
    request.then(() => { load(); setShow(false); setEditItem(null); setForm({}); });
  };

  const handleDelete = (id) => {
    if (window.confirm('¿Eliminar registro educativo?')) deleteEducacion(colaboradorId, id).then(load);
  };

  const openModal = (item = null) => {
    if (item) {
      setEditItem(item);
      setForm(item);
    } else {
      setEditItem(null);
      setForm({ nivel: '', institucion: '', tituloObtenido: '', fechaInicio: '', fechaFin: '' });
    }
    setShow(true);
  };

  return (
    <>
      <Button className="mb-2" onClick={() => openModal()}>Agregar Educación</Button>
      <Table striped bordered hover>
        <thead>
          <tr><th>Nivel</th><th>Institución</th><th>Título</th><th>Fecha Inicio</th><th>Fecha Fin</th><th></th></tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id}>
              <td>{item.nivel}</td><td>{item.institucion}</td><td>{item.tituloObtenido}</td>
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
        <Modal.Header closeButton><Modal.Title>{editItem ? 'Editar' : 'Nueva'} Educación</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group><Form.Label>Nivel</Form.Label><Form.Control value={form.nivel || ''} onChange={e => setForm({...form, nivel: e.target.value})} /></Form.Group>
            <Form.Group><Form.Label>Institución</Form.Label><Form.Control value={form.institucion || ''} onChange={e => setForm({...form, institucion: e.target.value})} /></Form.Group>
            <Form.Group><Form.Label>Título Obtenido</Form.Label><Form.Control value={form.tituloObtenido || ''} onChange={e => setForm({...form, tituloObtenido: e.target.value})} /></Form.Group>
            <Form.Group><Form.Label>Fecha Inicio</Form.Label><Form.Control type="date" value={form.fechaInicio || ''} onChange={e => setForm({...form, fechaInicio: e.target.value})} /></Form.Group>
            <Form.Group><Form.Label>Fecha Fin</Form.Label><Form.Control type="date" value={form.fechaFin || ''} onChange={e => setForm({...form, fechaFin: e.target.value})} /></Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer><Button variant="secondary" onClick={() => setShow(false)}>Cancelar</Button><Button variant="primary" onClick={handleSave}>Guardar</Button></Modal.Footer>
      </Modal>
    </>
  );
}