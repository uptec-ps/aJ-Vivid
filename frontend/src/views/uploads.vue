<template>
  <Layout>
    <div class="cui-container-fluid cui-p-4">
      <div class="cui-card">
        <div class="cui-card-header">
          Uploads
        </div>
        <div class="cui-card-body">
          <h4>Active Uploads: {{ uploadsCount }}</h4>
          <ul v-if="uploads.length > 0">
            <li v-for="upload in uploads" :key="upload.id">
              {{ upload.filename }} - {{ upload.progress }}% - {{ upload.speed }}
            </li>
          </ul>
          <p v-else>No active uploads.</p>
        </div>
      </div>
    </div>
  </Layout>
</template>

<script>
import Layout from '../components/Layout.vue';
import { useSessionStore } from '../stores/session.js';
import { parseXml, formatBytes } from '../services/coreApi.js';

export default {
  name: 'Uploads',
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
    modified() {
      if (!this.serverData.modified) return null;
      return parseXml(this.serverData.modified);
    },
    uploads() {
      if (!this.modified) return [];
      const uploads = this.modified.querySelectorAll('applejuice > uploads > upload');
      return Array.from(uploads).map((upload, index) => ({
        id: index + 1,
        filename: upload.querySelector('filename')?.textContent || 'Unknown',
        progress: parseInt(upload.querySelector('progress')?.textContent || 0),
        speed: upload.querySelector('speed')?.textContent ? formatBytes(parseInt(upload.querySelector('speed').textContent)) + '/s' : '0 KB/s'
      }));
    },
    uploadsCount() {
      return this.uploads.length;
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
