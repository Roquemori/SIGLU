import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form } from 'react-bootstrap';
import { getFamiliares, createFamiliar, updateFamiliar, deleteFamiliar } from '../api/familiarApi';

export default function FamiliaresList({ colaboradorId }) {
  const [familiares, setFamiliares] = useState([]);
  const [show, setShow] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ nombres: '', apellidos: '', parentesco: '', dni: '', fechaNacimiento: '' });

  const load = () => {
    getFamiliares(colaboradorId).then(res => setFamiliares(res.data));
  };

  useEffect(() => { load(); }, [colaboradorId]);

  const handleSave = () => {
    const request = editItem
      ? updateFamiliar(colaboradorId, editItem.id, form)
      : createFamiliar(colaboradorId, form);
    request.then(() => { load(); setShow(false); setEditItem(null); setForm({}); });
  };

  const handleDelete = (id) => {
    if (window.confirm('¿Eliminar familiar?')) deleteFamiliar(colaboradorId, id).then(load);
  };

  const openModal = (item = null) => {
    if (item) {
      setEditItem(item);
      setForm(item);
    } else {
      setEditItem(null);
      setForm({ nombres: '', apellidos: '', parentesco: '', dni: '', fechaNacimiento: '' });
    }
    setShow(true);
  };

  return (
    <>
      <Button className="mb-2" onClick={() => openModal()}>Agregar Familiar</Button>
      <Table striped bordered hover>
        <thead>
          <tr><th>Nombres</th><th>Apellidos</th><th>Parentesco</th><th>DNI</th><th>Fecha Nac.</th><th></th></tr>
        </thead>
        <tbody>
          {familiares.map(f => (
            <tr key={f.id}>
              <td>{f.nombres}</td><td>{f.apellidos}</td><td>{f.parentesco}</td><td>{f.dni}</td>
              <td>{f.fechaNacimiento}</td>
              <td>
                <Button variant="warning" size="sm" onClick={() => openModal(f)}>Editar</Button>{' '}
                <Button variant="danger" size="sm" onClick={() => handleDelete(f.id)}>Eliminar</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={show} onHide={() => setShow(false)}>
        <Modal.Header closeButton><Modal.Title>{editItem ? 'Editar' : 'Nuevo'} Familiar</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group><Form.Label>Nombres</Form.Label><Form.Control value={form.nombres || ''} onChange={e => setForm({...form, nombres: e.target.value})} /></Form.Group>
            <Form.Group><Form.Label>Apellidos</Form.Label><Form.Control value={form.apellidos || ''} onChange={e => setForm({...form, apellidos: e.target.value})} /></Form.Group>
            <Form.Group><Form.Label>Parentesco</Form.Label><Form.Control value={form.parentesco || ''} onChange={e => setForm({...form, parentesco: e.target.value})} /></Form.Group>
            <Form.Group><Form.Label>DNI</Form.Label><Form.Control value={form.dni || ''} onChange={e => setForm({...form, dni: e.target.value})} /></Form.Group>
            <Form.Group><Form.Label>Fecha Nacimiento</Form.Label><Form.Control type="date" value={form.fechaNacimiento || ''} onChange={e => setForm({...form, fechaNacimiento: e.target.value})} /></Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer><Button variant="secondary" onClick={() => setShow(false)}>Cancelar</Button><Button variant="primary" onClick={handleSave}>Guardar</Button></Modal.Footer>
      </Modal>
    </>
  );
}