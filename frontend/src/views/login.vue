<template>
  <div class="cui-dark-mode-bg">
    <div class="cui-container cui-d-flex cui-justify-center cui-align-center" style="min-height: 100vh; padding: 1rem;">
      <div class="cui-card cui-shadow-lg" style="width: 100%; max-width: 500px; background-color: rgba(31, 41, 55, 0.95);">
        
        <div class="cui-card-header" style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); border: none;">
          <div class="cui-d-flex cui-align-center cui-gap-3">
            <div class="cui-rounded-lg vivid-icon" style="width: 50px; height: 50px;"></div>
            <div>
              <h1 class="cui-fw-bold" style="font-size: 1.5rem; color: #e4e7ea; margin: 0;">appleJuice Vivid</h1>
              <p class="cui-text-secondary" style="font-size: 0.875rem; margin: 0; color: #9da5b1;">{{ t('login') }}</p>
            </div>
          </div>
        </div>

        <div class="cui-card-body" style="padding: 2rem;">
          <div class="cui-text-center cui-mb-3">
            <h2 class="cui-fw-bold" style="font-size: 1.75rem; color: #e4e7ea; margin: 0 0 0.5rem;">{{ t('login_title') }}</h2>
            <p style="color: #9da5b1; margin: 0;">{{ t('login_description') }}</p>
          </div>

          <div class="cui-card cui-mb-3" style="background: rgba(55, 65, 81, 0.6);">
            <div class="cui-card-body">
              <label class="cui-form-label" style="color: #9da5b1;">{{ t('ip_address') }}</label>
              <input
                type="text"
                v-model="loginIP"
                class="cui-form-control"
                placeholder="192.168.1.100"
                style="background: rgba(17, 24, 39, 0.6); border-color: #3f4447; color: #e4e7ea; margin-bottom: 1rem;"
              />
              
              <label class="cui-form-label" style="color: #9da5b1;">{{ t('port') }}</label>
              <input
                type="number"
                v-model="loginPort"
                class="cui-form-control"
                placeholder="9851"
                style="background: rgba(17, 24, 39, 0.6); border-color: #3f4447; color: #e4e7ea; margin-bottom: 1rem;"
              />
              
              <label class="cui-form-label" style="color: #9da5b1;">{{ t('password') }}</label>
              <input
                type="password"
                v-model="loginPassword"
                class="cui-form-control"
                placeholder="········"
                @keyup.enter="handleLogin"
                style="background: rgba(17, 24, 39, 0.6); border-color: #3f4447; color: #e4e7ea; margin-bottom: 1.5rem;"
              />

              <button
                @click="handleLogin"
                :disabled="!canLogin || isLogging"
                class="cui-btn"
                :style="{
                  backgroundColor: !canLogin || isLogging ? 'rgba(13, 110, 253, 0.3)' : '#0d6efd',
                  color: '#e4e7ea',
                  border: 'none',
                  cursor: !canLogin || isLogging ? 'not-allowed' : 'pointer',
                  width: '100%',
                  fontSize: '1rem'
                }"
              >
                <span v-if="!isLogging">{{ t('login_button') }}</span>
                <span v-else>{{ t('login_progress') }}</span>
              </button>
            </div>
          </div>

          <div v-if="loginStatus === 'success'" class="cui-card cui-mb-3" style="background: rgba(25, 135, 84, 0.15); border-color: #198754;">
            <div class="cui-card-body cui-d-flex cui-gap-3">
              <span class="material-symbols-outlined" style="color: #198754; font-size: 24px;">check_circle</span>
              <div class="cui-text-left">
                <h4 class="cui-fw-bold" style="color: #e4e7ea; margin: 0 0 0.25rem;">{{ t('login_success') }}</h4>
                <p style="font-size: 0.875rem; color: #9da5b1; margin: 0;">{{ t('redirecting') }}</p>
              </div>
            </div>
          </div>

          <div v-if="loginStatus === 'failed'" class="cui-card cui-mb-3" style="background: rgba(220, 53, 69, 0.15); border-color: #dc3545;">
            <div class="cui-card-body cui-d-flex cui-gap-3">
              <span class="material-symbols-outlined" style="color: #dc3545; font-size: 24px;">error</span>
              <div class="cui-text-left">
                <h4 class="cui-fw-bold" style="color: #e4e7ea; margin: 0 0 0.25rem;">{{ t('login_failed') }}</h4>
                <p style="font-size: 0.875rem; color: #9da5b1; margin: 0;">{{ loginError }}</p>
              </div>
            </div>
          </div>

          <div style="border-top: 1px solid #3f4447; padding-top: 1rem; margin-top: 1rem;">
            <p style="font-size: 0.875rem; color: #9da5b1; text-align: center; margin: 0;">
              {{ t('login_info') }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import CryptoJS from 'crypto-js';
import { useSessionStore } from '../stores/session.js';

export default {
  name: 'Login',
  data() {
    return {
      loginIP: '',
      loginPort: '',
      loginPassword: '',
      isLogging: false,
      loginStatus: null,
      loginError: '',
      selectedLanguage: 'en',
      translations: {}
    };
  },
  computed: {
    canLogin() {
      return this.loginIP && this.loginPort && this.loginPassword;
    }
  },
  mounted() {
    this.loadLanguage();
  },
  methods: {
    t(key) {
      return this.translations[this.selectedLanguage]?.[key] || key;
    },
    loadLanguage() {
      const savedLanguage = localStorage.getItem('appLanguage') || 'en';
      this.selectedLanguage = savedLanguage;
      import(`../locales/` + savedLanguage + `.js`).then((module) => {
        this.translations[this.selectedLanguage] = module.default;
        this.$forceUpdate();
      });
    },
    async handleLogin() {
      this.isLogging = true;
      this.loginStatus = null;
      this.loginError = '';
      
      try {
        const passwordHash = CryptoJS.MD5(this.loginPassword).toString();
        const response = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ip: this.loginIP,
            port: this.loginPort,
            password: passwordHash
          })
        });
        
        const data = await response.json();
        
        if (response.ok) {
          this.loginStatus = 'success';
          const sessionStore = useSessionStore();
          sessionStore.setSession(data.sessionId, this.loginIP, this.loginPort);
          setTimeout(() => {
            this.$emit('login-complete');
          }, 1500);
        } else {
          this.loginStatus = 'failed';
          this.loginError = data.error || 'HTTP ' + response.status;
        }
      } catch (error) {
        this.loginStatus = 'failed';
        this.loginError = error.message || 'Login failed';
      } finally {
        this.isLogging = false;
      }
    }
  }
};
</script>

<style scoped>
.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 600, 'GRAD' 0, 'opsz' 80;
}
</style>