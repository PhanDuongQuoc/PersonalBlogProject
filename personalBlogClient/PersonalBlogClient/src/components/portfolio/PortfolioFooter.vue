<template>
  <footer class="footer">
    <div class="footer-inner">
      <div class="footer-bottom-bar">
        <span class="footer-brand">Phan Dương Quốc</span>
        <span class="footer-dot" aria-hidden="true">·</span>
        <span class="footer-tagline">© {{ currentYear }}</span>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
defineProps<{ email?: string | null }>();
const currentYear = new Date().getFullYear();
</script>

<style scoped lang="scss">
.footer {
  margin-top: 28px;
  padding: 0 clamp(22px, 3.6vw, 52px) 28px;
}

.footer-inner {
  width: 100%;
  border-top: 1px solid var(--border-hairline);
  padding-top: 20px;
}

.footer-bottom-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  text-align: center;
  font-family: var(--font-body);
  font-size: 0.82rem;
  color: var(--text-muted);
}

.footer-brand {
  font-weight: 600;
  color: var(--text-secondary);
}

.footer-dot {
  opacity: 0.65;
}

@media (max-width: 860px) {
  .footer {
    padding: 0 20px 24px;
  }
}

@media (max-width: 600px) {
  .footer {
    padding: 0 16px 22px;
  }
}
</style>
