<template>
  <div v-if="posts.length" class="featured-works-grid">
    <article
      v-for="post in posts"
      :key="post.id"
      class="work-card"
    >
      <router-link :to="`/posts/${post.slug}`" class="work-thumb-link">
        <div class="work-thumb-frame">
          <img
            v-if="getThumbnailUrl(post.thumbnailUrl)"
            :src="getThumbnailUrl(post.thumbnailUrl)!"
            :alt="post.title"
            class="work-thumb-img"
            loading="lazy"
          />
          <div v-else class="work-thumb-fallback">
            <q-icon name="fa-regular fa-newspaper" size="26px" />
          </div>
          <span class="work-cat-badge">{{ post.category }}</span>
        </div>
      </router-link>

      <div class="work-card-body">
        <h3 class="work-title">
          <router-link :to="`/posts/${post.slug}`" class="work-title-link">
            {{ post.title }}
          </router-link>
        </h3>

        <p class="work-excerpt">
          {{ post.excerpt || text.readLatest }}
        </p>

        <div class="work-card-footer">
          <span class="work-date">{{ formatDate(post.publishedAt) }}</span>
          <router-link
            :to="`/posts/${post.slug}`"
            class="work-arrow-link"
            :aria-label="`${text.readArticle}: ${post.title}`"
          >
            <q-icon name="fa-solid fa-arrow-right" size="12px" />
          </router-link>
        </div>
      </div>
    </article>
  </div>

  <div v-else class="empty-writing-state">
    <q-icon name="fa-regular fa-pen-to-square" size="28px" />
    <p>{{ text.articlesPreparing }}</p>
  </div>
</template>

<script setup lang="ts">
import type { PublicPost } from '@/types/public-landing';
import { usePortfolioLocale } from '@/composables/usePortfolioLocale';

defineProps<{ posts: PublicPost[] }>();
const { locale, text } = usePortfolioLocale();

const formatDate = (date: string | null) =>
  date
    ? new Intl.DateTimeFormat(locale.value === 'vi' ? 'vi-VN' : 'en', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }).format(new Date(date))
    : text.value.recent;

const getThumbnailUrl = (thumbnail: string | null | undefined): string | null => {
  if (!thumbnail) return null;

  if (thumbnail.startsWith('http://') || thumbnail.startsWith('https://')) {
    return thumbnail;
  }

  const fileName = thumbnail.replace(/^.*[\\/]/, '');
  try {
    return new URL(`../../assets/images/image_post/${fileName}`, import.meta.url).href;
  } catch (error) {
    console.error('Không tìm thấy ảnh:', error);
    return null;
  }
};
</script>

<style scoped lang="scss">
.featured-works-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}

.work-card {
  display: flex;
  flex-direction: column;
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 18px;
  overflow: hidden;
  box-shadow: var(--shadow-card);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    border-color: var(--accent-sage);
    box-shadow: var(--shadow-card-hover);

    .work-title-link {
      color: var(--accent-sage);
    }

    .work-arrow-link {
      color: var(--accent-primary);
      transform: translateX(3px);
    }
  }
}

.work-thumb-link {
  display: block;
  padding: 9px 9px 0;
  text-decoration: none;
}

.work-thumb-frame {
  position: relative;
  width: 100%;
  height: 152px;
  border-radius: 12px;
  overflow: hidden;
  background: var(--bg-surface-high);
}

.work-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.work-thumb-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(145deg, var(--accent-primary-container), var(--bg-surface-high));
  color: var(--accent-sage);
}

.work-cat-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(31, 36, 33, 0.72);
  backdrop-filter: blur(6px);
  color: #fcfbf8;
  font-size: 0.72rem;
  font-weight: 500;
  padding: 3px 10px;
  border-radius: var(--radius-pill);
  max-width: calc(100% - 20px);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.work-card-body {
  padding: 14px 16px 15px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.work-title {
  font-family: var(--font-body);
  font-size: 0.98rem;
  font-weight: 600;
  line-height: 1.35;
  margin: 0 0 6px;
}

.work-title-link {
  color: var(--text-primary);
  text-decoration: none;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 0.18s ease;
}

.work-excerpt {
  font-size: 0.82rem;
  line-height: 1.55;
  color: var(--text-secondary);
  margin: 0 0 12px;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.work-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 8px;
}

.work-date {
  font-size: 0.74rem;
  color: var(--text-muted);
}

.work-arrow-link {
  color: var(--text-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  text-decoration: none;
  transition: color 0.18s ease, transform 0.18s ease;
}

.empty-writing-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
  color: var(--text-muted);
  gap: 10px;
  text-align: center;
}

@media (max-width: 1280px) {
  .featured-works-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .featured-works-grid {
    grid-template-columns: 1fr;
  }
}
</style>
