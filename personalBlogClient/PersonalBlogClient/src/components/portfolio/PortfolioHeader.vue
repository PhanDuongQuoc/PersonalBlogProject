<template>
  <header class="portfolio-header">
    <div class="portfolio-toolbar">
      <!-- Editorial Brand Mark -->
      <router-link class="brand" to="/home" :aria-label="text.goTop">
        <span class="brand-monogram">PDQ</span>
        <span class="brand-subtitle">Portfolio</span>
      </router-link>

      <!-- Desktop Horizontal Navigation (Exact existing project routes) -->
      <nav class="desktop-nav" aria-label="Primary navigation">
        <a
          v-for="item in navigation"
          :key="item.key"
          :href="item.target"
          :class="{ active: isItemActive(item) }"
          @click.prevent="handleNavClick(item)"
        >
          {{ item.label }}
        </a>
      </nav>

      <!-- Right Utility Controls: Locale + Pill Theme Switch -->
      <div class="toolbar-controls">
        <q-btn-toggle
          v-model="locale"
          unelevated
          no-caps
          dense
          class="language-toggle"
          :options="[{ label: 'VI', value: 'vi' }, { label: 'EN', value: 'en' }]"
          @update:model-value="setLocale"
        />

        <!-- Reference-style Sun/Moon Pill Switch -->
        <button
          type="button"
          class="theme-pill-switch"
          :class="{ 'is-dark': isDark }"
          :aria-label="isDark ? text.lightMode : text.darkMode"
          :title="isDark ? text.lightMode : text.darkMode"
          @click="toggleTheme"
        >
          <q-icon name="fa-regular fa-sun" size="12px" class="switch-ico sun-ico" />
          <span class="switch-thumb"></span>
          <q-icon name="fa-regular fa-moon" size="12px" class="switch-ico moon-ico" />
        </button>

        <!-- Mobile Hamburger Button -->
        <q-btn
          flat
          round
          dense
          class="mobile-menu-button"
          icon="fa-solid fa-bars"
          aria-label="Open navigation menu"
          @click="mobileMenuOpen = true"
        />
      </div>
    </div>

    <!-- Mobile & iPad Slide Drawer -->
    <q-dialog
      v-model="mobileMenuOpen"
      position="left"
      full-height
      class="portfolio-mobile-drawer-dialog"
    >
      <div class="mobile-drawer" role="dialog" aria-label="Mobile navigation">
        <div class="mobile-drawer-top">
          <router-link class="mobile-brand" to="/home" @click="mobileMenuOpen = false">
            <img
              :src="sidebarProfile.avatarUrl || profilePortraitCutout"
              :alt="sidebarProfile.name || 'Phan Dương Quốc'"
              class="mobile-avatar"
            />
            <div class="mobile-brand-text">
              <strong>{{ sidebarProfile.name || 'Phan Dương Quốc' }}</strong>
              <span>{{ sidebarProfile.jobTitle || 'Fullstack Web Developer' }}</span>
            </div>
          </router-link>
          <q-btn
            flat
            round
            dense
            class="mobile-close-btn"
            icon="fa-solid fa-xmark"
            aria-label="Close menu"
            @click="mobileMenuOpen = false"
          />
        </div>

        <nav class="mobile-navigation" aria-label="Mobile navigation">
          <a
            v-for="item in navigation"
            :key="item.key"
            :href="item.target"
            :class="{ active: isItemActive(item) }"
            @click.prevent="handleNavClick(item)"
          >
            <q-icon :name="item.icon" size="16px" class="nav-ico" />
            <span>{{ item.label }}</span>
          </a>
        </nav>

        <!-- Social Links in Mobile/iPad Sidebar -->
        <div class="mobile-social-section">
          <span class="mobile-social-label">{{ locale === 'vi' ? 'Kết nối' : 'Follow me' }}</span>
          <div class="mobile-social-row">
            <a
              v-if="sidebarProfile.githubUrl"
              :href="sidebarProfile.githubUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="mobile-social-btn"
              aria-label="GitHub"
            >
              <q-icon name="fa-brands fa-github" size="15px" />
            </a>
            <a
              v-if="sidebarProfile.linkedinUrl"
              :href="sidebarProfile.linkedinUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="mobile-social-btn"
              aria-label="LinkedIn"
            >
              <q-icon name="fa-brands fa-linkedin-in" size="14px" />
            </a>
            <a
              v-if="sidebarProfile.websiteUrl"
              :href="sidebarProfile.websiteUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="mobile-social-btn"
              aria-label="Website"
            >
              <q-icon name="fa-solid fa-globe" size="14px" />
            </a>
            <a
              v-if="sidebarProfile.email"
              :href="`mailto:${sidebarProfile.email}`"
              class="mobile-social-btn"
              aria-label="Email"
            >
              <q-icon name="fa-regular fa-envelope" size="14px" />
            </a>
          </div>
        </div>

        <div class="mobile-drawer-footer">
          <div class="drawer-setting">
            <span>{{ locale === 'vi' ? 'Ngôn ngữ' : 'Language' }}</span>
            <q-btn-toggle
              v-model="locale"
              unelevated
              no-caps
              dense
              class="drawer-lang-toggle"
              :options="[{ label: 'VI', value: 'vi' }, { label: 'EN', value: 'en' }]"
              @update:model-value="setLocale"
            />
          </div>

          <div class="drawer-setting">
            <span>{{ isDark ? text.darkMode : text.lightMode }}</span>
            <button
              type="button"
              class="theme-pill-switch drawer-theme-switch"
              :class="{ 'is-dark': isDark }"
              :aria-label="isDark ? text.lightMode : text.darkMode"
              @click="toggleTheme"
            >
              <q-icon name="fa-regular fa-sun" size="12px" class="switch-ico sun-ico" />
              <span class="switch-thumb"></span>
              <q-icon name="fa-regular fa-moon" size="12px" class="switch-ico moon-ico" />
            </button>
          </div>

          <a class="drawer-resume" href="#contact" @click.prevent="scrollToContact">
            <q-icon name="fa-regular fa-envelope" size="14px" />
            <span>{{ text.sayHello }}</span>
          </a>

          <p class="drawer-copyright">© {{ currentYear }} {{ sidebarProfile.name || 'Phan Dương Quốc' }}</p>
        </div>
      </div>
    </q-dialog>
  </header>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import profilePortraitCutout from '@/assets/portfolio/profile-portrait-cutout-clean.png';
import { usePortfolioLocale } from '@/composables/usePortfolioLocale';
import { usePublicProfile } from '@/composables/usePublicProfile';

const { locale, setLocale, text } = usePortfolioLocale();
const { sidebarProfile } = usePublicProfile();
const route = useRoute();
const router = useRouter();

interface NavItem {
  key: string;
  label: string;
  target: string;
  icon: string;
}

const navigation = computed<NavItem[]>(() => [
  { key: 'home', label: text.value.home, target: '/home', icon: 'fa-solid fa-house' },
  { key: 'about', label: text.value.about, target: '/about', icon: 'fa-regular fa-user' },
  { key: 'topics', label: text.value.topics, target: '/topics', icon: 'fa-regular fa-folder-open' },
  { key: 'contact', label: text.value.contact, target: '/contact', icon: 'fa-regular fa-envelope' }
]);

const isDark = ref(false);
const mobileMenuOpen = ref(false);
const currentYear = new Date().getFullYear();

const isItemActive = (item: NavItem) => {
  if (item.key === 'home') return route.path === '/home' || route.path === '/';
  if (item.key === 'about') return route.path === '/about';
  if (item.key === 'topics') return route.path.startsWith('/topics') || route.path.startsWith('/posts');
  if (item.key === 'contact') return route.path === '/contact';
  return false;
};

const handleNavClick = async (item: NavItem) => {
  mobileMenuOpen.value = false;
  if (route.path !== item.target) {
    await router.push({ path: item.target, query: route.query });
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const scrollToContact = async () => {
  mobileMenuOpen.value = false;
  if (route.path !== '/contact') {
    await router.push({ path: '/contact', query: route.query });
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const applyTheme = () => {
  document.body.classList.toggle('portfolio-light', !isDark.value);
  localStorage.setItem('portfolio-theme', isDark.value ? 'dark' : 'light');
};

const toggleTheme = () => {
  isDark.value = !isDark.value;
  applyTheme();
};

const closeMobileMenuOnDesktop = () => {
  if (window.innerWidth > 1024) {
    mobileMenuOpen.value = false;
  }
};

onMounted(() => {
  // Default to warm Light mode matching the botanical editorial aesthetic unless user chose dark
  isDark.value = localStorage.getItem('portfolio-theme') === 'dark';
  applyTheme();
  window.addEventListener('resize', closeMobileMenuOnDesktop, { passive: true });
  closeMobileMenuOnDesktop();
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', closeMobileMenuOnDesktop);
});
</script>

<style scoped lang="scss">
.portfolio-header {
  background: transparent;
  position: sticky;
  top: 0;
  z-index: 200;
  transition: background-color 0.2s ease, border-color 0.2s ease;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--glass-header-bg);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    opacity: 0.78;
    z-index: -1;
    border-bottom: 1px solid var(--glass-header-border);
  }
}

.portfolio-toolbar {
  width: 100%;
  min-height: 68px;
  padding: 0 clamp(22px, 3.6vw, 52px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.brand {
  text-decoration: none;
  display: inline-flex;
  align-items: baseline;
  gap: 7px;
  white-space: nowrap;
}

.brand-monogram {
  font-family: var(--font-serif);
  font-size: 1.38rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text-primary);
  line-height: 1;
}

.brand-subtitle {
  font-family: var(--font-body);
  font-size: 0.94rem;
  font-weight: 500;
  color: var(--accent-sage);
  letter-spacing: 0.01em;
  line-height: 1;
}

/* Centered Horizontal Nav */
.desktop-nav {
  display: flex;
  align-items: center;
  gap: 28px;
}

.desktop-nav a {
  font-family: var(--font-body);
  color: var(--text-secondary);
  font-size: 0.9rem;
  font-weight: 500;
  text-decoration: none;
  padding: 20px 2px;
  position: relative;
  transition: color 0.18s ease;

  &:hover {
    color: var(--text-primary);
  }

  &.active {
    color: var(--text-primary);
    font-weight: 600;

    &::after {
      content: '';
      position: absolute;
      bottom: 14px;
      left: 0;
      right: 0;
      height: 2px;
      background: var(--accent-primary);
      border-radius: 2px;
    }
  }
}

/* Right Controls */
.toolbar-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.language-toggle,
.drawer-lang-toggle {
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-pill);
  background: var(--bg-surface);
  padding: 2px;
  font-family: var(--font-body);
  font-size: 0.74rem;

  :deep(.q-btn) {
    min-height: 24px;
    padding: 0 10px;
    border-radius: var(--radius-pill) !important;
    background: transparent !important;
    color: var(--text-secondary) !important;
    font-weight: 600;
  }

  :deep(.q-btn--active),
  :deep(.bg-primary) {
    background: var(--accent-primary) !important;
    color: var(--accent-on-primary) !important;
  }
}

.theme-pill-switch {
  position: relative;
  width: 54px;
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
  transition: background-color 0.2s ease, border-color 0.2s ease;

  &:hover {
    border-color: var(--accent-sage);
  }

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
    transform: translateX(26px);
  }
}

.mobile-menu-button {
  display: none;
  color: var(--text-primary);
}

/* Mobile & iPad Drawer */
.mobile-drawer {
  pointer-events: all;
  background: var(--bg-surface);
  border-right: 1px solid var(--border-hairline);
  border-radius: 0 !important;
  color: var(--text-primary);
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 100dvh;
  max-height: 100dvh;
  overflow-y: auto;
  padding: 22px 18px 20px;
  width: min(84vw, 320px);
  box-shadow: var(--shadow-card-hover);
}

.mobile-close-btn {
  color: var(--text-secondary);
}

.mobile-drawer-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--border-hairline);
}

.mobile-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  min-width: 0;
}

.mobile-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  object-position: center top;
  background: var(--accent-primary-container);
  border: 2px solid var(--bg-canvas);
  box-shadow: 0 0 0 1px var(--border-hairline);
  flex-shrink: 0;
}

.mobile-brand-text {
  display: flex;
  flex-direction: column;
  min-width: 0;

  strong {
    font-family: var(--font-serif);
    font-size: 1rem;
    font-weight: 600;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  span {
    font-size: 0.76rem;
    color: var(--text-muted);
    margin-top: 1px;
  }
}

.mobile-navigation {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 16px;

  a {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 11px 14px;
    border-radius: 12px;
    font-size: 0.92rem;
    font-weight: 500;
    color: var(--text-secondary);
    text-decoration: none;
    transition: background-color 0.18s ease, color 0.18s ease;

    .nav-ico {
      color: var(--text-muted);
    }

    &:hover,
    &.active {
      background: var(--accent-primary-container);
      color: var(--text-primary);
      font-weight: 600;

      .nav-ico {
        color: var(--accent-sage);
      }
    }
  }
}

.mobile-social-section {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--border-hairline);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mobile-social-label {
  font-size: 0.76rem;
  font-weight: 500;
  color: var(--text-muted);
}

.mobile-social-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mobile-social-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--bg-surface-high);
  border: 1px solid var(--border-hairline);
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  transition: background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease;

  &:hover {
    background: var(--accent-primary);
    border-color: var(--accent-primary);
    color: var(--accent-on-primary);
  }
}

.mobile-drawer-footer {
  margin-top: auto;
  border-top: 1px solid var(--border-hairline);
  padding-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.drawer-setting {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.85rem;
  color: var(--text-primary);
}

.drawer-resume {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: var(--accent-primary);
  color: var(--accent-on-primary);
  border-radius: var(--radius-pill);
  padding: 11px 18px;
  font-size: 0.88rem;
  font-weight: 600;
  text-decoration: none;
  margin-top: 4px;
  transition: background-color 0.18s ease;

  &:hover {
    background: var(--accent-primary-hover);
  }
}

.drawer-copyright {
  margin: 4px 0 0;
  text-align: center;
  font-size: 0.72rem;
  color: var(--text-muted);
}

@media (max-width: 1024px) {
  .portfolio-toolbar {
    padding: 0 22px;
  }

  .desktop-nav {
    display: none;
  }

  .mobile-menu-button {
    display: inline-flex;
  }
}

@media (max-width: 600px) {
  .portfolio-toolbar {
    padding: 0 16px;
    min-height: 60px;
  }

  .toolbar-controls .language-toggle,
  .toolbar-controls .theme-pill-switch {
    display: none;
  }
}
</style>
