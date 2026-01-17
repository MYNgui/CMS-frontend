const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config({ path: __dirname + '/.env' });

/* =========================
   ROUTES
========================= */
const authRoutes = require('./src/routes/Authentication/authRoutes');
const itemRoutes = require('./src/routes/Item/itemRoutes');
const inventoryRoutes = require('./src/routes/Inventory/inventoryRoutes');
const productRoutes = require('./src/routes/productRoutes');
const warehouseRoutes = require('./src/routes/warehouseRoutes');
const floorRoutes = require('./src/routes/floorRoutes');
const shelfRoutes = require('./src/routes/shelfRoutes');
const stateRoutes = require('./src/routes/stateRoutes');
const cityRoutes = require('./src/routes/cityRoutes');
const orderRoutes = require('./src/routes/orderRoutes');
const purchasesRoutes = require('./src/routes/Purchases/purchasesRoutes');
const posRoutes = require('./src/routes/Sales/POS/posRoutes');
const invoiceRoutes = require("./src/routes/invoiceRoutes");
const paymentRoutes = require("./src/routes/paymentRoutes");
const contactRoutes = require('./src/routes/contactRoutes');
const companyRoutes = require('./src/routes/companyRoutes');
const userRoutes = require('./src/routes/Users/userRoutes');
const statusRoutes = require('./src/routes/Common/statusRoutes');
const commonRoutes = require('./src/routes/commonRoutes');

/* =========================
   APP SETUP
========================= */
const app = express();
const server = http.createServer(app);

/* =========================
   SOCKET.IO
========================= */
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Make io globally accessible (controllers can emit)
global.io = io;

io.on('connection', (socket) => {
  console.log('🟢 Socket connected:', socket.id);

  socket.on('POS_DISPLAY_UPDATE', payload => io.emit('POS_DISPLAY_UPDATE', payload));
  socket.on("POS_CLEAR_CART", () => io.emit("POS_DISPLAY_CLEAR"));

  socket.on("POS_DISPLAY_STATE", payload => io.emit("POS_DISPLAY_STATE", payload));

  socket.on('disconnect', () => console.log('🔴 Socket disconnected:', socket.id));
});

/* =========================
   MIDDLEWARE
========================= */
app.use(cors());
app.use(express.json());

/* =========================
   API ROUTES
========================= */
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/crud/products', productRoutes);
app.use('/crud/warehouses', warehouseRoutes);
app.use('/crud/floors', floorRoutes);
app.use('/crud/shelves', shelfRoutes);
app.use('/crud/state', stateRoutes);
app.use('/crud/city', cityRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/purchases', purchasesRoutes);
app.use('/api/sales/pos', posRoutes);
app.use("/api/invoice", invoiceRoutes);
app.use("/api/payment", paymentRoutes);
app.use('/crud/contacts', contactRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/users', userRoutes);
app.use('/api/status', statusRoutes);
app.use('/comm', commonRoutes);

/* =========================
   START SERVER
========================= */
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
