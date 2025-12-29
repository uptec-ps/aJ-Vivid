import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import fs from 'fs';
import logger from './logger.js';

class SessionStore {
  constructor() {
    this.db = null;
    this.initialized = false;
    this.initPromise = this.initDatabase();
  }

  async initDatabase() {
    try {
      const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), 'backend', 'data', 'sessions.db');

      // Ensure directory exists
      const dbDir = path.dirname(dbPath);
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
        logger.info('Created database directory', { dbDir });
      }

      this.db = await open({
        filename: dbPath,
        driver: sqlite3.Database
      });

      // Create sessions table if it doesn't exist
      await this.db.exec(`
        CREATE TABLE IF NOT EXISTS sessions (
          session_id TEXT PRIMARY KEY,
          data TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          expires_at DATETIME NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
      `);

      this.initialized = true;
      logger.info('SQLite session store initialized successfully', { dbPath });

      // Start cleanup interval
      this.startCleanupInterval();

    } catch (error) {
      logger.error('Failed to initialize SQLite session store', { error: error.message, dbPath });
      // Don't throw - allow graceful fallback
      this.initialized = false;
    }
  }

  async get(sessionId) {
    await this.initPromise; // Wait for initialization

    if (!this.initialized) {
      logger.warn('SQLite not initialized, returning null', { sessionId });
      return null;
    }

    try {
      const row = await this.db.get(
        'SELECT data, expires_at FROM sessions WHERE session_id = ?',
        [sessionId]
      );

      if (!row) return null;

      // Check if session expired
      if (new Date(row.expires_at) < new Date()) {
        await this.delete(sessionId);
        return null;
      }

      return JSON.parse(row.data);
    } catch (error) {
      logger.error('Error getting session from SQLite', { sessionId, error: error.message });
      return null;
    }
  }

  async set(sessionId, data, ttlSeconds = 3600) { // 1 hour default TTL
    await this.initPromise; // Wait for initialization

    if (!this.initialized) {
      logger.warn('SQLite not initialized, cannot set session', { sessionId });
      return false;
    }

    try {
      const sessionData = {
        ...data,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + ttlSeconds * 1000).toISOString()
      };

      await this.db.run(
        `INSERT OR REPLACE INTO sessions (session_id, data, expires_at) VALUES (?, ?, ?)`,
        [sessionId, JSON.stringify(sessionData), sessionData.expiresAt]
      );

      logger.debug('Session stored in SQLite', { sessionId });
      return true;
    } catch (error) {
      logger.error('Error setting session in SQLite', { sessionId, error: error.message });
      return false;
    }
  }

  async delete(sessionId) {
    await this.initPromise; // Wait for initialization

    if (!this.initialized) {
      logger.warn('SQLite not initialized, cannot delete session', { sessionId });
      return false;
    }

    try {
      await this.db.run('DELETE FROM sessions WHERE session_id = ?', [sessionId]);
      logger.debug('Session deleted from SQLite', { sessionId });
      return true;
    } catch (error) {
      logger.error('Error deleting session from SQLite', { sessionId, error: error.message });
      return false;
    }
  }

  async cleanup() {
    if (!this.initialized) return;

    try {
      const result = await this.db.run('DELETE FROM sessions WHERE expires_at < datetime("now")');
      if (result.changes > 0) {
        logger.info('Cleaned up expired sessions from SQLite', { cleaned: result.changes });
      }
    } catch (error) {
      logger.error('Error during SQLite session cleanup', { error: error.message });
    }
  }

  startCleanupInterval() {
    // Cleanup expired sessions every 30 minutes
    setInterval(() => {
      this.cleanup();
    }, 30 * 60 * 1000);

    // Initial cleanup on startup
    setTimeout(() => {
      this.cleanup();
    }, 5000);
  }

  async close() {
    if (this.db) {
      await this.db.close();
    }
  }
}

const sessionStore = new SessionStore();

export default sessionStore;
