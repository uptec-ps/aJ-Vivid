<template>
  <div style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1e293b 100%); min-height: 100vh; display: flex; flex-direction: column;">
    <Header :isMobile="isMobile" @toggle-sidebar="sidebarOpen = !sidebarOpen" />

    <div style="display: flex; flex: 1; overflow: hidden;">
      <Sidebar
        :open="sidebarOpen"
        :isMobile="isMobile"
        @toggle="sidebarOpen = $event"
      />

      <main style="flex: 1; overflow-y: auto; width: 100%;">
        <slot></slot>
      </main>
    </div>
  </div>
</template>

<script>
import Header from './Header.vue';
import Sidebar from './Sidebar.vue';

export default {
  name: 'Layout',
  components: {
    Header,
    Sidebar
  },
  data() {
    return {
      sidebarOpen: true,
      isMobile: window.innerWidth < 768
    };
  },
  mounted() {
    window.addEventListener('resize', () => {
      this.isMobile = window.innerWidth < 768;
      if (!this.isMobile) {
        this.sidebarOpen = true;
      }
    });
  }
};
</script>
