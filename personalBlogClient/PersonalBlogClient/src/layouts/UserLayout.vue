<template>
  <q-layout view="lHh Lpr lFf" class="portfolio-layout">
    <div class="portfolio-shell">
      <!-- Desktop Left Profile Sidebar (Structure inspired by reference, exact project routes only) -->
      <aside class="portfolio-sidebar" aria-label="Author navigation">
        <div class="sidebar-inner">
          <!-- Profile Identity -->
          <router-link to="/home" class="sidebar-profile">
            <div class="sidebar-avatar-ring">
              <img
                :src="sidebarProfile.avatarUrl || profilePortraitCutout"
                :alt="sidebarProfile.name || 'Phan Dương Quốc'"
                class="sidebar-avatar-img"
              />
            </div>
            <strong class="sidebar-name">{{ sidebarProfile.name || 'Phan Dương Quốc' }}</strong>
            <span class="sidebar-role">{{ sidebarProfile.jobTitle || sidebarProfile.role || 'Fullstack Web Developer' }}</span>
          </router-link>

          <!-- Primary Navigation (Exact existing project routes only) -->
          <nav class="sidebar-nav" aria-label="Main navigation">
            <router-link
              v-for="item in navigation"
              :key="item.key"
              :to="{ path: item.path, query: route.query }"
              class="sidebar-nav-item"
              :class="{ active: isItemActive(item.key) }"
            >
              <q-icon :name="item.icon" size="15px" class="sidebar-nav-icon" />
              <span>{{ item.label }}</span>
            </router-link>
          </nav>

          <!-- Social Links (From real profile data) -->
          <div class="sidebar-social">
            <span class="sidebar-social-label">{{ locale === 'vi' ? 'Kết nối' : 'Follow me' }}</span>
            <div class="sidebar-social-row">
              <a
                v-if="sidebarProfile.githubUrl"
                :href="sidebarProfile.githubUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="sidebar-social-btn"
                aria-label="GitHub"
              >
                <q-icon name="fa-brands fa-github" size="15px" />
              </a>
              <a
                v-if="sidebarProfile.linkedinUrl"
                :href="sidebarProfile.linkedinUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="sidebar-social-btn"
                aria-label="LinkedIn"
              >
                <q-icon name="fa-brands fa-linkedin-in" size="14px" />
              </a>
              <a
                v-if="sidebarProfile.websiteUrl"
                :href="sidebarProfile.websiteUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="sidebar-social-btn"
                aria-label="Website"
              >
                <q-icon name="fa-solid fa-globe" size="14px" />
              </a>
              <a
                v-if="sidebarProfile.email"
                :href="`mailto:${sidebarProfile.email}`"
                class="sidebar-social-btn"
                aria-label="Email"
              >
                <q-icon name="fa-regular fa-envelope" size="14px" />
              </a>
            </div>
          </div>

          <!-- Subtle botanical leaf flourish + Copyright -->
          <div class="sidebar-footer">
            <svg class="sidebar-botanical" viewBox="0 0 180 96" fill="none" aria-hidden="true">
              <path d="M18 94 C 34 62, 62 34, 118 14" stroke="currentColor" stroke-width="1.2" opacity="0.35" />
              <path d="M48 64 C 36 52, 34 38, 44 30 C 54 38, 56 50, 48 64 Z" fill="currentColor" opacity="0.14" />
              <path d="M74 44 C 86 30, 102 28, 110 38 C 98 46, 86 48, 74 44 Z" fill="currentColor" opacity="0.16" />
              <path d="M90 30 C 82 18, 86 8, 98 6 C 102 16, 98 26, 90 30 Z" fill="currentColor" opacity="0.12" />
              <circle cx="128" cy="14" r="3" fill="currentColor" opacity="0.22" />
            </svg>
            <p class="sidebar-copy">© {{ currentYear }} {{ sidebarProfile.name || 'Phan Dương Quốc' }}</p>
          </div>
        </div>
      </aside>

      <!-- Main Column: Top Bar + Page Content -->
      <div class="portfolio-main-column">
        <portfolio-header />

        <q-page-container class="portfolio-page-container">
          <router-view />
        </q-page-container>
      </div>
    </div>

    <!-- Global Floating AI Chat Widget -->
    <FloatingAiChatWidget />
  </q-layout>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import PortfolioHeader from '@/components/portfolio/PortfolioHeader.vue';
import FloatingAiChatWidget from '@/components/user/chat/FloatingAiChatWidget.vue';
import profilePortraitCutout from '@/assets/portfolio/profile-portrait-cutout-clean.png';
import { usePortfolioLocale } from '@/composables/usePortfolioLocale';
import { usePublicProfile } from '@/composables/usePublicProfile';

const route = useRoute();
const { locale, text } = usePortfolioLocale();
const { sidebarProfile, ensureProfileLoaded } = usePublicProfile();
const currentYear = new Date().getFullYear();

const navigation = computed(() => [
  { key: 'home', label: text.value.home, path: '/home', icon: 'fa-solid fa-house' },
  { key: 'about', label: text.value.about, path: '/about', icon: 'fa-regular fa-user' },
  { key: 'topics', label: text.value.topics, path: '/topics', icon: 'fa-regular fa-folder-open' },
  { key: 'contact', label: text.value.contact, path: '/contact', icon: 'fa-regular fa-envelope' }
]);

const isItemActive = (key: string) => {
  if (key === 'home') return route.path === '/home' || route.path === '/';
  if (key === 'about') return route.path === '/about';
  if (key === 'topics') return route.path.startsWith('/topics') || route.path.startsWith('/posts');
  if (key === 'contact') return route.path === '/contact';
  return false;
};

if (typeof document !== 'undefined') {
  document.body.classList.add('portfolio-user-surface');
  const savedTheme = localStorage.getItem('portfolio-theme');
  document.body.classList.toggle('portfolio-light', savedTheme !== 'dark');
}

onMounted(() => {
  document.body.classList.add('portfolio-user-surface');
  const username = typeof route.query.username === 'string' ? route.query.username : undefined;
  void ensureProfileLoaded(username);
});

onBeforeUnmount(() => {
  document.body.classList.remove('portfolio-user-surface');
});
</script>

<style scoped lang="scss">
.portfolio-layout {
  background: var(--bg-canvas);
  min-height: 100vh;
}

.portfolio-shell {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  min-height: 100vh;
  width: 100%;
}

/* Desktop Left Profile Sidebar */
.portfolio-sidebar {
  padding: 14px 0 14px 14px;
  z-index: 20;
}

.sidebar-inner {
  position: sticky;
  top: 14px;
  height: calc(100vh - 28px);
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 22px;
  padding: 28px 16px 18px;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-card);
  overflow: hidden;
}

.sidebar-profile {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  text-decoration: none;
  padding-bottom: 20px;
  margin-bottom: 14px;
  border-bottom: 1px solid var(--border-hairline);
}

.sidebar-avatar-ring {
  width: 92px;
  height: 92px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--accent-primary-container);
  border: 3px solid var(--bg-canvas);
  box-shadow: 0 0 0 1px var(--border-hairline);
  margin-bottom: 12px;
}

.sidebar-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  display: block;
}

.sidebar-name {
  font-family: var(--font-serif);
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.3;
}

.sidebar-role {
  font-family: var(--font-body);
  font-size: 0.78rem;
  color: var(--text-muted);
  margin-top: 3px;
}

/* Vertical Navigation */
.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sidebar-nav-item {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 10px 14px;
  border-radius: 12px;
  font-family: var(--font-body);
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--text-secondary);
  text-decoration: none;
  transition: background-color 0.18s ease, color 0.18s ease;

  .sidebar-nav-icon {
    color: var(--text-muted);
    flex-shrink: 0;
    transition: color 0.18s ease;
  }

  &:hover {
    background: var(--bg-surface-high);
    color: var(--text-primary);
  }

  &.active {
    background: var(--accent-primary-container);
    color: var(--text-primary);
    font-weight: 600;

    .sidebar-nav-icon {
      color: var(--accent-sage);
    }
  }
}

/* Social Section */
.sidebar-social {
  margin-top: 22px;
  padding-top: 16px;
  border-top: 1px solid var(--border-hairline);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.sidebar-social-label {
  font-size: 0.76rem;
  font-weight: 500;
  color: var(--text-muted);
}

.sidebar-social-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.sidebar-social-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--bg-surface-high);
  border: 1px solid var(--border-hairline);
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease;

  &:hover {
    background: var(--accent-primary);
    border-color: var(--accent-primary);
    color: var(--accent-on-primary);
  }
}

/* Sidebar Footer */
.sidebar-footer {
  margin-top: auto;
  position: relative;
  padding-top: 12px;
  text-align: center;
}

.sidebar-botanical {
  width: 100%;
  height: 68px;
  color: var(--accent-sage);
  display: block;
  margin-bottom: 4px;
  pointer-events: none;
}

.sidebar-copy {
  font-size: 0.72rem;
  color: var(--text-muted);
  margin: 0;
}

/* Main Column */
.portfolio-main-column {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.portfolio-page-container {
  padding-top: 0 !important;
  flex: 1;
}

@media (max-width: 1024px) {
  .portfolio-shell {
    grid-template-columns: 1fr;
  }

  .portfolio-sidebar {
    display: none;
  }
}
</style>
