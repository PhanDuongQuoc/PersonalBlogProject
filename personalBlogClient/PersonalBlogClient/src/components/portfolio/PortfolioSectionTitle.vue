<template>
  <div class="section-title-wrap">
    <span class="section-eyebrow">
      <span class="eyebrow-dash" aria-hidden="true"></span>
      <span>{{ eyebrow }}</span>
    </span>
    <h2 class="section-main-heading">{{ title }}</h2>
    <p v-if="description" class="section-desc">{{ description }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{ eyebrow: string; title: string; description?: string }>();
</script>

<style scoped lang="scss">
.section-title-wrap {
  margin-bottom: 24px;
}

.section-eyebrow {
  font-family: var(--font-body);
  color: var(--accent-sage);
  font-size: 0.84rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.eyebrow-dash {
  width: 18px;
  height: 1.5px;
  background: var(--accent-sage);
  border-radius: 2px;
  display: inline-block;
}

.section-main-heading {
  font-family: var(--font-serif);
  color: var(--text-primary);
  font-size: clamp(1.65rem, 3.2vw, 2.2rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.2;
  margin: 0 0 8px;
}

.section-desc {
  font-family: var(--font-body);
  color: var(--text-secondary);
  font-size: 0.94rem;
  line-height: 1.65;
  margin: 0;
  max-width: 620px;
}
</style>
