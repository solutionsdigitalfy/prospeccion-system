const express = require('express');
const dotenv = require('dotenv');
const leadRoutes = require('./src/routes/lead.routes');
const prisma = new (require('@prisma/client')).PrismaClient();

dotenv.config();
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas API
app.use('/api', leadRoutes);

// Health check
app.get('/health', (req, res) => res.json({ status: 'OK' }));

// Puerto
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  console.log(`📊 API disponible en http://localhost:${PORT}/api`);
});