<template>
  <aside 
    :style="{
      width: open ? '260px' : '0',
      background: 'rgba(31, 41, 55, 0.8)',
      backdropFilter: 'blur(16px)',
      borderRight: '1px solid #3f4447',
      overflowY: 'auto',
      transition: 'width 0.3s ease',
      position: isMobile ? 'fixed' : 'relative',
      height: isMobile ? 'calc(100vh - 73px)' : 'auto',
      zIndex: isMobile ? '99' : 'auto',
      top: isMobile ? '73px' : 'auto',
      left: 0
    }"
  >
    <nav style="padding: 1.5rem 0;">
      <div
        v-for="item in navItems"
        :key="item.id"
        @click="navigateTo(item.route); isMobile && closeSidebar()"
        :style="{
          padding: '1rem 1.5rem',
          color: activeNav === item.id ? '#0d6efd' : '#9da5b1',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          borderLeft: activeNav === item.id ? '3px solid #0d6efd' : '3px solid transparent',
          backgroundColor: activeNav === item.id ? 'rgba(13, 110, 253, 0.1)' : 'transparent',
          transition: 'all 0.3s ease',
          fontWeight: activeNav === item.id ? '600' : '400'
        }"
      >
        <span class="material-symbols-outlined" style="font-size: 22px;">{{ item.icon }}</span>
        <span style="white-space: nowrap;">{{ item.label }}</span>
      </div>
    </nav>

    <div style="padding: 1.5rem; border-top: 1px solid #3f4447; margin-top: 2rem;">
      <button
        @click="handleLogout"
        class="cui-btn"
        style="width: 100%; background: rgba(220, 53, 69, 0.1); color: #dc3545; border: 1px solid #dc3545; padding: 0.75rem; text-align: left; display: flex; align-items: center; gap: 0.75rem; white-space: nowrap;"
      >
        <span class="material-symbols-outlined">logout</span>
        <span>Logout</span>
      </button>
    </div>
  </aside>

  <div 
    v-if="isMobile && open"
    @click="closeSidebar"
    style="position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); z-index: 98; top: 73px;"
  ></div>
</template>

<script>
import { useSessionStore } from '../stores/session.js';

export default {
  name: 'Sidebar',
  props: {
    open: {
      type: Boolean,
      default: true
    },
    isMobile: {
      type: Boolean,
      default: false
    },
    navItems: {
      type: Array,
      default: () => [
        { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
        { id: 'debug', label: 'Debug', icon: 'bug_report', route: '/debug' },
        { id: 'downloads', label: 'Downloads', icon: 'download', route: '/downloads' },
        { id: 'uploads', label: 'Uploads', icon: 'upload', route: '/uploads' },
        { id: 'search', label: 'Search', icon: 'search', route: '/testing' },
        { id: 'shares', label: 'Shares', icon: 'folder', route: '/shares' },
        { id: 'serverlist', label: 'Serverlist', icon: 'storage', route: '/server' },
        { id: 'statistic', label: 'Statistic', icon: 'query_stats', route: '/settings' },
        { id: 'import', label: 'Import', icon: 'label_important', route: '/settings' },
        { id: 'settings', label: 'Settings', icon: 'settings', route: '/settings' },
        { id: 'help', label: 'Help', icon: 'help_center', route: '/settings' }

      ]
    },
    active: {
      type: String,
      default: 'dashboard'
    }
  },
  emits: ['toggle', 'select-item'],
  computed: {
    activeNav() {
      const currentRoute = this.$route?.path;
      const item = this.navItems.find(item => item.route === currentRoute);
      return item ? item.id : 'dashboard';
    }
  },
  methods: {
    closeSidebar() {
      this.$emit('toggle', false);
    },
    navigateTo(route) {
      this.$router.push(route);
    },
    selectItem(id) {
      this.$emit('select-item', id);
    },
    handleLogout() {
      const sessionStore = useSessionStore();
      sessionStore.logout();
    }
  }
};
</script>

<style scoped>
.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
}
</style>
