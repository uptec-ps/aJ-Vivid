import express from 'express';
import net from 'net';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import logger from '../utils/logger.js';
import sessionStore from '../utils/fileSessionStore.js';
import { getCoreInformation, getNetworkStats, getDownloads } from '../controllers/coreController.js';
import { fetchXmlFromCore } from '../utils/xmlUtils.js';
import { validateLogin, validateTestConnection, validateSessionId, validateServerData, validateSessionData, validateSaveConfig } from '../utils/validation.js';
import { authLimiter, apiLimiter, downloadLimiter } from '../utils/rateLimit.js';

const router = express.Router();

router.post('/login', authLimiter, validateLogin, async (req, res) => {
  const { ip, port, password } = req.body || {};

  logger.info('Login request received', { ip, port });

  if (!ip || !port || !password) {
    return res.status(400).json({ error: 'Missing required fields: ip, port, password' });
  }

  return new Promise((resolve) => {
    const socket = net.createConnection({ host: ip, port: parseInt(port) });

    const timeout = setTimeout(() => {
      socket.destroy();
      res.status(500).json({ error: 'Connection timeout' });
      resolve();
    }, 5000);

    socket.on('connect', () => {
      logger.info('Connected to appleJuice core', { ip, port });
      clearTimeout(timeout);

      const request = `GET /xml/information.xml?password=${password} HTTP/1.1\r\nHost: ${ip}:${port}\r\nConnection: close\r\n\r\n`;
      socket.write(request);
    });

    socket.on('data', async (data) => {
      logger.info('Received response from appleJuice core', { ip, port });
      clearTimeout(timeout);
      socket.destroy();

      const sessionId = crypto.randomBytes(16).toString('hex');

      const sessionData = {
        sessionId,
        ip,
        port,
        password
      };

      const success = await sessionStore.set(sessionId, sessionData);

      if (success) {
        res.json({ success: true, sessionId, message: 'Login successful' });
      } else {
        res.status(500).json({ error: 'Failed to create session' });
      }

      resolve();
    });

    socket.on('error', (error) => {
      logger.error('Connection error to appleJuice core', { ip, port, error: error.message });
      clearTimeout(timeout);
      res.status(500).json({ error: error.message });
      resolve();
    });
  });
});



router.post('/test-connection', apiLimiter, validateTestConnection, async (req, res) => {
  const { ip, port, password } = req.body || {};

  logger.info('Test connection request received', { ip, port });

  if (!ip || !port || !password) {
    logger.warn('Missing required fields in test connection', { ip, port, hasPassword: !!password });
    return res.status(400).json({ error: 'Missing required fields: ip, port, password' });
  }

  return new Promise((resolve) => {
    const socket = net.createConnection({ host: ip, port: parseInt(port) });

    const timeout = setTimeout(() => {
      socket.destroy();
      res.status(500).json({ error: 'Connection timeout' });
      resolve();
    }, 5000);

    socket.on('connect', () => {
      logger.info('Test connection to appleJuice core successful', { ip, port });
      clearTimeout(timeout);

      const request = `GET /xml/information.xml?password=${password} HTTP/1.1\r\nHost: ${ip}:${port}\r\nConnection: close\r\n\r\n`;
      socket.write(request);
    });

    socket.on('data', (data) => {
      logger.info('Test connection response received', { ip, port });
      clearTimeout(timeout);
      socket.destroy();
      res.json({ success: true, message: 'Connection successful' });
      resolve();
    });

    socket.on('error', (error) => {
      logger.error('Test connection error to appleJuice core', { ip, port, error: error.message });
      clearTimeout(timeout);
      res.status(500).json({ error: error.message });
      resolve();
    });
  });
});

router.get('/server/data/:type', apiLimiter, validateServerData, async (req, res) => {
  try {
    const { type } = req.params;
    const { sessionId } = req.query;

    if (!sessionId) {
      return res.status(400).json({ error: 'Missing sessionId' });
    }

    const sessionData = await sessionStore.get(sessionId);
    if (!sessionData) {
      return res.status(401).json({ error: 'Session not found' });
    }

    const { ip, port, password } = sessionData;

    const validTypes = ['information', 'modified', 'share', 'settings', 'server', 'downloads', 'uploads'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: 'Invalid data type' });
    }

    const xmlFile = type === 'modified' ? 'modified.xml' : type === 'information' ? 'information.xml' : type === 'share' ? 'share.xml' : `${type}.xml`;

    const xmlData = await fetchXmlFromCore(ip, port, xmlFile, password);
    res.setHeader('Content-Type', 'application/xml');
    res.send(xmlData);
  } catch (error) {
    logger.error('Error fetching server data', { type, sessionId, error: error.message });
    res.status(500).json({ error: error.message });
  }
});

router.get('/server/info', async (req, res) => {
  try {
    const configFile = path.join(process.cwd(), 'backend', 'config', 'app', 'webui.json');
    if (!fs.existsSync(configFile)) {
      return res.status(404).json({ error: 'Not configured' });
    }

    const configData = JSON.parse(fs.readFileSync(configFile, 'utf-8'));
    res.json({
      ip: configData.core?.ip || null,
      port: configData.core?.port || null,
      configured: true
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/core/information', apiLimiter, validateSessionId, async (req, res) => {
  try {
    const { sessionId } = req.query;
    if (!sessionId) {
      return res.status(400).json({ error: 'Missing sessionId' });
    }

    const data = await getCoreInformation(sessionId);
    res.json(data);
  } catch (error) {
    logger.error('Error fetching core information', { sessionId, error: error.message });
    res.status(500).json({ error: error.message });
  }
});

router.get('/network/stats', apiLimiter, validateSessionId, async (req, res) => {
  try {
    const { sessionId } = req.query;
    if (!sessionId) {
      return res.status(400).json({ error: 'Missing sessionId' });
    }

    const data = await getNetworkStats(sessionId);
    res.json(data);
  } catch (error) {
    logger.error('Error fetching network stats', { sessionId, error: error.message });
    res.status(500).json({ error: error.message });
  }
});

router.get('/downloads', downloadLimiter, validateSessionId, async (req, res) => {
  try {
    const { sessionId } = req.query;
    if (!sessionId) {
      return res.status(400).json({ error: 'Missing sessionId' });
    }

    const data = await getDownloads(sessionId);
    res.json(data);
  } catch (error) {
    logger.error('Error fetching downloads', { sessionId, error: error.message });
    res.status(500).json({ error: error.message });
  }
});

router.get('/check-config', (req, res) => {
  try {
    const configFile = path.join(process.cwd(), 'backend', 'config', 'app', 'webui.json');
    const exists = fs.existsSync(configFile);

    if (exists) {
      const configData = JSON.parse(fs.readFileSync(configFile, 'utf-8'));
      res.json({ configured: true, config: configData });
    } else {
      res.json({ configured: false });
    }
  } catch (error) {
    logger.error('Error checking configuration', { error: error.message });
    res.json({ configured: false, error: error.message });
  }
});

router.post('/save-config', apiLimiter, validateSaveConfig, async (req, res) => {
  try {
    const configData = req.body;
    const configDir = path.join(process.cwd(), 'backend', 'config', 'app');
    const configFile = path.join(configDir, 'webui.json');

    if (!fs.existsSync(configDir)) {
      fs.mkdirSync(configDir, { recursive: true });
    }

    fs.writeFileSync(configFile, JSON.stringify(configData, null, 2));
    logger.info('Configuration saved', { configFile });
    res.json({ success: true, message: 'Configuration saved successfully' });
  } catch (error) {
    logger.error('Error saving configuration', { error: error.message });
    res.status(500).json({ error: 'Failed to save configuration' });
  }
});

export default router;
