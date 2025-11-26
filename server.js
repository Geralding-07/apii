const express = require('express');
const app = express();

app.use(express.json());

const productos = [ 
  { id: '1', nombre: 'Empanada de Carne', precio: 3.50 },
  { id: '2', nombre: 'Arepa de Huevo', precio: 4.25 },
  { id: '3', nombre: 'Salchipapa Clásica', precio: 9.80 },
  { id: '4', nombre: 'Choriperro Especial', precio: 12.50 },
  { id: '5', nombre: 'Aborrajado', precio: 6.00 }
];

let nextId = 1
let pedidos = []

    

function buscarProductoPorId(id) {
  return productos.find(p => p.id === id);
}


function productosDesdeIds(ids = []) {
  const encontrados = [];
  const invalidos = [];
  for (const id of ids) {
    const p = buscarProductoPorId(id);
    if (p) encontrados.push(p);
    else invalidos.push(id);
  }
  return { encontrados, invalidos };
}

function calcularTotal(productosArr = []) {
  const suma = productosArr.reduce((acc, p) => acc + Number(p.precio), 0);
  return Math.round(suma * 100) / 100;
}

app.get('/api/v1/pedidos', (req_, res) => {
  res.json(pedidos);
});


app.get('/api/v1/pedidos/:id', (req, res) => {
  const { id } = req.params;
  const pedido = pedidos.find(p => p.id === Number(id));
  if (!pedido) {
    return res.status(404).json({ message: 'Pedido no encontrado' });
  }
  res.json(pedido);
});


app.post('/api/v1/pedidos', (req, res) => {
  const { nombre, productosIds } = req.body;

  if (!nombre || !Array.isArray(productosIds)) {
    return res.status(400).json({ message: 'Faltan datos: nombre y productos (array de ids) son obligatorios' });
  }

  
  const { encontrados, invalidos } = productosDesdeIds(productosIds);
  if (invalidos.length > 0) {
    return res.status(400).json({ message: 'IDs de productos inválidos', invalidos });
  }

  const total = calcularTotal(encontrados);

  const nuevoPedido = {
    id: nextId++,
    nombre,
    productos: encontrados.map(p => ({ id: p.id, nombre: p.nombre, precio: p.precio })), 
    total: total,
  };

  pedidos.push(nuevoPedido);
  res.status(201).json(nuevoPedido);
});


app.put('/api/v1/pedidos/:id', (req, res) => {
  const { id } = req.params;
  
  const { nombre, productosIds } = req.body;

  const idx = pedidos.findIndex(p => p.id === Number(id));
  if (idx === -1) return res.status(404).json({ message: 'Pedido no encontrado' });


  let productosFinales = pedidos[idx].productos; 
  if (productosIds !== undefined) {
    if (!Array.isArray(productosIds)) {
      return res.status(400).json({ message: 'El campo productos debe ser un array de ids' });
    }
    const { encontrados, invalidos } = productosDesdeIds(productosIds);
    if (invalidos.length > 0) {
      return res.status(400).json({ message: 'IDs de productos inválidos', invalidos });
    }
    productosFinales = encontrados.map(p => ({ id: p.id, nombre: p.nombre, precio: p.precio }));
  }

  if (nombre !== undefined) {
    pedidos[idx].nombre = nombre;
  }
  pedidos[idx].productos = productosFinales;
  pedidos[idx].total = calcularTotal(productosFinales);
  res.json(pedidos[idx]);
});

app.delete('/api/v1/pedidos/:id', (req, res) => {
  const { id } = req.params;
    const idx = pedidos.findIndex(p => p.id === Number(id));
  if (idx === -1) return res.status(404).json({ message: 'Pedido no encontrado' });

  const eliminado = pedidos.splice(idx, 1)[0];
  res.json({ message: 'Pedido eliminado', pedido: eliminado });
});
 
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API de Pedidos corriendo en http://localhost:${PORT}`);
});
