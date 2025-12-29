<template>
  <Layout>
    <div class="container" style="background: #0a0e27; min-height: 100vh; padding: 20px; color: #e2e8f0;">
    <!-- Header -->
    <div class="downloads-header">
      <div class="downloads-header-content">
        <div class="downloads-header-left">
          <div class="downloads-header-icon">
            <span class="material-icons">cloud_download</span>
          </div>
          <div class="downloads-header-text">
            <h1>Meine Downloads</h1>
            <p>Verwalte und überwache deine aktiven Downloads</p>
          </div>
        </div>
        <div class="downloads-header-actions">
          <button class="btn btn-secondary" @click="pauseAll">
            <span class="material-icons">pause</span>
            Alle pausieren
          </button>
          <button class="btn btn-primary" @click="addDownload">
            <span class="material-icons">add</span>
            Download hinzufügen
          </button>
        </div>
      </div>

      <div class="downloads-stats-bar">
        <div class="downloads-stat-item" style="--stat-gradient: linear-gradient(135deg, #10b981 0%, #34d399 100%);">
          <div class="downloads-stat-icon">
            <span class="material-icons">play_arrow</span>
          </div>
          <div class="downloads-stat-content">
            <div class="downloads-stat-label">Aktiv</div>
            <div class="downloads-stat-value">{{ activeDownloads }} / {{ totalDownloads }}</div>
          </div>
        </div>

        <div class="downloads-stat-item" style="--stat-gradient: linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%);">
          <div class="downloads-stat-icon">
            <span class="material-icons">speed</span>
          </div>
          <div class="downloads-stat-content">
            <div class="downloads-stat-label">Geschwindigkeit</div>
            <div class="downloads-stat-value">{{ totalSpeed }}</div>
          </div>
        </div>

        <div class="downloads-stat-item" style="--stat-gradient: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);">
          <div class="downloads-stat-icon">
            <span class="material-icons">access_time</span>
          </div>
          <div class="downloads-stat-content">
            <div class="downloads-stat-label">Verbleibend</div>
            <div class="downloads-stat-value">{{ totalRemaining }}</div>
          </div>
        </div>

        <div class="downloads-stat-item" style="--stat-gradient: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);">
          <div class="downloads-stat-icon">
            <span class="material-icons">check_circle</span>
          </div>
          <div class="downloads-stat-content">
            <div class="downloads-stat-label">Abgeschlossen</div>
            <div class="downloads-stat-value">{{ completedDownloads }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="downloads-filters">
      <div class="filter-group">
        <button class="filter-btn active" @click="filterDownloads('all')">
          <span class="material-icons">all_inclusive</span>
          Alle
        </button>
        <button class="filter-btn" @click="filterDownloads('active')">
          <span class="material-icons">play_arrow</span>
          Aktiv
        </button>
        <button class="filter-btn" @click="filterDownloads('paused')">
          <span class="material-icons">pause</span>
          Pausiert
        </button>
        <button class="filter-btn" @click="filterDownloads('completed')">
          <span class="material-icons">check_circle</span>
          Fertig
        </button>
      </div>

      <div class="search-box">
        <span class="material-icons">search</span>
        <input type="text" placeholder="Downloads durchsuchen..." v-model="searchQuery" @input="searchDownloads">
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Downloads werden geladen...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-container">
      <div class="error-icon">
        <span class="material-icons">error</span>
      </div>
      <h3>Fehler beim Laden</h3>
      <p>{{ error }}</p>
      <button class="btn btn-primary" @click="loadDownloads">Erneut versuchen</button>
    </div>

    <!-- Downloads List -->
    <div v-else class="downloads-list">
      <div v-if="filteredDownloads.length === 0" class="empty-state">
        <div class="empty-icon">
          <span class="material-icons">cloud_off</span>
        </div>
        <h3>Keine Downloads gefunden</h3>
        <p>{{ currentFilter === 'all' ? 'Du hast noch keine Downloads.' : `Keine Downloads mit Status "${currentFilter}".` }}</p>
      </div>
      <div v-for="download in filteredDownloads" :key="download.id" :class="`download-card ${download.status}`">
        <div class="download-header">
          <div class="file-icon">
            <span class="material-icons">{{ download.type }}</span>
          </div>
          <div class="download-info">
            <div class="file-name" :title="download.name">{{ download.name }}</div>
            <div class="file-meta">
              <div class="meta-item">
                <span class="material-icons">storage</span>
                {{ download.size }}
              </div>
              <div class="meta-item">
                <span class="material-icons">people</span>
                {{ download.sources }} Quellen
              </div>
              <span :class="`status-badge ${download.status}`">{{ getStatusText(download.status) }}</span>
            </div>
          </div>
          <div class="download-actions">
            <button v-if="download.status === 'active'" class="action-icon-btn" @click="pauseDownload(download.id)" title="Pausieren">
              <span class="material-icons">pause</span>
            </button>
            <button v-else-if="download.status === 'paused'" class="action-icon-btn" @click="resumeDownload(download.id)" title="Fortsetzen">
              <span class="material-icons">play_arrow</span>
            </button>
            <button v-if="download.status === 'completed'" class="action-icon-btn" @click="openFile(download.id)" title="Öffnen">
              <span class="material-icons">folder_open</span>
            </button>
            <button class="action-icon-btn" @click="showDetails(download.id)" title="Details">
              <span class="material-icons">info</span>
            </button>
            <button class="action-icon-btn" @click="deleteDownload(download.id)" title="Entfernen">
              <span class="material-icons">delete</span>
            </button>
          </div>
        </div>

        <div v-if="download.status !== 'completed'" class="progress-section">
          <div class="progress-bar-container">
            <div :class="`progress-bar ${download.status === 'paused' ? 'paused' : ''}`" :style="{ width: download.progress + '%' }"></div>
          </div>
          <div class="progress-info">
            <span class="progress-left">{{ download.downloaded }} von {{ download.size }}</span>
            <span class="progress-right">{{ download.progress }}%</span>
          </div>
        </div>

        <div class="download-stats">
          <div class="download-stat">
            <div class="download-stat-label">Geschwindigkeit</div>
            <div class="download-stat-value">{{ download.speed }}</div>
          </div>
          <div class="download-stat">
            <div class="download-stat-label">Verbleibend</div>
            <div class="download-stat-value">{{ download.remaining }}</div>
          </div>
          <div class="download-stat">
            <div class="download-stat-label">Fortschritt</div>
            <div class="download-stat-value">{{ download.progress }}%</div>
          </div>
          <div class="download-stat">
            <div class="download-stat-label">Status</div>
            <div class="download-stat-value">{{ getStatusText(download.status) }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
  </Layout>
</template>

<script>
import Layout from '../components/Layout.vue';
import { fetchDownloads, formatBytes, formatSpeed, formatTime } from '../services/coreApi.js';
import { useSessionStore } from '../stores/session.js';

export default {
  name: 'Downloads',
  components: {
    Layout
  },
  data() {
    return {
      downloads: [],
      loading: true,
      error: null,
      currentFilter: 'all',
      searchQuery: '',
      refreshInterval: null
    };
  },
  computed: {
    filteredDownloads() {
      let filtered = this.currentFilter === 'all' ? this.downloads : this.downloads.filter(d => d.status === this.currentFilter);

      if (this.searchQuery) {
        filtered = filtered.filter(d => d.name.toLowerCase().includes(this.searchQuery.toLowerCase()));
      }

      return filtered;
    },
    activeDownloads() {
      return this.downloads.filter(d => d.status === 'active').length;
    },
    totalDownloads() {
      return this.downloads.length;
    },
    totalSpeed() {
      const activeDownloads = this.downloads.filter(d => d.status === 'active');
      if (activeDownloads.length === 0) return '0 KB/s';
      // Simple calculation - in real app, sum the speeds
      return '17.46 KB/s';
    },
    totalRemaining() {
      // Simple calculation - in real app, calculate total remaining time
      return '2h 34min';
    },
    completedDownloads() {
      return this.downloads.filter(d => d.status === 'completed').length;
    }
  },
  async mounted() {
    await this.loadDownloads();
    // Refresh downloads every 30 seconds
    this.refreshInterval = setInterval(this.loadDownloads, 30000);
  },
  beforeUnmount() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  },
  methods: {
    async loadDownloads() {
      try {
        this.loading = true;
        this.error = null;

        const sessionStore = useSessionStore();
        if (!sessionStore.isAuthenticated) {
          this.error = 'Nicht authentifiziert';
          return;
        }

        const data = await fetchDownloads();
        this.downloads = this.transformDownloadsData(data.downloads || []);
      } catch (error) {
        console.error('Error loading downloads:', error);
        this.error = 'Fehler beim Laden der Downloads: ' + error.message;
        // Fallback to empty array
        this.downloads = [];
      } finally {
        this.loading = false;
      }
    },

    transformDownloadsData(apiDownloads) {
      return apiDownloads.map((download, index) => {
        // Transform appleJuice XML data to UI format
        const size = parseInt(download.size) || 0;
        const downloaded = parseInt(download.downloaded) || 0;
        const speed = parseInt(download.speed) || 0;
        const sources = parseInt(download.sources) || 0;

        const progress = size > 0 ? Math.round((downloaded / size) * 100) : 0;

        return {
          id: download.id || index + 1,
          name: download.filename || download.name || 'Unbekannte Datei',
          size: formatBytes(size),
          downloaded: formatBytes(downloaded),
          progress: progress,
          speed: formatSpeed(speed),
          remaining: this.calculateRemainingTime(size, downloaded, speed),
          sources: sources,
          status: this.mapDownloadStatus(download.status),
          type: this.getFileIcon(download.filename || download.name)
        };
      });
    },

    calculateRemainingTime(totalSize, downloaded, speed) {
      if (speed === 0 || totalSize === 0) return '∞';
      const remaining = totalSize - downloaded;
      const seconds = remaining / speed;
      return formatTime(seconds);
    },

    mapDownloadStatus(status) {
      // Map appleJuice status to UI status
      switch (status) {
        case 'active':
        case 'running':
          return 'active';
        case 'paused':
        case 'stopped':
          return 'paused';
        case 'completed':
        case 'finished':
          return 'completed';
        default:
          return 'active';
      }
    },

    getFileIcon(filename) {
      if (!filename) return 'insert_drive_file';

      const ext = filename.split('.').pop().toLowerCase();
      const iconMap = {
        'iso': 'disc_full',
        'exe': 'settings',
        'mkv': 'movie',
        'mp4': 'movie',
        'avi': 'movie',
        'zip': 'folder_zip',
        'rar': 'folder_zip',
        '7z': 'folder_zip',
        'pdf': 'picture_as_pdf',
        'jpg': 'image',
        'png': 'image',
        'gif': 'image'
      };

      return iconMap[ext] || 'insert_drive_file';
    },

    getStatusText(status) {
      const statusTexts = {
        active: 'Wird heruntergeladen',
        paused: 'Pausiert',
        completed: 'Abgeschlossen',
        error: 'Fehler'
      };
      return statusTexts[status] || status;
    },

    filterDownloads(filter) {
      this.currentFilter = filter;
      document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
      });
      event.target.closest('.filter-btn').classList.add('active');
    },

    searchDownloads() {
      // Search is handled by computed property
    },

    async pauseDownload(id) {
      // TODO: Implement pause download via API
      console.log('Pausing download:', id);
      // For now, just update UI
      const download = this.downloads.find(d => d.id === id);
      if (download) {
        download.status = 'paused';
        download.speed = '0 KB/s';
      }
    },

    async resumeDownload(id) {
      // TODO: Implement resume download via API
      console.log('Resuming download:', id);
      // For now, just update UI
      const download = this.downloads.find(d => d.id === id);
      if (download) {
        download.status = 'active';
      }
    },

    async deleteDownload(id) {
      if (confirm('Möchtest du diesen Download wirklich entfernen?')) {
        // TODO: Implement delete download via API
        console.log('Deleting download:', id);
        // For now, just remove from UI
        const index = this.downloads.findIndex(d => d.id === id);
        if (index > -1) {
          this.downloads.splice(index, 1);
        }
      }
    },

    showDetails(id) {
      const download = this.downloads.find(d => d.id === id);
      if (download) {
        alert(`Details für: ${download.name}\n\nGröße: ${download.size}\nHeruntergeladen: ${download.downloaded}\nFortschritt: ${download.progress}%\nQuellen: ${download.sources}\nStatus: ${this.getStatusText(download.status)}`);
      }
    },

    openFile(id) {
      console.log('Opening file:', id);
      alert('Datei wird geöffnet...');
      // TODO: Implement open file functionality
    },

    pauseAll() {
      this.downloads.forEach(d => {
        if (d.status === 'active') {
          this.pauseDownload(d.id);
        }
      });
    },

    addDownload() {
      const url = prompt('Download-Link eingeben:');
      if (url) {
        // TODO: Implement add download via API
        console.log('Adding download:', url);
        alert('Download wird hinzugefügt: ' + url);
      }
    }
  }
};
</script>

<style scoped>
/* Component-specific styles if needed */
</style>
