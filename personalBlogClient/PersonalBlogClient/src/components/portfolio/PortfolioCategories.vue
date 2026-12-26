<template>
  <div class="topics-showcase">
    <div class="topics-pill-grid">
      <router-link
        v-for="category in categories"
        :key="category.slug"
        :to="`/topics/${category.slug}`"
        class="topic-chip-card"
      >
        <div class="topic-chip-main">
          <div class="topic-icon-dot">
            <q-icon name="fa-regular fa-folder-open" size="15px" />
          </div>
          <div class="topic-chip-text">
            <h3 class="topic-name">{{ category.name }}</h3>
            <span class="topic-slug">/topics/{{ category.slug }}</span>
          </div>
        </div>

        <div class="topic-chip-meta">
          <span class="topic-count">{{ category.postCount }} {{ text.publishedPosts }}</span>
          <q-icon name="fa-solid fa-chevron-right" size="11px" class="topic-chevron" />
        </div>
      </router-link>
    </div>

    <div class="topics-more-action">
      <router-link to="/topics" class="view-all-topics-btn">
        <span>{{ text.viewAllTopics }}</span>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { usePortfolioLocale } from '@/composables/usePortfolioLocale';

defineProps<{
  categories: {
    name: string;
    slug: string;
    postCount: number;
  }[];
}>();

const { text } = usePortfolioLocale();
</script>

<style scoped lang="scss">
.topics-showcase {
  margin-top: 20px;
}

.topics-pill-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
  gap: 14px;
}

.topic-chip-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 16px 18px;
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 16px;
  text-decoration: none;
  box-shadow: var(--shadow-card);
  transition: border-color 0.18s ease, background-color 0.18s ease;

  &:hover {
    border-color: var(--accent-sage);
    background: var(--bg-surface-low);

    .topic-name {
      color: var(--accent-primary);
    }

    .topic-chevron {
      color: var(--accent-sage);
    }
  }
}

.topic-chip-main {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.topic-icon-dot {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--accent-primary-container);
  color: var(--accent-sage);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.topic-chip-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.topic-name {
  font-family: var(--font-body);
  font-size: 0.96rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.18s ease;
}

.topic-slug {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--text-muted);
  margin-top: 2px;
}

.topic-chip-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.topic-count {
  font-size: 0.78rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--text-secondary);
}

.topic-chevron {
  color: var(--text-muted);
}

.topics-more-action {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.view-all-topics-btn {
  font-family: var(--font-body);
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--accent-sage);
  text-decoration: underline;
  text-underline-offset: 4px;
  text-decoration-color: var(--border-subtle);
  transition: color 0.18s ease, text-decoration-color 0.18s ease;

  &:hover {
    color: var(--text-primary);
    text-decoration-color: var(--accent-primary);
  }
}
</style>
