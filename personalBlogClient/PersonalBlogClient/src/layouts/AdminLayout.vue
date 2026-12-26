<template>
  <q-layout view="lHh Lpr lFf" class="admin-layout">
    <!-- Admin Header -->
    <q-header class="admin-header">
      <q-toolbar class="admin-toolbar">
        <q-btn
          flat
          dense
          round
          icon="fa-solid fa-bars"
          aria-label="Toggle Sidebar"
          @click="leftDrawerOpen = !leftDrawerOpen"
          class="drawer-toggle-btn"
        />

        <!-- Show Brand in Header when drawer is closed on desktop + Global Pill Search -->
        <div class="header-left-section">
          <router-link v-if="!leftDrawerOpen" to="/admin" class="brand gt-sm q-mr-md">
            <span class="brand-monogram">PQ</span>
            <span class="brand-suffix">Admin</span>
          </router-link>

          <button
            type="button"
            class="header-search-pill"
            aria-label="Tìm nhanh quản trị"
            @click="openQuickSearch"
          >
            <q-icon name="fa-solid fa-magnifying-glass" size="13px" class="search-ico" />
            <span class="search-placeholder">Tìm nhanh trang quản trị...</span>
            <kbd class="search-kbd gt-xs">Ctrl + K</kbd>
          </button>

          <div class="page-breadcrumb gt-md q-ml-md">
            <span class="breadcrumb-title">{{ currentRouteTitle }}</span>
          </div>
        </div>

        <q-space />

        <!-- Quick actions & User menu -->
        <div class="header-actions">
          <!-- Theme Switcher Button -->
          <q-btn
            flat
            round
            dense
            class="theme-toggle-btn"
            :icon="isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon'"
            :title="isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'"
            :aria-label="isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'"
            @click="toggleTheme"
          />

          <!-- Notification Bell Dropdown Button -->
          <div class="notification-bell-wrap">
            <q-btn
              flat
              round
              dense
              class="notification-bell-btn"
              :class="{ 'has-unread': unreadContactsCount > 0, 'bell-ringing': isBellRinging }"
              aria-label="Thông báo hệ thống"
            >
              <q-icon name="fa-solid fa-bell" size="15px" class="bell-icon" />
              <span v-if="unreadContactsCount > 0" class="bell-badge">
                {{ unreadContactsCount > 99 ? '99+' : unreadContactsCount }}
              </span>

              <!-- Notification Dropdown Menu -->
              <q-menu
                anchor="bottom right"
                self="top right"
                class="notification-dropdown-menu"
                :offset="[0, 10]"
                @show="handleNotificationMenuOpen"
              >
                <div class="notif-menu-header">
                  <div class="notif-header-left">
                    <div class="notif-header-title">
                      <q-icon name="fa-solid fa-bell" size="13px" class="text-primary q-mr-xs" />
                      Thông báo
                    </div>
                    <span v-if="unreadContactsCount > 0" class="notif-count-pill">
                      {{ unreadContactsCount }} mới
                    </span>
                  </div>
                  <button
                    type="button"
                    class="btn-notif-refresh"
                    title="Làm mới thông báo"
                    @click.stop="fetchRecentNotifications"
                  >
                    <q-icon name="fa-solid fa-rotate-right" size="11px" :class="{ 'fa-spin': loadingNotifications }" />
                  </button>
                </div>

                <q-separator class="notif-menu-sep" />

                <!-- Menu Body -->
                <div class="notif-menu-body">
                  <!-- Loading -->
                  <div v-if="loadingNotifications" class="notif-loading">
                    <q-spinner-dots size="24px" color="primary" />
                    <span>Đang tải thông báo...</span>
                  </div>

                  <!-- Empty State -->
                  <div v-else-if="recentNotifications.length === 0" class="notif-empty">
                    <div class="notif-empty-icon">
                      <q-icon name="fa-regular fa-bell-slash" size="26px" />
                    </div>
                    <div class="notif-empty-title">Không có thông báo mới</div>
                    <div class="notif-empty-sub">Hộp thư liên hệ của bạn đang trống</div>
                  </div>

                  <!-- List of recent items -->
                  <div v-else class="notif-items-list">
                    <div
                      v-for="item in recentNotifications"
                      :key="item.id"
                      class="notif-item-card"
                      :class="{ 'item-is-unread': item.status === 'Unread' }"
                      @click="openNotificationItem(item)"
                      v-close-popup
                    >
                      <div class="notif-avatar" :style="{ background: getAvatarColor(item.name) }">
                        {{ getInitials(item.name) }}
                      </div>

                      <div class="notif-content-box">
                        <div class="notif-sender-row">
                          <span class="notif-sender-name">{{ item.name }}</span>
                          <span class="notif-time">{{ formatTimeAgo(item.createdAt) }}</span>
                        </div>
                        <div class="notif-subject-line">{{ item.subject || 'Tin nhắn liên hệ mới' }}</div>
                        <div class="notif-preview-snippet">{{ item.message }}</div>
                      </div>

                      <div v-if="item.status === 'Unread'" class="notif-unread-dot-col">
                        <span class="notif-unread-dot"></span>
                      </div>
                    </div>
                  </div>
                </div>

                <q-separator class="notif-menu-sep" />

                <!-- Menu Footer -->
                <div class="notif-menu-footer">
                  <router-link to="/admin/contacts" class="notif-footer-link" v-close-popup>
                    <span>Xem tất cả hộp thư</span>
                    <q-icon name="fa-solid fa-arrow-right" size="11px" />
                  </router-link>
                </div>
              </q-menu>
            </q-btn>
          </div>

          <!-- View Public Website Button -->
          <router-link to="/" class="view-site-link">
            <q-icon name="fa-solid fa-arrow-up-right-from-square" size="13px" />
            <span class="gt-xs">Xem Blog</span>
          </router-link>

          <q-separator vertical class="header-sep" />

          <!-- User Profile Dropdown -->
          <div class="user-chip-menu">
            <q-btn flat no-caps class="user-btn">
              <q-avatar size="34px" class="user-avatar">
                <img v-if="authStore.userAvatar" :src="authStore.userAvatar" alt="Avatar" />
                <span v-else class="avatar-fallback">{{ userInitials }}</span>
              </q-avatar>
              <div class="user-meta gt-sm">
                <span class="user-name">{{ authStore.userDisplayName }}</span>
                <span class="user-role">{{ authStore.userRole }}</span>
              </div>
              <q-icon name="fa-solid fa-chevron-down" size="10px" class="gt-xs text-grey-7" />

              <!-- User Menu Dropdown -->
              <q-menu anchor="bottom right" self="top right" class="user-dropdown-menu">
                <div class="dropdown-header">
                  <div class="user-full-name">{{ authStore.userDisplayName }}</div>
                  <div class="user-full-email">{{ authStore.user?.email || 'admin@pdq.dev' }}</div>
                </div>
                <q-separator class="q-my-xs" />
                <q-list dense class="dropdown-list">
                  <q-item clickable v-close-popup to="/admin/profile" class="dropdown-item">
                    <q-item-section avatar class="item-avatar">
                      <q-icon name="fa-solid fa-user-pen" size="14px" />
                    </q-item-section>
                    <q-item-section class="item-label">Hồ sơ tác giả</q-item-section>
                  </q-item>
                  <q-item clickable v-close-popup to="/admin/security" class="dropdown-item">
                    <q-item-section avatar class="item-avatar">
                      <q-icon name="fa-solid fa-key" size="14px" />
                    </q-item-section>
                    <q-item-section class="item-label">Đổi mật khẩu & Bảo mật</q-item-section>
                  </q-item>
                  <q-item clickable v-close-popup to="/" class="dropdown-item">
                    <q-item-section avatar class="item-avatar">
                      <q-icon name="fa-solid fa-globe" size="14px" />
                    </q-item-section>
                    <q-item-section class="item-label">Về trang chủ Blog</q-item-section>
                  </q-item>
                  <q-separator class="q-my-xs" />
                  <q-item clickable v-close-popup @click="handleLogout" class="dropdown-item logout-item">
                    <q-item-section avatar class="item-avatar">
                      <q-icon name="fa-solid fa-right-from-bracket" size="14px" />
                    </q-item-section>
                    <q-item-section class="item-label">Đăng xuất</q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
            </q-btn>
          </div>
        </div>
      </q-toolbar>
    </q-header>

    <!-- Admin Drawer / Sidebar -->
    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      :width="265"
      class="admin-drawer"
    >
      <div class="drawer-shell">
        <!-- Sidebar Brand Header (Matches mockup stacked PQ + Portfolio Admin) -->
        <div class="drawer-header">
          <router-link to="/admin" class="drawer-brand-stack">
            <span class="drawer-monogram">PQ</span>
            <strong class="drawer-brand-title">Portfolio Admin</strong>
            <span class="drawer-brand-sub">Quản trị Blog & Portfolio</span>
          </router-link>
        </div>

        <!-- Sidebar Navigation Menu with all Management categories -->
        <div class="drawer-scroll-body">
          <q-list class="drawer-menu">
          <!-- SECTION: OVERVIEW -->
          <q-item-label header class="menu-header">TỔNG QUAN</q-item-label>
          <q-item clickable to="/admin" exact active-class="nav-item-active" class="nav-item">
            <q-item-section avatar class="nav-avatar">
              <div class="sidebar-icon-box icon-pink">
                <q-icon name="fa-solid fa-table-columns" size="13px" />
              </div>
            </q-item-section>
            <q-item-section class="nav-title">Bảng điều khiển</q-item-section>
          </q-item>

          <q-item clickable to="/admin/analytics" active-class="nav-item-active" class="nav-item">
            <q-item-section avatar class="nav-avatar">
              <div class="sidebar-icon-box icon-cyan">
                <q-icon name="fa-solid fa-chart-line" size="13px" />
              </div>
            </q-item-section>
            <q-item-section class="nav-title">Thống kê & Báo cáo</q-item-section>
          </q-item>

          <!-- SECTION: CONTENT MANAGEMENT -->
          <q-item-label header class="menu-header q-mt-md">QUẢN LÝ NỘI DUNG</q-item-label>
          <q-item clickable to="/admin/posts" active-class="nav-item-active" class="nav-item">
            <q-item-section avatar class="nav-avatar">
              <div class="sidebar-icon-box icon-rose">
                <q-icon name="fa-solid fa-newspaper" size="13px" />
              </div>
            </q-item-section>
            <q-item-section class="nav-title">Quản lý Bài viết</q-item-section>
          </q-item>

          <q-item clickable to="/admin/categories" active-class="nav-item-active" class="nav-item">
            <q-item-section avatar class="nav-avatar">
              <div class="sidebar-icon-box icon-indigo">
                <q-icon name="fa-solid fa-layer-group" size="13px" />
              </div>
            </q-item-section>
            <q-item-section class="nav-title">Chủ đề & Danh mục</q-item-section>
          </q-item>

          <q-item clickable to="/admin/tags" active-class="nav-item-active" class="nav-item">
            <q-item-section avatar class="nav-avatar">
              <div class="sidebar-icon-box icon-amber">
                <q-icon name="fa-solid fa-tags" size="13px" />
              </div>
            </q-item-section>
            <q-item-section class="nav-title">Thẻ bài viết (Tags)</q-item-section>
          </q-item>

          <q-item clickable to="/admin/comments" active-class="nav-item-active" class="nav-item">
            <q-item-section avatar class="nav-avatar">
              <div class="sidebar-icon-box icon-teal">
                <q-icon name="fa-solid fa-comments" size="13px" />
              </div>
            </q-item-section>
            <q-item-section class="nav-title">Bình luận độc giả</q-item-section>
          </q-item>

          <q-item clickable to="/admin/contacts" active-class="nav-item-active" class="nav-item">
            <q-item-section avatar class="nav-avatar">
              <div class="sidebar-icon-box icon-rose">
                <q-icon name="fa-solid fa-inbox" size="13px" />
              </div>
            </q-item-section>
            <q-item-section class="nav-title">Hộp thư liên hệ</q-item-section>
            <q-item-section v-if="unreadContactsCount > 0" side>
              <q-badge color="primary" rounded :label="unreadContactsCount" class="q-ml-auto" />
            </q-item-section>
          </q-item>

          <!-- SECTION: AUTHOR & PROFILE -->
          <q-item-label header class="menu-header q-mt-md">HỒ SƠ & TÁC GIẢ</q-item-label>
          <q-item clickable to="/admin/profile" active-class="nav-item-active" class="nav-item">
            <q-item-section avatar class="nav-avatar">
              <div class="sidebar-icon-box icon-purple">
                <q-icon name="fa-solid fa-user-pen" size="13px" />
              </div>
            </q-item-section>
            <q-item-section class="nav-title">Thông tin tác giả</q-item-section>
          </q-item>

          <q-item clickable to="/admin/skills" active-class="nav-item-active" class="nav-item">
            <q-item-section avatar class="nav-avatar">
              <div class="sidebar-icon-box icon-violet">
                <q-icon name="fa-solid fa-graduation-cap" size="13px" />
              </div>
            </q-item-section>
            <q-item-section class="nav-title">Kỹ năng & Học vấn</q-item-section>
          </q-item>

          <!-- SECTION: SYSTEM & SECURITY -->
          <q-item-label header class="menu-header q-mt-md">HỆ THỐNG & BẢO MẬT</q-item-label>
          <q-item clickable to="/admin/security" active-class="nav-item-active" class="nav-item">
            <q-item-section avatar class="nav-avatar">
              <div class="sidebar-icon-box icon-emerald">
                <q-icon name="fa-solid fa-shield-halved" size="13px" />
              </div>
            </q-item-section>
            <q-item-section class="nav-title">Bảo mật & Tài khoản</q-item-section>
          </q-item>

          <q-item clickable to="/admin/settings" active-class="nav-item-active" class="nav-item">
            <q-item-section avatar class="nav-avatar">
              <div class="sidebar-icon-box icon-slate">
                <q-icon name="fa-solid fa-sliders" size="13px" />
              </div>
            </q-item-section>
            <q-item-section class="nav-title">Cài đặt hệ thống</q-item-section>
          </q-item>

          <q-separator class="drawer-sep q-my-sm" />

          <!-- QUICK ACCESS -->
          <q-item-label header class="menu-header">TRUY CẬP NHANH</q-item-label>
          <q-item clickable to="/" class="nav-item">
            <q-item-section avatar class="nav-avatar">
              <div class="sidebar-icon-box">
                <q-icon name="fa-solid fa-arrow-up-right-from-square" size="12px" />
              </div>
            </q-item-section>
            <q-item-section class="nav-title">Xem Website</q-item-section>
          </q-item>

          <!-- LOGOUT -->
          <q-item clickable @click="handleLogout" class="nav-item logout-nav-item">
            <q-item-section avatar class="nav-avatar">
              <div class="sidebar-icon-box icon-red">
                <q-icon name="fa-solid fa-right-from-bracket" size="13px" color="negative" />
              </div>
            </q-item-section>
            <q-item-section class="nav-title text-negative">Đăng xuất</q-item-section>
          </q-item>
          </q-list>
        </div>

        <!-- Bottom Floating Admin Profile Card & Botanical Accent (Matches mockup) -->
        <div class="drawer-bottom-profile">
          <svg class="drawer-botanical-bg" viewBox="0 0 220 90" fill="none" aria-hidden="true">
            <path d="M18 88 C 52 54, 96 32, 174 14" stroke="currentColor" stroke-width="1.3" opacity="0.28" />
            <path d="M64 58 C 52 44, 54 28, 66 22 C 76 34, 76 46, 64 58 Z" fill="currentColor" opacity="0.14" />
            <path d="M104 40 C 118 28, 134 28, 142 38 C 128 46, 116 46, 104 40 Z" fill="currentColor" opacity="0.16" />
          </svg>
          <router-link to="/admin/profile" class="sidebar-admin-card">
            <q-avatar size="38px" class="sidebar-admin-avatar">
              <img v-if="authStore.userAvatar" :src="authStore.userAvatar" alt="Avatar" />
              <span v-else>{{ userInitials }}</span>
            </q-avatar>
            <div class="sidebar-admin-info">
              <strong>{{ authStore.userDisplayName }}</strong>
              <span>{{ authStore.userRole }}</span>
            </div>
          </router-link>
          <div class="drawer-copy">© {{ currentYear }} Portfolio Admin</div>
        </div>
      </div>
    </q-drawer>

    <!-- Quick Navigation Command Modal (Ctrl + K) -->
    <q-dialog v-model="quickSearchOpen" position="top">
      <div class="quick-search-dialog">
        <div class="qs-input-row">
          <q-icon name="fa-solid fa-magnifying-glass" size="15px" class="qs-ico" />
          <input
            ref="quickSearchInputRef"
            v-model="quickSearchQuery"
            type="text"
            class="qs-input"
            placeholder="Nhập tên trang quản trị (VD: Bài viết, Thống kê, Cài đặt...)"
            @keydown.enter="jumpToFirstMatch"
          />
          <button type="button" class="qs-esc" @click="quickSearchOpen = false">ESC</button>
        </div>
        <div class="qs-list">
          <button
            v-for="item in filteredQuickRoutes"
            :key="item.path"
            type="button"
            class="qs-item"
            @click="goQuickRoute(item.path)"
          >
            <q-icon :name="item.icon" size="14px" class="qs-item-ico" />
            <span>{{ item.label }}</span>
            <span class="qs-item-path">{{ item.path }}</span>
          </button>
          <div v-if="filteredQuickRoutes.length === 0" class="qs-empty">
            Không tìm thấy trang quản trị phù hợp.
          </div>
        </div>
      </div>
    </q-dialog>

    <!-- Page Content Container -->
    <q-page-container class="admin-container">
      <router-view />
    </q-page-container>

    <!-- Global Floating Admin AI Copilot Chat Widget -->
    <FloatingAdminAiChatWidget />
  </q-layout>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/auth.store'
import { adminContactService } from '@/services/admin-contact.service'
import { signalRService } from '@/services/signalr.service'
import FloatingAdminAiChatWidget from '@/components/admin/chat/FloatingAdminAiChatWidget.vue'

import type { ContactMessage } from '@/types/admin-contact'
import { formatTimeAgo } from '@/utils/date'

const $q = useQuasar()
const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const leftDrawerOpen = ref(true)
const unreadContactsCount = ref(0)
const recentNotifications = ref<ContactMessage[]>([])
const loadingNotifications = ref(false)
const isBellRinging = ref(false)
const currentYear = new Date().getFullYear()

const quickSearchOpen = ref(false)
const quickSearchQuery = ref('')
const quickSearchInputRef = ref<HTMLInputElement | null>(null)

const quickRoutes = [
  { label: 'Bảng điều khiển', path: '/admin', icon: 'fa-solid fa-table-columns' },
  { label: 'Thống kê & Báo cáo', path: '/admin/analytics', icon: 'fa-solid fa-chart-line' },
  { label: 'Quản lý Bài viết', path: '/admin/posts', icon: 'fa-solid fa-newspaper' },
  { label: 'Chủ đề & Danh mục', path: '/admin/categories', icon: 'fa-solid fa-layer-group' },
  { label: 'Thẻ bài viết (Tags)', path: '/admin/tags', icon: 'fa-solid fa-tags' },
  { label: 'Bình luận độc giả', path: '/admin/comments', icon: 'fa-solid fa-comments' },
  { label: 'Hộp thư liên hệ', path: '/admin/contacts', icon: 'fa-solid fa-inbox' },
  { label: 'Thông tin tác giả', path: '/admin/profile', icon: 'fa-solid fa-user-pen' },
  { label: 'Kỹ năng & Kinh nghiệm', path: '/admin/skills', icon: 'fa-solid fa-graduation-cap' },
  { label: 'Bảo mật & Tài khoản', path: '/admin/security', icon: 'fa-solid fa-shield-halved' },
  { label: 'Cài đặt hệ thống', path: '/admin/settings', icon: 'fa-solid fa-sliders' },
  { label: 'Xem Website công khai', path: '/home', icon: 'fa-solid fa-globe' }
]

const filteredQuickRoutes = computed(() => {
  const q = quickSearchQuery.value.trim().toLowerCase()
  if (!q) return quickRoutes
  return quickRoutes.filter(
    (r) => r.label.toLowerCase().includes(q) || r.path.toLowerCase().includes(q)
  )
})

function openQuickSearch() {
  quickSearchQuery.value = ''
  quickSearchOpen.value = true
  nextTick(() => {
    quickSearchInputRef.value?.focus()
  })
}

async function goQuickRoute(path: string) {
  quickSearchOpen.value = false
  await router.push(path)
}

function jumpToFirstMatch() {
  const first = filteredQuickRoutes.value[0]
  if (first) void goQuickRoute(first.path)
}

function handleGlobalShortcut(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    openQuickSearch()
  }
}

const userInitials = computed(() => {
  const name = authStore.userDisplayName || 'Admin'
  return name.charAt(0).toUpperCase()
})

const currentRouteTitle = computed(() => {
  const path = route.path
  if (path === '/admin') return 'Bảng điều khiển Quản trị'
  if (path.includes('/analytics')) return 'Thống kê & Báo cáo'
  if (path.includes('/posts')) return 'Quản lý Bài viết'
  if (path.includes('/categories')) return 'Chủ đề & Danh mục'
  if (path.includes('/tags')) return 'Quản lý Thẻ (Tags)'
  if (path.includes('/comments')) return 'Quản lý Bình luận'
  if (path.includes('/contacts')) return 'Hộp thư liên hệ'
  if (path.includes('/profile')) return 'Hồ sơ tác giả'
  if (path.includes('/skills')) return 'Kỹ năng & Học vấn'
  if (path.includes('/security')) return 'Bảo mật & Tài khoản'
  if (path.includes('/settings')) return 'Cài đặt hệ thống'
  return 'Quản trị hệ thống'
})

async function fetchUnreadCount() {
  try {
    const summary = await adminContactService.getSummary()
    unreadContactsCount.value = summary.unreadMessages
  } catch (e) {
    // Ignore error if not logged in yet
  }
}

async function fetchRecentNotifications() {
  try {
    loadingNotifications.value = true
    const res = await adminContactService.getContacts({ pageIndex: 1, pageSize: 6 })
    recentNotifications.value = res.items || []
  } catch (e) {
    console.warn('Failed to fetch recent notifications:', e)
  } finally {
    loadingNotifications.value = false
  }
}

function handleNotificationMenuOpen() {
  fetchRecentNotifications()
}

function openNotificationItem(item: ContactMessage) {
  router.push('/admin/contacts')
}

function playBellChime() {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
    const osc = audioCtx.createOscillator()
    const gain = audioCtx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(587.33, audioCtx.currentTime) // D5
    osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1) // A5
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3)
    osc.connect(gain)
    gain.connect(audioCtx.destination)
    osc.start()
    osc.stop(audioCtx.currentTime + 0.35)
  } catch (e) {
    // Audio Context might be restricted
  }
}

function handleGlobalNewContact(msg: ContactMessage) {
  unreadContactsCount.value++
  isBellRinging.value = true
  playBellChime()
  setTimeout(() => {
    isBellRinging.value = false
  }, 1500)

  // Prepend to recent list if already fetched
  if (recentNotifications.value.length > 0) {
    recentNotifications.value.unshift(msg)
    if (recentNotifications.value.length > 6) {
      recentNotifications.value.pop()
    }
  }
}

function handleGlobalContactStatusUpdate() {
  fetchUnreadCount()
  if (recentNotifications.value.length > 0) {
    fetchRecentNotifications()
  }
}

function getInitials(name: string): string {
  if (!name) return 'U'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  const first = parts[0] || 'U'
  if (parts.length === 1) return first.charAt(0).toUpperCase()
  const last = parts[parts.length - 1] || ''
  return (first.charAt(0) + last.charAt(0)).toUpperCase()
}

function getAvatarColor(name: string): string {
  const colors = ['#274135', '#4f46e5', '#059669', '#d97706', '#0284c7', '#355246']
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  const index = Math.abs(hash) % colors.length
  return colors[index] || '#274135'
}


const isDark = ref(true)

function applyTheme(dark: boolean) {
  isDark.value = dark
  document.body.classList.toggle('portfolio-light', !dark)
  localStorage.setItem('portfolio-theme', dark ? 'dark' : 'light')
}

function toggleTheme() {
  applyTheme(!isDark.value)
}

onMounted(() => {
  const savedTheme = localStorage.getItem('portfolio-theme')
  const preferDark = savedTheme === 'dark'
  applyTheme(preferDark)

  fetchUnreadCount()
  signalRService.start()
  signalRService.onNewContactMessage(handleGlobalNewContact)
  signalRService.onContactStatusUpdate(handleGlobalContactStatusUpdate)
  window.addEventListener('keydown', handleGlobalShortcut)
})

onUnmounted(() => {
  signalRService.offNewContactMessage(handleGlobalNewContact)
  signalRService.offContactStatusUpdate(handleGlobalContactStatusUpdate)
  window.removeEventListener('keydown', handleGlobalShortcut)
})

async function handleLogout() {
  authStore.logout()
  $q.notify({
    type: 'info',
    message: 'Đã đăng xuất thành công.',
    position: 'top',
    timeout: 2000
  })
  await router.push('/login')
}
</script>

<style scoped lang="scss">
.admin-layout {
  background-color: #f6f4ef;
  min-height: 100vh;
  color: #1f2421;
}

/* Header */
.admin-header {
  background: #fcfbf8;
  border-bottom: 1px solid #e7e3d9;
  color: #1f2421;
  box-shadow: 0 1px 3px rgba(31, 36, 33, 0.03);
}

.admin-toolbar {
  min-height: 64px;
  padding: 0 22px;
}

.drawer-toggle-btn {
  color: #535c56;
  margin-right: 12px;

  &:hover {
    color: #274135;
    background: #e7ede8;
  }
}

.header-left-section {
  display: flex;
  align-items: center;
  flex: 1;
  max-width: 560px;
}

.header-search-pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  max-width: 340px;
  background: var(--bg-surface, #fcfbf8);
  border: 1px solid var(--border-subtle, #d8d3c6);
  border-radius: 9999px;
  padding: 7px 12px 7px 16px;
  cursor: pointer;
  color: var(--text-muted, #7b847e);
  font-family: var(--font-body, sans-serif);
  font-size: 13px;
  transition: border-color 0.18s ease, background-color 0.18s ease;

  &:hover {
    border-color: var(--accent-sage, #4a6b5d);
    color: var(--text-primary, #1f2421);
  }

  .search-ico {
    color: var(--text-muted, #7b847e);
    flex-shrink: 0;
  }

  .search-placeholder {
    flex: 1;
    text-align: left;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .search-kbd {
    font-family: var(--font-mono, monospace);
    font-size: 11px;
    padding: 2px 7px;
    border-radius: 9999px;
    background: var(--bg-surface-high, #f1efe8);
    border: 1px solid var(--border-hairline, #e7e3d9);
    color: var(--text-secondary, #535c56);
    flex-shrink: 0;
  }
}

.drawer-brand-stack {
  display: flex;
  flex-direction: column;
  text-decoration: none;
  padding: 4px 2px;

  .drawer-monogram {
    font-family: var(--font-serif, Georgia, serif);
    font-size: 2rem;
    font-weight: 700;
    letter-spacing: -0.06em;
    color: var(--accent-primary, #274135);
    line-height: 1;
    margin-bottom: 6px;
  }

  .drawer-brand-title {
    font-family: var(--font-serif, Georgia, serif);
    font-size: 1.05rem;
    font-weight: 600;
    color: var(--text-primary, #1f2421);
    line-height: 1.25;
  }

  .drawer-brand-sub {
    font-family: var(--font-body, sans-serif);
    font-size: 0.76rem;
    color: var(--text-muted, #7b847e);
    margin-top: 2px;
  }
}

.drawer-bottom-profile {
  position: relative;
  padding: 12px 14px 14px;
  margin-top: auto;
  overflow: hidden;

  .drawer-botanical-bg {
    position: absolute;
    inset: 0 0 auto 0;
    width: 100%;
    height: 76px;
    color: var(--accent-sage, #4a6b5d);
    pointer-events: none;
  }

  .sidebar-admin-card {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 16px;
    background: var(--bg-surface-low, #ffffff);
    border: 1px solid var(--border-hairline, #e7e3d9);
    box-shadow: var(--shadow-card);
    text-decoration: none;
    transition: border-color 0.18s ease;

    &:hover {
      border-color: var(--accent-sage, #4a6b5d);
    }
  }

  .sidebar-admin-avatar {
    background: var(--accent-primary-container, #e7ede8);
    color: var(--accent-primary, #274135);
    font-weight: 700;
    flex-shrink: 0;

    img {
      object-fit: cover;
    }
  }

  .sidebar-admin-info {
    display: flex;
    flex-direction: column;
    min-width: 0;

    strong {
      font-size: 0.84rem;
      font-weight: 600;
      color: var(--text-primary, #1f2421);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    span {
      font-size: 0.72rem;
      color: var(--text-muted, #7b847e);
    }
  }

  .drawer-copy {
    position: relative;
    z-index: 1;
    margin-top: 10px;
    text-align: center;
    font-size: 0.7rem;
    color: var(--text-muted, #7b847e);
  }
}

.quick-search-dialog {
  width: min(520px, 92vw);
  margin-top: 64px;
  background: var(--bg-surface, #fcfbf8);
  border: 1px solid var(--border-subtle, #d8d3c6);
  border-radius: 18px;
  overflow: hidden;
  box-shadow: var(--shadow-card-hover);

  .qs-input-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 16px;
    border-bottom: 1px solid var(--border-hairline, #e7e3d9);

    .qs-ico {
      color: var(--accent-sage, #4a6b5d);
    }

    .qs-input {
      flex: 1;
      border: none;
      outline: none;
      background: transparent;
      color: var(--text-primary, #1f2421);
      font-family: var(--font-body, sans-serif);
      font-size: 14px;
    }

    .qs-esc {
      border: 1px solid var(--border-hairline, #e7e3d9);
      background: var(--bg-surface-high, #f1efe8);
      color: var(--text-muted, #7b847e);
      border-radius: 6px;
      padding: 2px 8px;
      font-family: var(--font-mono, monospace);
      font-size: 11px;
      cursor: pointer;
    }
  }

  .qs-list {
    max-height: 320px;
    overflow-y: auto;
    padding: 8px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .qs-item {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 10px 12px;
    border: none;
    border-radius: 10px;
    background: transparent;
    color: var(--text-primary, #1f2421);
    font-size: 13.5px;
    font-weight: 500;
    text-align: left;
    cursor: pointer;

    .qs-item-ico {
      color: var(--accent-sage, #4a6b5d);
      width: 18px;
    }

    .qs-item-path {
      margin-left: auto;
      font-family: var(--font-mono, monospace);
      font-size: 11.5px;
      color: var(--text-muted, #7b847e);
    }

    &:hover {
      background: var(--accent-primary-container, #e7ede8);
    }
  }

  .qs-empty {
    padding: 24px 12px;
    text-align: center;
    font-size: 13px;
    color: var(--text-muted, #7b847e);
  }
}

.page-breadcrumb {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #f6f4ef;
  border: 1px solid #e7e3d9;
  padding: 5px 14px;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 600;
  color: #1f2421;

  .breadcrumb-icon {
    color: #4a6b5d;
  }
}

/* Editorial Brand matching PortfolioHeader */
.brand {
  font-family: var(--font-body, sans-serif);
  color: #274135;
  font-size: 1.2rem;
  font-weight: 700;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.9;
  }

  .brand-monogram {
    font-family: var(--font-serif, Georgia, serif);
    font-size: 1.45rem;
    font-weight: 700;
    letter-spacing: -0.06em;
    color: #1f2421;
    line-height: 1;
  }

  .brand-suffix {
    color: #535c56;
    font-weight: 500;
    font-size: 0.96rem;
  }

  .brand-badge {
    font-family: var(--font-mono, monospace);
    font-size: 9px;
    font-weight: 700;
    color: #274135;
    background: #e7ede8;
    border: 1px solid rgba(39, 65, 53, 0.25);
    padding: 2px 6px;
    border-radius: 4px;
    letter-spacing: 0.08em;
    margin-left: 2px;
  }
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* Theme Switcher Button */
.theme-toggle-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  color: #64748b;
  background: #f6f4ef;
  border: 1px solid #e7e3d9;
  transition: all 0.2s ease;

  &:hover {
    color: #274135;
    border-color: #274135;
    background: #e7ede8;
    transform: rotate(15deg);
  }
}

/* Notification Bell Button */
.notification-bell-wrap {
  display: flex;
  align-items: center;
}

.notification-bell-btn {
  position: relative;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  color: #64748b;
  background: #f6f4ef;
  border: 1px solid #e7e3d9;
  transition: all 0.2s ease;

  &:hover {
    color: #274135;
    border-color: #274135;
    background: #e7ede8;
  }

  &.has-unread {
    color: #274135;
    background: #fff1f2;
    border-color: #ffe4e6;
  }

  &.bell-ringing {
    animation: bell-shake 0.8s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
  }

  .bell-badge {
    position: absolute;
    top: -4px;
    right: -4px;
    min-width: 17px;
    height: 17px;
    padding: 0 4px;
    border-radius: 999px;
    background: linear-gradient(135deg, #274135, #e11d48);
    color: #ffffff;
    font-family: var(--font-mono, monospace);
    font-size: 9.5px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid #ffffff;
    box-shadow: 0 2px 6px rgba(39, 65, 53, 0.4);
    line-height: 1;
  }
}

@keyframes bell-shake {
  0%, 100% { transform: rotate(0); }
  15% { transform: rotate(14deg); }
  30% { transform: rotate(-14deg); }
  45% { transform: rotate(10deg); }
  60% { transform: rotate(-10deg); }
  75% { transform: rotate(4deg); }
  85% { transform: rotate(-4deg); }
}

.view-site-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-headline, sans-serif);
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  text-decoration: none;
  padding: 6px 14px;
  border-radius: 9999px;
  background: #f6f4ef;
  border: 1px solid #e7e3d9;
  transition: all 0.2s ease;

  &:hover {
    color: #274135;
    border-color: #274135;
    background: #e7ede8;
  }
}

.header-sep {
  height: 24px;
  background: #e7e3d9;
}

.user-btn {
  padding: 4px 8px;
  border-radius: 10px;
  transition: background 0.2s ease;

  &:hover {
    background: #f1efe8;
  }

  .user-avatar {
    background: linear-gradient(135deg, #274135, #6366f1);
    color: #ffffff;
    font-weight: 700;
    font-size: 14px;
  }

  .user-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    margin-left: 10px;
    margin-right: 6px;
    line-height: 1.15;

    .user-name {
      font-size: 13px;
      font-weight: 700;
      color: #1f2421;
    }

    .user-role {
      font-size: 10.5px;
      color: #274135;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
  }
}

/* User Dropdown */
.user-dropdown-menu {
  background: #ffffff !important;
  border: 1px solid #e7e3d9 !important;
  border-radius: 12px !important;
  min-width: 230px;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.08) !important;

  .dropdown-header {
    padding: 14px 16px;

    .user-full-name {
      font-weight: 700;
      font-size: 14px;
      color: #1f2421;
    }

    .user-full-email {
      font-size: 12px;
      color: #64748b;
      margin-top: 2px;
    }
  }

  .dropdown-list {
    padding: 6px;

    :deep(.q-item) {
      border-radius: 8px;
      margin-bottom: 2px;
      font-size: 13px;
      font-weight: 500;
    }
  }
}

/* Notification Dropdown Menu */
.notification-dropdown-menu {
  background: #ffffff !important;
  border: 1px solid #e7e3d9 !important;
  border-radius: 14px !important;
  width: 360px;
  max-width: 90vw;
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.09) !important;
  overflow: hidden;

  .notif-menu-header {
    padding: 12px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;

    .notif-header-left {
      display: flex;
      align-items: center;
      gap: 8px;

      .notif-header-title {
        font-family: var(--font-headline, sans-serif);
        font-size: 14px;
        font-weight: 800;
        color: #1f2421;
        display: flex;
        align-items: center;
      }

      .notif-count-pill {
        padding: 2px 8px;
        border-radius: 999px;
        background: #fff1f2;
        border: 1px solid #ffe4e6;
        color: #274135;
        font-family: var(--font-mono, monospace);
        font-size: 10.5px;
        font-weight: 700;
      }
    }

    .btn-notif-refresh {
      width: 26px;
      height: 26px;
      border-radius: 6px;
      background: transparent;
      border: 1px solid #e7e3d9;
      color: #64748b;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.15s ease;

      &:hover {
        color: #274135;
        border-color: #274135;
      }
    }
  }

  .notif-menu-sep {
    background: #f1efe8;
  }

  .notif-menu-body {
    max-height: 340px;
    overflow-y: auto;

    .notif-loading {
      padding: 28px 16px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      color: #64748b;
      font-size: 12.5px;
    }

    .notif-empty {
      padding: 32px 16px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;

      .notif-empty-icon {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: #f6f4ef;
        color: #94a3b8;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 8px;
      }

      .notif-empty-title {
        font-family: var(--font-headline, sans-serif);
        font-size: 13.5px;
        font-weight: 700;
        color: #334155;
      }

      .notif-empty-sub {
        font-size: 11.5px;
        color: #94a3b8;
        margin-top: 2px;
      }
    }

    .notif-items-list {
      display: flex;
      flex-direction: column;
    }

    .notif-item-card {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 12px 16px;
      cursor: pointer;
      transition: background 0.15s ease;
      border-bottom: 1px solid #f6f4ef;

      &:last-child {
        border-bottom: none;
      }

      &:hover {
        background: #f6f4ef;
      }

      &.item-is-unread {
        background: #edf1ec;

        &:hover {
          background: #e7ede8;
        }

        .notif-subject-line {
          font-weight: 700;
          color: #1f2421;
        }
      }

      .notif-avatar {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        color: #ffffff;
        font-family: var(--font-headline, sans-serif);
        font-size: 12px;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        text-transform: uppercase;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      }

      .notif-content-box {
        flex: 1;
        min-width: 0;

        .notif-sender-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          margin-bottom: 2px;

          .notif-sender-name {
            font-family: var(--font-headline, sans-serif);
            font-size: 12.5px;
            font-weight: 700;
            color: #1f2421;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .notif-time {
            font-family: var(--font-mono, monospace);
            font-size: 10.5px;
            color: #94a3b8;
            flex-shrink: 0;
          }
        }

        .notif-subject-line {
          font-family: var(--font-headline, sans-serif);
          font-size: 12.5px;
          font-weight: 600;
          color: #334155;
          margin-bottom: 2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .notif-preview-snippet {
          font-family: var(--font-body, sans-serif);
          font-size: 11.5px;
          color: #64748b;
          line-height: 1.35;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }

      .notif-unread-dot-col {
        display: flex;
        align-items: center;
        padding-top: 4px;

        .notif-unread-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #274135;
          box-shadow: 0 0 6px rgba(39, 65, 53, 0.8);
        }
      }
    }
  }

  .notif-menu-footer {
    padding: 8px 12px;
    background: #fafbfc;
    text-align: center;

    .notif-footer-link {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      font-family: var(--font-headline, sans-serif);
      font-size: 12px;
      font-weight: 700;
      color: #274135;
      text-decoration: none;
      padding: 6px 12px;
      border-radius: 8px;
      transition: all 0.15s ease;

      &:hover {
        background: #e7ede8;
      }
    }
  }
}

/* Drawer / Sidebar */
.admin-drawer {
  background-color: #fcfbf8;
  border-right: 1px solid #e7e3d9;
}

:global(body:not(.portfolio-light)) .admin-drawer {
  background-color: #181f1c !important;
  border-right: 1px solid rgba(240, 238, 233, 0.09) !important;
}

.drawer-shell {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  overflow: hidden;
}

.drawer-header {
  padding: 20px 20px 10px;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.drawer-sep {
  background: #e7e3d9;
}

.drawer-scroll-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: thin;
  scrollbar-color: rgba(123, 132, 126, 0.3) transparent;
}

.drawer-menu {
  padding: 12px 14px 28px;

  .menu-header {
    font-family: var(--font-mono, monospace);
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #94a3b8;
    padding: 10px 10px 4px 10px;
  }

  .nav-item {
    border-radius: 10px;
    color: #475569;
    margin-bottom: 4px;
    min-height: 42px;
    padding: 8px 12px;
    transition: all 0.2s ease;

    .nav-avatar {
      min-width: 36px;
      padding-right: 10px;
    }

    .sidebar-icon-box {
      width: 28px;
      height: 28px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f1efe8;
      color: #4a6b5d;
      border: 1px solid #e7e3d9;
      transition: background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease;

      &.icon-red {
        background: rgba(197, 59, 59, 0.1);
        color: #c53b3b;
        border: 1px solid rgba(197, 59, 59, 0.2);
      }
    }

    .nav-title {
      font-size: 13.5px;
      font-weight: 500;
      color: #535c56;
    }

    &:hover {
      background: #f6f4ef;

      .nav-title {
        color: #1f2421;
        font-weight: 600;
      }

      .sidebar-icon-box:not(.icon-red) {
        background: #e7ede8;
        color: #274135;
      }
    }

    &.nav-item-active {
      background: #e7ede8;
      border-left: 3px solid #274135;

      .nav-title {
        color: #1f2421;
        font-weight: 600;
      }

      .sidebar-icon-box {
        background: #274135;
        color: #fcfbf8;
        border-color: #274135;
      }
    }
  }

  .logout-nav-item {
    &:hover {
      background: #fef2f2;

      .nav-title {
        color: #ef4444;
      }
    }
  }
}

.admin-container {
  padding: 32px 40px;

  @media (max-width: 768px) {
    padding: 20px 16px;
  }
}
</style>

<!-- Global / Unscoped style for Teleported Dropdown Menu -->
<style lang="scss">
.user-dropdown-menu {
  border-radius: 14px !important;
  min-width: 240px !important;
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.1) !important;

  .dropdown-header {
    padding: 14px 18px 10px;

    .user-full-name {
      font-weight: 800;
      font-size: 14.5px;
    }

    .user-full-email {
      font-size: 12px;
      margin-top: 2px;
    }
  }

  .dropdown-list {
    padding: 6px;

    .dropdown-item {
      border-radius: 8px;
      margin-bottom: 2px;
      min-height: 40px;
      font-weight: 600;
      font-size: 13.5px;
      transition: all 0.2s ease;

      .item-avatar {
        min-width: 28px;
        padding-right: 8px;
        color: #274135;
      }

      .item-label,
      .q-item__section--main {
        font-size: 13.5px;
        font-weight: 600;
      }

      &.logout-item {
        color: #ef4444 !important;

        .item-avatar,
        .item-label,
        .q-item__section--main {
          color: #ef4444 !important;
        }

        &:hover {
          background: rgba(239, 68, 68, 0.12) !important;
        }
      }
    }
  }
}

body.portfolio-light .user-dropdown-menu {
  background: #ffffff !important;
  border: 1px solid #e7e3d9 !important;
  color: #1f2421 !important;

  .dropdown-header {
    .user-full-name {
      color: #1f2421 !important;
    }
    .user-full-email {
      color: #64748b !important;
    }
  }

  .dropdown-list {
    .dropdown-item {
      color: #1f2421 !important;

      .item-label,
      .q-item__section--main {
        color: #1f2421 !important;
      }

      &:hover {
        background: #e7ede8 !important;
        color: #274135 !important;

        .item-label,
        .q-item__section--main {
          color: #274135 !important;
        }

        .item-avatar {
          color: #274135 !important;
        }
      }
    }
  }
}
</style>

