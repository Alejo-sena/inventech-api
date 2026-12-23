const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
const path = require('path');
app.use(express.static(path.join(__dirname, 'public')));

// Datos en memoria para pruebas (simulan la base de datos de InvenTech)
const usuarios = [
  { id: 1, nombre: 'Alejandro', apellido: 'Florez', email: 'alejandro@ejemplo.com', password: '123' }
];

let productos = [
  { id: 1, nombre: 'Teclado Mecánico', categoria: 'Periféricos', precio: 180000, stock: 15 },
  { id: 2, nombre: 'Mouse Inalámbrico', categoria: 'Periféricos', precio: 75000, stock: 30 }
];

let facturas = [
  { id: 1, cliente: 'Carlos Pérez', items: [{ productoId: 1, cantidad: 1 }], total: 180000, fecha: '2026-12-23' }
];

// ==========================================
// 1. MÓDULO DE AUTENTICACIÓN
// ==========================================
app.post('/api/auth/register', (req, res) => {
  const { nombre, apellido, email, password } = req.body;
  if (!nombre || !apellido || !email || !password) {
    return res.status(400).json({ status: 'error', message: 'Todos los campos son obligatorios.' });
  }
  const nuevoUsuario = { id: usuarios.length + 1, nombre, apellido, email, password };
  usuarios.push(nuevoUsuario);
  res.status(201).json({
    status: 'success',
    message: 'Registro de usuario realizado de manera satisfactoria.',
    data: { id: nuevoUsuario.id, nombre, apellido, email }
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = usuarios.find(u => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ status: 'error', message: 'Error en la autenticación: Credenciales no válidas.' });
  }
  res.status(200).json({
    status: 'success',
    message: 'Autenticación satisfactoria. Bienvenido al sistema.',
    data: { id: user.id, nombre: user.nombre, email: user.email }
  });
});

// ==========================================
// 2. MÓDULO DE PRODUCTOS (INVENTARIO)
// ==========================================
app.get('/api/productos', (req, res) => {
  res.status(200).json({ status: 'success', data: productos });
});

app.post('/api/productos', (req, res) => {
  const { nombre, categoria, precio, stock } = req.body;
  if (!nombre || precio === undefined || stock === undefined) {
    return res.status(400).json({ status: 'error', message: 'Nombre, precio y stock son obligatorios.' });
  }
  const nuevoProducto = { id: productos.length + 1, nombre, categoria: categoria || 'General', precio, stock };
  productos.push(nuevoProducto);
  res.status(201).json({ status: 'success', message: 'Producto creado correctamente.', data: nuevoProducto });
});

app.put('/api/productos/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = productos.findIndex(p => p.id === id);
  if (index === -1) {
    return res.status(404).json({ status: 'error', message: 'Producto no encontrado.' });
  }
  productos[index] = { ...productos[index], ...req.body, id };
  res.status(200).json({ status: 'success', message: 'Producto actualizado.', data: productos[index] });
});

app.delete('/api/productos/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const existe = productos.some(p => p.id === id);
  if (!existe) {
    return res.status(404).json({ status: 'error', message: 'Producto no encontrado.' });
  }
  productos = productos.filter(p => p.id !== id);
  res.status(200).json({ status: 'success', message: 'Producto eliminado correctamente.' });
});

// ==========================================
// 3. MÓDULO DE FACTURACIÓN
// ==========================================
app.get('/api/facturas', (req, res) => {
  res.status(200).json({ status: 'success', data: facturas });
});

app.post('/api/facturas', (req, res) => {
  const { cliente, items, total } = req.body;
  if (!cliente || !items || !total) {
    return res.status(400).json({ status: 'error', message: 'Cliente, items y total son obligatorios.' });
  }
  const nuevaFactura = {
    id: facturas.length + 1,
    cliente,
    items,
    total,
    fecha: new Date().toISOString().split('T')[0]
  };
  facturas.push(nuevaFactura);
  res.status(201).json({ status: 'success', message: 'Factura registrada correctamente.', data: nuevaFactura });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor InvenTech API ejecutándose en http://localhost:${PORT}`);
});