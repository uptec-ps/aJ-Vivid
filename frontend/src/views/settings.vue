<template>
  <Layout>
    <div class="cui-container-fluid cui-p-4">
      <div class="cui-card">
        <div class="cui-card-header">
          Settings
        </div>
        <div class="cui-card-body">
          <div class="cui-row">
            <div class="cui-col-md-6">
              <h4>Server Information</h4>
              <p><strong>Credits:</strong> {{ credits }}</p>
              <p><strong>Connections:</strong> {{ connections }}</p>
            </div>
            <div class="cui-col-md-6">
              <h4>Downloads/Uploads</h4>
              <p><strong>Active Downloads:</strong> {{ downloadsCount }}</p>
              <p><strong>Active Uploads:</strong> {{ uploadsCount }}</p>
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
  name: 'Settings',
  components: {
    Layout
  },
  data() {
    return {
      sessionStore: null
    };
  },
  computed: {
    serverData() {
      return this.sessionStore?.serverData || {};
    },
    information() {
      if (!this.serverData.information) return null;
      return parseXml(this.serverData.information);
    },
    modified() {
      if (!this.serverData.modified) return null;
      return parseXml(this.serverData.modified);
    },
    credits() {
      if (!this.information) return 'N/A';
      return getXmlValue(this.information, 'applejuice > credits') || 'N/A';
    },
    connections() {
      if (!this.information) return 0;
      const connections = this.information.querySelectorAll('applejuice > connections > connection');
      return connections.length;
    },
    downloadsCount() {
      if (!this.modified) return 0;
      const downloads = this.modified.querySelectorAll('applejuice > downloads > download');
      return downloads.length;
    },
    uploadsCount() {
      if (!this.modified) return 0;
      const uploads = this.modified.querySelectorAll('applejuice > uploads > upload');
      return uploads.length;
    }
  },
  async mounted() {
    this.sessionStore = useSessionStore();
    try {
      await this.sessionStore.loadServerData();
    } catch (error) {
      console.error('Error loading server data:', error);
    }
  }
}
</script>

<style scoped>
</style>
