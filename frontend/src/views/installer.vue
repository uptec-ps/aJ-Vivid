<template>
  <div class="cui-dark-mode-bg">
    <div class="cui-container cui-d-flex cui-justify-center cui-align-center" style="min-height: 100vh; padding: 1rem;">
      <div class="cui-card cui-shadow-lg" style="width: 100%; max-width: 900px; background-color: rgba(31, 41, 55, 0.95);">
        
        <!-- Header -->
        <div class="cui-card-header" style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); border: none;">
          <div class="cui-d-flex cui-align-center cui-gap-3">
            <div class="cui-rounded-lg vivid-icon" style="width: 50px; height: 50px;"></div>
            <div>
              <h1 class="cui-fw-bold" style="font-size: 1.5rem; color: #e4e7ea; margin: 0;">appleJuice Vivid {{ t('setup') }}</h1>
              <p class="cui-text-secondary" style="font-size: 0.875rem; margin: 0; color: #9da5b1;">{{ t('installation') }}</p>
            </div>
          </div>
        </div>

        <!-- Progress Steps -->
        <div style="background: rgba(44, 48, 52, 0.8); border-bottom: 1px solid #3f4447; padding: 1.5rem;">
          <div class="cui-d-flex cui-justify-between" style="flex-wrap: wrap;">
            <template v-for="(step, index) in steps" :key="index">
              <div class="cui-d-flex cui-align-center" style="flex: 1; min-width: 100px;">
                <div class="cui-d-flex cui-justify-center cui-align-center cui-rounded-circle cui-fw-bold" 
                     :style="{
                       width: '40px',
                       height: '40px',
                       fontSize: '0.875rem',
                       backgroundColor: index < currentStep ? '#198754' : index === currentStep ? '#0d6efd' : '#495057',
                       color: 'white'
                     }">
                  <span v-if="index < currentStep" class="material-symbols-outlined">check</span>
                  <span v-else>{{ index + 1 }}</span>
                </div>
                <span class="cui-text-secondary cui-hide-mobile" style="font-size: 0.75rem; margin-left: 0.5rem; color: #9da5b1;">{{ step }}</span>
                <div v-if="index < steps.length - 1" 
                     :style="{
                       flex: '1',
                       height: '4px',
                       margin: '0 0.5rem',
                       backgroundColor: index < currentStep ? '#198754' : '#495057'
                     }"></div>
              </div>
            </template>
          </div>
        </div>

        <!-- Content -->
        <div class="cui-card-body" style="min-height: 500px; padding: 2rem;">
          
          <!-- Step 0: Welcome -->
          <div v-if="currentStep === 0" class="cui-text-center">
            <div class="cui-rounded-xl cui-d-flex cui-justify-center cui-align-center cui-mb-4"> 
              <div class="cui-rounded-lg vivid-icon" style="width: 100px; height: 100px;"></div>
            </div>
            <h2 class="cui-fw-bold cui-mb-2" style="font-size: 2rem; color: #e4e7ea;">appleJuice Vivid</h2>
            <p style="font-size: 1.125rem; color: #9da5b1; margin: 0.5rem 0;">{{ t('p2p_download_manager') }}</p>
            <p class="cui-text-secondary" style="font-size: 0.875rem; margin-bottom: 2rem;">Version 1.0.0</p>
            <div class="cui-card cui-text-left cui-mb-4" style="max-width: 400px; margin: 0 auto; background: rgba(55, 65, 81, 0.6);">
              <div class="cui-card-body">
                <h3 class="cui-fw-bold cui-mb-2" style="color: #e4e7ea;">{{ t('welcome_to_setup') }}</h3>
                <p style="font-size: 0.875rem; color: #9da5b1; line-height: 1.6;">
                  {{ t('welcome_text') }}
                </p>
              </div>
            </div>
          </div>

          <!-- Step 1: Language Selection -->
          <div v-if="currentStep === 1">
            <h2 class="cui-fw-bold cui-mb-3" style="font-size: 1.5rem; color: #e4e7ea;">{{ t('choose_language') }}</h2>
            <p style="color: #9da5b1; margin-bottom: 2rem;">{{ t('language_description') }}</p>
            
            <div class="cui-d-flex cui-gap-3" style="flex-wrap: wrap;">
              <div 
                v-for="lang in languages"
                :key="lang.code"
                @click="selectLanguage(lang.code)"
                :style="{
                  flex: '1',
                  minWidth: '150px',
                  padding: '1.5rem',
                  backgroundColor: selectedLanguage === lang.code ? 'rgba(13, 110, 253, 0.25)' : 'rgba(55, 65, 81, 0.6)',
                  border: selectedLanguage === lang.code ? '2px solid #0d6efd' : '2px solid transparent',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  textAlign: 'center'
                }"
                @mouseenter="hoveredLang = lang.code"
                @mouseleave="hoveredLang = null"
              >
                <div style="font-size: 2rem; margin-bottom: 0.5rem;"><img :src="`/assets/flags/${lang.code}.svg`" width="85" height="50"></div>
                <h4 class="cui-fw-bold" style="color: #e4e7ea; margin: 0 0 0.5rem;">{{ lang.name }}</h4>
                <p style="font-size: 0.75rem; color: #9da5b1; margin: 0;">{{ lang.nativeName }}</p>
              </div>
            </div>

            <div v-if="selectedLanguage" class="cui-card cui-mt-4" style="background: rgba(13, 110, 253, 0.15); border-color: #0d6efd;">
              <div class="cui-card-body cui-d-flex cui-gap-3">
                <span class="material-symbols-outlined" style="color: #0d6efd; font-size: 24px;">check_circle</span>
                <div class="cui-text-left">
                  <h4 class="cui-fw-bold" style="color: #e4e7ea; margin: 0 0 0.25rem;">{{ t('language_selected') }}</h4>
                  <p style="font-size: 0.875rem; color: #9da5b1; margin: 0;">{{ getLanguageName(selectedLanguage) }}</p>
                </div>
              </div>
            </div>
          </div>
          <!-- Step 1: Privacy -->
          <div v-if="currentStep === 2">
            <h2 class="cui-fw-bold cui-mb-3" style="font-size: 1.5rem; color: #e4e7ea;">{{ t('choose_privacy') }}</h2>
            <p style="color: #9da5b1; margin-bottom: 2rem;">{{ t('privacy_description') }}</p>
            <div class="cui-d-flex cui-gap-3" style="flex-wrap: wrap;">
              <div 
                v-for="privacy in privacy"
                :key="privacy.code"
                @click="selectPrivacy(privacy.code)"
                :style="{
                  flex: '1',
                  minWidth: '150px',
                  padding: '1.5rem',
                  backgroundColor: selectedPrivacy === privacy.code ? 'rgba(13, 110, 253, 0.25)' : 'rgba(55, 65, 81, 0.6)',
                  border: selectedPrivacy === privacy.code ? '2px solid #0d6efd' : '2px solid transparent',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  textAlign: 'center'
                }"
                @mouseenter="hoveredPrivacy = privacy.code"
                @mouseleave="hoveredPrivacy = null"
              >
                <div style="font-size: 2rem; margin-bottom: 0.5rem;"><i class="material-symbols-outlined" style="font-size: 60px;">{{ privacy.icon }}</i></div>
                <h4 class="cui-fw-bold" style="color: #e4e7ea; margin: 0 0 0.5rem;">{{ privacy.name }}</h4>
                <p style="font-size: 0.75rem; color: #9da5b1; margin: 0;">{{ privacy.description }}</p>
              </div>
            </div> 
          </div>
          <!-- Step 2: Core Data -->
          <div v-if="currentStep === 3">
            <h2 class="cui-fw-bold cui-mb-3" style="font-size: 1.5rem; color: #e4e7ea;">{{ t('core_data') }}</h2>
            <p style="color: #9da5b1; margin-bottom: 1.5rem;">{{ t('core_data_description') }}</p>
            
            <div class="cui-card cui-mb-3" style="background: rgba(55, 65, 81, 0.6);">
              <div class="cui-card-body">
                <label class="cui-form-label" style="color: #9da5b1;">{{ t('ip_address') }}</label>
                <input
                  type="text"
                  v-model="coreDataIP"
                  class="cui-form-control"
                  placeholder="192.168.1.100"
                  style="background: rgba(17, 24, 39, 0.6); border-color: #3f4447; color: #e4e7ea; margin-bottom: 1rem;"
                />
                
                <label class="cui-form-label" style="color: #9da5b1;">{{ t('port') }}</label>
                <input
                  type="number"
                  v-model="coreDataPort"
                  class="cui-form-control"
                  placeholder="9851"
                  style="background: rgba(17, 24, 39, 0.6); border-color: #3f4447; color: #e4e7ea; margin-bottom: 1rem;"
                />
                
                <label class="cui-form-label" style="color: #9da5b1;">{{ t('password') }}</label>
                <input
                  type="password"
                  v-model="coreDataPassword"
                  class="cui-form-control"
                  placeholder="••••••••"
                  style="background: rgba(17, 24, 39, 0.6); border-color: #3f4447; color: #e4e7ea; margin-bottom: 1rem;"
                />

                <button
                  @click="testConnection"
                  :disabled="!canTestConnection"
                  class="cui-btn"
                  :style="{
                    backgroundColor: !canTestConnection ? 'rgba(13, 110, 253, 0.3)' : '#0d6efd',
                    color: '#e4e7ea',
                    border: 'none',
                    cursor: !canTestConnection ? 'not-allowed' : 'pointer',
                    width: '100%'
                  }"
                >
                  <span v-if="!connectionTesting">{{ t('test_connection') }}</span>
                  <span v-else>{{ t('connection_testing') }}</span>
                </button>
              </div>
            </div>

            <div v-if="connectionStatus === 'success'" class="cui-card cui-mb-3" style="background: rgba(25, 135, 84, 0.15); border-color: #198754;">
              <div class="cui-card-body cui-d-flex cui-gap-3">
                <span class="material-symbols-outlined" style="color: #198754; font-size: 24px;">check_circle</span>
                <div class="cui-text-left">
                  <h4 class="cui-fw-bold" style="color: #e4e7ea; margin: 0 0 0.25rem;">{{ t('connection_success') }}</h4>
                  <p style="font-size: 0.875rem; color: #9da5b1; margin: 0;">{{ coreDataIP }}:{{ coreDataPort }}</p>
                </div>
              </div>
            </div>

            <div v-if="connectionStatus === 'failed'" class="cui-card cui-mb-3" style="background: rgba(220, 53, 69, 0.15); border-color: #dc3545;">
              <div class="cui-card-body cui-d-flex cui-gap-3">
                <span class="material-symbols-outlined" style="color: #dc3545; font-size: 24px;">error</span>
                <div class="cui-text-left">
                  <h4 class="cui-fw-bold" style="color: #e4e7ea; margin: 0 0 0.25rem;">{{ t('connection_failed') }}</h4>
                  <p style="font-size: 0.875rem; color: #9da5b1; margin: 0;">{{ connectionError }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Step 3: Install -->
          <div v-if="currentStep === 4">
            <h2 class="cui-fw-bold cui-mb-3" style="font-size: 1.5rem; color: #e4e7ea;">
              {{ installing ? t('installing') : t('ready_to_install') }}
            </h2>
            
            <div v-if="!installing">
              <p style="color: #9da5b1; margin-bottom: 1.5rem;">{{ t('click_install_message') }}</p>
              
              <div class="cui-card cui-mb-3" style="background: rgba(55, 65, 81, 0.6);">
                <div class="cui-card-body">
                  <h4 class="cui-fw-bold cui-mb-3" style="color: #e4e7ea;">{{ t('installation_summary') }}</h4>
                  <div class="cui-mb-2">
                    <div class="cui-d-flex cui-justify-between cui-mb-2">
                      <span style="color: #9da5b1;">{{ t('destination') }}:</span>
                      <span style="color: #e4e7ea; font-weight: 500;">{{ installPath }}</span>
                    </div>
                    <div class="cui-d-flex cui-justify-between cui-mb-2">
                      <span style="color: #9da5b1;">{{ t('language') }}:</span>
                      <span style="color: #e4e7ea; font-weight: 500;">{{ getLanguageName(selectedLanguage) }}</span>
                    </div>
                    <div class="cui-d-flex cui-justify-between cui-mb-2">
                      <span style="color: #9da5b1;">{{ t('desktop_shortcut') }}:</span>
                      <span style="color: #e4e7ea; font-weight: 500;">{{ createShortcut ? t('yes') : t('no') }}</span>
                    </div>
                    <div class="cui-d-flex cui-justify-between cui-mb-2">
                      <span style="color: #9da5b1;">{{ t('auto_start') }}:</span>
                      <span style="color: #e4e7ea; font-weight: 500;">{{ autoStart ? t('yes') : t('no') }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div v-else>
              <p style="color: #9da5b1; margin-bottom: 1.5rem;">{{ t('please_wait_message') }}</p>
              <div class="cui-card cui-mb-3" style="background: rgba(55, 65, 81, 0.6);">
                <div class="cui-card-body">
                  <div class="cui-mb-3">
                    <div class="cui-d-flex cui-justify-between cui-mb-2">
                      <span style="font-size: 0.875rem; color: #9da5b1;">{{ installStatusText }}</span>
                      <span style="font-size: 0.875rem; font-weight: bold; color: #0d6efd;">{{ Math.round(installProgress) }}%</span>
                    </div>
                    <div class="cui-progress">
                      <div class="cui-progress-bar progress-animate" :style="{ width: installProgress + '%' }"></div>
                    </div>
                  </div> 
                </div>
              </div>
              <div class="cui-card cui-mb-3" style="background: rgba(55, 65, 81, 0.6);">
                <div class="cui-card-body">
                  <h4 class="cui-fw-bold cui-mb-3" style="color: #e4e7ea;">Zusammenfassung der Konfiguration</h4>
                  <div class="cui-mb-3" style="border-bottom: 1px solid #3f4447; padding-bottom: 1rem;">
                    <div class="cui-d-flex cui-justify-between cui-mb-1">
                      <span style="color: #9da5b1; font-size: 0.875rem;">Sprache:</span>
                      <span style="color: #e4e7ea; font-weight: 500; font-size: 0.875rem;">{{ getLanguageName(selectedLanguage) }}</span>
                    </div>
                    <div class="cui-d-flex cui-justify-between cui-mb-1">
                      <span style="color: #9da5b1; font-size: 0.875rem;">Datenschutz:</span>
                      <span style="color: #e4e7ea; font-weight: 500; font-size: 0.875rem;">{{ getPrivacyName(selectedPrivacy) }}</span>
                    </div>
                    <div class="cui-d-flex cui-justify-between cui-mb-1">
                      <span style="color: #9da5b1; font-size: 0.875rem;">Core-Verbindung:</span>
                      <span style="color: #198754; font-weight: 500; font-size: 0.875rem;">✓ {{ coreDataIP }}:{{ coreDataPort }}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              
            </div>
          </div>

          <!-- Step 4: Finish -->
          <div v-if="currentStep === 5" class="cui-text-center">
            <div class="cui-rounded-circle cui-d-flex cui-justify-center cui-align-center cui-mb-3" 
                 style="width: 100px; height: 100px; background: #198754; margin: 0 auto 1.5rem; box-shadow: 0 4px 12px rgba(25, 135, 84, 0.3);">
              <span class="material-symbols-outlined" style="font-size: 56px; color: white;">check</span>
            </div>
            <h2 class="cui-fw-bold cui-mb-2" style="font-size: 2rem; color: #e4e7ea;">{{ t('installation_complete') }}</h2>
            <p style="font-size: 1.125rem; color: #9da5b1; margin-bottom: 2rem;">{{ t('successfully_installed') }}</p>
            
            <div class="cui-card cui-mb-3" style="max-width: 400px; margin: 0 auto 1.5rem; background: rgba(25, 135, 84, 0.15); border-color: #198754;">
              <div class="cui-card-body cui-d-flex cui-gap-3">
                <span class="material-symbols-outlined" style="color: #198754; font-size: 24px;">check</span>
                <div class="cui-text-left">
                  <h4 class="cui-fw-bold cui-mb-2" style="color: #e4e7ea; margin: 0;">{{ t('installation_summary') }}</h4>
                  <ul style="font-size: 0.875rem; color: #9da5b1; list-style: none; padding: 0; margin: 0;">
                    <li>✓ {{ t('files_extracted') }}</li>
                    <li>✓ {{ t('shortcut_created') }}</li>
                    <li>✓ {{ t('start_menu_added') }}</li>
                    <li>✓ {{ t('configuration_completed') }}</li>
                  </ul>
                </div>
              </div>
            </div>

            <label class="cui-d-flex cui-justify-center cui-gap-2" style="cursor: pointer;">
              <input type="checkbox" v-model="launchApp" />
              <span style="color: #9da5b1;">{{ t('launch_app_now') }}</span>
            </label>
          </div>

        </div>

        <!-- Footer -->
        <div style="background: rgba(44, 48, 52, 0.8); border-top: 1px solid #3f4447; padding: 1.5rem; display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap;">
          <button
            @click="previousStep"
            :disabled="currentStep === 0"
            class="cui-btn"
            :style="{
              backgroundColor: currentStep === 0 ? 'rgba(75, 85, 99, 0.3)' : 'rgba(75, 85, 99, 0.6)',
              color: currentStep === 0 ? '#6c757d' : '#e4e7ea',
              border: '1px solid #3f4447',
              cursor: currentStep === 0 ? 'not-allowed' : 'pointer'
            }"
          >
            {{ t('back') }}
          </button>
          
          <button
            @click="nextStep"
            :disabled="!canProceed"
            class="cui-btn"
            :style="{
              backgroundColor: !canProceed ? 'rgba(13, 110, 253, 0.3)' : '#0d6efd',
              color: '#e4e7ea',
              border: 'none',
              cursor: !canProceed ? 'not-allowed' : 'pointer'
            }"
          >
            {{ currentStep === 5 ? t('finish') : ((currentStep === 3 || (currentStep === 4 && selectedPrivacy === 'pu')) && !installing ? t('install') : t('next')) }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import locales from '../locales/index.js';
import CryptoJS from 'crypto-js';






export default {
  name: 'Installer',
  data() {
    return {
      currentStep: 0,
      selectedLanguage: 'de',
      selectedPrivacy: 'pr',
      hoveredPrivacy: null,
      hoveredLang: null,
      installPath: '/opt/applejuice',
      createShortcut: true,
      autoStart: false,
      addToStartMenu: true,
      installing: false,
      installProgress: 0,
      installStatusText: '',
      launchApp: true,
      languages: [
        { code: 'en', name: 'English', nativeName: 'English', flag: 'en' },
        { code: 'de', name: 'Deutsch', nativeName: 'Deutsch', flag: 'de' },
        { code: 'fr', name: 'Français', nativeName: 'Français', flag: 'fr' }
      ],
      privacy: [
        { code: 'pu', name: 'Öffentlich', description: 'Für alle sichtbar', icon: 'public' },
        { code: 'pr', name: 'Privat', description: 'Nur für Sie sichtbar', icon: 'security' },
      ],
      steps: ['Welcome', 'Language', 'Privacy', 'Core Data', 'Install', 'Finish'],
      coreDataIP: '',
      coreDataPort: '9851',
      coreDataPassword: '',
      connectionStatus: null,
      connectionTesting: false,
      connectionError: '',
      translations: locales
    };
  },
  computed: {
    canProceed() {
      switch(this.currentStep) {
        case 1:
          return this.selectedLanguage !== null;
        case 2:
          return this.selectedPrivacy !== null;
        case 3:
          return this.connectionStatus === 'success';
        case 4:
          return !this.installing;
        default:
          return true;
      }
    },
    canTestConnection() {
      return this.coreDataIP && this.coreDataPort && this.coreDataPassword;
    }
  },
  methods: {
    t(key) {
      return this.translations[this.selectedLanguage][key] || key;
    },
    selectLanguage(code) {
      this.selectedLanguage = code;
    },
    getLanguageName(code) {
      const lang = this.languages.find(l => l.code === code);
      return lang ? lang.name : code;
    },
    selectPrivacy(code) {
      this.selectedPrivacy = code;
    },
    getPrivacyName(code) {
      const privacy = this.privacy.find(p => p.code === code);
      return privacy ? privacy.name : code;
    },
    nextStep() {
      if (this.currentStep === 2 && this.selectedPrivacy === 'pu') {
        this.currentStep = 4;
        this.$nextTick(() => {
          this.startInstallation();
        });
        return;
      }
      if ((this.currentStep === 3 || (this.currentStep === 4 && this.selectedPrivacy === 'pu')) && !this.installing) {
        this.startInstallation();
        return;
      }
      if (this.currentStep < this.steps.length - 1) {
        this.currentStep++;
      } else {
        this.completeSetup();
      }
    },
    previousStep() {
      if (this.currentStep === 4 && this.selectedPrivacy === 'pu') {
        this.currentStep = 2;
        return;
      }
      if (this.currentStep > 0) {
        this.currentStep--;
      }
    },
    startInstallation() {
      this.installing = true;
      this.installProgress = 0;
      this.installStatusText = 'Initialisieren...';
      
      const interval = setInterval(() => {
        this.installProgress += Math.random() * 8 + 2;
        
        if (this.installProgress < 20) {
          this.installStatusText = 'Core-Dateien werden installiert...';
        } else if (this.installProgress < 50) {
          this.installStatusText = 'Benutzeroberfläche wird eingerichtet...';
        } else if (this.installProgress < 85) {
          this.installStatusText = 'Konfiguration wird abgeschlossen...';
        } else {
          this.installStatusText = 'Finalisierung...';
        }
        
        if (this.installProgress >= 100) {
          this.installProgress = 100;
          this.installStatusText = 'Installation abgeschlossen!';
          clearInterval(interval);
          this.saveConfiguration();
          setTimeout(() => {
            this.currentStep = 5;
          }, 1500);
        }
      }, 300);
    },
    async saveConfiguration() {
      try {
        const configData = {
          language: this.selectedLanguage,
          privacy: this.selectedPrivacy,
          setupDate: new Date().toISOString()
        };
        
        if (this.selectedPrivacy === 'pr') {
          configData.core = {
            ip: this.coreDataIP,
            port: parseInt(this.coreDataPort),
            password: CryptoJS.MD5(this.coreDataPassword).toString()
          };
        }
        
        const response = await fetch('/api/save-config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(configData)
        });
        
        if (!response.ok) {
          console.error('Failed to save configuration:', response.statusText);
        }
      } catch (error) {
        console.error('Error saving configuration:', error);
      }
    },
    async testConnection() {
      this.connectionTesting = true;
      this.connectionStatus = null;
      this.connectionError = '';
      
      try {
        const passwordHash = CryptoJS.MD5(this.coreDataPassword).toString();
        const response = await fetch('/api/test-connection', { 
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ip: this.coreDataIP,
            port: this.coreDataPort,
            password: passwordHash
          })
        });
        
        if (response.ok) {
          this.connectionStatus = 'success';
        } else {
          const data = await response.json();
          this.connectionStatus = 'failed';
          this.connectionError = data.error || `HTTP ${response.status}`;
        }
      } catch (error) {
        this.connectionStatus = 'failed';
        this.connectionError = error.message || 'Connection failed';
      } finally {
        this.connectionTesting = false;
      }
    },
    completeSetup() {
      localStorage.setItem('appSetupComplete', 'true');
      localStorage.setItem('appLanguage', this.selectedLanguage);
      this.$emit('setup-complete');
    }
  }
};
</script>

<style scoped>
.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 600, 'GRAD' 0, 'opsz' 80;
}

.cui-mt-4 {
  margin-top: 1.5rem;
}

.cui-form-control:disabled {
  background-color: rgba(75, 85, 99, 0.3);
  cursor: not-allowed;
}

.progress-animate {
  animation: progressShine 1.5s ease-in-out infinite;
}

@keyframes progressShine {
  0%, 100% {
    box-shadow: inset 0 0 0 0 rgba(255, 255, 255, 0.1);
  }
  50% {
    box-shadow: inset 0 0 8px 2px rgba(255, 255, 255, 0.2);
  }
}
</style>
