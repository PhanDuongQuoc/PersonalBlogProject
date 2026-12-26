<template>
  <section class="about-story-section">
    <div class="story-header">
      <span class="section-eyebrow">{{ text.myStoryTitle }}</span>
      <h2 class="section-heading">{{ text.myStorySubtitle }}</h2>
    </div>

    <div class="story-grid">
      <div class="story-card main-narrative">
        <div class="card-icon-badge">
          <q-icon name="fa-solid fa-book-open" size="18px" />
        </div>
        <p class="story-text">
          {{ story || defaultStory }}
        </p>
      </div>

      <div class="story-side-cards">
        <div class="side-card">
          <div class="side-card-header">
            <q-icon name="fa-solid fa-code" size="18px" class="card-icon" />
            <h3>Clean Architecture & Code Quality</h3>
          </div>
          <p>
            {{ locale === 'vi' 
              ? 'Tập trung vào kiến trúc sạch, dễ bảo trì, tuân thủ nguyên lý SOLID và tối ưu hóa hiệu năng render cũng như database.' 
              : 'Focused on maintainable architecture, SOLID principles, high-performance rendering and database query optimization.' }}
          </p>
        </div>

        <div class="side-card">
          <div class="side-card-header">
            <q-icon name="fa-solid fa-laptop-code" size="18px" class="card-icon" />
            <h3>User Experience & Modern Design</h3>
          </div>
          <p>
            {{ locale === 'vi'
              ? 'Tạo nên giao diện hiện đại, trực quan, hỗ trợ đa thiết bị và chuyển đổi mượt mà giữa Dark và Light mode.'
              : 'Crafting modern, intuitive, responsive user interfaces with seamless dark and light mode adaptability.' }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { usePortfolioLocale } from '@/composables/usePortfolioLocale';

const props = defineProps<{ story: string | null }>();
const { locale, text } = usePortfolioLocale();

const defaultStory = computed(() => locale.value === 'vi'
  ? 'Mình bắt đầu hành trình lập trình từ niềm say mê sáng tạo các giao diện web trực quan và logic backend mạnh mẽ. Với kinh nghiệm làm việc cùng hệ sinh thái Vue.js và ASP.NET Core, mình luôn hướng đến việc viết mã nguồn sạch (clean code), tối ưu hóa trải nghiệm người dùng và xây dựng kiến trúc hệ thống bền vững, dễ mở rộng.'
  : 'My programming journey began from the passion for crafting intuitive web interfaces and resilient backend systems. Specializing in the Vue.js and ASP.NET Core ecosystem, I focus on clean code, seamless UX, and scalable software architectures.');
</script>

<style scoped lang="scss">
.about-story-section {
  border-bottom: 1px solid var(--border-hairline);
  padding: 64px 0;
}

.story-header {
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

.story-grid {
  display: grid;
  grid-template-columns: 1.3fr 1fr;
  gap: 20px;
  align-items: stretch;
}

.story-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 18px;
  padding: 28px;
  box-shadow: var(--shadow-card);
}

.card-icon-badge {
  align-items: center;
  background: var(--accent-primary-container);
  border-radius: 12px;
  color: var(--accent-sage);
  display: inline-flex;
  height: 40px;
  justify-content: center;
  margin-bottom: 18px;
  width: 40px;
}

.story-text {
  font-family: var(--font-body);
  color: var(--text-secondary);
  font-size: 0.98rem;
  line-height: 1.8;
  margin: 0;
  white-space: pre-line;
}

.story-side-cards {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.side-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 18px;
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  padding: 22px 24px;
  box-shadow: var(--shadow-card);
}

.side-card-header {
  align-items: center;
  display: flex;
  gap: 10px;
  margin-bottom: 8px;

  .card-icon {
    color: var(--accent-sage);
  }

  h3 {
    font-family: var(--font-serif);
    color: var(--text-primary);
    font-size: 1.05rem;
    font-weight: 600;
    margin: 0;
  }
}

.side-card p {
  font-family: var(--font-body);
  color: var(--text-secondary);
  font-size: 0.88rem;
  line-height: 1.6;
  margin: 0;
}

@media (max-width: 860px) {
  .story-grid {
    grid-template-columns: 1fr;
  }
}
</style>
