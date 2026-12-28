<template>
  <section id="top" class="hero-section">
    <!-- Full-bleed curved editorial backdrop on right half (matching reference mockup) -->
    <div class="hero-backdrop-stage" aria-hidden="true">
      <div class="hero-backdrop-curve">
        <div class="hero-backdrop-glow"></div>
        <svg class="hero-botanical-accent" viewBox="0 0 260 220" fill="none">
          <path d="M250 10 C 205 60, 175 110, 155 180" stroke="currentColor" stroke-width="1.4" opacity="0.28" />
          <path d="M208 58 C 185 48, 168 58, 166 74 C 184 78, 198 72, 208 58 Z" fill="currentColor" opacity="0.14" />
          <path d="M188 102 C 212 94, 232 104, 236 122 C 214 126, 198 118, 188 102 Z" fill="currentColor" opacity="0.16" />
          <path d="M172 140 C 150 132, 134 142, 132 158 C 150 162, 164 154, 172 140 Z" fill="currentColor" opacity="0.12" />
        </svg>
      </div>
    </div>

    <div class="hero-container">
      <!-- Left Column: Big Editorial Headline, Pill CTAs & 3-Metric Strip -->
      <div class="hero-content">
        <div class="hero-greeting-pill">
          <span class="greeting-dot"></span>
          <span>{{ heroText.greeting }}</span>
        </div>

        <h1 class="hero-name">{{ profile.name }}</h1>

        <p class="hero-slogan">
          <span class="role-typewriter">
            <span class="role-italic">{{ displayedRole }}</span>
            <span class="typewriter-cursor" aria-hidden="true">|</span>
          </span>
          <span v-if="profile.role" class="slogan-sep" aria-hidden="true">·</span>
          <span v-if="profile.role" class="role-sub">{{ profile.role }}</span>
        </p>

        <p class="hero-statement">
          {{ profile.bio || text.heroDescription.replace('{name}', profile.name) }}
        </p>

        <!-- Reference-style Pill CTA Pair -->
        <div class="hero-cta-group">
          <a href="#posts" class="cta-primary-btn">
            <q-icon name="fa-solid fa-arrow-right" size="12px" />
            <span>{{ text.viewPosts }}</span>
          </a>

          <a
            v-if="profile.cvUrl"
            :href="profile.cvUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="cta-secondary-btn"
          >
            <q-icon name="fa-solid fa-download" size="12px" />
            <span>{{ text.downloadCv }}</span>
          </a>
          <router-link v-else to="/contact" class="cta-secondary-btn">
            <q-icon name="fa-regular fa-envelope" size="13px" />
            <span>{{ text.sayHello }}</span>
          </router-link>

          <button
            type="button"
            class="cta-video-btn"
            @click="openIntroVideo({ withSound: true })"
          >
            <span class="video-play-dot">
              <q-icon name="fa-solid fa-play" size="9px" />
            </span>
            <span>{{ heroText.watchIntro }}</span>
          </button>
        </div>

        <!-- 3-Column Inline Metrics Strip (Real DB Stats) -->
        <div class="hero-stats-strip">
          <div class="stat-item">
            <q-icon name="fa-solid fa-code" size="17px" class="stat-icon" />
            <div class="stat-text">
              <strong class="stat-num">{{ stats.yearsOfExperience ?? profile.yearsOfExperience ?? 1 }}+</strong>
              <span class="stat-label">{{ text.yearsExpLabel }}</span>
            </div>
          </div>

          <div class="stat-divider"></div>

          <router-link to="/topics" class="stat-item stat-interactive">
            <q-icon name="fa-regular fa-newspaper" size="17px" class="stat-icon" />
            <div class="stat-text">
              <strong class="stat-num">{{ stats.publishedPostCount ?? 0 }}</strong>
              <span class="stat-label">{{ text.publishedPostsLabel }}</span>
            </div>
          </router-link>

          <div class="stat-divider"></div>

          <div class="stat-item">
            <q-icon name="fa-regular fa-eye" size="17px" class="stat-icon" />
            <div class="stat-text">
              <strong class="stat-num">{{ (stats.totalViewCount ?? 0).toLocaleString() }}</strong>
              <span class="stat-label">{{ text.totalViewsLabel }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column: Classic Asymmetric Portrait Frame (Larger Upper-Body Framing) -->
      <div class="hero-visual-col">
        <div class="portrait-panel">
          <div class="portrait-frame">
            <div class="portrait-shape">
              <img
                :src="profilePortraitCutout"
                :alt="profile.name"
                class="portrait-img"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { PublicLandingResponse } from '@/types/public-landing';
import profilePortraitCutout from '@/assets/portfolio/profile-portrait-cutout-clean.png';
import { useIntroVideo } from '@/composables/useIntroVideo';
import { usePortfolioLocale } from '@/composables/usePortfolioLocale';

const props = defineProps<Pick<PublicLandingResponse, 'profile' | 'stats'>>();
const { locale, text } = usePortfolioLocale();
const { openIntroVideo } = useIntroVideo();

const heroText = computed(() =>
  locale.value === 'vi'
    ? {
        greeting: 'Xin chào, mình là',
        role: props.profile.jobTitle || 'Fullstack Web Developer',
        watchIntro: 'Video giới thiệu'
      }
    : {
        greeting: "Hello, I'm",
        role: props.profile.jobTitle || 'Fullstack Web Developer',
        watchIntro: 'Watch intro'
      }
);

const displayedRole = ref('');
let typeTimer: number | undefined;

const playTypewriter = () => {
  window.clearInterval(typeTimer);
  displayedRole.value = '';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    displayedRole.value = heroText.value.role;
    return;
  }

  let index = 0;
  typeTimer = window.setInterval(() => {
    index += 1;
    displayedRole.value = heroText.value.role.slice(0, index);
    if (index >= heroText.value.role.length) {
      window.clearInterval(typeTimer);
    }
  }, 95);
};

onMounted(playTypewriter);
onBeforeUnmount(() => window.clearInterval(typeTimer));
watch(() => heroText.value.role, playTypewriter);
</script>

<style scoped lang="scss">
.hero-section {
  position: relative;
  overflow: hidden;
  border-bottom: 1px solid var(--border-hairline);
  margin-top: -68px;
  padding-top: 68px;
  min-height: 490px;
  display: flex;
  align-items: stretch;
}

/* Sweeping Full-Height Curved Right Backdrop (mirrors mockup top-right arch) */
.hero-backdrop-stage {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 50%;
  pointer-events: none;
  z-index: 0;
}

.hero-backdrop-curve {
  position: relative;
  width: 100%;
  height: 100%;
  border-top-left-radius: 320px;
  border-bottom-left-radius: 36px;
  background: linear-gradient(
    145deg,
    var(--accent-primary-container) 0%,
    var(--bg-surface-high) 52%,
    var(--bg-surface-highest) 100%
  );
  overflow: hidden;
}

.hero-backdrop-glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 68% 24%, rgba(255, 255, 255, 0.42), transparent 60%);
}

.hero-botanical-accent {
  position: absolute;
  top: 44px;
  right: 12px;
  width: 240px;
  height: 200px;
  color: var(--accent-sage);
}

.hero-container {
  position: relative;
  z-index: 1;
  width: 100%;
  padding: 28px clamp(22px, 3.6vw, 52px) 36px;
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: 32px;
  align-items: center;
}

.hero-content {
  display: flex;
  flex-direction: column;
  padding: 12px 0;
}

/* Soft Sage Greeting Pill */
.hero-greeting-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: fit-content;
  background: var(--accent-primary-container);
  color: var(--accent-sage);
  font-family: var(--font-body);
  font-size: 0.84rem;
  font-weight: 600;
  padding: 5px 14px;
  border-radius: var(--radius-pill);
  margin-bottom: 16px;
}

.greeting-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent-sage);
}

.hero-name {
  font-family: var(--font-serif);
  font-size: clamp(2.7rem, 4.8vw, 4.15rem);
  font-weight: 600;
  line-height: 1.06;
  letter-spacing: -0.025em;
  color: var(--text-primary);
  margin: 0 0 12px;
}

.hero-slogan {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
  font-size: clamp(1.15rem, 2.1vw, 1.48rem);
  line-height: 1.32;
  min-height: 1.32em;
  margin: 0 0 14px;
}

.role-typewriter {
  display: inline-flex;
  align-items: baseline;
}

.role-italic {
  font-family: var(--font-serif);
  font-style: italic;
  font-weight: 600;
  color: var(--accent-sage);
}

.typewriter-cursor {
  display: inline-block;
  margin-left: 2px;
  font-family: var(--font-body);
  font-style: normal;
  font-weight: 400;
  color: var(--accent-sage);
  animation: blink-caret 0.75s step-end infinite;
}

@keyframes blink-caret {
  50% {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .typewriter-cursor {
    animation: none;
  }
}

.slogan-sep {
  color: var(--border-subtle);
  font-weight: 300;
}

.role-sub {
  font-family: var(--font-body);
  color: var(--text-primary);
  font-weight: 500;
  font-size: 0.94em;
}

.hero-statement {
  font-family: var(--font-body);
  font-size: 1rem;
  line-height: 1.68;
  color: var(--text-secondary);
  max-width: 560px;
  margin: 0 0 24px;
}

/* Pill CTAs */
.hero-cta-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 28px;
}

.cta-primary-btn {
  font-family: var(--font-body);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: var(--radius-pill);
  background: var(--accent-primary);
  color: var(--accent-on-primary);
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  transition: background-color 0.18s ease, transform 0.18s ease;

  &:hover {
    background: var(--accent-primary-hover);
  }
}

.cta-secondary-btn {
  font-family: var(--font-body);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 22px;
  border-radius: var(--radius-pill);
  background: var(--bg-surface);
  color: var(--text-primary);
  border: 1px solid var(--border-subtle);
  font-size: 0.9rem;
  font-weight: 500;
  text-decoration: none;
  transition: border-color 0.18s ease, background-color 0.18s ease;

  &:hover {
    border-color: var(--accent-primary);
    background: var(--accent-primary-container);
  }
}

.cta-video-btn {
  font-family: var(--font-body);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 18px 9px 10px;
  border-radius: var(--radius-pill);
  background: var(--accent-primary-container);
  color: var(--text-primary);
  border: 1px solid var(--accent-secondary-border);
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.18s ease, background-color 0.18s ease, transform 0.18s ease;

  .video-play-dot {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: var(--accent-primary);
    color: var(--accent-on-primary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding-left: 1px;
    transition: transform 0.18s ease;
  }

  &:hover {
    border-color: var(--accent-primary);

    .video-play-dot {
      transform: scale(1.06);
    }
  }
}

/* 3-Column Metrics Strip */
.hero-stats-strip {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 24px;
  padding-top: 8px;
}

.stat-item {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  text-decoration: none;
  color: var(--text-primary);

  &.stat-interactive:hover .stat-num {
    color: var(--accent-sage);
  }
}

.stat-icon {
  color: var(--text-secondary);
  flex-shrink: 0;
}

.stat-text {
  display: flex;
  flex-direction: column;
}

.stat-num {
  font-family: var(--font-body);
  font-variant-numeric: tabular-nums;
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.15;
}

.stat-label {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.stat-divider {
  width: 1px;
  height: 30px;
  background: var(--border-subtle);
}

/* Right Portrait Column — Restored Asymmetric Shape with Larger Upper-Body Crop */
.hero-visual-col {
  display: flex;
  justify-content: center;
  align-items: center;
}

.portrait-panel {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.portrait-frame {
  position: relative;
  width: 370px;
  height: 400px;
}

.portrait-shape {
  background: var(--accent-primary);
  border-radius: 62% 0 58% 0 / 42% 0 48% 0;
  box-shadow: 14px 18px 32px rgba(31, 36, 33, 0.16);
  height: 100%;
  overflow: hidden;
  position: relative;
  width: 100%;
}

.portrait-img {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 122%;
  height: 122%;
  object-fit: cover;
  object-position: center 10%;
  filter: drop-shadow(8px 10px 14px rgba(15, 23, 18, 0.22));
  z-index: 1;
  display: block;
}

@media (max-width: 1080px) {
  .hero-backdrop-stage {
    width: 100%;
    height: 360px;
    bottom: auto;
  }

  .hero-backdrop-curve {
    border-top-left-radius: 0;
    border-bottom-left-radius: 40px;
    border-bottom-right-radius: 40px;
  }

  .hero-container {
    grid-template-columns: 1fr;
    gap: 24px;
  }

  .hero-visual-col {
    order: -1;
  }

  .portrait-frame {
    width: 300px;
    height: 330px;
  }

  .hero-content {
    padding: 8px 0 24px;
  }
}

@media (max-width: 600px) {
  .hero-section {
    min-height: auto;
  }

  .hero-container {
    padding: 18px 18px 28px;
    gap: 20px;
  }

  .portrait-frame {
    width: min(255px, 72vw);
    height: min(285px, 80vw);
  }

  .hero-content {
    padding: 4px 0 12px;
  }

  .hero-name {
    font-size: clamp(2.2rem, 9vw, 2.75rem);
    margin-bottom: 10px;
  }

  .hero-slogan {
    gap: 8px;
    font-size: 1.12rem;
    margin-bottom: 12px;
  }

  .hero-statement {
    font-size: 0.94rem;
    line-height: 1.62;
    margin-bottom: 20px;
  }

  /* Mobile Balanced 2 + 1 Horizontal CTA Grid */
  .hero-cta-group {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    width: 100%;
    margin-bottom: 22px;
  }

  .cta-primary-btn,
  .cta-secondary-btn,
  .cta-video-btn {
    width: 100%;
    min-height: 44px;
    justify-content: center;
    padding: 10px 12px;
    font-size: 0.84rem;
    white-space: nowrap;
  }

  .cta-video-btn {
    grid-column: 1 / -1;
    gap: 9px;
  }

  /* Mobile 3-Column Horizontal Stats Card */
  .hero-stats-strip {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    width: 100%;
    padding: 14px 10px;
    border-radius: 16px;
    background: var(--bg-surface);
    border: 1px solid var(--border-hairline);
  }

  .stat-item {
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 5px;
  }

  .stat-icon {
    color: var(--accent-sage);
  }

  .stat-text {
    align-items: center;
    gap: 2px;
  }

  .stat-num {
    font-size: 1.05rem;
  }

  .stat-label {
    font-size: 0.7rem;
    line-height: 1.28;
  }

  .stat-divider {
    display: none;
  }
}
</style>
