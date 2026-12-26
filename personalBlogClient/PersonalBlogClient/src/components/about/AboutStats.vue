<template>
  <section class="about-stats-section">
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon-wrap">
          <q-icon name="fa-solid fa-briefcase" size="18px" />
        </div>
        <div class="stat-info">
          <strong>{{ stats.yearsOfExperience }}+</strong>
          <span>{{ text.yearsExpLabel }}</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon-wrap">
          <q-icon name="fa-solid fa-newspaper" size="18px" />
        </div>
        <div class="stat-info">
          <strong>{{ stats.publishedPostCount }}</strong>
          <span>{{ text.publishedPostsLabel }}</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon-wrap">
          <q-icon name="fa-solid fa-folder-open" size="18px" />
        </div>
        <div class="stat-info">
          <strong>{{ stats.categoryCount }}</strong>
          <span>{{ text.topicsExploredLabel }}</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon-wrap">
          <q-icon name="fa-solid fa-eye" size="18px" />
        </div>
        <div class="stat-info">
          <strong>{{ stats.totalViewCount }}</strong>
          <span>{{ text.totalViewsLabel }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { usePortfolioLocale } from '@/composables/usePortfolioLocale';
import type { PublicAboutStats } from '@/types/public-about';

defineProps<{ stats: PublicAboutStats }>();
const { text } = usePortfolioLocale();
</script>

<style scoped lang="scss">
.about-stats-section {
  border-bottom: 1px solid var(--border-hairline);
  padding: 48px 0;
}

.stats-grid {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.stat-card {
  align-items: center;
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 16px;
  display: flex;
  gap: 14px;
  padding: 18px 20px;
  box-shadow: var(--shadow-card);
}

.stat-icon-wrap {
  align-items: center;
  background: var(--accent-primary-container);
  border-radius: 12px;
  color: var(--accent-sage);
  display: flex;
  height: 42px;
  justify-content: center;
  width: 42px;
  flex-shrink: 0;
}

.stat-info {
  display: flex;
  flex-direction: column;

  strong {
    font-family: var(--font-serif);
    font-variant-numeric: tabular-nums;
    color: var(--text-primary);
    font-size: 1.45rem;
    font-weight: 600;
    line-height: 1.1;
  }

  span {
    font-family: var(--font-body);
    color: var(--text-muted);
    font-size: 0.8rem;
    font-weight: 500;
    margin-top: 3px;
  }
}

@media (max-width: 900px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
