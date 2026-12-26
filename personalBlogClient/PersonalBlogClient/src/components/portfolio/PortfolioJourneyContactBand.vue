<template>
  <section id="journey-connect" class="journey-connect-band">
    <div class="jc-grid">
      <!-- Left Column: Work Experience / My Journey (Horizontal Timeline matching mockup) -->
      <div class="journey-column">
        <div class="journey-header">
          <div>
            <span class="mini-eyebrow">
              <span class="eyebrow-dash" aria-hidden="true"></span>
              <span>{{ locale === 'vi' ? 'Kinh nghiệm' : 'Experience' }}</span>
            </span>
            <h2 class="band-heading">
              {{ locale === 'vi' ? 'Hành trình làm việc' : 'My Journey' }}
            </h2>
          </div>

          <router-link to="/about" class="view-more-link">
            <span>{{ locale === 'vi' ? 'Xem thêm' : 'View More' }}</span>
            <q-icon name="fa-solid fa-arrow-right" size="11px" />
          </router-link>
        </div>

        <div v-if="milestones.length" class="horizontal-timeline">
          <div class="timeline-line" aria-hidden="true"></div>
          <div class="timeline-cols">
            <div
              v-for="item in milestones"
              :key="item.id"
              class="milestone-item"
            >
              <span class="milestone-dot" :class="{ active: item.isCurrent }"></span>
              <span class="milestone-period">{{ item.period }}</span>
              <strong class="milestone-role">{{ item.title }}</strong>
              <span class="milestone-org">{{ item.org }}</span>
            </div>
          </div>
        </div>

        <div v-else class="journey-empty">
          <p>{{ text.workExperienceSubtitle }}</p>
          <router-link to="/about" class="view-more-link">
            <span>{{ text.about }}</span>
            <q-icon name="fa-solid fa-arrow-right" size="11px" />
          </router-link>
        </div>
      </div>

      <!-- Right Column: Let's Connect / Get In Touch (Matches mockup bottom-right band) -->
      <div class="connect-column">
        <div class="connect-copy">
          <span class="mini-eyebrow">
            <span class="eyebrow-dash" aria-hidden="true"></span>
            <span>{{ locale === 'vi' ? 'Kết nối' : "Let's Connect" }}</span>
          </span>
          <h2 class="band-heading">{{ text.getInTouch }}</h2>
          <p class="connect-desc">{{ text.collaborate }}</p>

          <div class="connect-actions">
            <router-link to="/contact" class="connect-primary-pill">
              <q-icon name="fa-regular fa-envelope" size="14px" />
              <span>{{ text.sayHello }}</span>
            </router-link>

            <div class="connect-socials">
              <a
                v-if="profile.githubUrl"
                :href="profile.githubUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="social-circle-btn"
                aria-label="GitHub"
              >
                <q-icon name="fa-brands fa-github" size="15px" />
              </a>
              <a
                v-if="profile.linkedinUrl"
                :href="profile.linkedinUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="social-circle-btn"
                aria-label="LinkedIn"
              >
                <q-icon name="fa-brands fa-linkedin-in" size="14px" />
              </a>
              <a
                v-if="profile.email"
                :href="`mailto:${profile.email}`"
                class="social-circle-btn"
                aria-label="Email"
              >
                <q-icon name="fa-regular fa-envelope" size="14px" />
              </a>
            </div>
          </div>
        </div>

        <!-- Subtle botanical corner flourish matching reference -->
        <svg class="connect-botanical" viewBox="0 0 160 110" fill="none" aria-hidden="true">
          <path d="M150 108 C 128 74, 98 50, 54 34" stroke="currentColor" stroke-width="1.3" opacity="0.35" />
          <path d="M116 74 C 128 60, 132 46, 122 36 C 110 46, 108 60, 116 74 Z" fill="currentColor" opacity="0.16" />
          <path d="M90 54 C 78 44, 64 44, 58 54 C 70 62, 80 62, 90 54 Z" fill="currentColor" opacity="0.18" />
        </svg>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { usePortfolioLocale } from '@/composables/usePortfolioLocale';
import type { PublicAboutEducation, PublicAboutExperience } from '@/types/public-about';
import type { PublicProfile } from '@/types/public-landing';

const props = defineProps<{
  profile: PublicProfile;
  experiences: PublicAboutExperience[];
  educations: PublicAboutEducation[];
}>();

const { locale, text } = usePortfolioLocale();

const milestones = computed(() => {
  if (props.experiences.length > 0) {
    return props.experiences.slice(0, 3).map((exp) => ({
      id: `exp-${exp.id}`,
      period: `${exp.startDate} – ${exp.isCurrent ? text.value.present : (exp.endDate || text.value.present)}`,
      title: exp.role,
      org: exp.company,
      isCurrent: exp.isCurrent
    }));
  }

  return props.educations.slice(0, 3).map((edu, index) => ({
    id: `edu-${edu.id}`,
    period: `${edu.startYear || ''} – ${edu.endYear || text.value.present}`,
    title: edu.degree,
    org: edu.institution,
    isCurrent: index === 0
  }));
});
</script>

<style scoped lang="scss">
.journey-connect-band {
  padding: 40px clamp(22px, 3.6vw, 52px);
  border-bottom: 1px solid var(--border-hairline);
}

.jc-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.95fr);
  gap: 40px;
  align-items: start;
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
  font-size: clamp(1.45rem, 2.4vw, 1.85rem);
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: var(--text-primary);
  margin: 0;
}

/* Left: Horizontal Journey Timeline */
.journey-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

.view-more-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text-secondary);
  text-decoration: none;
  transition: color 0.18s ease;

  &:hover {
    color: var(--accent-primary);
  }
}

.horizontal-timeline {
  position: relative;
  padding-top: 6px;
}

.timeline-line {
  position: absolute;
  top: 10px;
  left: 0;
  right: 0;
  height: 1.5px;
  background: var(--border-subtle);
}

.timeline-cols {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 20px;
  position: relative;
  z-index: 1;
}

.milestone-item {
  display: flex;
  flex-direction: column;
  padding-top: 18px;
  position: relative;
}

.milestone-dot {
  position: absolute;
  top: 0;
  left: 0;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--bg-surface);
  border: 2px solid var(--accent-sage);

  &.active {
    background: var(--accent-primary);
    border-color: var(--accent-primary);
  }
}

.milestone-period {
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.milestone-role {
  font-family: var(--font-body);
  font-size: 0.94rem;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.35;
}

.milestone-org {
  font-size: 0.82rem;
  color: var(--text-secondary);
  margin-top: 2px;
}

.journey-empty {
  color: var(--text-secondary);
  font-size: 0.9rem;
}

/* Right: Connect Band */
.connect-column {
  position: relative;
  padding-left: 32px;
  border-left: 1px solid var(--border-hairline);
  overflow: hidden;
  min-height: 165px;
}

.connect-copy {
  position: relative;
  z-index: 1;
}

.connect-desc {
  font-size: 0.92rem;
  line-height: 1.6;
  color: var(--text-secondary);
  margin: 10px 0 20px;
  max-width: 380px;
}

.connect-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}

.connect-primary-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 24px;
  border-radius: var(--radius-pill);
  background: var(--accent-primary);
  color: var(--accent-on-primary);
  font-size: 0.88rem;
  font-weight: 600;
  text-decoration: none;
  transition: background-color 0.18s ease;

  &:hover {
    background: var(--accent-primary-hover);
  }
}

.connect-socials {
  display: flex;
  align-items: center;
  gap: 8px;
}

.social-circle-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  box-shadow: var(--shadow-card);
  transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease;

  &:hover {
    background: var(--accent-primary);
    border-color: var(--accent-primary);
    color: var(--accent-on-primary);
  }
}

.connect-botanical {
  position: absolute;
  right: -8px;
  bottom: -14px;
  width: 145px;
  height: 98px;
  color: var(--accent-sage);
  pointer-events: none;
}

@media (max-width: 1080px) {
  .jc-grid {
    grid-template-columns: 1fr;
    gap: 32px;
  }

  .connect-column {
    padding-left: 0;
    padding-top: 28px;
    border-left: none;
    border-top: 1px solid var(--border-hairline);
  }
}

@media (max-width: 600px) {
  .timeline-line {
    display: none;
  }

  .timeline-cols {
    grid-template-columns: 1fr;
    border-left: 1.5px solid var(--border-subtle);
    padding-left: 18px;
    gap: 18px;
  }

  .milestone-item {
    padding-top: 0;
  }

  .milestone-dot {
    left: -23px;
    top: 4px;
  }
}
</style>
