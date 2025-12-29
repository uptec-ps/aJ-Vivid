<template>
  <Layout>
    <div style="padding: 2rem 1rem;">
      <!-- Overall Progress -->
      <div class="cui-card cui-mb-4" style="background: rgba(31, 41, 55, 0.6);">
        <div class="cui-card-body">
          <div class="cui-d-flex cui-justify-between cui-align-center cui-mb-3">
            <div>
              <h3 class="cui-fw-bold cui-mb-1" style="color: #e4e7ea; font-size: 1.125rem;">Overall Download Progress</h3>
              <p class="cui-text-secondary" style="font-size: 0.875rem; color: #9da5b1; margin: 0;">{{ activeDownloadsCount }} of {{ downloads.length }} downloads active</p>
            </div>
            <div class="cui-text-right">
              <div class="cui-fw-bold" style="font-size: 1.75rem; color: #0d6efd;">{{ overallProgress }}%</div>
              <p class="cui-text-secondary" style="font-size: 0.75rem; color: #9da5b1; margin: 0;">Total completion</p>
            </div>
          </div>
          <div class="cui-progress" style="height: 12px;">
            <div class="cui-progress-bar" :style="{ width: overallProgress + '%', backgroundColor: '#0d6efd' }"></div>
          </div>
        </div>
      </div>

      <!-- Stats Grid -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
        <div class="cui-card" style="background: rgba(13, 110, 253, 0.15); border-color: #0d6efd;">
          <div class="cui-card-body">
            <div class="cui-d-flex cui-justify-between cui-mb-2">
              <span class="material-symbols-outlined" style="color: #0d6efd;">download</span>
              <span class="material-symbols-outlined" style="color: #198754; font-size: 18px;">trending_up</span>
            </div>
            <div class="cui-fw-bold" style="font-size: 1.5rem; color: #e4e7ea;">{{ stats.downloadSpeed }}</div>
            <div class="cui-text-secondary" style="font-size: 0.75rem; color: #9da5b1;">Download Speed</div>
          </div>
        </div>

        <div class="cui-card" style="background: rgba(102, 16, 242, 0.15); border-color: #6610f2;">
          <div class="cui-card-body">
            <div class="cui-d-flex cui-justify-between cui-mb-2">
              <span class="material-symbols-outlined" style="color: #6610f2;">upload</span>
              <span class="material-symbols-outlined" style="color: #198754; font-size: 18px;">trending_up</span>
            </div>
            <div class="cui-fw-bold" style="font-size: 1.5rem; color: #e4e7ea;">{{ stats.uploadSpeed }}</div>
            <div class="cui-text-secondary" style="font-size: 0.75rem; color: #9da5b1;">Upload Speed</div>
          </div>
        </div>

        <div class="cui-card" style="background: rgba(25, 135, 84, 0.15); border-color: #198754;">
          <div class="cui-card-body">
            <div class="cui-d-flex cui-justify-between cui-mb-2">
              <span class="material-symbols-outlined" style="color: #198754;">monitor_heart</span>
            </div>
            <div class="cui-fw-bold" style="font-size: 1.5rem; color: #e4e7ea;">{{ stats.activeDownloads }}</div>
            <div class="cui-text-secondary" style="font-size: 0.75rem; color: #9da5b1;">Active Downloads</div>
          </div>
        </div>

        <div class="cui-card" style="background: rgba(13, 202, 240, 0.15); border-color: #0dcaf0;">
          <div class="cui-card-body">
            <div class="cui-d-flex cui-justify-between cui-mb-2">
              <span class="material-symbols-outlined" style="color: #0dcaf0;">group</span>
            </div>
            <div class="cui-fw-bold" style="font-size: 1.5rem; color: #e4e7ea;">{{ stats.totalPeers }}</div>
            <div class="cui-text-secondary" style="font-size: 0.75rem; color: #9da5b1;">Connected Peers</div>
          </div>
        </div>

        <div class="cui-card" style="background: rgba(111, 66, 193, 0.15); border-color: #6f42c1;">
          <div class="cui-card-body">
            <div class="cui-d-flex cui-justify-between cui-mb-2">
              <span class="material-symbols-outlined" style="color: #6f42c1;">storage</span>
            </div>
            <div class="cui-fw-bold" style="font-size: 1.5rem; color: #e4e7ea;">{{ stats.diskSpace }}</div>
            <div class="cui-text-secondary" style="font-size: 0.75rem; color: #9da5b1;">Free Space</div>
          </div>
        </div>

        <div class="cui-card" style="background: rgba(32, 201, 151, 0.15); border-color: #20c997;">
          <div class="cui-card-body">
            <div class="cui-d-flex cui-justify-between cui-mb-2">
              <span class="material-symbols-outlined" style="color: #20c997;">trending_up</span>
            </div>
            <div class="cui-fw-bold" style="font-size: 1.5rem; color: #e4e7ea;">{{ stats.shareRatio }}</div>
            <div class="cui-text-secondary" style="font-size: 0.75rem; color: #9da5b1;">Share Ratio</div>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="cui-d-flex cui-gap-2 cui-mb-4" style="flex-wrap: wrap;">
        <button
          @click="activeTab = 'downloads'"
          class="cui-btn"
          :style="{
            backgroundColor: activeTab === 'downloads' ? '#0d6efd' : 'rgba(55, 65, 81, 0.6)',
            color: '#e4e7ea',
            border: activeTab === 'downloads' ? 'none' : '1px solid #3f4447'
          }"
        >
          <span class="material-symbols-outlined" style="font-size: 20px;">download</span>
          <span>Downloads</span>
        </button>
        <button
          @click="activeTab = 'uploads'"
          class="cui-btn"
          :style="{
            backgroundColor: activeTab === 'uploads' ? '#6610f2' : 'rgba(55, 65, 81, 0.6)',
            color: '#e4e7ea',
            border: activeTab === 'uploads' ? 'none' : '1px solid #3f4447'
          }"
        >
          <span class="material-symbols-outlined" style="font-size: 20px;">upload</span>
          <span>Uploads</span>
        </button>
        <button
          @click="activeTab = 'files'"
          class="cui-btn"
          :style="{
            backgroundColor: activeTab === 'files' ? '#6f42c1' : 'rgba(55, 65, 81, 0.6)',
            color: '#e4e7ea',
            border: activeTab === 'files' ? 'none' : '1px solid #3f4447'
          }"
        >
          <span class="material-symbols-outlined" style="font-size: 20px;">folder</span>
          <span>Files</span>
        </button>
      </div>

      <!-- Downloads List -->
      <div class="cui-card" style="background: rgba(31, 41, 55, 0.6); overflow: hidden;">
        <div style="overflow-x: auto;">
          <table class="cui-table" style="width: 100%;">
            <thead>
              <tr style="border-bottom: 2px solid #3f4447; background: rgba(17, 24, 39, 0.5);">
                <th class="cui-text-left cui-p-3" style="color: #9da5b1; font-size: 0.875rem; font-weight: 600;">Status</th>
                <th class="cui-text-left cui-p-3" style="color: #9da5b1; font-size: 0.875rem; font-weight: 600;">Name</th>
                <th class="cui-text-left cui-p-3" style="color: #9da5b1; font-size: 0.875rem; font-weight: 600;">Size</th>
                <th class="cui-text-left cui-p-3" style="color: #9da5b1; font-size: 0.875rem; font-weight: 600;">Progress</th>
                <th class="cui-text-left cui-p-3" style="color: #9da5b1; font-size: 0.875rem; font-weight: 600;">Speed</th>
                <th class="cui-text-left cui-p-3" style="color: #9da5b1; font-size: 0.875rem; font-weight: 600;">Peers</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="download in downloads"
                :key="download.id"
                style="border-bottom: 1px solid rgba(75, 85, 99, 0.3);"
                @mouseenter="$event.target.closest('tr').style.backgroundColor = 'rgba(55, 65, 81, 0.3)'"
                @mouseleave="$event.target.closest('tr').style.backgroundColor = 'transparent'"
              >
                <td class="cui-p-3">
                  <span
                    class="material-symbols-outlined"
                    :style="{
                      color: getStatusColor(download.status),
                      fontSize: '20px'
                    }"
                  >
                    {{ getStatusIcon(download.status) }}
                  </span>
                </td>
                <td class="cui-p-3">
                  <div class="cui-d-flex cui-align-center cui-gap-2">
                    <span class="material-symbols-outlined" style="color: #9da5b1;">folder</span>
                    <span style="color: #e4e7ea; font-weight: 500;">{{ download.name }}</span>
                  </div>
                </td>
                <td class="cui-p-3" style="color: #9da5b1;">{{ download.size }}</td>
                <td class="cui-p-3">
                  <div class="cui-d-flex cui-align-center cui-gap-2">
                    <div class="cui-progress" style="flex: 1; min-width: 100px;">
                      <div
                        class="cui-progress-bar"
                        :style="{ width: download.progress + '%', backgroundColor: download.status === 'completed' ? '#198754' : '#0d6efd' }"
                      ></div>
                    </div>
                    <span style="color: #e4e7ea; font-weight: 500; font-size: 0.875rem; min-width: 40px;">{{ download.progress }}%</span>
                  </div>
                </td>
                <td class="cui-p-3" style="color: #9da5b1;">{{ download.speed }}</td>
                <td class="cui-p-3">
                  <div class="cui-d-flex cui-align-center cui-gap-1">
                    <span class="material-symbols-outlined" style="color: #9da5b1; font-size: 18px;">group</span>
                    <span style="color: #9da5b1;">{{ download.peers }}</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </Layout>
</template>

<script>
import Layout from '../components/Layout.vue';
import { useSessionStore } from '../stores/session.js';
import { parseXml, getXmlValue, formatBytes } from '../services/coreApi.js';

export default {
  name: 'Testing',
  components: {
    Layout
  },
  data() {
    return {
      activeTab: 'downloads',
      sessionStore: null
    };
  },
  computed: {
    serverData() {
      return this.sessionStore?.serverData || {};
    },
    modified() {
      if (!this.serverData.modified) return null;
      return parseXml(this.serverData.modified);
    },
    downloads() {
      if (!this.modified) return [];
      const downloads = this.modified.querySelectorAll('applejuice > downloads > download');
      return Array.from(downloads).map((download, index) => ({
        id: index + 1,
        name: download.querySelector('filename')?.textContent || 'Unknown',
        size: formatBytes(parseInt(download.querySelector('size')?.textContent || 0)),
        progress: parseInt(download.querySelector('progress')?.textContent || 0),
        speed: download.querySelector('speed')?.textContent ? formatBytes(parseInt(download.querySelector('speed').textContent)) + '/s' : '0 KB/s',
        peers: parseInt(download.querySelector('peers')?.textContent || 0),
        status: download.querySelector('status')?.textContent || 'unknown'
      }));
    },
    stats() {
      if (!this.modified) return {};
      const downloads = this.modified.querySelectorAll('applejuice > downloads > download');
      const activeDownloads = Array.from(downloads).filter(d => d.querySelector('status')?.textContent === 'downloading').length;
      const totalPeers = Array.from(downloads).reduce((sum, d) => sum + parseInt(d.querySelector('peers')?.textContent || 0), 0);
      return {
        downloadSpeed: '5.2 MB/s', // Placeholder, could be calculated
        uploadSpeed: '1.3 MB/s', // Placeholder
        activeDownloads,
        totalPeers,
        diskSpace: '234 GB', // Placeholder
        shareRatio: '1.8' // Placeholder
      };
    },
    overallProgress() {
      if (this.downloads.length === 0) return 0;
      const total = this.downloads.reduce((sum, d) => sum + d.progress, 0);
      return Math.round(total / this.downloads.length);
    },
    activeDownloadsCount() {
      return this.downloads.filter(d => d.status === 'downloading').length;
    }
  },
  async mounted() {
    this.sessionStore = useSessionStore();
    try {
      await this.sessionStore.loadServerData();
    } catch (error) {
      console.error('Error loading server data:', error);
    }
  },
  methods: {
    getStatusIcon(status) {
      const icons = {
        downloading: 'download',
        completed: 'check_circle',
        queued: 'schedule',
        paused: 'pause'
      };
      return icons[status] || 'monitor_heart';
    },
    getStatusColor(status) {
      const colors = {
        downloading: '#0d6efd',
        completed: '#198754',
        queued: '#9da5b1',
        paused: '#ffc107'
      };
      return colors[status] || '#9da5b1';
    }
  }
};
</script>

<style scoped>
.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
}
</style>
