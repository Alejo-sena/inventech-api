const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// DATOS EN MEMORIA (Simulación de Base de Datos)
// ==========================================
const usuarios = [
  {
    id: 1,
    nombre: 'Alejandro',
    apellido: 'Florez',
    email: 'alejandro@ejemplo.com',
    password: '123'
  }
];

const productos = [
  { id: 1, nombre: 'Teclado Mecánico', categoria: 'Periféricos', precio: 180000, stock: 15 },
  { id: 2, nombre: 'Mouse Inalámbrico', categoria: 'Periféricos', precio: 75000, stock: 30 }
];

const facturas = [
  {
    id: 1,
    fecha: '2026-12-23',
    cliente: 'Carlos Pérez',
    vendedor: 'Alejandro',
    items: [
      { productoId: 1, nombre: 'Teclado Mecánico', precioUnitario: 180000, cantidad: 1, subtotal: 180000 }
    ],
    total: 180000
  }
];

// ==========================================
// 1. AUTENTICACIÓN (Registro y Login)
// ==========================================
app.post('/api/auth/register', (req, res) => {
  const { nombre, apellido, email, password } = req.body;

  if (!nombre || !email || !password) {
    return res.status(400).json({ status: 'error', message: 'Nombre, correo y contraseña son obligatorios.' });
  }

  const existe = usuarios.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existe) {
    return res.status(400).json({ status: 'error', message: 'Este correo ya está registrado.' });
  }

  const nuevoUsuario = {
    id: usuarios.length + 1,
    nombre,
    apellido: apellido || '',
    email,
    password
  };

  usuarios.push(nuevoUsuario);
  res.status(201).json({
    status: 'success',
    message: 'Usuario registrado exitosamente.',
    data: { id: nuevoUsuario.id, nombre: nuevoUsuario.nombre, email: nuevoUsuario.email }
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ status: 'error', message: 'Correo y contraseña son obligatorios.' });
  }

  const usuario = usuarios.find(
    u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );

  if (!usuario) {
    return res.status(401).json({ status: 'error', message: 'Credenciales incorrectas.' });
  }

  res.status(200).json({
    status: 'success',
    message: 'Inicio de sesión exitoso.',
    data: { id: usuario.id, nombre: usuario.nombre, email: usuario.email }
  });
});

// ==========================================
// 2. INVENTARIO (CRUD de Productos)
// ==========================================
app.get('/api/productos', (req, res) => {
  res.status(200).json({ status: 'success', data: productos });
});

app.get('/api/productos/:id', (req, res) => {
  const prod = productos.find(p => p.id === Number(req.params.id));
  if (!prod) {
    return res.status(404).json({ status: 'error', message: 'Producto no encontrado.' });
  }
  res.status(200).json({ status: 'success', data: prod });
});

app.post('/api/productos', (req, res) => {
  const { nombre, categoria, precio, stock } = req.body;

  if (!nombre || precio === undefined || stock === undefined) {
    return res.status(400).json({ status: 'error', message: 'Nombre, precio y stock son obligatorios.' });
  }

  const nuevoProducto = {
    id: productos.length > 0 ? productos[productos.length - 1].id + 1 : 1,
    nombre,
    categoria: categoria || 'General',
    precio: Number(precio),
    stock: Number(stock)
  };

  productos.push(nuevoProducto);
  res.status(201).json({
    status: 'success',
    message: 'Producto creado exitosamente.',
    data: nuevoProducto
  });
});

app.put('/api/productos/:id', (req, res) => {
  const prod = productos.find(p => p.id === Number(req.params.id));
  if (!prod) {
    return res.status(404).json({ status: 'error', message: 'Producto no encontrado.' });
  }

  const { nombre, categoria, precio, stock } = req.body;
  if (nombre !== undefined) prod.nombre = nombre;
  if (categoria !== undefined) prod.categoria = categoria;
  if (precio !== undefined) prod.precio = Number(precio);
  if (stock !== undefined) prod.stock = Number(stock);

  res.status(200).json({
    status: 'success',
    message: 'Producto actualizado exitosamente.',
    data: prod
  });
});

app.delete('/api/productos/:id', (req, res) => {
  const idx = productos.findIndex(p => p.id === Number(req.params.id));
  if (idx === -1) {
    return res.status(404).json({ status: 'error', message: 'Producto no encontrado.' });
  }

  const eliminado = productos.splice(idx, 1)[0];
  res.status(200).json({
    status: 'success',
    message: 'Producto eliminado exitosamente.',
    data: eliminado
  });
});

// ==========================================
// 3. FACTURACIÓN (Con descuento de stock)
// ==========================================
app.get('/api/facturas', (req, res) => {
  res.status(200).json({ status: 'success', data: facturas });
});

app.post('/api/facturas', (req, res) => {
  const { cliente, vendedor, items } = req.body;

  if (!cliente || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ status: 'error', message: 'Debes indicar el cliente y al menos un producto.' });
  }

  let total = 0;
  const detalleItems = [];

  // 1. Validar existencia y stock
  for (const item of items) {
    const prod = productos.find(p => p.id === Number(item.productoId));
    const cantidad = Number(item.cantidad);

    if (!prod) {
      return res.status(404).json({ status: 'error', message: `Producto ID ${item.productoId} no encontrado.` });
    }
    if (!cantidad || cantidad <= 0) {
      return res.status(400).json({ status: 'error', message: `Cantidad inválida para ${prod.nombre}.` });
    }
    if (prod.stock < cantidad) {
      return res.status(400).json({
        status: 'error',
        message: `Stock insuficiente para "${prod.nombre}". Disponible: ${prod.stock}.`
      });
    }

    const subtotal = prod.precio * cantidad;
    total += subtotal;
    detalleItems.push({
      productoId: prod.id,
      nombre: prod.nombre,
      precioUnitario: prod.precio,
      cantidad,
      subtotal
    });
  }

  // 2. Descontar stock
  for (const item of detalleItems) {
    const prod = productos.find(p => p.id === item.productoId);
    prod.stock -= item.cantidad;
  }

  // 3. Crear factura
  const nuevaFactura = {
    id: facturas.length + 1,
    fecha: new Date().toISOString().split('T')[0],
    cliente,
    vendedor: vendedor || 'No especificado',
    items: detalleItems,
    total
  };

  facturas.push(nuevaFactura);
  res.status(201).json({
    status: 'success',
    message: 'Factura generada y stock actualizado.',
    data: nuevaFactura
  });
});

// ==========================================
// INICIAR SERVIDOR
// ==========================================
app.listen(PORT, () => {
  console.log(`🚀 Servidor InvenTech API ejecutándose en http://localhost:${PORT}`);
});