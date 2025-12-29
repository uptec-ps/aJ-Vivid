<template>
  <Layout>
    <div class="container" style="background: #0a0e27; min-height: 100vh; padding: 20px; color: #e2e8f0;">
      <!-- Header -->
      <div class="header">
        <div class="server-info">
          <div class="server-icon">
            <span class="material-icons">dns</span>
          </div>
          <div class="server-text">
            <h1>{{ informationData.serverName || 'undefined' }}</h1>
            <p>aktueller Core, GUI uvm. unter applejuicenet.CC</p>
          </div>
        </div>
      </div>

      <!-- Stats Grid -->
      <div class="stats-grid">
        <div class="stat-cards-container">
          <div class="stat-card downloads">
            <div class="stat-card-header">
              <div class="stat-icon">
                <span class="material-icons">cloud_download</span>
              </div>
            </div>
            <div class="stat-value">{{ downloadsData.stats?.activeDownloads || 0 }}<span style="opacity: 0.5; font-size: 20px;">/{{ downloadsData.downloads?.length || 0 }}</span></div>
            <div class="stat-label">Aktive Downloads</div>
          </div>

          <div class="stat-card uploads">
            <div class="stat-card-header">
              <div class="stat-icon">
                <span class="material-icons">cloud_upload</span>
              </div>
            </div>
            <div class="stat-value">{{ downloadsData.stats?.activeUploads || 0 }}</div>
            <div class="stat-label">Aktive Uploads</div>
          </div>

          <div class="stat-card shares">
            <div class="stat-card-header">
              <div class="stat-icon">
                <span class="material-icons">folder_open</span>
              </div>
            </div>
            <div class="stat-value">{{ formatBytes(shareData.size) || '0' }}</div>
            <div class="stat-label">{{ shareData.files || 993 }} Dateien</div>
          </div>

          <div class="stat-card credits">
            <div class="stat-card-header">
              <div class="stat-icon">
                <span class="material-icons">diamond</span>
              </div>
            </div>
            <div class="stat-value">{{ formatCredits(coreInfo.credits).value || '0' }}</div>
            <div class="stat-label">Credits</div>
          </div>
        </div>

        <!-- Core Info -->
        <div class="info-card">
          <h2>
            <span class="material-icons">settings</span>
            Core Informationen
          </h2>
          <div class="info-row">
            <span class="info-label">
              <span class="material-icons" style="font-size: 18px;">schedule</span>
              Server Zeit
            </span>
            <span class="info-value">{{ informationData.serverTime || '01.01.1970 - 00:00' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">
              <span class="material-icons" style="font-size: 18px;">info</span>
              Version
            </span>
            <span class="info-value">{{ informationData.version || 'undefined' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">
              <span class="material-icons" style="font-size: 18px;">computer</span>
              OS
            </span>
            <span class="info-value">{{ informationData.os || 'undefined' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">
              <span class="material-icons" style="font-size: 18px;">access_time</span>
              Uptime
            </span>
            <span class="info-value">{{ coreInfo.uptime || '0h 0min' }}</span>
          </div>

          <div class="quick-actions">
            <button class="action-btn">
              <span class="material-icons">refresh</span>
              Refresh
            </button>
            <button class="action-btn">
              <span class="material-icons">settings</span>
              Config
            </button>
          </div>
        </div>
      </div>

      <!-- Main Grid -->
      <div class="main-grid">
        <!-- Traffic Chart -->
        <div class="chart-card">
          <div class="chart-header">
            <span class="material-icons">show_chart</span>
            <h2>Netzwerk Traffic</h2>
          </div>
          <canvas ref="trafficChart"></canvas>
        </div>

        <!-- Data Transfer -->
        <div class="chart-card">
          <div class="chart-header">
            <span class="material-icons">swap_vert</span>
            <h2>Datenübertragung</h2>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px;">
            <div style="text-align: center;">
              <div style="width: 80px; height: 80px; margin: 0 auto 12px; background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%); border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);">
                <span class="material-icons" style="font-size: 40px; color: white;">arrow_downward</span>
              </div>
              <div style="font-size: 28px; font-weight: 700; color: #f1f5f9; margin-bottom: 4px;">{{ formatSpeed(trafficData.download) || '0 B/s' }}</div>
              <div style="font-size: 13px; color: #94a3b8; text-transform: uppercase;">Download</div>
            </div>

            <div style="text-align: center;">
              <div style="width: 80px; height: 80px; margin: 0 auto 12px; background: linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%); border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);">
                <span class="material-icons" style="font-size: 40px; color: white;">arrow_upward</span>
              </div>
              <div style="font-size: 28px; font-weight: 700; color: #f1f5f9; margin-bottom: 4px;">{{ formatSpeed(trafficData.upload) || '0 B/s' }}</div>
              <div style="font-size: 13px; color: #94a3b8; text-transform: uppercase;">Upload</div>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; padding: 20px; background: rgba(15, 23, 42, 0.5); border-radius: 12px;">
            <div style="text-align: center;">
              <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 8px;">
                <span class="material-icons" style="color: #6366f1; font-size: 20px;">hub</span>
              </div>
              <div style="font-size: 24px; font-weight: 700; color: #f1f5f9; margin-bottom: 4px;">{{ networkStats.connections || 0 }}</div>
              <div style="font-size: 11px; color: #94a3b8; text-transform: uppercase;">Verbindungen</div>
            </div>

            <div style="text-align: center;">
              <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 8px;">
                <span class="material-icons" style="color: #10b981; font-size: 20px;">south</span>
              </div>
              <div style="font-size: 24px; font-weight: 700; color: #f1f5f9; margin-bottom: 4px;">{{ formatBytes(networkStats.bytesIn) || '0' }}</div>
              <div style="font-size: 11px; color: #94a3b8; text-transform: uppercase;">Bytes In</div>
            </div>

            <div style="text-align: center;">
              <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 8px;">
                <span class="material-icons" style="color: #ef4444; font-size: 20px;">north</span>
              </div>
              <div style="font-size: 24px; font-weight: 700; color: #f1f5f9; margin-bottom: 4px;">{{ formatBytes(networkStats.bytesOut) || '0' }}</div>
              <div style="font-size: 11px; color: #94a3b8; text-transform: uppercase;">Bytes Out</div>
            </div>
          </div>
        </div>


        <!-- Network Info -->
        <div class="info-card">
          <h2>
            <span class="material-icons">public</span>
            Netzwerk Statistik
          </h2>
          <div class="info-row">
            <span class="info-label">
              <span class="material-icons" style="font-size: 18px;">people</span>
              Shared User
            </span>
            <span class="info-value">{{ networkStats.sharedUsers || 0 }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">
              <span class="material-icons" style="font-size: 18px;">inventory_2</span>
              Dateien
            </span>
            <span class="info-value">{{ networkStats.files || '0' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">
              <span class="material-icons" style="font-size: 18px;">storage</span>
              Gesamt
            </span>
            <span class="info-value">{{ formatBytes(networkStats.totalSize) || '0' }}</span>
          </div>
        </div>
      </div>
    </div>
  </Layout>
</template>

<script>
let trafficChart = null;

import Layout from '../components/Layout.vue';
import Chart from 'chart.js/auto';
import { fetchCoreInformation, fetchNetworkStats, fetchDownloads, loadShare, loadModified, loadInformation, parseXml, getXmlValue, formatCredits, formatBytes, formatSpeed } from '../services/coreApi.js';
import { useSessionStore } from '../stores/session.js';

export default {
  name: 'Dashboard',
  components: {
    Layout
  },
  data() {
    return {
      coreInfo: {},
      networkStats: {},
      downloadsData: {},
      shareData: {},
      informationData: {},
      trafficData: { download: 0, upload: 0 },
      chartData: {
        labels: [],
        datasets: [{
          label: 'Download',
          data: [],
          borderColor: '#f59e0b',
          backgroundColor: 'rgba(245, 158, 11, 0.1)',
          tension: 0.4,
          fill: true,
          borderWidth: 2
        }, {
          label: 'Upload',
          data: [],
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          fill: true,
          borderWidth: 2
        }]
      },
      interval: null
    };
  },
  async mounted() {
    await this.$nextTick();
    this.initializeChart();
    await this.loadData();
    this.interval = setInterval(this.loadData, 5000); // update every 5 seconds
  },
  beforeUnmount() {
    if (trafficChart) {
      trafficChart.destroy();
      trafficChart = null;
    }
    if (this.interval) {
      clearInterval(this.interval);
    }
  },
  methods: {
    formatBytes,
    formatSpeed,
    formatCredits,
    initializeChart() {
      const trafficCtx = this.$refs.trafficChart.getContext('2d');

      // Initialize with empty data, will be filled in loadData
      for (let i = 23; i >= 0; i--) {
        const time = new Date(Date.now() - i * 60 * 1000);
        this.chartData.labels.push(time.toLocaleTimeString());
        this.chartData.datasets[0].data.push(0);
        this.chartData.datasets[1].data.push(0);
      }

      trafficChart = new Chart(trafficCtx, {
        type: 'line',
        data: this.chartData,
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              display: true,
              position: 'top',
              labels: {
                color: '#cbd5e1',
                font: {
                  size: 12,
                  family: 'Inter'
                },
                usePointStyle: true,
                padding: 15
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              grid: {
                color: 'rgba(148, 163, 184, 0.1)',
                drawBorder: false
              },
              ticks: {
                color: '#94a3b8',
                font: {
                  size: 11,
                  family: 'Inter'
                },
                callback: function(value) {
                  return value + ' KB/s';
                }
              }
            },
            x: {
              grid: {
                display: false,
                drawBorder: false
              },
              ticks: {
                color: '#94a3b8',
                font: {
                  size: 11,
                  family: 'Inter'
                },
                maxRotation: 0
              }
            }
          }
        }
      });
    },
    async loadData() {
      try {
        const sessionStore = useSessionStore();
        const [coreInfo, networkStats, downloadsData, shareXml, modifiedXml, infoXml] = await Promise.all([
          fetchCoreInformation(),
          fetchNetworkStats(),
          fetchDownloads(),
          loadShare(sessionStore.sessionId),
          loadModified(sessionStore.sessionId),
          loadInformation(sessionStore.sessionId)
        ]);

        this.coreInfo = coreInfo;
        console.log('coreInfo:', coreInfo);
        this.networkStats = networkStats;
        console.log('networkStats:', networkStats);
        this.downloadsData = downloadsData;

        // Parse share data
        const shareDoc = parseXml(shareXml);
        this.shareData = {
          files: getXmlValue(shareDoc, 'share files'),
          size: getXmlValue(shareDoc, 'share size')
        };

        // Parse information data from modified.xml
        const modifiedDoc = parseXml(modifiedXml);
        const infoDoc = parseXml(infoXml);
        const infoElement = modifiedDoc.querySelector('information');
        this.informationData = {
          serverName: getXmlValue(modifiedDoc, 'servername'),
          status: getXmlValue(modifiedDoc, 'connectstring') ? 'Online' : 'Offline',
          version: getXmlValue(infoDoc, 'generalinformation version'),
          os: getXmlValue(infoDoc, 'generalinformation system'),
          serverTime: getXmlValue(modifiedDoc, 'time'),
          credits: parseInt(infoElement?.getAttribute('credits')) || 0,
          uploadSpeed: parseInt(infoElement?.getAttribute('uploadspeed')) || 0,
          downloadSpeed: parseInt(infoElement?.getAttribute('downloadspeed')) || 0,
          openConnections: parseInt(infoElement?.getAttribute('openconnections')) || 0,
          bytesIn: parseInt(infoElement?.getAttribute('sessiondownload')) || 0,
          bytesOut: parseInt(infoElement?.getAttribute('sessionupload')) || 0
        };

        // Update coreInfo and networkStats with modified.xml data
        this.coreInfo.credits = this.informationData.credits;
        console.log('setting credits:', this.coreInfo.credits);
        this.networkStats.connections = this.informationData.openConnections;
        this.networkStats.bytesIn = this.informationData.bytesIn;
        this.networkStats.bytesOut = this.informationData.bytesOut;
        this.trafficData.download = this.informationData.downloadSpeed;
        this.trafficData.upload = this.informationData.uploadSpeed;

        console.log('shareData:', this.shareData);
        console.log('downloadsData.stats:', this.downloadsData.stats);
        console.log('trafficData:', this.trafficData);

        // Update chart
        if (trafficChart) {
          const newLabels = [...this.chartData.labels.slice(1), new Date().toLocaleTimeString()];
          const newData0 = [...this.chartData.datasets[0].data.slice(1), this.trafficData.download / 1024];
          const newData1 = [...this.chartData.datasets[1].data.slice(1), this.trafficData.upload / 1024];
          this.chartData.labels = newLabels;
          this.chartData.datasets[0].data = newData0;
          this.chartData.datasets[1].data = newData1;
          trafficChart.update();
        }

      } catch (error) {
        console.error('Error loading data:', error);
      }
    },
    parseSpeed(speedStr) {
      if (!speedStr) return 0;
      const match = speedStr.match(/([\d.]+)\s*(KB|MB|GB|TB)\/s/i);
      if (!match) return 0;
      const value = parseFloat(match[1]);
      const unit = match[2].toUpperCase();
      const multiplier = { KB: 1024, MB: 1024*1024, GB: 1024*1024*1024, TB: 1024*1024*1024*1024 }[unit];
      return value * multiplier;
    }
  }
}
</script>

<style scoped>
.dashboard {
  display: flex;
  width: 100%;
}

.left-section {
  width: 66.666%;
}

.right-section {
  width: 33.333%;
}

.stats-grid {
  display: flex;
  gap: 20px;
}

.stat-cards-container {
  flex: 2;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.main-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
}

.info-card {
  grid-column: span 2;
}
</style>
