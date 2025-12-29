<template>
  <div v-if="loading" class="loading-container">
    <div class="spinner"></div>
    <p>{{ loading ? 'Wird geladen...' : '' }}</p>
  </div>
  <Installer v-else-if="!setupComplete" @setup-complete="completeSetup" />
  <Login v-else-if="setupComplete && !isLoggedIn" @login-complete="completeLogin" />
  
  <router-view v-else />
</template>

<script>
import Installer from './views/installer.vue';
import Login from './views/login.vue';
import Dashboard from './views/dashboard.vue';
import { useSessionStore } from './stores/session.js';

export default {
  name: 'App',
  components: {
    Installer,
    Login,
    Dashboard
  },
  data() {
    return {
      setupComplete: false,
      loading: true,
      authState: 0 // Force re-render trigger
    };
  },
  computed: {
    isLoggedIn() {
      const sessionStore = useSessionStore();
      // Abhängig von authState für Reaktivität
      this.authState;
      return sessionStore.isAuthenticated;
    }
  },
  mounted() {
    this.checkSetupStatus();
  },
  methods: {
    async checkSetupStatus() {
      try {
        const sessionStore = useSessionStore();
        sessionStore.loadFromStorage();

        // Trigger reaktive Aktualisierung nach Session-Load
        this.authState++;

        const response = await fetch('/api/check-config');
        const data = await response.json();
        this.setupComplete = data.configured;
        this.loading = false;

        console.log('Setup check completed, auth state:', this.authState, 'isLoggedIn:', this.isLoggedIn);
      } catch (error) {
        console.error('Error checking config:', error);
        this.loading = false;
      }
    },
    completeSetup() {
      this.setupComplete = true;
    },
    completeLogin() {
      // Trigger reaktive Aktualisierung der computed property
      this.authState++;

      console.log('Login completed, auth state:', this.authState, 'isLoggedIn:', this.isLoggedIn);
    }
  }
};
</script>

<style scoped>
.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  color: #e4e7ea;
}

.spinner {
  border: 4px solid rgba(13, 110, 253, 0.2);
  border-top: 4px solid #0d6efd;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>
