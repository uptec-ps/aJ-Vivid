<template>
  <Layout>
    <div class="container" style="background: #0a0e27; min-height: 100vh; padding: 20px; color: #e2e8f0;">
      <!-- Header -->
      <div class="servers-header">
        <div class="servers-header-left">
          <div class="servers-header-icon">
            <span class="material-icons">dns</span>
          </div>
          <div class="servers-header-text">
            <h1>Verfügbare appleJuice Server</h1>
            <p>Wähle einen Server für deine Verbindung</p>
          </div>
        </div>
        <button class="servers-refresh-btn" @click="refreshServers">
          <span class="material-icons">refresh</span>
          Aktualisieren
        </button>
      </div>

      <!-- Info Banner -->
      <div class="servers-info-banner">
        <span class="material-icons">info</span>
        <div class="servers-info-banner-text">
          <strong>Hinweis:</strong> Wähle einen Server mit guter Verfügbarkeit und niedriger Latenz für optimale Performance.
        </div>
      </div>

      <!-- Server Grid -->
      <div class="servers-grid">
        <div v-for="server in servers" :key="server.url" :class="`server-card ${server.status}`" @click="connectToServer(server)">
          <div class="server-header">
            <div class="server-name">
              <div class="server-icon">
                <span class="material-icons">storage</span>
              </div>
              <div>
                <div class="server-title">{{ server.name }}</div>
                <div class="server-url">{{ server.url }}</div>
              </div>
            </div>
            <span :class="`status-badge ${server.status}`">
              <span class="status-dot"></span>
              {{ getStatusText(server.status) }}
            </span>
          </div>

          <div class="server-stats">
            <div class="stat-item">
              <span class="material-icons">people</span>
              <div class="stat-content">
                <div class="stat-label">Benutzer</div>
                <div class="stat-value">{{ formatNumber(server.users) }}</div>
              </div>
            </div>
            <div class="stat-item">
              <span class="material-icons">inventory_2</span>
              <div class="stat-content">
                <div class="stat-label">Dateien</div>
                <div class="stat-value">{{ formatNumber(server.files) }}</div>
              </div>
            </div>
            <div class="stat-item">
              <span class="material-icons">speed</span>
              <div class="stat-content">
                <div class="stat-label">Latenz</div>
                <div class="stat-value">{{ server.latency }}</div>
              </div>
            </div>
            <div class="stat-item">
              <span class="material-icons">trending_up</span>
              <div class="stat-content">
                <div class="stat-label">Uptime</div>
                <div class="stat-value">{{ server.uptime }}</div>
              </div>
            </div>
          </div>

          <div class="server-footer">
            <button class="action-btn" @click.stop="connectToServer(server)">
              <span class="material-icons">link</span>
              Verbinden
            </button>
            <button class="action-btn" @click.stop="showDetails(server)">
              <span class="material-icons">info</span>
              Details
            </button>
          </div>
        </div>
      </div>
    </div>
  </Layout>
</template>

<script>
import Layout from '../components/Layout.vue';

export default {
  name: 'Server',
  components: {
    Layout
  },
  data() {
    return {
      servers: [
        {
          name: 'knastschwester',
          url: 'knastschwester.applejuicenet.cc',
          status: 'online',
          users: 488,
          files: 3614359,
          uptime: '99.8%',
          latency: '12ms',
          version: '0.31.149.113'
        },
        {
          name: 'Core Server 1',
          url: 'core1.applejuicenet.cc',
          status: 'online',
          users: 342,
          files: 2891234,
          uptime: '99.5%',
          latency: '18ms',
          version: '0.31.149.110'
        },
        {
          name: 'Core Server 2',
          url: 'core2.applejuicenet.cc',
          status: 'online',
          users: 267,
          files: 1923456,
          uptime: '98.9%',
          latency: '25ms',
          version: '0.31.149.110'
        },
        {
          name: 'Backup Server',
          url: 'backup.applejuicenet.cc',
          status: 'maintenance',
          users: 0,
          files: 0,
          uptime: '95.2%',
          latency: 'N/A',
          version: '0.31.149.100'
        },
        {
          name: 'Test Server',
          url: 'test.applejuicenet.cc',
          status: 'offline',
          users: 0,
          files: 0,
          uptime: '0%',
          latency: 'N/A',
          version: '0.31.150.000'
        },
        {
          name: 'EU Central',
          url: 'eu-central.applejuicenet.cc',
          status: 'online',
          users: 523,
          files: 4123789,
          uptime: '99.9%',
          latency: '8ms',
          version: '0.31.149.113'
        }
      ]
    };
  },
  methods: {
    formatNumber(num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    },
    getStatusText(status) {
      const statusTexts = {
        online: 'Online',
        offline: 'Offline',
        maintenance: 'Wartung'
      };
      return statusTexts[status] || status;
    },
    connectToServer(server) {
      if (server.status === 'offline') {
        alert(`Server ${server.name} ist offline und kann nicht verbunden werden.`);
        return;
      }

      if (server.status === 'maintenance') {
        alert(`Server ${server.name} befindet sich in Wartung.`);
        return;
      }

      alert(`Verbinde mit ${server.name} (${server.url})...`);
      // Hier würde die tatsächliche Verbindungslogik implementiert werden
    },
    showDetails(server) {
      const details = `
Server: ${server.name}
URL: ${server.url}
Status: ${this.getStatusText(server.status)}
Version: ${server.version}
Benutzer: ${this.formatNumber(server.users)}
Dateien: ${this.formatNumber(server.files)}
Latenz: ${server.latency}
Uptime: ${server.uptime}
      `;
      alert(details);
    },
    refreshServers() {
      const btn = event.target.closest('.servers-refresh-btn');
      const icon = btn.querySelector('.material-icons');
      icon.style.animation = 'spin 1s linear';

      setTimeout(() => {
        icon.style.animation = '';
        // In real implementation, this would refresh server data
        console.log('Servers refreshed');
      }, 1000);
    }
  }
};
</script>

<style scoped>
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
