import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import logger from './logger.js';

class FileSessionStore {
  constructor() {
    this.sessionsDir = path.join(process.cwd(), 'backend', 'sessions');
    this.initialized = true;
    logger.info('File-based session store initialized', { sessionsDir: this.sessionsDir });
  }

  async get(sessionId) {
    try {
      const sessionFile = path.join(this.sessionsDir, sessionId, 'session.json');
      if (!fs.existsSync(sessionFile)) {
        return null;
      }

      const data = fs.readFileSync(sessionFile, 'utf-8');
      const sessionData = JSON.parse(data);

      // Check if session expired
      if (sessionData.expiresAt && new Date(sessionData.expiresAt) < new Date()) {
        await this.delete(sessionId);
        return null;
      }

      return sessionData;
    } catch (error) {
      logger.error('Error getting session from file', { sessionId, error: error.message });
      return null;
    }
  }

  async set(sessionId, data, ttlSeconds = 3600) { // 1 hour default TTL
    try {
      const sessionData = {
        ...data,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + ttlSeconds * 1000).toISOString()
      };

      const sessionDir = path.join(this.sessionsDir, sessionId);
      if (!fs.existsSync(sessionDir)) {
        fs.mkdirSync(sessionDir, { recursive: true });
      }

      const sessionFile = path.join(sessionDir, 'session.json');
      fs.writeFileSync(sessionFile, JSON.stringify(sessionData, null, 2));

      logger.debug('Session stored in file', { sessionId, sessionFile });
      return true;
    } catch (error) {
      logger.error('Error setting session in file', { sessionId, error: error.message });
      return false;
    }
  }

  async delete(sessionId) {
    try {
      const sessionDir = path.join(this.sessionsDir, sessionId);
      if (fs.existsSync(sessionDir)) {
        fs.rmSync(sessionDir, { recursive: true, force: true });
        logger.debug('Session directory deleted', { sessionId, sessionDir });
      }
      return true;
    } catch (error) {
      logger.error('Error deleting session from file', { sessionId, error: error.message });
      return false;
    }
  }

  async cleanup() {
    try {
      if (!fs.existsSync(this.sessionsDir)) return;

      const entries = fs.readdirSync(this.sessionsDir);
      let cleaned = 0;

      for (const entry of entries) {
        const sessionDir = path.join(this.sessionsDir, entry);
        const sessionFile = path.join(sessionDir, 'session.json');

        if (fs.existsSync(sessionFile)) {
          try {
            const data = JSON.parse(fs.readFileSync(sessionFile, 'utf-8'));
            if (data.expiresAt && new Date(data.expiresAt) < new Date()) {
              fs.rmSync(sessionDir, { recursive: true, force: true });
              cleaned++;
            }
          } catch (error) {
            // Invalid session file, remove it
            fs.rmSync(sessionDir, { recursive: true, force: true });
            cleaned++;
          }
        }
      }

      if (cleaned > 0) {
        logger.info('Cleaned up expired sessions from files', { cleaned });
      }
    } catch (error) {
      logger.error('Error during file session cleanup', { error: error.message });
    }
  }

  async close() {
    // No cleanup needed for file-based store
  }
}

const sessionStore = new FileSessionStore();

// Cleanup expired sessions every 30 minutes
setInterval(() => {
  sessionStore.cleanup();
}, 30 * 60 * 1000);

// Initial cleanup on startup
setTimeout(() => {
  sessionStore.cleanup();
}, 5000);

export default sessionStore;
