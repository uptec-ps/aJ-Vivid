import { defineStore } from 'pinia';
import { loadAllData } from '../services/coreApi.js';
import { markRaw } from 'vue';

export const useSessionStore = defineStore('session', {
  state: () => ({
    isLoggedIn: false,
    sessionId: null,
    coreIP: null,
    corePort: null,
    serverData: null // Nicht-reaktiv machen
  }),

  getters: {
    isAuthenticated: (state) => state.isLoggedIn && state.sessionId !== null,
    coreURL: (state) => state.coreIP && state.corePort ? `${state.coreIP}:${state.corePort}` : null
  },

  actions: {
    setSession(sessionId, coreIP, corePort) {
      this.isLoggedIn = true;
      this.sessionId = sessionId;
      this.coreIP = coreIP;
      this.corePort = corePort;
      
      localStorage.setItem('sessionId', sessionId);
      localStorage.setItem('coreIP', coreIP);
      localStorage.setItem('corePort', corePort);
    },

    setServerData(information, modified, share) {
      this.serverData = markRaw({
        information,
        modified,
        share
      });
    },

    loadFromStorage() {
      const sessionId = localStorage.getItem('sessionId');
      const coreIP = localStorage.getItem('coreIP');
      const corePort = localStorage.getItem('corePort');
      
      if (sessionId && coreIP && corePort) {
        this.isLoggedIn = true;
        this.sessionId = sessionId;
        this.coreIP = coreIP;
        this.corePort = corePort;
      }
    },

    async loadServerData() {
      if (!this.isAuthenticated) {
        throw new Error('Not authenticated')
      }

      try {
        const data = await loadAllData(this.sessionId);
        this.setServerData(data.information, data.modified, data.share);
        return data;
      } catch (error) {
        console.error('Error loading server data:', error);
        throw error;
      }
    },

    clearSession() {
      this.isLoggedIn = false;
      this.sessionId = null;
      this.coreIP = null;
      this.corePort = null;
      this.serverData = markRaw({
        information: null,
        modified: null,
        share: null
      });

      localStorage.removeItem('sessionId');
      localStorage.removeItem('coreIP');
      localStorage.removeItem('corePort');
    },

    async logout() {
      try {
        // Optional: Server-side logout aufrufen (falls implementiert)
        // await fetch('/api/logout', { method: 'POST' });

        // Session lokal löschen
        this.clearSession();

        // Zur Login-Seite weiterleiten
        window.location.href = '/login';
      } catch (error) {
        console.error('Logout error:', error);
        // Trotzdem lokal ausloggen
        this.clearSession();
        window.location.href = '/login';
      }
    }
  }
});
