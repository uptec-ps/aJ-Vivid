<template>
  <Layout>
    <div class="cui-container-fluid cui-p-4">
      <div class="cui-card">
        <div class="cui-card-header">
          Debug - Modified.xml Daten
        </div>
        <div class="cui-card-body">
          <div v-if="loading" class="cui-text-center">
            <div>Lade Daten...</div>
          </div>

          <div v-else-if="error" class="cui-text-danger">
            Fehler beim Laden der Daten: {{ error }}
          </div>

          <div v-else>
            <div class="cui-row">
              <div class="cui-col-md-6">
                <h4>Information Element</h4>
                <pre class="cui-bg-light cui-p-3 cui-rounded">{{ infoData }}</pre>
              </div>

              <div class="cui-col-md-6">
                <h4>Geschwindigkeiten</h4>
                <div class="cui-mb-3">
                  <strong>Download Speed:</strong> {{ downloadSpeed }} KB/s ({{ downloadSpeedBytes }} Bytes/s)
                </div>
                <div class="cui-mb-3">
                  <strong>Upload Speed:</strong> {{ uploadSpeed }} KB/s ({{ uploadSpeedBytes }} Bytes/s)
                </div>
                <div class="cui-mb-3">
                  <strong>Connections:</strong> {{ connections }}
                </div>
              </div>
            </div>

            <div class="cui-row cui-mt-4">
              <div class="cui-col-12">
                <h4>Alle User (erste 5)</h4>
                <div v-for="(user, index) in firstFiveUsers" :key="user.id" class="cui-card cui-mb-2 cui-p-3">
                  <div class="cui-row">
                    <div class="cui-col-md-3"><strong>ID:</strong> {{ user.id }}</div>
                    <div class="cui-col-md-3"><strong>Status:</strong> {{ user.status }}</div>
                    <div class="cui-col-md-3"><strong>Speed:</strong> {{ user.speed }} Bytes/s</div>
                    <div class="cui-col-md-3"><strong>Nickname:</strong> {{ user.nickname }}</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="cui-row cui-mt-4">
              <div class="cui-col-12">
                <h4>Roh-XML (gekürzt)</h4>
                <pre class="cui-bg-light cui-p-3 cui-rounded cui-text-small">{{ rawXml }}</pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Layout>
</template>

<script>
import Layout from '../components/Layout.vue';
import { useSessionStore } from '../stores/session.js';
import { parseXml, getXmlValue } from '../services/coreApi.js';

export default {
  name: 'Debug',
  components: {
    Layout
  },
  data() {
    return {
      sessionStore: null,
      loading: true,
      error: null,
      rawXml: '',
      infoData: {},
      downloadSpeed: 0,
      uploadSpeed: 0,
      downloadSpeedBytes: 0,
      uploadSpeedBytes: 0,
      connections: 0,
      firstFiveUsers: []
    };
  },
  async mounted() {
    this.sessionStore = useSessionStore();
    try {
      await this.sessionStore.loadServerData();
      this.parseData();
    } catch (error) {
      this.error = error.message;
      console.error('Error loading debug data:', error);
    } finally {
      this.loading = false;
    }
  },
  methods: {
    parseData() {
      // Versuche echte Daten zu laden
      if (this.sessionStore?.serverData?.modified) {
        this.parseRealData();
      } else {
        // Fallback: Mock-Daten für Testing
        this.parseMockData();
      }
    },
    parseRealData() {
      const modified = parseXml(this.sessionStore.serverData.modified);
      this.rawXml = this.sessionStore.serverData.modified.substring(0, 1000) + '...';

      // Information Element extrahieren
      const info = modified.querySelector('applejuice > information');
      if (info) {
        this.infoData = {
          credits: info.getAttribute('credits'),
          sessionupload: info.getAttribute('sessionupload'),
          sessiondownload: info.getAttribute('sessiondownload'),
          uploadspeed: info.getAttribute('uploadspeed'),
          downloadspeed: info.getAttribute('downloadspeed'),
          openconnections: info.getAttribute('openconnections'),
          maxuploadpositions: info.getAttribute('maxuploadpositions')
        };

        // Geschwindigkeiten berechnen
        this.downloadSpeedBytes = parseInt(this.infoData.downloadspeed || '0');
        this.uploadSpeedBytes = parseInt(this.infoData.uploadspeed || '0');
        this.downloadSpeed = Math.round(this.downloadSpeedBytes / 1024 * 100) / 100;
        this.uploadSpeed = Math.round(this.uploadSpeedBytes / 1024 * 100) / 100;
        this.connections = parseInt(this.infoData.openconnections || '0');
      }

      // Erste 5 User extrahieren
      const users = modified.querySelectorAll('applejuice > user');
      this.firstFiveUsers = Array.from(users).slice(0, 5).map(user => ({
        id: user.getAttribute('id'),
        status: user.getAttribute('status'),
        speed: user.getAttribute('speed'),
        nickname: user.getAttribute('nickname')
      }));
    },
    parseMockData() {
      // Mock-Daten für Testing ohne Session
      this.rawXml = `<applejuice>
<information credits="-10019308715" sessionupload="1424647841" sessiondownload="12825351325" uploadspeed="956" downloadspeed="17186" openconnections="4" maxuploadpositions="50"/>
<user id="2" status="15" speed="0" nickname="testuser"/>
</applejuice>...`;

      this.infoData = {
        credits: '-10019308715',
        sessionupload: '1424647841',
        sessiondownload: '12825351325',
        uploadspeed: '956',
        downloadspeed: '17186',
        openconnections: '4',
        maxuploadpositions: '50'
      };

      // Geschwindigkeiten berechnen
      this.downloadSpeedBytes = 17186;
      this.uploadSpeedBytes = 956;
      this.downloadSpeed = Math.round(17186 / 1024 * 100) / 100; // 16.78
      this.uploadSpeed = Math.round(956 / 1024 * 100) / 100; // 0.93
      this.connections = 4;

      this.firstFiveUsers = [
        { id: '2', status: '15', speed: '0', nickname: 'testuser' },
        { id: '3', status: '15', speed: '0', nickname: 'mockuser1' },
        { id: '4', status: '1', speed: '512000', nickname: 'downloading_user' }
      ];
    }
  }
}
</script>

<style scoped>
pre {
  font-size: 0.8em;
  max-height: 300px;
  overflow-y: auto;
}
</style>
