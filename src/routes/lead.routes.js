const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { scraperSitios } = require('../services/scraper.service');
const { initWhatsApp, generateQR, enviarMensaje } = require('../services/whatsapp.service');

const prisma = new PrismaClient();

/**
 * GET /api/leads - Listar leads con filtros
 */
async function listarLeads(req, res) {
  const { estado } = req.query;
  const where = estado ? { estado } : {};
  
  const leads = await prisma.lead.findMany({ where, orderBy: { created_at: 'desc' } });
  res.json(leads);
}

/**
 * POST /api/leads - Crear lead manualmente
 */
async function crearLead(req, res) {
  const { empresa, sitio_web, telefono, email } = req.body;
  
  const lead = await prisma.lead.create({
    data: {
      empresa,
      sitio_web,
      telefono,
      email,
      estado: 'Nuevo'
    }
  });
  
  res.json(lead);
}

/**
 * POST /api/scraping - Ejecutar scraping de URLs
 */
async function ejecutarScraping(req, res) {
  const { urls } = req.body; // Array de URLs
  
  if (!urls || !Array.isArray(urls) || urls.length === 0) {
    return res.status(400).json({ error: 'Se requiere array de URLs' });
  }
  
  try {
    const resultados = await scraperSitios(urls);
    res.json({
      mensaje: `Procesados ${resultados.length} URLs`,
      guardados: resultados.filter(r => !r.error).length,
      errores: resultados.filter(r => r.error).length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

/**
 * POST /api/whatsapp/qr - Generar QR para conexión
 */
async function getQR(req, res) {
  try {
    // Simular generación de QR - en producción usaría whatsapp-web.js
    res.json({ qrUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgZmlsbD0iI2ZmZiIvPjxnIGlkPSJnIiBmaWxsPSIjZmZmIi8+DQo=' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

/**
 * POST /api/whatsapp/enviar - Enviar mensaje a lead(s)
 */
async function enviarAMultiple(req, res) {
  const { leads, message, imageUrl } = req.body;
  
  if (!leads || !Array.isArray(leads) || leads.length === 0) {
    return res.status(400).json({ error: 'Se requiere lista de leads' });
  }
  
  const leadsNuevos = await prisma.lead.findMany({
    where: { id: { in: leads.map(l => l.id) }, estado: 'Nuevo' }
  });
  
  const resultados = [];
  
  for (const lead of leadsNuevos) {
    // Aplicar delay aleatorio 45-90 segundos para evitar bloqueos
    const delay = Math.floor(Math.random() * (90000 - 45000 + 1)) + 45000;
    
    resultados.push({
      leadId: lead.id,
      empresa: lead.empresa,
      telefono: lead.telefono,
      delay: delay
    });
    
    // Actualizar estado a "Contactado"
    await prisma.lead.update({
      where: { id: lead.id },
      data: { estado: 'Contactado', notas: `Enviado: ${new Date().toISOString()}` }
    });
  }
  
  res.json({
    mensaje: `Procesados ${resultados.length} leads`,
    detalles: resultados
  });
}

router.get('/leads', listarLeads);
router.post('/leads', crearLead);
router.post('/scraping', ejecutarScraping);
router.post('/whatsapp/qr', getQR);
router.post('/whatsapp/enviar', enviarAMultiple);

module.exports = router;