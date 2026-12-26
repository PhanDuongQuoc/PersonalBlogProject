<template>
  <q-layout view="hHh lpR fFf" class="auth-layout">
    <!-- Subtle Botanical Editorial Background Wash -->
    <div class="auth-bg-ambient" aria-hidden="true">
      <div class="ambient-wash ambient-wash-1"></div>
      <div class="ambient-wash ambient-wash-2"></div>
      <svg class="auth-botanical-accent" viewBox="0 0 260 220" fill="none">
        <path d="M245 215 C 200 160, 165 110, 128 32" stroke="currentColor" stroke-width="1.3" opacity="0.28" />
        <path d="M188 148 C 210 132, 226 112, 214 98 C 196 110, 186 128, 188 148 Z" fill="currentColor" opacity="0.12" />
        <path d="M162 104 C 138 94, 120 104, 118 120 C 138 124, 152 116, 162 104 Z" fill="currentColor" opacity="0.14" />
      </svg>
    </div>

    <!-- Top Minimal Auth Header -->
    <header class="auth-header">
      <div class="auth-header-container">
        <router-link to="/home" class="brand" aria-label="PDQ Portfolio">
          <span class="brand-monogram">PQ</span>
          <span class="brand-name">Phan Dương Quốc</span>
        </router-link>

        <div class="auth-header-actions">
          <!-- Sun / Moon Pill Switch -->
          <button
            type="button"
            class="theme-pill-switch"
            :class="{ 'is-dark': isDark }"
            :aria-label="isDark ? 'Chuyển giao diện sáng' : 'Chuyển giao diện tối'"
            @click="toggleTheme"
          >
            <q-icon name="fa-regular fa-sun" size="12px" class="switch-ico" />
            <span class="switch-thumb"></span>
            <q-icon name="fa-regular fa-moon" size="12px" class="switch-ico" />
          </button>

          <router-link to="/home" class="auth-back-btn">
            <q-icon name="fa-solid fa-arrow-left" size="13px" />
            <span>Về trang chủ</span>
          </router-link>
        </div>
      </div>
    </header>

    <!-- Main Centered Content -->
    <q-page-container class="auth-page-container">
      <router-view />
    </q-page-container>

    <!-- Minimal Bottom Footer -->
    <footer class="auth-footer">
      <div class="auth-footer-content">
        <span>&copy; {{ currentYear }} Phan Dương Quốc · Cổng quản trị nội dung</span>
      </div>
    </footer>
  </q-layout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

const currentYear = computed(() => new Date().getFullYear())
const isDark = ref(false)

const applyTheme = () => {
  document.body.classList.toggle('portfolio-light', !isDark.value)
  localStorage.setItem('portfolio-theme', isDark.value ? 'dark' : 'light')
}

const toggleTheme = () => {
  isDark.value = !isDark.value
  applyTheme()
}

if (typeof document !== 'undefined') {
  isDark.value = localStorage.getItem('portfolio-theme') === 'dark'
  document.body.classList.toggle('portfolio-light', !isDark.value)
}

onMounted(() => {
  isDark.value = localStorage.getItem('portfolio-theme') === 'dark'
  applyTheme()
})
</script>

<style scoped lang="scss">
.auth-layout {
  min-height: 100vh;
  background-color: var(--bg-canvas);
  color: var(--text-primary);
  position: relative;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
}

.auth-bg-ambient {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;

  .ambient-wash {
    position: absolute;
    border-radius: 50%;
    filter: blur(90px);
    opacity: 0.55;
  }

  .ambient-wash-1 {
    width: 440px;
    height: 440px;
    top: -140px;
    right: -80px;
    background: var(--accent-primary-container);
  }

  .ambient-wash-2 {
    width: 380px;
    height: 380px;
    bottom: -140px;
    left: -80px;
    background: var(--accent-primary-container);
    opacity: 0.4;
  }

  .auth-botanical-accent {
    position: absolute;
    bottom: 0;
    right: 0;
    width: 240px;
    height: 200px;
    color: var(--accent-sage);
  }
}

/* Header */
.auth-header {
  position: relative;
  z-index: 20;
  padding: 18px clamp(18px, 4vw, 40px);
  width: 100%;

  .auth-header-container {
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .brand {
    display: inline-flex;
    align-items: baseline;
    gap: 10px;
    text-decoration: none;
  }

  .brand-monogram {
    font-family: var(--font-serif);
    font-size: 1.55rem;
    font-weight: 700;
    letter-spacing: -0.06em;
    color: var(--text-primary);
    line-height: 1;
  }

  .brand-name {
    font-family: var(--font-body);
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--text-secondary);
  }

  .auth-header-actions {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .theme-pill-switch {
    position: relative;
    width: 52px;
    height: 28px;
    border-radius: var(--radius-pill);
    background: var(--bg-surface-high);
    border: 1px solid var(--border-subtle);
    padding: 0 7px;
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    color: var(--text-muted);

    .switch-ico {
      position: relative;
      z-index: 1;
    }

    .switch-thumb {
      position: absolute;
      top: 3px;
      left: 3px;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: var(--accent-primary);
      transition: transform 0.22s ease;
    }

    &.is-dark .switch-thumb {
      transform: translateX(24px);
    }
  }

  .auth-back-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-family: var(--font-body);
    font-size: 0.84rem;
    font-weight: 600;
    color: var(--text-primary);
    text-decoration: none;
    padding: 7px 16px;
    border-radius: var(--radius-pill);
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    transition: border-color 0.18s ease, background-color 0.18s ease;

    &:hover {
      border-color: var(--accent-primary);
      background: var(--accent-primary-container);
    }
  }
}

.auth-page-container {
  position: relative;
  z-index: 10;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 !important;
}

.auth-footer {
  position: relative;
  z-index: 20;
  padding: 14px 20px;
  text-align: center;

  .auth-footer-content {
    font-family: var(--font-body);
    font-size: 0.78rem;
    color: var(--text-muted);
  }
}

@media (max-width: 600px) {
  .auth-header {
    .brand-name,
    .auth-back-btn span {
      display: none;
    }

    .auth-back-btn {
      padding: 8px 10px;
    }
  }
}
</style>
