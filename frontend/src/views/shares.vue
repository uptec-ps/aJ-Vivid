<template>
  <Layout>
    <div class="container" style="background: #0a0e27; min-height: 100vh; padding: 20px; color: #e2e8f0;">
      <!-- Header -->
      <div class="shares-header">
        <div class="shares-header-content">
          <div class="shares-header-left">
            <div class="shares-header-icon">
              <span class="material-icons">folder_open</span>
            </div>
            <div class="shares-header-text">
              <h1>File Browser</h1>
              <p>Durchsuche und verwalte deine Dateien im Netzwerk</p>
            </div>
          </div>
          <div class="shares-header-actions">
            <button class="btn btn-secondary" @click="refreshFiles">
              <span class="material-icons">refresh</span>
              Aktualisieren
            </button>
            <button class="btn btn-primary" @click="downloadSelected">
              <span class="material-icons">download</span>
              Download
            </button>
          </div>
        </div>

        <div class="shares-stats-bar">
          <div class="shares-stat-item" style="--stat-gradient: linear-gradient(135deg, #10b981 0%, #34d399 100%);">
            <div class="shares-stat-icon">
              <span class="material-icons">inventory_2</span>
            </div>
            <div class="shares-stat-content">
              <div class="shares-stat-label">Dateien</div>
              <div class="shares-stat-value">{{ formatNumber(totalFiles) }}</div>
            </div>
          </div>

          <div class="shares-stat-item" style="--stat-gradient: linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%);">
            <div class="shares-stat-icon">
              <span class="material-icons">storage</span>
            </div>
            <div class="shares-stat-content">
              <div class="shares-stat-label">Gesamt</div>
              <div class="shares-stat-value">{{ totalSize }}</div>
            </div>
          </div>

          <div class="shares-stat-item" style="--stat-gradient: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);">
            <div class="shares-stat-icon">
              <span class="material-icons">people</span>
            </div>
            <div class="shares-stat-content">
              <div class="shares-stat-label">Shared User</div>
              <div class="shares-stat-value">{{ sharedUsers }}</div>
            </div>
          </div>

          <div class="shares-stat-item" style="--stat-gradient: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);">
            <div class="shares-stat-icon">
              <span class="material-icons">check_circle</span>
            </div>
            <div class="shares-stat-content">
              <div class="shares-stat-label">Ausgewählt</div>
              <div class="shares-stat-value">{{ selectedFiles.size }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="shares-main-content">
        <!-- Sidebar -->
        <div class="shares-sidebar">
          <div class="shares-sidebar-section">
            <div class="shares-sidebar-title">Navigation</div>
            <div :class="`nav-item ${currentSection === 'all' ? 'active' : ''}`" @click="navigate('all')">
              <span class="material-icons">folder</span>
              <span>Alle Dateien</span>
            </div>
            <div :class="`nav-item ${currentSection === 'recent' ? 'active' : ''}`" @click="navigate('recent')">
              <span class="material-icons">schedule</span>
              <span>Zuletzt hinzugefügt</span>
              <span class="badge">42</span>
            </div>
            <div :class="`nav-item ${currentSection === 'shared' ? 'active' : ''}`" @click="navigate('shared')">
              <span class="material-icons">share</span>
              <span>Meine Shares</span>
            </div>
          </div>

          <div class="shares-sidebar-section">
            <div class="shares-sidebar-title">Kategorien</div>
            <div :class="`nav-item ${currentFilter === 'video' ? 'active' : ''}`" @click="filterByType('video')">
              <span class="material-icons">movie</span>
              <span>Videos</span>
              <span class="badge">1.2M</span>
            </div>
            <div :class="`nav-item ${currentFilter === 'audio' ? 'active' : ''}`" @click="filterByType('audio')">
              <span class="material-icons">headphones</span>
              <span>Musik</span>
              <span class="badge">890K</span>
            </div>
            <div :class="`nav-item ${currentFilter === 'image' ? 'active' : ''}`" @click="filterByType('image')">
              <span class="material-icons">image</span>
              <span>Bilder</span>
              <span class="badge">456K</span>
            </div>
            <div :class="`nav-item ${currentFilter === 'document' ? 'active' : ''}`" @click="filterByType('document')">
              <span class="material-icons">description</span>
              <span>Dokumente</span>
              <span class="badge">234K</span>
            </div>
            <div :class="`nav-item ${currentFilter === 'archive' ? 'active' : ''}`" @click="filterByType('archive')">
              <span class="material-icons">folder_zip</span>
              <span>Archive</span>
              <span class="badge">167K</span>
            </div>
            <div :class="`nav-item ${currentFilter === 'software' ? 'active' : ''}`" @click="filterByType('software')">
              <span class="material-icons">apps</span>
              <span>Software</span>
              <span class="badge">89K</span>
            </div>
          </div>
        </div>

        <!-- File Area -->
        <div class="shares-file-area">
          <!-- Toolbar -->
          <div class="shares-toolbar">
            <div class="breadcrumb">
              <div class="breadcrumb-item" @click="navigateTo('home')">
                <span class="material-icons">home</span>
              </div>
              <span class="material-icons" style="color: #64748b;">chevron_right</span>
              <div class="breadcrumb-item active">
                <span>{{ getCurrentSectionName() }}</span>
              </div>
            </div>

            <div class="search-box">
              <span class="material-icons">search</span>
              <input type="text" placeholder="Dateien suchen..." v-model="searchQuery" @input="searchFiles">
            </div>

            <div class="view-options">
              <button :class="`view-btn ${currentView === 'grid' ? 'active' : ''}`" @click="switchView('grid')" title="Kachelansicht">
                <span class="material-icons">grid_view</span>
              </button>
              <button :class="`view-btn ${currentView === 'list' ? 'active' : ''}`" @click="switchView('list')" title="Listenansicht">
                <span class="material-icons">view_list</span>
              </button>
            </div>
          </div>

          <!-- File List -->
          <div class="shares-file-list">
            <!-- Grid View -->
            <div v-if="currentView === 'grid'" class="file-grid">
              <div
                v-for="file in filteredFiles"
                :key="file.id"
                :class="`file-card ${selectedFiles.has(file.id) ? 'selected' : ''}`"
                @click="toggleFileSelection(file.id)"
                @contextmenu.prevent="showContextMenu($event, file)"
              >
                <div :class="`file-icon-wrapper ${getCategoryClass(file.category)}`">
                  <span class="material-icons">{{ getIconByType(file.type, file.category) }}</span>
                </div>
                <div class="file-name" :title="file.name">{{ file.name }}</div>
                <div class="file-meta">{{ file.size }}</div>
              </div>
            </div>

            <!-- List View -->
            <table v-else class="file-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Größe</th>
                  <th>Typ</th>
                  <th>Quellen</th>
                  <th>Hinzugefügt</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="file in filteredFiles"
                  :key="file.id"
                  :class="`${selectedFiles.has(file.id) ? 'selected' : ''}`"
                  @click="toggleFileSelection(file.id)"
                  @contextmenu.prevent="showContextMenu($event, file)"
                >
                  <td>
                    <div class="file-table-name">
                      <div :class="`file-table-icon ${getCategoryClass(file.category)}`">
                        <span class="material-icons">{{ getIconByType(file.type, file.category) }}</span>
                      </div>
                      <span>{{ file.name }}</span>
                    </div>
                  </td>
                  <td>{{ file.size }}</td>
                  <td>{{ getTypeName(file.category) }}</td>
                  <td>{{ file.sources }}</td>
                  <td>{{ file.date }}</td>
                </tr>
              </tbody>
            </table>

            <!-- Empty State -->
            <div v-if="filteredFiles.length === 0" class="empty-state">
              <div class="empty-icon">
                <span class="material-icons">folder_open</span>
              </div>
              <div class="empty-text">Keine Dateien gefunden</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Context Menu -->
    <div
      v-if="contextMenu.visible"
      ref="contextMenu"
      class="context-menu"
      :style="{ left: contextMenu.x + 'px', top: contextMenu.y + 'px' }"
    >
      <div class="context-menu-item" @click="downloadFile">
        <span class="material-icons">download</span>
        <span>Download</span>
      </div>
      <div class="context-menu-item" @click="viewDetails">
        <span class="material-icons">info</span>
        <span>Details anzeigen</span>
      </div>
      <div class="context-menu-divider"></div>
      <div class="context-menu-item" @click="copyLink">
        <span class="material-icons">link</span>
        <span>Link kopieren</span>
      </div>
      <div class="context-menu-item" @click="addToQueue">
        <span class="material-icons">playlist_add</span>
        <span>Zur Warteschlange</span>
      </div>
    </div>
  </Layout>
</template>

<script>
import Layout from '../components/Layout.vue';

export default {
  name: 'Shares',
  components: {
    Layout
  },
  data() {
    return {
      currentView: 'list',
      currentSection: 'all',
      currentFilter: '',
      searchQuery: '',
      selectedFiles: new Set(),
      contextMenu: {
        visible: false,
        x: 0,
        y: 0,
        target: null
      },
      files: [
        { id: 1, name: 'Ubuntu-24.04-desktop-amd64.iso', size: '5.7 GB', type: 'disc_full', category: 'software', sources: 47, date: '22.12.2024', folder: false },
        { id: 2, name: 'The_Matrix_1999_BluRay_1080p.mkv', size: '12.4 GB', type: 'movie', category: 'video', sources: 89, date: '21.12.2024', folder: false },
        { id: 3, name: 'Pink_Floyd_Dark_Side_of_the_Moon_FLAC', size: '456 MB', type: 'album', category: 'audio', sources: 124, date: '20.12.2024', folder: true },
        { id: 4, name: 'Adobe_Photoshop_2024.zip', size: '3.2 GB', type: 'folder_zip', category: 'archive', sources: 56, date: '19.12.2024', folder: false },
        { id: 5, name: 'Python_Complete_Course_2024', size: '8.9 GB', type: 'folder', category: 'document', sources: 34, date: '18.12.2024', folder: true },
        { id: 6, name: 'Wallpaper_Collection_4K', size: '2.1 GB', type: 'folder', category: 'image', sources: 67, date: '17.12.2024', folder: true },
        { id: 7, name: 'Inception_2010_BluRay_2160p.mkv', size: '24.8 GB', type: 'movie', category: 'video', sources: 143, date: '16.12.2024', folder: false },
        { id: 8, name: 'Microsoft_Office_2024_Pro.iso', size: '4.5 GB', type: 'disc_full', category: 'software', sources: 78, date: '15.12.2024', folder: false },
        { id: 9, name: 'Beethoven_Complete_Symphonies_FLAC', size: '3.4 GB', type: 'album', category: 'audio', sources: 45, date: '14.12.2024', folder: true },
        { id: 10, name: 'Game_of_Thrones_Season_1-8_Complete', size: '156 GB', type: 'folder', category: 'video', sources: 234, date: '13.12.2024', folder: true }
      ],
      totalFiles: 3614359,
      totalSize: '1.27 PB',
      sharedUsers: 488
    };
  },
  computed: {
    filteredFiles() {
      let filtered = this.files;

      if (this.currentFilter) {
        filtered = filtered.filter(file => file.category === this.currentFilter);
      }

      if (this.searchQuery) {
        filtered = filtered.filter(file =>
          file.name.toLowerCase().includes(this.searchQuery.toLowerCase())
        );
      }

      return filtered;
    }
  },
  mounted() {
    document.addEventListener('click', this.hideContextMenu);
  },
  beforeUnmount() {
    document.removeEventListener('click', this.hideContextMenu);
  },
  methods: {
    formatNumber(num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    },
    getIconByType(type, category) {
      const icons = {
        folder: 'folder',
        movie: 'movie',
        album: 'album',
        disc_full: 'settings',
        folder_zip: 'folder_zip',
        description: 'description',
        image: 'image'
      };
      return icons[type] || 'insert_drive_file';
    },
    getCategoryClass(category) {
      const classes = {
        folder: 'folder',
        video: 'video',
        audio: 'audio',
        image: 'image',
        archive: 'archive',
        software: 'software'
      };
      return classes[category] || '';
    },
    getTypeName(category) {
      const names = {
        video: 'Video',
        audio: 'Audio',
        image: 'Bild',
        document: 'Dokument',
        archive: 'Archiv',
        software: 'Software'
      };
      return names[category] || 'Datei';
    },
    getCurrentSectionName() {
      const names = {
        all: 'Alle Dateien',
        recent: 'Zuletzt hinzugefügt',
        shared: 'Meine Shares'
      };
      return names[this.currentSection] || 'Alle Dateien';
    },
    navigate(section) {
      this.currentSection = section;
      this.currentFilter = '';
      this.searchQuery = '';
    },
    navigateTo(path) {
      // Handle breadcrumb navigation
      console.log('Navigate to:', path);
    },
    filterByType(type) {
      this.currentFilter = type;
      this.currentSection = 'all';
      this.searchQuery = '';
    },
    searchFiles() {
      // Search is handled by computed property
    },
    switchView(view) {
      this.currentView = view;
    },
    toggleFileSelection(fileId) {
      if (this.selectedFiles.has(fileId)) {
        this.selectedFiles.delete(fileId);
      } else {
        this.selectedFiles.add(fileId);
      }
      this.selectedFiles = new Set(this.selectedFiles); // Trigger reactivity
    },
    showContextMenu(event, file) {
      this.contextMenu.visible = true;
      this.contextMenu.x = event.clientX;
      this.contextMenu.y = event.clientY;
      this.contextMenu.target = file;
    },
    hideContextMenu() {
      this.contextMenu.visible = false;
    },
    downloadFile() {
      if (this.contextMenu.target) {
        alert(`Download: ${this.contextMenu.target.name}`);
      }
      this.hideContextMenu();
    },
    viewDetails() {
      if (this.contextMenu.target) {
        const file = this.contextMenu.target;
        alert(`Details:\nName: ${file.name}\nGröße: ${file.size}\nTyp: ${this.getTypeName(file.category)}\nQuellen: ${file.sources}\nHinzugefügt: ${file.date}`);
      }
      this.hideContextMenu();
    },
    copyLink() {
      if (this.contextMenu.target) {
        alert('Link kopiert!');
      }
      this.hideContextMenu();
    },
    addToQueue() {
      if (this.contextMenu.target) {
        alert(`Zur Warteschlange hinzugefügt: ${this.contextMenu.target.name}`);
      }
      this.hideContextMenu();
    },
    refreshFiles() {
      // Simulate refresh
      console.log('Files refreshed');
    },
    downloadSelected() {
      if (this.selectedFiles.size === 0) {
        alert('Keine Dateien ausgewählt!');
        return;
      }
      alert(`${this.selectedFiles.size} Dateien werden heruntergeladen...`);
    }
  }
};
</script>

<style scoped>
/* Scoped styles can be added here if needed */
</style>
