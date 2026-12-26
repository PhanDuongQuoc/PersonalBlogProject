<template>
  <section class="about-skills-section">
    <div class="skills-header">
      <div class="header-text">
        <span class="section-eyebrow">{{ text.techStackTitle }}</span>
        <h2 class="section-heading">{{ text.techStackSubtitle }}</h2>
      </div>

      <!-- Category Filter Tabs -->
      <div class="category-tabs">
        <button
          type="button"
          class="tab-btn"
          :class="{ active: selectedCategory === 'ALL' }"
          @click="selectedCategory = 'ALL'"
        >
          {{ text.allCategories }}
        </button>
        <button
          v-for="cat in availableCategories"
          :key="cat"
          type="button"
          class="tab-btn"
          :class="{ active: selectedCategory === cat }"
          @click="selectedCategory = cat"
        >
          {{ cat }}
        </button>
      </div>
    </div>

    <!-- Skills Grid -->
    <div v-if="filteredSkills.length" class="skills-grid">
      <div
        v-for="skill in filteredSkills"
        :key="skill.id"
        class="skill-card"
      >
        <div class="skill-top">
          <div class="skill-name-row">
            <q-icon
              :name="getSkillIcon(skill)"
              size="20px"
              class="skill-icon"
            />
            <span class="skill-title">{{ skill.name }}</span>
          </div>
          <span class="skill-percent">{{ skill.proficiency }}%</span>
        </div>

        <div class="skill-category-tag">{{ skill.category }}</div>

        <!-- Progress Track -->
        <div class="skill-progress-bg">
          <div
            class="skill-progress-fill"
            :style="{ width: `${skill.proficiency}%` }"
          ></div>
        </div>
      </div>
    </div>

    <div v-else class="empty-skills">
      <q-icon name="fa-solid fa-wrench" size="24px" />
      <p>Chưa có thông tin kỹ năng nào.</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { usePortfolioLocale } from '@/composables/usePortfolioLocale';
import type { PublicAboutSkill } from '@/types/public-about';
import { resolveSkillIcon } from '@/utils/skill-icon';

const props = defineProps<{ skills: PublicAboutSkill[] }>();
const { text } = usePortfolioLocale();

const selectedCategory = ref<string>('ALL');

const availableCategories = computed(() => {
  const cats = new Set<string>();
  props.skills.forEach((s) => {
    if (s.category) cats.add(s.category);
  });
  return Array.from(cats);
});

const filteredSkills = computed(() => {
  if (selectedCategory.value === 'ALL') {
    return props.skills;
  }
  return props.skills.filter((s) => s.category === selectedCategory.value);
});

const getSkillIcon = (skill: PublicAboutSkill): string => {
  return resolveSkillIcon(skill);
};
</script>

<style scoped lang="scss">
.about-skills-section {
  border-bottom: 1px solid var(--border-hairline);
  padding: 64px 0;
}

.skills-header {
  display: flex;
  flex-direction: column;
  gap: 18px;
  margin-bottom: 30px;
}

.section-eyebrow {
  font-family: var(--font-body);
  color: var(--accent-sage);
  font-size: 0.84rem;
  font-weight: 600;
}

.section-heading {
  font-family: var(--font-serif);
  color: var(--text-primary);
  font-size: clamp(1.65rem, 3.2vw, 2.2rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.2;
  margin: 6px 0 0;
}

.category-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 6px;
}

.tab-btn {
  font-family: var(--font-body);
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: var(--radius-pill);
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 0.82rem;
  font-weight: 500;
  padding: 6px 14px;
  transition: background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease;

  &:hover {
    border-color: var(--accent-sage);
    color: var(--text-primary);
  }

  &.active {
    background: var(--accent-primary);
    border-color: var(--accent-primary);
    color: var(--accent-on-primary);
    font-weight: 600;
  }
}

.skills-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.skill-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px 20px;
  box-shadow: var(--shadow-card);
}

.skill-top {
  align-items: center;
  display: flex;
  justify-content: space-between;
}

.skill-name-row {
  align-items: center;
  display: flex;
  gap: 10px;
}

.skill-icon {
  color: var(--accent-sage);
}

.skill-title {
  font-family: var(--font-body);
  color: var(--text-primary);
  font-size: 0.94rem;
  font-weight: 600;
}

.skill-percent {
  font-family: var(--font-body);
  font-variant-numeric: tabular-nums;
  color: var(--accent-sage);
  font-size: 0.84rem;
  font-weight: 600;
}

.skill-category-tag {
  font-family: var(--font-body);
  color: var(--text-muted);
  font-size: 0.76rem;
  font-weight: 500;
  margin-top: -4px;
}

.skill-progress-bg {
  background: var(--bg-surface-high);
  border-radius: var(--radius-pill);
  height: 6px;
  overflow: hidden;
  position: relative;
  width: 100%;
}

.skill-progress-fill {
  background: var(--accent-primary);
  border-radius: var(--radius-pill);
  height: 100%;
  transition: width 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.empty-skills {
  align-items: center;
  background: var(--bg-surface-low);
  border: 1px dashed var(--border-subtle);
  border-radius: var(--radius-md);
  color: var(--text-muted);
  display: flex;
  gap: 14px;
  padding: 28px;
}

@media (max-width: 760px) {
  .skills-grid {
    grid-template-columns: 1fr;
  }
}
</style>
