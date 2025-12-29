<template>
  <div class="cui-card cui-mb-4">
    <div class="cui-card-header cui-d-flex cui-align-center cui-gap-3">
      <span class="material-symbols-outlined" style="font-size: 20px;">show_chart</span>
      <span style="color: var(--cui-dark-text); font-size: 1.1rem;">Geschwindigkeitsdiagramm</span>
    </div>
    <div class="cui-card-body">
      <div class="chart-container">
        <canvas
          ref="chartCanvas"
          :width="canvasWidth"
          :height="300"
          style="display: block; max-width: 100%;"
        ></canvas>
      </div>

      <div class="chart-legend cui-d-flex cui-justify-center cui-gap-3 cui-mt-4">
        <div class="legend-item cui-d-flex cui-align-center cui-gap-2">
          <span class="legend-color" style="background: #0d6efd;"></span>
          <span style="color: var(--cui-dark-text); font-size: 0.875rem;">Download</span>
        </div>
        <div class="legend-item cui-d-flex cui-align-center cui-gap-2">
          <span class="legend-color" style="background: #ffc107;"></span>
          <span style="color: var(--cui-dark-text); font-size: 0.875rem;">Upload</span>
        </div>
      </div>

      <div class="speed-stats cui-d-flex cui-justify-between cui-mt-4" style="flex-wrap: wrap;">
        <div class="stat-box cui-text-center">
          <div style="color: var(--cui-dark-text-secondary); font-size: 0.875rem;">Aktueller Download</div>
          <div style="color: #0d6efd; font-size: 1.25rem; font-weight: 700; margin-top: 0.5rem;">{{ currentDownload }}</div>
        </div>
        <div class="stat-box cui-text-center">
          <div style="color: var(--cui-dark-text-secondary); font-size: 0.875rem;">Aktueller Upload</div>
          <div style="color: #ffc107; font-size: 1.25rem; font-weight: 700; margin-top: 0.5rem;">{{ currentUpload }}</div>
        </div>
        <div class="stat-box cui-text-center">
          <div style="color: var(--cui-dark-text-secondary); font-size: 0.875rem;">Durchschn. Download</div>
          <div style="color: #0d6efd; font-size: 1.25rem; font-weight: 700; margin-top: 0.5rem;">{{ avgDownloadSpeed }}</div>
        </div>
        <div class="stat-box cui-text-center">
          <div style="color: var(--cui-dark-text-secondary); font-size: 0.875rem;">Durchschn. Upload</div>
          <div style="color: #ffc107; font-size: 1.25rem; font-weight: 700; margin-top: 0.5rem;">{{ avgUploadSpeed }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SpeedChart',
  props: {
    downloadSpeeds: {
      type: Array,
      default: () => []
    },
    uploadSpeeds: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      canvasWidth: 800,
      resizeObserver: null
    }
  },
  computed: {
    maxSpeed() {
      const allSpeeds = [...this.downloadSpeeds, ...this.uploadSpeeds];
      return Math.max(...allSpeeds, 1024);
    },
    currentDownload() {
      if (this.downloadSpeeds.length === 0) return '0 KB/s';
      return (this.downloadSpeeds[this.downloadSpeeds.length - 1] / 1024).toFixed(2) + ' KB/s';
    },
    currentUpload() {
      if (this.uploadSpeeds.length === 0) return '0 KB/s';
      return (this.uploadSpeeds[this.uploadSpeeds.length - 1] / 1024).toFixed(2) + ' KB/s';
    },
    avgDownloadSpeed() {
      if (this.downloadSpeeds.length === 0) return '0 KB/s';
      const avg = this.downloadSpeeds.reduce((a, b) => a + b, 0) / this.downloadSpeeds.length;
      return (avg / 1024).toFixed(2) + ' KB/s';
    },
    avgUploadSpeed() {
      if (this.uploadSpeeds.length === 0) return '0 KB/s';
      const avg = this.uploadSpeeds.reduce((a, b) => a + b, 0) / this.uploadSpeeds.length;
      return (avg / 1024).toFixed(2) + ' KB/s';
    }
  },
  watch: {
    downloadSpeeds: {
      deep: true,
      handler() {
        this.drawChart();
      }
    },
    uploadSpeeds: {
      deep: true,
      handler() {
        this.drawChart();
      }
    }
  },
  methods: {
    drawChart() {
      const canvas = this.$refs.chartCanvas;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      const width = canvas.width;
      const height = canvas.height;
      const padding = 50;
      const chartWidth = width - padding * 2;
      const chartHeight = height - padding * 2;

      ctx.fillStyle = 'rgba(17, 24, 39, 0.3)';
      ctx.fillRect(0, 0, width, height);

      const maxVal = this.maxSpeed;
      const dataLength = Math.max(this.downloadSpeeds.length, this.uploadSpeeds.length);

      if (dataLength === 0) {
        ctx.fillStyle = 'rgba(156, 163, 175, 0.5)';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Keine Daten verfügbar', width / 2, height / 2);
        return;
      }

      ctx.strokeStyle = 'rgba(107, 114, 128, 0.3)';
      ctx.lineWidth = 1;

      for (let i = 0; i <= 4; i++) {
        const y = padding + (chartHeight / 4) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();

        const label = ((maxVal / 1024) * (4 - i) / 4).toFixed(0);
        ctx.fillStyle = 'rgba(156, 163, 175, 0.7)';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(label + ' KB/s', padding - 10, y + 4);
      }

      ctx.strokeStyle = 'rgba(107, 114, 128, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padding, padding);
      ctx.lineTo(padding, height - padding);
      ctx.lineTo(width - padding, height - padding);
      ctx.stroke();

      const drawLine = (speeds, color) => {
        if (speeds.length === 0) return;

        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();

        speeds.forEach((speed, index) => {
          const x = padding + (chartWidth / (dataLength - 1 || 1)) * index;
          const y = height - padding - (speed / maxVal) * chartHeight;

          if (index === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        });

        ctx.stroke();

        ctx.fillStyle = color;
        speeds.forEach((speed, index) => {
          const x = padding + (chartWidth / (dataLength - 1 || 1)) * index;
          const y = height - padding - (speed / maxVal) * chartHeight;
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fill();
        });
      };

      drawLine(this.downloadSpeeds, '#0d6efd');
      drawLine(this.uploadSpeeds, '#ffc107');

      ctx.fillStyle = 'rgba(156, 163, 175, 0.7)';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      for (let i = 0; i < dataLength; i += Math.ceil(dataLength / 8)) {
        const x = padding + (chartWidth / (dataLength - 1 || 1)) * i;
        ctx.fillText((i + 1).toString(), x, height - padding + 20);
      }
    },
    updateCanvasWidth() {
      const container = this.$el;
      if (container) {
        this.canvasWidth = Math.max(container.offsetWidth - 32, 300);
        this.$nextTick(() => {
          this.drawChart();
        });
      }
    }
  },
  mounted() {
    this.updateCanvasWidth();
    window.addEventListener('resize', this.updateCanvasWidth);

    this.resizeObserver = new ResizeObserver(() => {
      this.updateCanvasWidth();
    });
    this.resizeObserver.observe(this.$el);

    this.drawChart();
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.updateCanvasWidth);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }
}
</script>

<style scoped>
.chart-container {
  width: 100%;
  padding: 1.5rem 1rem;
  background: rgba(17, 24, 39, 0.3);
  border-radius: var(--cui-border-radius-lg);
  overflow-x: auto;
}

.legend-color {
  width: 16px;
  height: 16px;
  border-radius: 2px;
}

.speed-stats {
  padding-top: 1rem;
  border-top: 1px solid rgba(75, 85, 99, 0.3);
}

.stat-box {
  flex: 1 1 calc(25% - 0.75rem);
  min-width: 120px;
  padding: 1rem;
  background: rgba(55, 65, 81, 0.3);
  border-radius: var(--cui-border-radius);
}

@media (max-width: 768px) {
  .speed-stats {
    flex-direction: column;
  }

  .stat-box {
    flex: 1 1 100%;
  }
}
</style>