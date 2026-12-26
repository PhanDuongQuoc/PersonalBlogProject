<template>
  <section id="about-preview" class="about-skills-band">
    <div class="band-grid">
      <!-- Left Column: About Me (Matches reference mockup visual + narrative + Learn More pill) -->
      <div class="about-column">
        <div class="about-visual-card">
          <div class="desk-scene" aria-hidden="true">
            <div class="desk-window">
              <div class="window-dots">
                <span></span><span></span><span></span>
              </div>
              <div class="window-code">
                <span class="code-line w-70"></span>
                <span class="code-line accent w-50"></span>
                <span class="code-line w-85"></span>
                <span class="code-line w-60"></span>
                <span class="code-line accent w-40"></span>
              </div>
            </div>
            <div class="desk-meta">
              <q-icon name="fa-solid fa-location-dot" size="12px" class="desk-ico" />
              <span>{{ profile.location || 'TP. Hồ Chí Minh, Việt Nam' }}</span>
            </div>
          </div>
        </div>

        <div class="about-copy">
          <span class="mini-eyebrow">
            <span class="eyebrow-dash" aria-hidden="true"></span>
            <span>{{ text.aboutPageEyebrow }}</span>
          </span>

          <h2 class="band-heading">
            {{ aboutHeading }}
          </h2>

          <p class="about-excerpt">
            {{ storyText }}
          </p>

          <router-link to="/about" class="learn-more-pill">
            <span>{{ locale === 'vi' ? 'Tìm hiểu thêm' : 'Learn More' }}</span>
            <q-icon name="fa-solid fa-arrow-right" size="11px" />
          </router-link>
        </div>
      </div>

      <!-- Right Column: Technical Skills Pill Chips (Real DB skills) -->
      <div class="skills-column">
        <span class="mini-eyebrow">
          <span class="eyebrow-dash" aria-hidden="true"></span>
          <span>{{ locale === 'vi' ? 'Kỹ năng' : 'My Skills' }}</span>
        </span>

        <p class="skills-subtitle">
          {{ locale === 'vi' ? 'Công nghệ & công cụ mình sử dụng hằng ngày' : 'Technologies & Tools I Use' }}
        </p>

        <div v-if="displayedSkills.length" class="skills-chip-grid">
          <div
            v-for="skill in displayedSkills"
            :key="skill.id"
            class="skill-chip-pill"
          >
            <span class="skill-chip-icon">
              <q-icon :name="resolveSkillIcon(skill)" size="16px" />
            </span>
            <span class="skill-chip-name">{{ skill.name }}</span>
          </div>
        </div>

        <div v-else class="skills-empty">
          <router-link to="/about" class="learn-more-pill">
            <span>{{ text.techStackTitle }}</span>
            <q-icon name="fa-solid fa-arrow-right" size="11px" />
          </router-link>
        </div>

        <!-- Subtle botanical corner curve matching mockup -->
        <div class="skills-corner-blob" aria-hidden="true"></div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { usePortfolioLocale } from '@/composables/usePortfolioLocale';
import type { PublicAboutSkill } from '@/types/public-about';
import type { PublicProfile } from '@/types/public-landing';
import { resolveSkillIcon } from '@/utils/skill-icon';

const props = defineProps<{
  profile: PublicProfile;
  aboutStory?: string | null;
  skills: PublicAboutSkill[];
}>();

const { locale, text } = usePortfolioLocale();

const aboutHeading = computed(() =>
  locale.value === 'vi'
    ? 'Lập trình viên với tư duy kiến trúc rõ ràng'
    : 'A Developer with a Creative Mind'
);

const storyText = computed(() => {
  if (props.aboutStory && props.aboutStory.trim()) {
    return props.aboutStory.trim();
  }
  if (props.profile.bio && props.profile.bio.trim()) {
    return props.profile.bio.trim();
  }
  return text.value.aboutPageBio;
});

const displayedSkills = computed(() => props.skills.slice(0, 12));
</script>

<style scoped lang="scss">
.about-skills-band {
  padding: 40px clamp(22px, 3.6vw, 52px);
  border-bottom: 1px solid var(--border-hairline);
}

.band-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 36px;
  align-items: center;
}

/* Left: About Me */
.about-column {
  display: grid;
  grid-template-columns: 205px minmax(0, 1fr);
  gap: 24px;
  align-items: center;
}

.about-visual-card {
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: 16px;
  background: linear-gradient(150deg, var(--accent-primary-container) 0%, var(--bg-surface-high) 100%);
  border: 1px solid var(--border-hairline);
  padding: 14px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: var(--shadow-card);
}

.desk-scene {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
}

.desk-window {
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 10px;
  padding: 10px 12px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.window-dots {
  display: flex;
  gap: 5px;

  span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--border-subtle);
  }
}

.window-code {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 2px;
}

.code-line {
  height: 5px;
  border-radius: 4px;
  background: var(--bg-surface-highest);

  &.accent {
    background: var(--accent-sage);
    opacity: 0.55;
  }

  &.w-85 { width: 85%; }
  &.w-70 { width: 70%; }
  &.w-60 { width: 60%; }
  &.w-50 { width: 50%; }
  &.w-40 { width: 40%; }
}

.desk-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.72rem;
  font-weight: 500;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  .desk-ico {
    color: var(--accent-sage);
    flex-shrink: 0;
  }
}

.about-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.mini-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--accent-sage);
  margin-bottom: 6px;
}

.eyebrow-dash {
  width: 16px;
  height: 1.5px;
  background: var(--accent-sage);
  border-radius: 2px;
}

.band-heading {
  font-family: var(--font-serif);
  font-size: clamp(1.38rem, 2.2vw, 1.72rem);
  font-weight: 600;
  line-height: 1.24;
  letter-spacing: -0.015em;
  color: var(--text-primary);
  margin: 0 0 10px;
}

.about-excerpt {
  font-size: 0.9rem;
  line-height: 1.65;
  color: var(--text-secondary);
  margin: 0 0 16px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.learn-more-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 16px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  color: var(--text-primary);
  font-size: 0.82rem;
  font-weight: 600;
  text-decoration: none;
  transition: border-color 0.18s ease, background-color 0.18s ease, color 0.18s ease;

  &:hover {
    border-color: var(--accent-primary);
    background: var(--accent-primary);
    color: var(--accent-on-primary);
  }
}

/* Right: Skills Pill Chips */
.skills-column {
  position: relative;
  display: flex;
  flex-direction: column;
  padding-left: 28px;
  border-left: 1px solid var(--border-hairline);
}

.skills-subtitle {
  font-size: 0.9rem;
  color: var(--text-secondary);
  margin: 0 0 16px;
}

.skills-chip-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  position: relative;
  z-index: 1;
}

.skill-chip-pill {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 9px 15px;
  border-radius: 14px;
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  box-shadow: var(--shadow-card);
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--text-primary);
  transition: border-color 0.18s ease;

  &:hover {
    border-color: var(--accent-sage);
  }
}

.skill-chip-icon {
  color: var(--accent-sage);
  display: inline-flex;
  align-items: center;
}

.skills-corner-blob {
  position: absolute;
  right: -12px;
  bottom: -20px;
  width: 110px;
  height: 110px;
  border-radius: 56% 44% 38% 62% / 52% 48% 52% 48%;
  background: var(--accent-primary-container);
  opacity: 0.65;
  pointer-events: none;
  z-index: 0;
}

@media (max-width: 1180px) {
  .band-grid {
    grid-template-columns: 1fr;
    gap: 28px;
  }

  .skills-column {
    padding-left: 0;
    padding-top: 24px;
    border-left: none;
    border-top: 1px solid var(--border-hairline);
  }
}

@media (max-width: 640px) {
  .about-column {
    grid-template-columns: 1fr;
    gap: 18px;
  }

  .about-visual-card {
    max-width: 240px;
  }
}
</style>
