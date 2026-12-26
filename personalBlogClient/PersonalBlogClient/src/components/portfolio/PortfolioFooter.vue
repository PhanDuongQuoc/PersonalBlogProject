<template>
  <footer id="contact" class="footer">
    <div class="footer-inner">
      <div class="footer-cta-band">
        <div class="footer-cta-copy">
          <span class="footer-eyebrow">
            <span class="eyebrow-dash" aria-hidden="true"></span>
            <span>{{ text.contact }}</span>
          </span>
          <h2 class="footer-cta-title">{{ text.getInTouch }}</h2>
          <p class="footer-cta-desc">{{ text.collaborate }}</p>

          <div class="footer-cta-actions">
            <router-link to="/contact" class="footer-cta-btn">
              <q-icon name="fa-regular fa-envelope" size="14px" />
              <span>{{ text.sayHello }}</span>
            </router-link>
            <a v-if="email" :href="`mailto:${email}`" class="footer-email-link">
              {{ email }}
            </a>
          </div>
        </div>

        <svg class="footer-botanical" viewBox="0 0 180 120" fill="none" aria-hidden="true">
          <path d="M168 118 C 146 82, 114 54, 62 36" stroke="currentColor" stroke-width="1.3" opacity="0.35" />
          <path d="M132 82 C 144 68, 148 52, 138 42 C 126 52, 124 66, 132 82 Z" fill="currentColor" opacity="0.14" />
          <path d="M104 60 C 90 48, 76 48, 68 58 C 80 66, 92 66, 104 60 Z" fill="currentColor" opacity="0.16" />
          <circle cx="52" cy="34" r="3.5" fill="currentColor" opacity="0.22" />
        </svg>
      </div>

      <div class="footer-bottom-bar">
        <span class="footer-brand">Phan Dương Quốc</span>
        <span class="footer-tagline">© {{ currentYear }}</span>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { usePortfolioLocale } from '@/composables/usePortfolioLocale';

defineProps<{ email: string | null }>();
const { text } = usePortfolioLocale();
const currentYear = new Date().getFullYear();
</script>

<style scoped lang="scss">
.footer {
  margin-top: 32px;
  padding: 0 clamp(22px, 3.6vw, 52px) 32px;
}

.footer-inner {
  width: 100%;
}

.footer-cta-band {
  position: relative;
  overflow: hidden;
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 22px;
  padding: 36px 38px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  box-shadow: var(--shadow-card);
}

.footer-cta-copy {
  position: relative;
  z-index: 1;
  max-width: 560px;
}

.footer-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--accent-sage);
  margin-bottom: 8px;
}

.eyebrow-dash {
  width: 16px;
  height: 1.5px;
  background: var(--accent-sage);
  border-radius: 2px;
}

.footer-cta-title {
  font-family: var(--font-serif);
  font-size: clamp(1.7rem, 3.2vw, 2.3rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  margin: 0 0 8px;
  color: var(--text-primary);
}

.footer-cta-desc {
  font-family: var(--font-body);
  color: var(--text-secondary);
  font-size: 0.94rem;
  margin: 0 0 22px;
  line-height: 1.6;
}

.footer-cta-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}

.footer-cta-btn {
  font-family: var(--font-body);
  background: var(--accent-primary);
  color: var(--accent-on-primary);
  font-size: 0.88rem;
  font-weight: 600;
  padding: 11px 24px;
  text-decoration: none;
  border-radius: var(--radius-pill);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.18s ease;

  &:hover {
    background: var(--accent-primary-hover);
  }
}

.footer-email-link {
  font-size: 0.86rem;
  color: var(--text-secondary);
  text-decoration: underline;
  text-underline-offset: 4px;
  text-decoration-color: var(--border-subtle);

  &:hover {
    color: var(--text-primary);
    text-decoration-color: var(--accent-primary);
  }
}

.footer-botanical {
  width: 160px;
  height: 110px;
  color: var(--accent-sage);
  flex-shrink: 0;
  pointer-events: none;
}

.footer-bottom-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 22px;
  padding: 0 6px;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.footer-brand {
  font-weight: 600;
  color: var(--text-secondary);
}

@media (max-width: 860px) {
  .footer {
    padding: 0 20px 28px;
  }

  .footer-cta-band {
    padding: 28px 24px;
  }

  .footer-botanical {
    display: none;
  }
}

@media (max-width: 600px) {
  .footer {
    padding: 0 16px 24px;
  }

  .footer-bottom-bar {
    flex-direction: column;
    gap: 6px;
    text-align: center;
  }
}
</style>
