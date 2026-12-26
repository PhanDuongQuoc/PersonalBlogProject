<template>
  <section id="contact" class="about-cta-section">
    <div class="cta-card">
      <span class="cta-eyebrow">{{ text.getInTouch }}</span>
      <h2 class="cta-title">{{ text.collaborate }}</h2>
      <p class="cta-desc">{{ text.connectPrompt }}</p>

      <div class="cta-buttons">
        <router-link
          to="/contact"
          class="cta-primary-btn"
        >
          <q-icon name="fa-regular fa-envelope" size="14px" />
          <span>{{ text.sayHello }}</span>
        </router-link>

        <a
          v-if="cvUrl"
          :href="cvUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="cta-secondary-btn"
        >
          <q-icon name="fa-solid fa-file-arrow-down" size="15px" />
          <span>{{ text.downloadCv }}</span>
        </a>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { usePortfolioLocale } from '@/composables/usePortfolioLocale';

defineProps<{
  email: string | null;
  cvUrl?: string | null;
  }>();

const { text } = usePortfolioLocale();
</script>

<style scoped lang="scss">
.about-cta-section {
  padding: 64px 0 80px;
}

.cta-card {
  align-items: center;
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 22px;
  display: flex;
  flex-direction: column;
  padding: 48px 32px;
  text-align: center;
  box-shadow: var(--shadow-card);
}

.cta-eyebrow {
  font-family: var(--font-body);
  color: var(--accent-sage);
  font-size: 0.85rem;
  font-weight: 600;
}

.cta-title {
  font-family: var(--font-serif);
  color: var(--text-primary);
  font-size: clamp(1.7rem, 3.2vw, 2.25rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.2;
  margin: 10px 0 10px;
}

.cta-desc {
  font-family: var(--font-body);
  color: var(--text-secondary);
  font-size: 0.94rem;
  line-height: 1.6;
  margin: 0 0 28px;
  max-width: 520px;
}

.cta-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: center;
}

.cta-primary-btn {
  font-family: var(--font-body);
  align-items: center;
  background: var(--accent-primary);
  border-radius: var(--radius-pill);
  color: var(--accent-on-primary);
  display: inline-flex;
  font-size: 0.88rem;
  font-weight: 600;
  gap: 8px;
  padding: 11px 24px;
  text-decoration: none;
  transition: background-color 0.18s ease;

  &:hover {
    background: var(--accent-primary-hover);
  }
}

.cta-secondary-btn {
  font-family: var(--font-body);
  align-items: center;
  background: var(--bg-canvas);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-pill);
  color: var(--text-primary);
  display: inline-flex;
  font-size: 0.88rem;
  font-weight: 500;
  gap: 8px;
  padding: 10px 22px;
  text-decoration: none;
  transition: border-color 0.18s ease, background-color 0.18s ease;

  &:hover {
    border-color: var(--accent-primary);
    background: var(--accent-primary-container);
  }
}

@media (max-width: 760px) {
  .cta-card {
    padding: 40px 20px;
  }
}
</style>
