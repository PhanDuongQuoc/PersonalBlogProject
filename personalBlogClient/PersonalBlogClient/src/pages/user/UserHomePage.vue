<template>
  <q-page class="portfolio-page">
    <main v-if="landing" class="portfolio-home-flow">
      <!-- 1. Full-Bleed Sweeping Hero -->
      <portfolio-hero :profile="landing.profile" :stats="landing.stats" />

      <!-- 2. About Me & Technical Skills (Real data from /public/about & /public/landing) -->
      <portfolio-about-skills-band
        :profile="landing.profile"
        :about-story="aboutData?.profile.aboutStory ?? null"
        :skills="aboutData?.skills ?? []"
      />

      <!-- 3. Featured Posts (4-column mockup cards) + Topics Strip -->
      <section id="posts" class="home-band writing-band">
        <div class="band-header-row">
          <portfolio-section-title
            :eyebrow="text.fromTheBlog"
            :title="text.featuredPosts"
          />
          <router-link to="/topics" class="band-view-all-link">
            <span>{{ text.viewAllTopics }}</span>
            <q-icon name="fa-solid fa-arrow-right" size="11px" />
          </router-link>
        </div>

        <portfolio-articles :posts="landing.featuredPosts" />

        <!-- Existing Topics Directory (Compact horizontal chip strip) -->
        <div v-if="landing.categories.length" id="topics" class="home-topics-strip">
          <span class="topics-strip-label">{{ text.browseByCategory }}:</span>
          <div class="topics-strip-list">
            <router-link
              v-for="cat in landing.categories"
              :key="cat.slug"
              :to="`/topics/${cat.slug}`"
              class="topic-inline-pill"
            >
              <span>{{ cat.name }}</span>
              <span class="topic-inline-count">{{ cat.postCount }}</span>
            </router-link>
          </div>
        </div>
      </section>

      <!-- 4. Work Experience (My Journey) + Let's Connect (Get In Touch) -->
      <portfolio-journey-contact-band
        :profile="landing.profile"
        :experiences="aboutData?.experiences ?? []"
        :educations="aboutData?.educations ?? []"
      />

      <!-- 5. Existing Location Map Section -->
      <section class="home-band map-band">
        <portfolio-section-title
          :eyebrow="text.mapSectionEyebrow"
          :title="text.mapSectionTitle"
          :description="text.mapSectionDesc"
        />
        <portfolio-location-map :location-name="landing.profile.location" />
      </section>
    </main>

    <!-- Loading / Error States -->
    <div v-else-if="errorMessage" class="load-state error-state">
      <q-icon name="fa-solid fa-circle-exclamation" size="40px" color="negative" />
      <p>{{ errorMessage }}</p>
    </div>

    <div v-else class="load-state">
      <q-spinner color="primary" size="36px" />
      <p>{{ text.loading }}</p>
    </div>

    <!-- Intro Video Welcome Modal (Auto-shows on fresh load / F5, replayable from Hero) -->
    <portfolio-intro-video-modal />
  </q-page>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import api from '@/boot/ApiGateway/axios';
import PortfolioAboutSkillsBand from '@/components/portfolio/PortfolioAboutSkillsBand.vue';
import PortfolioArticles from '@/components/portfolio/PortfolioArticles.vue';
import PortfolioHero from '@/components/portfolio/PortfolioHero.vue';
import PortfolioIntroVideoModal from '@/components/portfolio/PortfolioIntroVideoModal.vue';
import PortfolioJourneyContactBand from '@/components/portfolio/PortfolioJourneyContactBand.vue';
import PortfolioLocationMap from '@/components/portfolio/PortfolioLocationMap.vue';
import PortfolioSectionTitle from '@/components/portfolio/PortfolioSectionTitle.vue';
import { useIntroVideo } from '@/composables/useIntroVideo';
import { usePortfolioLocale } from '@/composables/usePortfolioLocale';
import type { PublicAboutResponse } from '@/types/public-about';
import type { PublicLandingResponse } from '@/types/public-landing';

const landing = ref<PublicLandingResponse | null>(null);
const aboutData = ref<PublicAboutResponse | null>(null);
const errorMessage = ref('');
const route = useRoute();
const { text } = usePortfolioLocale();
const { shouldAutoShow, openIntroVideo } = useIntroVideo();
let isUnmounted = false;

onBeforeUnmount(() => {
  isUnmounted = true;
});

onMounted(async () => {
  const username = typeof route.query.username === 'string' ? route.query.username : undefined;

  const [landingResult, aboutResult] = await Promise.allSettled([
    api.get<PublicLandingResponse>('/public/landing', { params: { username } }),
    api.get<PublicAboutResponse>('/public/about', { params: { username } })
  ]);

  if (landingResult.status === 'fulfilled') {
    landing.value = landingResult.value.data;
  } else {
    errorMessage.value = text.value.loadFailed;
  }

  if (aboutResult.status === 'fulfilled') {
    aboutData.value = aboutResult.value.data;
  }

  // Only open the intro video popup after all page data has finished loading
  if (!isUnmounted && landing.value && shouldAutoShow()) {
    openIntroVideo({ withSound: false });
  }
});
</script>

<style scoped lang="scss">
.portfolio-page {
  background: transparent;
  min-height: 100vh;
  overflow-x: hidden;
}

.portfolio-home-flow {
  width: 100%;
}

.home-band {
  padding: 40px clamp(22px, 3.6vw, 52px);
  border-bottom: 1px solid var(--border-hairline);

  &.map-band {
    border-bottom: none;
    padding-bottom: 52px;
  }
}

.band-header-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;

  :deep(.section-title-wrap) {
    margin-bottom: 0;
  }
}

.band-view-all-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-secondary);
  text-decoration: none;
  padding-bottom: 6px;
  white-space: nowrap;
  transition: color 0.18s ease;

  &:hover {
    color: var(--accent-primary);
  }
}

/* Compact Topics Strip below Featured Posts */
.home-topics-strip {
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid var(--border-hairline);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
}

.topics-strip-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-muted);
}

.topics-strip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.topic-inline-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 13px;
  border-radius: var(--radius-pill);
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  color: var(--text-primary);
  font-size: 0.8rem;
  font-weight: 500;
  text-decoration: none;
  transition: border-color 0.18s ease, background-color 0.18s ease;

  &:hover {
    border-color: var(--accent-sage);
    background: var(--accent-primary-container);
  }
}

.topic-inline-count {
  font-size: 0.72rem;
  font-variant-numeric: tabular-nums;
  color: var(--accent-sage);
  font-weight: 600;
}

.load-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  gap: 14px;
  color: var(--text-secondary);
  font-size: 0.95rem;
}

@media (max-width: 640px) {
  .band-header-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>
