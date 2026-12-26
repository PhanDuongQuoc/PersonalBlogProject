<template>
  <q-page class="admin-dashboard-page">
    <!-- 1. Sweeping Editorial Welcome Banner + 4 Overlapping Sparkline KPI Cards -->
    <section class="hero-stage">
      <!-- Atmospheric right-side portrait backdrop matching reference mockup -->
      <div class="hero-backdrop" aria-hidden="true">
        <img :src="profilePortraitCutout" alt="" class="hero-portrait-bg" />
        <div class="hero-fade-overlay"></div>
        <svg class="hero-botanical" viewBox="0 0 180 180" fill="none">
          <path d="M170 175 C 140 120, 118 75, 102 18" stroke="currentColor" stroke-width="1.4" opacity="0.32" />
          <path d="M132 108 C 154 94, 168 78, 160 64 C 140 74, 130 90, 132 108 Z" fill="currentColor" opacity="0.2" />
          <path d="M118 68 C 94 58, 78 68, 76 84 C 96 88, 110 80, 118 68 Z" fill="currentColor" opacity="0.16" />
        </svg>
      </div>

      <!-- Top Welcome Copy & Period Dropdown -->
      <div class="hero-top-row">
        <div class="hero-welcome-copy">
          <p class="welcome-kicker">Chào mừng trở lại,</p>
          <h1 class="welcome-name">{{ authStore.userDisplayName }}! 👋</h1>
          <p class="welcome-sub">
            Tổng quan nhanh hoạt động Blog & Portfolio của bạn hôm nay.
          </p>
        </div>

        <div class="hero-period-wrap">
          <q-select
            v-model="selectedPeriod"
            :options="periodOptions"
            dense
            borderless
            emit-value
            map-options
            class="period-pill-select"
            @update:model-value="fetchViewsTrend"
          >
            <template #prepend>
              <q-icon name="fa-regular fa-calendar" size="13px" class="period-ico" />
            </template>
          </q-select>
        </div>
      </div>

      <!-- 4 Overlapping Crisp KPI Sparkline Cards (Real DB Metrics) -->
      <div class="kpi-cards-grid">
        <router-link to="/admin/categories" class="kpi-spark-card kpi-green">
          <div class="kpi-main">
            <div class="kpi-icon-circle icon-green">
              <q-icon name="fa-solid fa-folder" size="16px" />
            </div>
            <div class="kpi-nums">
              <strong class="kpi-val">{{ summary?.totalCategories ?? 0 }}</strong>
              <span class="kpi-label">Chủ đề & Danh mục</span>
            </div>
          </div>
          <svg class="kpi-wave wave-green" viewBox="0 0 180 34" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 30 Q 30 22, 55 25 T 110 14 T 155 17 T 180 6 L 180 34 L 0 34 Z" fill="currentColor" opacity="0.14" />
            <path d="M0 30 Q 30 22, 55 25 T 110 14 T 155 17 T 180 6" fill="none" stroke="currentColor" stroke-width="1.6" opacity="0.45" />
          </svg>
        </router-link>

        <router-link to="/admin/posts" class="kpi-spark-card kpi-lavender">
          <div class="kpi-main">
            <div class="kpi-icon-circle icon-lavender">
              <q-icon name="fa-solid fa-pen-nib" size="16px" />
            </div>
            <div class="kpi-nums">
              <strong class="kpi-val">{{ summary?.totalPosts ?? 0 }}</strong>
              <span class="kpi-label">Bài viết Blog</span>
            </div>
          </div>
          <svg class="kpi-wave wave-lavender" viewBox="0 0 180 34" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 28 Q 34 26, 68 18 T 124 20 T 160 11 T 180 8 L 180 34 L 0 34 Z" fill="currentColor" opacity="0.14" />
            <path d="M0 28 Q 34 26, 68 18 T 124 20 T 160 11 T 180 8" fill="none" stroke="currentColor" stroke-width="1.6" opacity="0.45" />
          </svg>
        </router-link>

        <router-link to="/admin/analytics" class="kpi-spark-card kpi-blue">
          <div class="kpi-main">
            <div class="kpi-icon-circle icon-blue">
              <q-icon name="fa-solid fa-eye" size="16px" />
            </div>
            <div class="kpi-nums">
              <strong class="kpi-val">{{ formatCompact(summary?.totalViews ?? 0) }}</strong>
              <span class="kpi-label">Tổng lượt xem</span>
            </div>
          </div>
          <svg class="kpi-wave wave-blue" viewBox="0 0 180 34" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 29 Q 28 24, 58 20 T 112 13 T 148 16 T 180 5 L 180 34 L 0 34 Z" fill="currentColor" opacity="0.14" />
            <path d="M0 29 Q 28 24, 58 20 T 112 13 T 148 16 T 180 5" fill="none" stroke="currentColor" stroke-width="1.6" opacity="0.45" />
          </svg>
        </router-link>

        <router-link to="/admin/contacts" class="kpi-spark-card kpi-amber">
          <div class="kpi-main">
            <div class="kpi-icon-circle icon-amber">
              <q-icon name="fa-solid fa-envelope" size="16px" />
            </div>
            <div class="kpi-nums">
              <strong class="kpi-val">{{ summary?.totalContacts ?? 0 }}</strong>
              <span class="kpi-label">Tin nhắn liên hệ</span>
            </div>
          </div>
          <svg class="kpi-wave wave-amber" viewBox="0 0 180 34" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 27 Q 38 18, 72 22 T 122 14 T 158 18 T 180 7 L 180 34 L 0 34 Z" fill="currentColor" opacity="0.14" />
            <path d="M0 27 Q 38 18, 72 22 T 122 14 T 158 18 T 180 7" fill="none" stroke="currentColor" stroke-width="1.6" opacity="0.45" />
          </svg>
        </router-link>
      </div>
    </section>

    <!-- 2. Middle 3-Column Bento Row: Analytics Overview | Recent Posts | Dark Quick Actions -->
    <section class="middle-bento-grid">
      <!-- Card 1: Analytics Overview (Real Highcharts Trend) -->
      <div class="editorial-card analytics-card">
        <div class="card-head">
          <div class="card-title-group">
            <q-icon name="fa-solid fa-chart-simple" size="15px" class="title-ico" />
            <h2 class="card-title">Tổng quan lượt xem</h2>
          </div>
          <router-link to="/admin/analytics" class="card-link">
            <span>Chi tiết</span>
            <q-icon name="fa-solid fa-arrow-right" size="11px" />
          </router-link>
        </div>

        <div class="chart-legend-row">
          <span class="legend-item">
            <span class="dot dot-primary"></span>
            <span>Lượt xem ({{ formatCompact(viewsTrend?.totalViewsInPeriod ?? 0) }})</span>
          </span>
          <span class="legend-item">
            <span class="dot dot-muted"></span>
            <span>Độc giả duy nhất</span>
          </span>
        </div>

        <div class="chart-wrap">
          <div v-if="loadingTrend" class="panel-loader">
            <q-spinner color="primary" size="28px" />
          </div>
          <AdminHighchart v-else :options="analyticsChartOptions" height="230px" />
        </div>
      </div>

      <!-- Card 2: Recent Posts (Real latest 4 posts from /admin/posts) -->
      <div class="editorial-card recent-posts-card">
        <div class="card-head">
          <div class="card-title-group">
            <q-icon name="fa-regular fa-newspaper" size="15px" class="title-ico" />
            <h2 class="card-title">Bài viết gần đây</h2>
          </div>
          <router-link to="/admin/posts" class="card-link">
            <span>Xem tất cả</span>
            <q-icon name="fa-solid fa-arrow-right" size="11px" />
          </router-link>
        </div>

        <div v-if="loadingPosts" class="panel-loader">
          <q-spinner color="primary" size="26px" />
        </div>

        <div v-else-if="recentPosts.length" class="recent-posts-list">
          <router-link
            v-for="post in recentPosts"
            :key="post.id"
            to="/admin/posts"
            class="recent-post-row"
          >
            <div class="post-thumb">
              <img
                v-if="getThumbnailUrl(post.thumbnailUrl)"
                :src="getThumbnailUrl(post.thumbnailUrl)!"
                :alt="post.title"
              />
              <div v-else class="post-thumb-fallback">
                <q-icon name="fa-regular fa-file-lines" size="16px" />
              </div>
            </div>

            <div class="post-row-info">
              <strong class="post-row-title">{{ post.title }}</strong>
              <span class="post-row-sub">{{ post.categoryName || 'Blog' }} · {{ post.viewCount }} lượt xem</span>
            </div>

            <span class="status-pill" :class="statusClass(post.status)">
              {{ statusLabel(post.status) }}
            </span>
          </router-link>
        </div>

        <div v-else class="panel-empty">
          Chưa có bài viết nào.
        </div>
      </div>

      <!-- Card 3: Signature Dark Forest Pine Quick Actions Card -->
      <div class="quick-actions-dark-card">
        <svg class="qa-botanical" viewBox="0 0 160 120" fill="none" aria-hidden="true">
          <path d="M150 6 C 122 36, 98 68, 86 112" stroke="currentColor" stroke-width="1.4" opacity="0.24" />
          <path d="M114 48 C 134 38, 146 46, 142 62 C 124 64, 114 58, 114 48 Z" fill="currentColor" opacity="0.14" />
        </svg>

        <div class="qa-head">
          <div class="qa-title-row">
            <q-icon name="fa-solid fa-rocket" size="14px" />
            <h2>Thao tác nhanh</h2>
          </div>
          <p>Xử lý công việc quản trị nhanh hơn</p>
        </div>

        <div class="qa-grid">
          <router-link to="/admin/posts" class="qa-tile">
            <q-icon name="fa-regular fa-pen-to-square" size="18px" />
            <span>Viết bài mới</span>
          </router-link>

          <router-link to="/admin/categories" class="qa-tile">
            <q-icon name="fa-regular fa-folder-open" size="18px" />
            <span>Chủ đề</span>
          </router-link>

          <router-link to="/admin/settings" class="qa-tile">
            <q-icon name="fa-solid fa-gear" size="18px" />
            <span>Cài đặt</span>
          </router-link>

          <router-link to="/home" class="qa-tile">
            <q-icon name="fa-regular fa-eye" size="18px" />
            <span>Xem Blog</span>
          </router-link>
        </div>
      </div>
    </section>

    <!-- 3. Bottom 3-Column Bento Row: Recent Activity | Statistics Donut | Interactive Calendar -->
    <section class="bottom-bento-grid">
      <!-- Card 1: Recent Activity (Real contacts + latest posts stream) -->
      <div class="editorial-card activity-card">
        <div class="card-head">
          <div class="card-title-group">
            <q-icon name="fa-solid fa-bolt" size="14px" class="title-ico" />
            <h2 class="card-title">Hoạt động gần đây</h2>
          </div>
          <router-link to="/admin/contacts" class="card-link">
            <span>Xem tất cả</span>
            <q-icon name="fa-solid fa-arrow-right" size="11px" />
          </router-link>
        </div>

        <div v-if="activityItems.length" class="activity-list">
          <div v-for="act in activityItems" :key="act.key" class="activity-row">
            <div class="act-icon" :class="act.tone">
              <q-icon :name="act.icon" size="12px" />
            </div>
            <span class="act-time">{{ act.timeText }}</span>
            <span class="act-desc">{{ act.text }}</span>
            <router-link :to="act.to" class="act-view-pill">Xem</router-link>
          </div>
        </div>

        <div v-else class="panel-empty">
          Chưa có hoạt động mới gần đây.
        </div>
      </div>

      <!-- Card 2: Statistics Donut (Real Category Distribution) -->
      <div class="editorial-card stats-donut-card">
        <div class="card-head">
          <div class="card-title-group">
            <q-icon name="fa-solid fa-chart-pie" size="14px" class="title-ico" />
            <h2 class="card-title">Phân bổ nội dung</h2>
          </div>
          <router-link to="/admin/analytics" class="card-link">
            <span>Báo cáo</span>
          </router-link>
        </div>

        <div class="donut-body">
          <div class="donut-ring-wrap">
            <svg viewBox="0 0 120 120" class="donut-svg" aria-hidden="true">
              <circle cx="60" cy="60" r="46" fill="none" stroke="var(--bg-surface-high)" stroke-width="14" />
              <circle
                v-for="seg in donutSegments"
                :key="seg.label"
                cx="60"
                cy="60"
                r="46"
                fill="none"
                :stroke="seg.color"
                stroke-width="14"
                :stroke-dasharray="`${seg.length} ${donutCircumference}`"
                :stroke-dashoffset="seg.offset"
                transform="rotate(-90 60 60)"
              />
            </svg>
            <div class="donut-center">
              <strong>{{ publishedPercent }}%</strong>
              <span>Xuất bản</span>
            </div>
          </div>

          <div class="donut-legend">
            <div v-for="seg in donutSegments" :key="seg.label" class="donut-legend-row">
              <span class="legend-dot" :style="{ background: seg.color }"></span>
              <span class="legend-name">{{ seg.label }}</span>
              <strong class="legend-pct">{{ seg.percent }}%</strong>
            </div>
          </div>
        </div>

        <div class="stats-callout">
          <q-icon name="fa-solid fa-trophy" size="13px" class="callout-ico" />
          <span>
            {{ summary?.publishedPosts ?? 0 }} bài viết đang hiển thị · {{ summary?.approvedComments ?? 0 }} bình luận đã duyệt
          </span>
        </div>
      </div>

      <!-- Card 3: Interactive Editorial Calendar -->
      <div class="editorial-card calendar-card">
        <div class="card-head">
          <div class="card-title-group">
            <q-icon name="fa-regular fa-calendar" size="14px" class="title-ico" />
            <h2 class="card-title">Lịch</h2>
          </div>
          <router-link to="/admin/posts" class="card-link">
            <span>Lịch đăng</span>
            <q-icon name="fa-solid fa-arrow-right" size="11px" />
          </router-link>
        </div>

        <div class="cal-nav-row">
          <button type="button" class="cal-nav-btn" aria-label="Tháng trước" @click="shiftMonth(-1)">
            <q-icon name="fa-solid fa-chevron-left" size="11px" />
          </button>
          <strong class="cal-month-label">{{ calendarMonthLabel }}</strong>
          <button type="button" class="cal-nav-btn" aria-label="Tháng sau" @click="shiftMonth(1)">
            <q-icon name="fa-solid fa-chevron-right" size="11px" />
          </button>
        </div>

        <div class="cal-weekdays">
          <span v-for="d in weekdays" :key="d">{{ d }}</span>
        </div>

        <div class="cal-grid">
          <span
            v-for="cell in calendarCells"
            :key="cell.key"
            class="cal-cell"
            :class="{
              'is-other': !cell.inMonth,
              'is-today': cell.isToday,
              'has-post': cell.hasPost
            }"
          >
            {{ cell.day }}
          </span>
        </div>
      </div>
    </section>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type Highcharts from 'highcharts'
import AdminHighchart from '@/components/admin/analytics/AdminHighchart.vue'
import profilePortraitCutout from '@/assets/portfolio/profile-portrait-cutout-clean.png'
import { useAuthStore } from '@/stores/auth.store'
import { adminAnalyticsService } from '@/services/admin-analytics.service'
import { adminPostService } from '@/services/admin-post.service'
import { adminContactService } from '@/services/admin-contact.service'
import type {
  AdminAnalyticsSummary,
  CategoryAnalyticsItem,
  ViewsTrendData
} from '@/types/admin-analytics'
import type { AdminPostSummary } from '@/types/admin-post'
import type { ContactMessage } from '@/types/admin-contact'
import { formatTimeAgo } from '@/utils/date'

const authStore = useAuthStore()

const summary = ref<AdminAnalyticsSummary | null>(null)
const viewsTrend = ref<ViewsTrendData | null>(null)
const categories = ref<CategoryAnalyticsItem[]>([])
const recentPosts = ref<AdminPostSummary[]>([])
const recentContacts = ref<ContactMessage[]>([])

const loadingTrend = ref(false)
const loadingPosts = ref(false)
const selectedPeriod = ref<'7d' | '30d' | 'monthly' | 'yearly'>('30d')

const periodOptions = [
  { label: '7 ngày qua', value: '7d' },
  { label: '30 ngày qua', value: '30d' },
  { label: 'Theo tháng', value: 'monthly' },
  { label: 'Theo năm', value: 'yearly' }
]

function formatCompact(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`
  return value.toLocaleString('vi-VN')
}

function statusLabel(status: string): string {
  const s = (status || '').toLowerCase()
  if (s === 'published') return 'Đã xuất bản'
  if (s === 'draft') return 'Bản nháp'
  return status || 'Khác'
}

function statusClass(status: string): string {
  const s = (status || '').toLowerCase()
  if (s === 'published') return 'pill-published'
  if (s === 'draft') return 'pill-draft'
  return 'pill-progress'
}

function getThumbnailUrl(thumbnail: string | null | undefined): string | null {
  if (!thumbnail) return null
  if (thumbnail.startsWith('http://') || thumbnail.startsWith('https://')) {
    return thumbnail
  }
  const fileName = thumbnail.replace(/^.*[\\/]/, '')
  try {
    return new URL(`../../assets/images/image_post/${fileName}`, import.meta.url).href
  } catch {
    return null
  }
}

/* Highcharts Area/Spline Options for Analytics Overview */
const analyticsChartOptions = computed<Highcharts.Options>(() => {
  const points = viewsTrend.value?.dataPoints ?? []
  const labels = points.map((p) => p.dateLabel)
  const viewsSeries = points.map((p) => p.views)
  const readersSeries = points.map((p) => p.uniqueReaders)

  return {
    chart: {
      type: 'areaspline',
      backgroundColor: 'transparent',
      spacing: [10, 6, 4, 0]
    },
    title: { text: '' },
    credits: { enabled: false },
    legend: { enabled: false },
    xAxis: {
      categories: labels,
      lineColor: 'transparent',
      tickLength: 0,
      labels: {
        style: { color: '#7b847e', fontSize: '11px' }
      }
    },
    yAxis: {
      title: { text: '' },
      gridLineColor: 'rgba(123, 132, 126, 0.14)',
      gridLineDashStyle: 'Dash',
      labels: {
        style: { color: '#7b847e', fontSize: '11px' }
      }
    },
    tooltip: {
      shared: true,
      backgroundColor: '#274135',
      borderColor: '#274135',
      borderRadius: 10,
      style: { color: '#fcfbf8', fontSize: '12px' }
    },
    plotOptions: {
      areaspline: {
        marker: {
          enabled: false,
          symbol: 'circle',
          radius: 4,
          states: { hover: { enabled: true } }
        },
        lineWidth: 2.2
      }
    },
    series: [
      {
        type: 'areaspline',
        name: 'Lượt xem',
        data: viewsSeries,
        color: '#3b6b54',
        fillColor: {
          linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
          stops: [
            [0, 'rgba(59, 107, 84, 0.24)'],
            [1, 'rgba(59, 107, 84, 0.01)']
          ]
        }
      },
      {
        type: 'areaspline',
        name: 'Độc giả duy nhất',
        data: readersSeries,
        color: '#9fb0a5',
        fillColor: {
          linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
          stops: [
            [0, 'rgba(159, 176, 165, 0.14)'],
            [1, 'rgba(159, 176, 165, 0.01)']
          ]
        }
      }
    ]
  }
})

/* Recent Activity merged from Real Contacts & Real Posts */
const activityItems = computed(() => {
  const list: {
    key: string
    time: number
    timeText: string
    text: string
    icon: string
    tone: string
    to: string
  }[] = []

  recentContacts.value.slice(0, 3).forEach((c) => {
    const created = c.createdAt
    list.push({
      key: `contact-${c.id}`,
      time: created ? new Date(created).getTime() : 0,
      timeText: created ? formatTimeAgo(created) : 'Gần đây',
      text: `Tin nhắn mới từ ${c.name}`,
      icon: 'fa-regular fa-envelope',
      tone: 'tone-green',
      to: '/admin/contacts'
    })
  })

  recentPosts.value.slice(0, 3).forEach((p) => {
    const dt = p.publishedAt || p.createdAt
    list.push({
      key: `post-${p.id}`,
      time: dt ? new Date(dt).getTime() : 0,
      timeText: dt ? formatTimeAgo(dt) : 'Gần đây',
      text: `Bài viết "${p.title}"`,
      icon: 'fa-regular fa-file-lines',
      tone: 'tone-blue',
      to: '/admin/posts'
    })
  })

  return list.sort((a, b) => b.time - a.time).slice(0, 4)
})

/* Statistics Donut Segments (Real Category Distribution) */
const donutCircumference = 2 * Math.PI * 46
const donutPalette = ['#4a7c62', '#6495c4', '#d99a5b', '#9888b8']

const publishedPercent = computed(() => {
  const total = summary.value?.totalPosts ?? 0
  const pub = summary.value?.publishedPosts ?? 0
  if (total === 0) return 0
  return Math.round((pub / total) * 100)
})

const donutSegments = computed(() => {
  const topCats = categories.value.filter((c) => c.postCount > 0).slice(0, 3)
  let items: { label: string; percent: number; color: string }[] = []

  if (topCats.length > 0) {
    const sumPct = topCats.reduce((acc, c) => acc + Math.round(c.percentage), 0)
    items = topCats.map((c, idx) => ({
      label: c.categoryName,
      percent: Math.round(c.percentage),
      color: donutPalette[idx % donutPalette.length] || '#4a7c62'
    }))
    const rest = Math.max(0, 100 - sumPct)
    if (rest > 0 && categories.value.length > 3) {
      items.push({ label: 'Khác', percent: rest, color: donutPalette[3] || '#9888b8' })
    }
  } else {
    const pub = publishedPercent.value
    items = [
      { label: 'Đã xuất bản', percent: pub, color: '#4a7c62' },
      { label: 'Bản nháp', percent: Math.max(0, 100 - pub), color: '#d99a5b' }
    ]
  }

  let runningOffset = 0
  return items.map((item) => {
    const length = (item.percent / 100) * donutCircumference
    const seg = { ...item, length, offset: -runningOffset }
    runningOffset += length
    return seg
  })
})

/* Interactive Calendar State */
const weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
const calendarCursor = ref(new Date())

const calendarMonthLabel = computed(() =>
  new Intl.DateTimeFormat('vi-VN', { month: 'long', year: 'numeric' }).format(calendarCursor.value)
)

function shiftMonth(delta: number) {
  const d = calendarCursor.value
  calendarCursor.value = new Date(d.getFullYear(), d.getMonth() + delta, 1)
}

const postDateSet = computed(() => {
  const set = new Set<string>()
  recentPosts.value.forEach((p) => {
    const raw = p.publishedAt || p.createdAt
    if (!raw) return
    const d = new Date(raw)
    set.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`)
  })
  return set
})

const calendarCells = computed(() => {
  const now = new Date()
  const year = calendarCursor.value.getFullYear()
  const month = calendarCursor.value.getMonth()
  const firstDay = new Date(year, month, 1)
  const startOffset = (firstDay.getDay() + 6) % 7 // Monday = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const prevMonthDays = new Date(year, month, 0).getDate()

  const cells: { key: string; day: number; inMonth: boolean; isToday: boolean; hasPost: boolean }[] = []

  for (let i = startOffset - 1; i >= 0; i--) {
    const day = prevMonthDays - i
    cells.push({ key: `prev-${day}`, day, inMonth: false, isToday: false, hasPost: false })
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const isToday = year === now.getFullYear() && month === now.getMonth() && day === now.getDate()
    const hasPost = postDateSet.value.has(`${year}-${month}-${day}`)
    cells.push({ key: `cur-${day}`, day, inMonth: true, isToday, hasPost })
  }

  const remaining = (7 - (cells.length % 7)) % 7
  for (let day = 1; day <= remaining; day++) {
    cells.push({ key: `next-${day}`, day, inMonth: false, isToday: false, hasPost: false })
  }

  return cells
})

async function fetchViewsTrend() {
  try {
    loadingTrend.value = true
    viewsTrend.value = await adminAnalyticsService.getViewsTrend(selectedPeriod.value)
  } catch (err) {
    console.error('Failed to load views trend:', err)
  } finally {
    loadingTrend.value = false
  }
}

onMounted(async () => {
  loadingPosts.value = true
  const [summaryRes, trendRes, catRes, postsRes, contactsRes] = await Promise.allSettled([
    adminAnalyticsService.getSummary(),
    adminAnalyticsService.getViewsTrend(selectedPeriod.value),
    adminAnalyticsService.getCategoryDistribution(),
    adminPostService.getPosts({ page: 1, pageSize: 4 }),
    adminContactService.getContacts({ pageSize: 4 })
  ])

  if (summaryRes.status === 'fulfilled') summary.value = summaryRes.value
  if (trendRes.status === 'fulfilled') viewsTrend.value = trendRes.value
  if (catRes.status === 'fulfilled') categories.value = catRes.value
  if (postsRes.status === 'fulfilled') recentPosts.value = postsRes.value.items || []
  if (contactsRes.status === 'fulfilled') recentContacts.value = contactsRes.value.items || []
  loadingPosts.value = false
})
</script>

<style scoped lang="scss">
.admin-dashboard-page {
  width: 100%;
  padding: 16px clamp(16px, 2.5vw, 32px) 36px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ==========================================================================
   1. HERO STAGE + 4 OVERLAPPING SPARKLINE KPI CARDS
   ========================================================================== */
.hero-stage {
  position: relative;
  border-radius: 22px;
  background: linear-gradient(135deg, var(--bg-surface) 0%, var(--bg-canvas) 55%, var(--accent-primary-container) 100%);
  border: 1px solid var(--border-hairline);
  padding: 28px 28px 24px;
  overflow: hidden;
  box-shadow: var(--shadow-card);
}

.hero-backdrop {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 46%;
  pointer-events: none;
  overflow: hidden;
  z-index: 0;

  .hero-portrait-bg {
    position: absolute;
    right: 6%;
    bottom: -12px;
    height: 112%;
    object-fit: contain;
    opacity: 0.32;
  }

  .hero-fade-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, var(--bg-surface) 0%, transparent 48%, transparent 100%);
  }

  .hero-botanical {
    position: absolute;
    right: -6px;
    bottom: -8px;
    width: 165px;
    height: 165px;
    color: var(--accent-sage);
  }
}

.hero-top-row {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.hero-welcome-copy {
  .welcome-kicker {
    font-family: var(--font-serif);
    font-size: 1.05rem;
    color: var(--text-secondary);
    margin: 0 0 2px;
  }

  .welcome-name {
    font-family: var(--font-serif);
    font-size: clamp(1.85rem, 3.2vw, 2.6rem);
    font-weight: 600;
    letter-spacing: -0.025em;
    color: var(--text-primary);
    line-height: 1.12;
    margin: 0 0 8px;
  }

  .welcome-sub {
    font-size: 0.92rem;
    color: var(--text-secondary);
    margin: 0;
  }
}

.period-pill-select {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: 9999px;
  padding: 2px 14px;
  min-width: 148px;
  box-shadow: var(--shadow-card);

  .period-ico {
    color: var(--accent-sage);
    margin-right: 4px;
  }

  :deep(.q-field__native) {
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--text-primary);
  }
}

/* 4 Sparkline KPI Cards */
.kpi-cards-grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.kpi-spark-card {
  position: relative;
  overflow: hidden;
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 18px;
  padding: 18px 18px 26px;
  text-decoration: none;
  box-shadow: var(--shadow-card);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    border-color: var(--accent-sage);
    box-shadow: var(--shadow-card-hover);
  }
}

.kpi-main {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 14px;
}

.kpi-icon-circle {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &.icon-green {
    background: #e7ede8;
    color: #274135;
  }
  &.icon-lavender {
    background: #efeaf8;
    color: #6b5399;
  }
  &.icon-blue {
    background: #e6f0fa;
    color: #356999;
  }
  &.icon-amber {
    background: #faefe2;
    color: #b56d2c;
  }
}

.kpi-nums {
  display: flex;
  flex-direction: column;
  min-width: 0;

  .kpi-val {
    font-family: var(--font-body);
    font-variant-numeric: tabular-nums;
    font-size: 1.55rem;
    font-weight: 700;
    color: var(--text-primary);
    line-height: 1.1;
  }

  .kpi-label {
    font-size: 0.78rem;
    color: var(--text-muted);
    margin-top: 2px;
  }
}

.kpi-wave {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 30px;
  pointer-events: none;

  &.wave-green { color: #4a7c62; }
  &.wave-lavender { color: #8c73ba; }
  &.wave-blue { color: #548bc2; }
  &.wave-amber { color: #d48c46; }
}

/* ==========================================================================
   2. SHARED EDITORIAL CARD SHELL
   ========================================================================== */
.editorial-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 20px;
  padding: 20px 22px;
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.card-title-group {
  display: inline-flex;
  align-items: center;
  gap: 9px;

  .title-ico {
    color: var(--accent-sage);
  }

  .card-title {
    font-family: var(--font-serif);
    font-size: 1.12rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0;
    line-height: 1.2;
  }
}

.card-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-secondary);
  text-decoration: none;

  &:hover {
    color: var(--accent-primary);
  }
}

.panel-loader,
.panel-empty {
  min-height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  font-size: 0.86rem;
}

/* ==========================================================================
   3. MIDDLE 3-COLUMN BENTO ROW
   ========================================================================== */
.middle-bento-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1.1fr) 268px;
  gap: 18px;
  align-items: stretch;
}

.chart-legend-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  margin-bottom: 4px;
  font-size: 0.76rem;
  color: var(--text-secondary);

  .legend-item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    &.dot-primary { background: #3b6b54; }
    &.dot-muted { background: #9fb0a5; }
  }
}

.chart-wrap {
  flex: 1;
  min-height: 220px;
}

/* Recent Posts List */
.recent-posts-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.recent-post-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
  border-radius: 14px;
  text-decoration: none;
  border: 1px solid transparent;
  transition: background-color 0.16s ease, border-color 0.16s ease;

  &:hover {
    background: var(--bg-canvas);
    border-color: var(--border-hairline);
  }
}

.post-thumb {
  width: 60px;
  height: 44px;
  border-radius: 10px;
  overflow: hidden;
  flex-shrink: 0;
  background: var(--bg-surface-high);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .post-thumb-fallback {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--accent-sage);
    background: var(--accent-primary-container);
  }
}

.post-row-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;

  .post-row-title {
    font-size: 0.86rem;
    font-weight: 600;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .post-row-sub {
    font-size: 0.74rem;
    color: var(--text-muted);
    margin-top: 2px;
  }
}

.status-pill {
  font-size: 0.7rem;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 9999px;
  white-space: nowrap;
  flex-shrink: 0;

  &.pill-published {
    background: #e7ede8;
    color: #274135;
  }

  &.pill-draft {
    background: var(--bg-surface-high);
    color: var(--text-secondary);
  }

  &.pill-progress {
    background: #e6f0fa;
    color: #356999;
  }
}

/* Signature Dark Forest Pine Quick Actions Card */
.quick-actions-dark-card {
  position: relative;
  overflow: hidden;
  background: linear-gradient(155deg, #274135 0%, #1d3329 100%);
  color: #fcfbf8;
  border-radius: 20px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  box-shadow: var(--shadow-card);

  .qa-botanical {
    position: absolute;
    top: 0;
    right: 0;
    width: 130px;
    height: 100px;
    color: #8eb69b;
    pointer-events: none;
  }

  .qa-head {
    position: relative;
    z-index: 1;

    .qa-title-row {
      display: flex;
      align-items: center;
      gap: 8px;

      h2 {
        font-family: var(--font-serif);
        font-size: 1.12rem;
        font-weight: 600;
        color: #fcfbf8;
        margin: 0;
      }
    }

    p {
      font-size: 0.76rem;
      color: rgba(252, 251, 248, 0.72);
      margin: 4px 0 0;
    }
  }

  .qa-grid {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    flex: 1;
  }

  .qa-tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 16px 10px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.12);
    color: #fcfbf8;
    text-decoration: none;
    font-size: 0.78rem;
    font-weight: 600;
    text-align: center;
    transition: background-color 0.18s ease, transform 0.18s ease;

    &:hover {
      background: rgba(255, 255, 255, 0.18);
    }
  }
}

/* ==========================================================================
   4. BOTTOM 3-COLUMN BENTO ROW
   ========================================================================== */
.bottom-bento-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: 18px;
  align-items: stretch;
}

/* Recent Activity */
.activity-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.activity-row {
  display: grid;
  grid-template-columns: 26px 86px minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  border-bottom: 1px solid var(--border-hairline);

  &:last-child {
    border-bottom: none;
  }

  .act-icon {
    width: 26px;
    height: 26px;
    border-radius: 8px;
    display: inline-flex;
    align-items: center;
    justify-content: center;

    &.tone-green {
      background: #e7ede8;
      color: #274135;
    }
    &.tone-blue {
      background: #e6f0fa;
      color: #356999;
    }
  }

  .act-time {
    font-size: 0.74rem;
    color: var(--text-muted);
    white-space: nowrap;
  }

  .act-desc {
    font-size: 0.83rem;
    font-weight: 500;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .act-view-pill {
    font-size: 0.74rem;
    font-weight: 600;
    color: var(--text-secondary);
    background: var(--bg-canvas);
    border: 1px solid var(--border-hairline);
    padding: 4px 12px;
    border-radius: 9999px;
    text-decoration: none;
    transition: border-color 0.16s ease, color 0.16s ease;

    &:hover {
      border-color: var(--accent-primary);
      color: var(--accent-primary);
    }
  }
}

/* Statistics Donut Card */
.donut-body {
  display: flex;
  align-items: center;
  gap: 18px;
  margin: auto 0;
  padding: 6px 0 12px;
}

.donut-ring-wrap {
  position: relative;
  width: 116px;
  height: 116px;
  flex-shrink: 0;

  .donut-svg {
    width: 100%;
    height: 100%;
  }

  .donut-center {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    strong {
      font-size: 1.25rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: var(--text-primary);
      line-height: 1.1;
    }

    span {
      font-size: 0.68rem;
      color: var(--text-muted);
    }
  }
}

.donut-legend {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.donut-legend-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;

  .legend-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .legend-name {
    flex: 1;
    color: var(--text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .legend-pct {
    font-variant-numeric: tabular-nums;
    color: var(--text-primary);
    font-weight: 600;
  }
}

.stats-callout {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--accent-primary-container);
  color: var(--accent-primary);
  font-size: 0.76rem;
  font-weight: 600;
  margin-top: 6px;

  .callout-ico {
    color: #c88a2b;
    flex-shrink: 0;
  }
}

/* Interactive Calendar Card */
.cal-nav-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;

  .cal-month-label {
    font-size: 0.86rem;
    font-weight: 600;
    color: var(--text-primary);
    text-transform: capitalize;
  }

  .cal-nav-btn {
    width: 26px;
    height: 26px;
    border-radius: 8px;
    border: 1px solid var(--border-hairline);
    background: var(--bg-canvas);
    color: var(--text-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;

    &:hover {
      border-color: var(--accent-sage);
      color: var(--text-primary);
    }
  }
}

.cal-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-muted);
  margin-bottom: 6px;
}

.cal-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  text-align: center;
}

.cal-cell {
  position: relative;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
  border-radius: 50%;
  color: var(--text-primary);

  &.is-other {
    color: var(--text-muted);
    opacity: 0.45;
  }

  &.is-today {
    background: var(--accent-primary);
    color: var(--accent-on-primary);
    font-weight: 700;
  }

  &.has-post:not(.is-today)::after {
    content: '';
    position: absolute;
    bottom: 2px;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: var(--accent-sage);
  }
}

/* ==========================================================================
   RESPONSIVE BREAKPOINTS
   ========================================================================== */
@media (max-width: 1280px) {
  .middle-bento-grid {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);

    .quick-actions-dark-card {
      grid-column: 1 / -1;

      .qa-grid {
        grid-template-columns: repeat(4, 1fr);
      }
    }
  }

  .bottom-bento-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));

    .calendar-card {
      grid-column: 1 / -1;
    }
  }
}

@media (max-width: 960px) {
  .kpi-cards-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .middle-bento-grid,
  .bottom-bento-grid {
    grid-template-columns: 1fr;
  }

  .middle-bento-grid .quick-actions-dark-card .qa-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .hero-backdrop {
    opacity: 0.45;
  }
}

@media (max-width: 600px) {
  .hero-stage {
    padding: 20px 16px;
  }

  .kpi-cards-grid {
    grid-template-columns: 1fr;
  }

  .activity-row {
    grid-template-columns: 24px minmax(0, 1fr) auto;

    .act-time {
      display: none;
    }
  }

  .donut-body {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
