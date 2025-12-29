<template>
  <header style="background: rgba(17, 24, 39, 0.8); backdrop-filter: blur(16px); border-bottom: 1px solid #3f4447; padding: 1.5rem 0; z-index: 100;">
    <div class="cui-container">
      <div class="cui-d-flex cui-justify-between cui-align-center">
        <div class="cui-d-flex cui-align-center cui-gap-3">
          <button 
            @click="toggleSidebar"
            class="cui-btn" 
            style="background: transparent; color: #9da5b1; border: none; padding: 0.5rem; display: flex;"
            :style="{ display: isMobile ? 'flex' : 'none' }"
          >
            <span class="material-symbols-outlined">menu</span>
          </button>
          <div class="cui-rounded-lg vivid-icon" style="width: 60px; height: 60px;"></div>
          <div>
            <h1 class="cui-fw-bold" style="font-size: 1.5rem; color: #e4e7ea; margin: 0;">appleJuice Vivid</h1>
            <p class="cui-text-secondary" style="font-size: 0.75rem; color: #9da5b1; margin: 0;">P2P Download Manager</p>
          </div>
        </div>
        <button class="cui-btn" style="background: transparent; color: #9da5b1; border: none; padding: 0.5rem;">
          <span class="material-symbols-outlined">settings</span>
        </button>
      </div>
    </div>
  </header>
</template>

<script>
export default {
  name: 'Header',
  props: {
    isMobile: {
      type: Boolean,
      default: false
    }
  },
  emits: ['toggle-sidebar'],
  methods: {
    toggleSidebar() {
      this.$emit('toggle-sidebar');
    }
  }
};
</script>

<style scoped>
.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
}
</style>