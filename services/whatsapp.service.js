const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode');

let client = null;

/**
 * Inicializar cliente WhatsApp
 */
function initWhatsApp() {
  if (!client) {
    client = new Client({
      authStrategy: new LocalAuth({
        dataPath: './.wagon'
      })
    });
    
    client.on('qr', (qr) => {
      console.log('QR CODE GENERADO - ESCANEAR CON CELULAR');
    });
    
    client.on('ready', () => {
      console.log('🟢 WhatsApp Web conectado exitosamente!');
    });
    
    client.on('authenticated', () => {
      console.log('🔐 Sesión autenticada');
    });
    
    client.initialize();
  }
  return client;
}

/**
 * Generar QR code para conexión
 */
function generateQR() {
  return new Promise((resolve, reject) => {
    if (client && client.info) {
      qrcode.toDataURL(client.info, { small: true }, (err, url) => {
        if (err) reject(err);
        else resolve(url);
      });
    } else {
      reject(new Error('No hay sesión de WhatsApp activa'));
    }
  });
}

/**
 * Enviar mensaje a contacto
 */
async function enviarMensaje(phone, message, imageUrl = null) {
  if (!client || !client.info) {
    throw new Error('WhatsApp no conectado');
  }
  
  const formattedPhone = phone.includes('@c.us') 
    ? phone 
    : `${phone}@c.us`;
  
  try {
    if (imageUrl) {
      await client.sendImage(formattedPhone, imageUrl, 'Flyer de prospección', message);
    } else {
      await client.sendMessage(formattedPhone, message);
    }
    
    // Delay para evitar bloqueos (45-90 segundos)
    const delay = Math.floor(Math.random() * (90000 - 45000 + 1)) + 45000;
    await new Promise(r => setTimeout(r, delay));
    
    return { success: true, delay };
  } catch (error) {
    console.error('Error enviando mensaje:', error);
    return { success: false, error: error.message };
  }
}

module.exports = { initWhatsApp, generateQR, enviarMensaje };