<template>
  <div class="pdq-ai-chat-widget">
    <!-- Proactive Greeting Speech Bubble -->
    <transition name="bubble-fade">
      <div v-if="!isOpen && !isIntroOpen && showGreeting" class="floating-greeting-bubble" @click="openChatFromGreeting">
        <button type="button" class="btn-close-greeting" title="Đóng lời chào" aria-label="Đóng lời chào"
          @click.stop="dismissGreeting">
          <q-icon name="fa-solid fa-xmark" size="11px" />
        </button>

        <div class="greeting-content">
          <div class="greeting-header">
            <span class="greeting-wave-icon">🤖</span>
            <span class="greeting-badge">Trợ lý AI PDQ</span>
          </div>
          <p class="greeting-text">
            Xin chào! Mình là Chatbot AI. Bạn cần tìm bài viết hay hỏi gì về tác giả không?
          </p>
          <div class="greeting-action">
            <span class="action-hint">Bấm để trò chuyện ngay</span>
            <q-icon name="fa-solid fa-arrow-right" size="11px" class="action-arrow" />
          </div>
        </div>
        <div class="greeting-tail"></div>
      </div>
    </transition>

    <!-- 1. Floating Chat Trigger Button (Circular Robot FAB) -->
    <transition name="pop-scale">
      <button v-if="!isOpen" type="button" class="floating-chat-trigger" aria-label="Mở Trợ lý AI PDQ"
        title="Trò chuyện cùng Trợ lý Robot AI PDQ" @click="toggleChat">
        <div class="trigger-icon-box">
          <q-icon name="fa-solid fa-robot" size="24px" class="robot-fab-icon" />
        </div>
        <span class="status-pulse-dot" title="Robot AI Trực tuyến"></span>
      </button>
    </transition>

    <!-- Backdrop overlay when expanded as a dialog -->
    <transition name="pop-scale">
      <div v-if="isOpen && isExpanded" class="chat-dialog-backdrop" @click="toggleExpand"></div>
    </transition>

    <!-- 2. Chat Window Panel -->
    <transition name="chat-panel-slide">
      <div v-if="isOpen" class="ai-chat-panel" :class="{ 'is-expanded': isExpanded }">
        <!-- Header -->
        <header class="panel-header">
          <div class="header-left">
            <div class="bot-avatar-box">
              <q-icon name="fa-solid fa-robot" size="16px" class="bot-icon" />
              <span class="online-indicator"></span>
            </div>
            <div class="bot-title-box">
              <h3 class="bot-name">PDQ Assistant</h3>
              <!-- <p class="bot-status">
                <span class="dot-sep">•</span>
                <span class="status-text">Sẵn sàng hỗ trợ</span>
              </p> -->
            </div>
          </div>

          <div class="header-actions">
            <!-- Maximize / Expand Dialog Toggle Button -->
            <button type="button" class="btn-header-action btn-expand"
              :title="isExpanded ? 'Thu nhỏ cửa sổ' : 'Phóng to thành hộp thoại lớn'" @click="toggleExpand">
              <q-icon :name="isExpanded ? 'fa-solid fa-compress' : 'fa-solid fa-up-right-and-down-left-from-center'"
                size="11px" />
            </button>

            <!-- Clear history button -->
            <button type="button" class="btn-header-action" title="Xóa đoạn hội thoại" @click="clearHistory">
              <q-icon name="fa-solid fa-trash-can" size="12px" />
            </button>

            <!-- Close / Minimize button -->
            <button type="button" class="btn-header-action btn-close" title="Đóng cửa sổ chat" @click="toggleChat">
              <q-icon name="fa-solid fa-xmark" size="14px" />
            </button>
          </div>
        </header>

        <!-- Message Body -->
        <div ref="messagesContainer" class="panel-messages">
          <!-- Welcome Screen (When no conversation yet) -->
          <div v-if="messages.length === 0" class="welcome-card">
            <div class="welcome-icon-box">
              <q-icon name="fa-solid fa-robot" size="24px" class="welcome-chat-icon" />
            </div>
            <h4 class="welcome-title">Xin chào! 👋</h4>
            <p class="welcome-desc">
              Tôi là <strong>PDQ Assistant</strong> — trợ lý AI của Blog & Portfolio cá nhân Phan Dương Quốc. Bạn có thể
              hỏi tôi về kinh nghiệm, kỹ năng của tác giả hoặc các bài viết trên blog!
            </p>

            <div class="quick-prompts-title">
              <q-icon name="fa-solid fa-lightbulb" size="11px" class="text-amber-8 q-mr-xs" />
              <span>Gợi ý câu hỏi nhanh:</span>
            </div>
            <div class="quick-prompts-list">
              <button v-for="(prompt, idx) in defaultPrompts" :key="idx" type="button" class="prompt-chip"
                @click="sendQuickPrompt(prompt)">
                <span>{{ prompt }}</span>
                <q-icon name="fa-solid fa-arrow-turn-down" size="10px" class="chip-arrow" />
              </button>
            </div>
          </div>

          <!-- Messages Stream -->
          <div v-for="(msg, index) in messages" :key="index" class="message-item"
            :class="msg.role === 'user' ? 'user-msg' : 'model-msg'">
            <!-- Avatar for Model -->
            <div v-if="msg.role !== 'user'" class="msg-avatar">
              <q-icon name="fa-solid fa-robot" size="12px" />
            </div>

            <!-- Message Bubble -->
            <div class="msg-bubble-container">
              <div class="msg-bubble" :class="{ 'msg-error': msg.isError }">
                <!-- User Plain Text -->
                <div v-if="msg.role === 'user'" class="user-text">
                  {{ msg.content }}
                </div>

                <!-- Model Formatted Markdown -->
                <div v-else class="model-markdown" v-html="renderMarkdown(msg.content)"></div>
              </div>
              <span class="msg-time">{{ formatTime(msg.timestamp) }}</span>
            </div>
          </div>

          <!-- Typing Indicator -->
          <div v-if="isTyping" class="message-item model-msg typing-msg">
            <div class="msg-avatar">
              <q-icon name="fa-solid fa-robot" size="12px" />
            </div>
            <div class="msg-bubble typing-bubble">
              <div class="typing-dot"></div>
              <div class="typing-dot"></div>
              <div class="typing-dot"></div>
            </div>
          </div>

          <!-- Follow-up suggestions after model response -->
          <div v-if="!isTyping && followUpSuggestions.length > 0 && messages.length > 0" class="followups-container">
            <span class="followup-label">Gợi ý tiếp theo:</span>
            <div class="followup-chips">
              <button v-for="(item, idx) in followUpSuggestions" :key="idx" type="button" class="followup-chip"
                @click="sendQuickPrompt(item)">
                {{ item }}
              </button>
            </div>
          </div>
        </div>

        <!-- Footer Input Area -->
        <footer class="panel-footer">
          <form class="input-form" @submit.prevent="handleSend">
            <input ref="inputRef" v-model="inputMessage" type="text" placeholder="Hỏi về tác giả, bài viết, kỹ năng..."
              class="chat-input" :disabled="isTyping" maxlength="500" @keydown.enter.prevent="handleSend" />

            <button type="submit" class="btn-send" :disabled="!inputMessage.trim() || isTyping"
              title="Gửi tin nhắn (Enter)">
              <q-spinner-tail v-if="isTyping" size="14px" color="white" />
              <q-icon v-else name="fa-solid fa-paper-plane" size="12px" />
            </button>
          </form>
          <div class="footer-hint">
            <span>Powered by PDQ AI • Nhấn Enter để gửi</span>
          </div>
        </footer>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, nextTick, onMounted, onBeforeUnmount, watch } from "vue";
import type { ChatMessage } from "@/types/ai-chat";
import { aiChatService } from "@/services/ai-chat.service";
import { useIntroVideo } from "@/composables/useIntroVideo";

const { isIntroOpen } = useIntroVideo();
const isOpen = ref(false);
const isExpanded = ref(false);
const isTyping = ref(false);
const showGreeting = ref(false);
let greetingDismissed = false;
let greetingTimer: ReturnType<typeof setTimeout> | null = null;

const inputMessage = ref("");
const messagesContainer = ref<HTMLElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);

const defaultPrompts = [
  "Giới thiệu về tác giả Phan Dương Quốc",
  "Kỹ năng lập trình & công nghệ chính?",
  "Gợi ý các bài viết hay trên Blog",
  "Làm thế nào để liên hệ với tác giả?"
];

const followUpSuggestions = ref<string[]>([]);

const messages = reactive<ChatMessage[]>([]);

const handleEscapeKey = (event: KeyboardEvent) => {
  if (event.key === "Escape" && isOpen.value) {
    isOpen.value = false;
    isExpanded.value = false;
  }
};

function scheduleGreeting(delayMs: number) {
  if (greetingTimer) clearTimeout(greetingTimer);
  greetingTimer = setTimeout(() => {
    if (!isOpen.value && !isIntroOpen.value && !greetingDismissed) {
      showGreeting.value = true;
    }
  }, delayMs);
}

watch(isIntroOpen, (open) => {
  if (open) {
    showGreeting.value = false;
    if (greetingTimer) clearTimeout(greetingTimer);
  } else if (!isOpen.value && !greetingDismissed) {
    scheduleGreeting(1200);
  }
});

onMounted(() => {
  window.addEventListener("keydown", handleEscapeKey);
  if (!isIntroOpen.value) {
    scheduleGreeting(1500);
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleEscapeKey);
  if (greetingTimer) clearTimeout(greetingTimer);
});

function openChatFromGreeting() {
  greetingDismissed = true;
  showGreeting.value = false;
  isOpen.value = true;
  nextTick(() => {
    scrollToBottom();
    inputRef.value?.focus();
  });
}

function dismissGreeting() {
  greetingDismissed = true;
  showGreeting.value = false;
}

function toggleChat() {
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    showGreeting.value = false;
    nextTick(() => {
      scrollToBottom();
      inputRef.value?.focus();
    });
  } else {
    isExpanded.value = false;
  }
}

function toggleExpand() {
  isExpanded.value = !isExpanded.value;
  nextTick(() => {
    scrollToBottom();
    inputRef.value?.focus();
  });
}

function clearHistory() {
  messages.splice(0, messages.length);
  followUpSuggestions.value = [];
}

function sendQuickPrompt(promptText: string) {
  inputMessage.value = promptText;
  handleSend();
}

async function handleSend() {
  const text = inputMessage.value.trim();
  if (!text || isTyping.value) return;

  // 1. Add User Message
  messages.push({
    role: "user",
    content: text,
    timestamp: new Date()
  });

  inputMessage.value = "";
  followUpSuggestions.value = [];
  scrollToBottom();

  try {
    isTyping.value = true;

    // 2. Prepare History
    const historyPayload = messages.slice(-10).map((m) => ({
      role: m.role === "user" ? "user" : "model",
      content: m.content
    }));

    // 3. Call AI Service
    const res = await aiChatService.sendMessage({
      message: text,
      history: historyPayload
    });

    if (res.success && res.reply) {
      messages.push({
        role: "model",
        content: res.reply,
        timestamp: new Date()
      });

      if (res.suggestedFollowUps && res.suggestedFollowUps.length > 0) {
        followUpSuggestions.value = res.suggestedFollowUps;
      }
    } else {
      messages.push({
        role: "model",
        content: res.error || "Rất tiếc, AI tạm thời không phản hồi. Vui lòng thử lại sau!",
        timestamp: new Date(),
        isError: true
      });
    }
  } catch (err: any) {
    console.error("AI Chat error:", err);
    messages.push({
      role: "model",
      content: "Đã xảy ra lỗi kết nối đến máy chủ AI. Vui lòng kiểm tra lại kết nối mạng!",
      timestamp: new Date(),
      isError: true
    });
  } finally {
    isTyping.value = false;
    scrollToBottom();
    nextTick(() => {
      inputRef.value?.focus();
    });
  }
}

function scrollToBottom() {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
    }
  });
}

function formatTime(timestamp?: Date | string): string {
  const date = timestamp ? new Date(timestamp) : new Date();
  return date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

// Lightweight, safe Markdown formatting
function renderMarkdown(raw: string): string {
  if (!raw) return "";

  let html = raw
    // Escape HTML special characters
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Code blocks (```language ... ```)
  html = html.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_match, _lang, code) => {
    return `<pre class="chat-code-block"><code>${code.trim()}</code></pre>`;
  });

  // Inline code (`code`)
  html = html.replace(/`([^`]+)`/g, '<code class="chat-inline-code">$1</code>');

  // Bold (**text** or __text__)
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/__([^_]+)__/g, "<strong>$1</strong>");

  // Italic (*text* or _text_)
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");

  // Links [text](url)
  html = html.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" class="chat-link">$1</a>'
  );

  // Headers (### Header)
  html = html.replace(/^### (.*$)/gim, '<h5 class="chat-h5">$1</h5>');
  html = html.replace(/^## (.*$)/gim, '<h4 class="chat-h4">$1</h4>');

  // Unordered list items (- item or * item)
  html = html.replace(/^[-*] (.*$)/gim, '<li class="chat-li">$1</li>');

  // Line breaks
  html = html.replace(/\n/g, "<br />");

  return html;
}
</script>

<style scoped lang="scss">
.pdq-ai-chat-widget {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 9999;
  font-family: var(--font-body, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
}

.welcome-chat-icon {
  color: var(--accent-primary, #274135);
}

/* 0. Proactive Greeting Speech Bubble (Botanical Forest Theme) */
.floating-greeting-bubble {
  position: absolute;
  bottom: 68px;
  right: 4px;
  width: 268px;
  background: var(--bg-surface, #fcfbf8);
  border: 1px solid var(--border-subtle, #d8d3c6);
  border-radius: 18px 18px 4px 18px;
  padding: 14px 16px 12px;
  box-shadow: var(--shadow-card-hover, 0 10px 26px rgba(31, 36, 33, 0.12));
  cursor: pointer;
  z-index: 10000;
  transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;

  &:hover {
    transform: translateY(-2px);
    border-color: var(--accent-sage, #4a6b5d);

    .action-arrow {
      transform: translateX(4px);
      color: var(--accent-primary, #274135);
    }

    .action-hint {
      color: var(--accent-primary, #274135);
    }
  }

  .btn-close-greeting {
    position: absolute;
    top: 8px;
    right: 8px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--bg-surface-high, #f1efe8);
    border: none;
    color: var(--text-muted, #7b847e);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 0.2s ease, color 0.2s ease;

    &:hover {
      background: var(--accent-primary-container, #e7ede8);
      color: var(--accent-primary, #274135);
    }
  }

  .greeting-content {
    display: flex;
    flex-direction: column;
    gap: 6px;

    .greeting-header {
      display: flex;
      align-items: center;
      gap: 6px;

      .greeting-wave-icon {
        font-size: 14px;
        animation: wave-bot 2s infinite ease-in-out;
      }

      .greeting-badge {
        font-family: var(--font-body, sans-serif);
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.4px;
        color: var(--accent-sage, #4a6b5d);
      }
    }

    .greeting-text {
      font-size: 12.5px;
      line-height: 1.5;
      color: var(--text-primary, #1f2421);
      margin: 0;
      font-weight: 500;
    }

    .greeting-action {
      display: flex;
      align-items: center;
      gap: 5px;
      margin-top: 2px;

      .action-hint {
        font-size: 11.5px;
        font-weight: 600;
        color: var(--accent-sage, #4a6b5d);
        transition: color 0.2s ease;
      }

      .action-arrow {
        color: var(--accent-sage, #4a6b5d);
        transition: transform 0.2s ease, color 0.2s ease;
      }
    }
  }

  .greeting-tail {
    position: absolute;
    bottom: -7px;
    right: 20px;
    width: 12px;
    height: 12px;
    background: var(--bg-surface, #fcfbf8);
    border-right: 1px solid var(--border-subtle, #d8d3c6);
    border-bottom: 1px solid var(--border-subtle, #d8d3c6);
    transform: rotate(45deg);
  }
}

@keyframes wave-bot {

  0%,
  100% {
    transform: rotate(0deg);
  }

  25% {
    transform: rotate(-12deg);
  }

  75% {
    transform: rotate(12deg);
  }
}

/* Bubble fade animation */
.bubble-fade-enter-active,
.bubble-fade-leave-active {
  transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}

.bubble-fade-enter-from,
.bubble-fade-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.92);
}

/* 1. Floating Trigger Button (Forest Pine Circular Robot FAB) */
.floating-chat-trigger {
  position: relative;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent-primary, #274135) 0%, var(--accent-sage, #4a6b5d) 100%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: var(--accent-on-primary, #fcfbf8);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  cursor: pointer;
  box-shadow: 0 8px 22px rgba(39, 65, 53, 0.3);
  transition: transform 0.25s ease, box-shadow 0.25s ease, background-color 0.2s ease;

  &:hover {
    transform: translateY(-2px) scale(1.04);
    box-shadow: 0 12px 28px rgba(39, 65, 53, 0.38);
  }

  &:active {
    transform: scale(0.96);
  }

  .trigger-icon-box {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;

    .robot-fab-icon {
      color: var(--accent-on-primary, #fcfbf8);
    }
  }

  .status-pulse-dot {
    position: absolute;
    top: 1px;
    right: 1px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #22c55e;
    border: 2px solid var(--bg-surface, #fcfbf8);
  }
}

@keyframes ring-pulse {

  0%,
  100% {
    transform: scale(1);
    opacity: 0.4;
  }

  50% {
    transform: scale(1.12);
    opacity: 0.75;
  }
}

@keyframes pulse-green {
  0% {
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
  }

  70% {
    box-shadow: 0 0 0 8px rgba(16, 185, 129, 0);
  }

  100% {
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
  }
}

/* 2. Chat Panel */
.ai-chat-panel {
  width: 380px;
  height: 550px;
  max-width: calc(100vw - 32px);
  max-height: calc(100vh - 48px);
  background: var(--bg-surface, #0b1326);
  border: 1px solid var(--border-subtle, rgba(248, 250, 252, 0.12));
  border-radius: 20px;
  box-shadow: 0 20px 45px rgba(0, 0, 0, 0.4), 0 0 1px rgba(248, 250, 252, 0.08);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: panelIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  transition: width 0.3s ease, height 0.3s ease, transform 0.3s ease;

  &.is-expanded {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: min(900px, 94vw);
    height: min(780px, 88vh);
    max-width: 94vw;
    max-height: 88vh;
    border-radius: 22px;
    z-index: 10001;
    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.75), 0 0 0 1px rgba(248, 250, 252, 0.12);

    .panel-messages {
      padding: 22px 28px;
    }

    .welcome-card {
      max-width: 650px;
      margin: 16px auto;
      padding: 24px 28px;
    }

    .user-msg .msg-bubble {
      max-width: 600px;
      font-size: 13.5px;
    }

    .model-msg .msg-bubble-container {
      max-width: calc(100% - 44px);
    }

    .model-msg .msg-bubble {
      font-size: 13.5px;
      padding: 14px 18px;
    }

    .panel-footer {
      padding: 14px 20px 12px;
    }
  }

  @media (max-width: 480px) {
    width: calc(100vw - 24px);
    height: calc(100vh - 40px);
    bottom: 12px;
    right: 12px;
  }
}

.chat-dialog-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(6, 14, 32, 0.72);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  z-index: 10000;
}

/* Header */
.panel-header {
  padding: 14px 18px;
  background: var(--accent-primary, #274135);
  color: var(--accent-on-primary, #fcfbf8);
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);

  .header-left {
    display: flex;
    align-items: center;
    gap: 10px;

    .bot-avatar-box {
      position: relative;
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.16);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;

      .online-indicator {
        position: absolute;
        bottom: -2px;
        right: -2px;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #22c55e;
        border: 2px solid var(--accent-primary, #274135);
      }
    }

    .bot-title-box {
      .bot-name {
        font-family: var(--font-headline, sans-serif);
        font-size: 14px;
        font-weight: 700;
        color: #ffffff;
        margin: 0 0 1px;
      }
    }
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 6px;

    .btn-header-action {
      width: 28px;
      height: 28px;
      border-radius: 7px;
      background: rgba(255, 255, 255, 0.08);
      border: none;
      color: #cbd5e1;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        background: rgba(255, 255, 255, 0.18);
        color: #ffffff;
      }

      &.btn-close:hover {
        background: var(--accent-primary, #274135);
        color: #ffffff;
      }
    }
  }
}

/* Messages Body */
.panel-messages {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
  background: var(--bg-surface-lowest, #060e20);

  &::-webkit-scrollbar {
    width: 5px;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--border-subtle, rgba(248, 250, 252, 0.12));
    border-radius: 4px;
  }
}

/* Welcome Card */
.welcome-card {
  background: var(--bg-surface, #0b1326);
  border: 1px solid var(--border-hairline, rgba(248, 250, 252, 0.08));
  border-radius: 14px;
  padding: 16px;
  text-align: center;
  box-shadow: var(--shadow-card, 0 4px 12px rgba(0, 0, 0, 0.2));

  .welcome-icon-box {
    width: 44px;
    height: 44px;
    margin: 0 auto 10px;
    border-radius: 12px;
    background: var(--accent-primary-container, #e7ede8);
    border: 1px solid var(--border-subtle);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .welcome-title {
    font-family: var(--font-headline, sans-serif);
    font-size: 15px;
    font-weight: 700;
    color: var(--text-primary, #dae2fd);
    margin: 0 0 6px;
  }

  .welcome-desc {
    font-size: 12.5px;
    color: var(--text-secondary, #94a3b8);
    line-height: 1.5;
    margin: 0 0 14px;
  }

  .quick-prompts-title {
    font-family: var(--font-headline, sans-serif);
    font-size: 11.5px;
    font-weight: 700;
    color: var(--text-primary, #dae2fd);
    text-align: left;
    margin-bottom: 8px;
    display: flex;
    align-items: center;
  }

  .quick-prompts-list {
    display: flex;
    flex-direction: column;
    gap: 6px;

    .prompt-chip {
      padding: 8px 12px;
      background: var(--bg-surface-container, #131b2e);
      border: 1px solid var(--border-subtle, rgba(248, 250, 252, 0.08));
      border-radius: 8px;
      font-size: 12px;
      color: var(--text-primary, #dae2fd);
      text-align: left;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      transition: all 0.2s ease;

      &:hover {
        background: var(--accent-primary-container, #e7ede8);
        border-color: var(--accent-primary, #274135);
        color: var(--accent-primary, #274135);

        .chip-arrow {
          transform: translateX(2px);
          color: var(--accent-primary, #274135);
        }
      }

      .chip-arrow {
        color: var(--text-muted, #64748b);
        transition: transform 0.2s ease;
      }
    }
  }
}

/* Message Items */
.message-item {
  display: flex;
  gap: 8px;
  align-items: flex-start;

  &.user-msg {
    justify-content: flex-end;

    .msg-bubble-container {
      align-items: flex-end;
    }

    .msg-bubble {
      background: var(--accent-primary, #274135);
      color: #ffffff;
      border-radius: 14px 14px 2px 14px;
      padding: 10px 14px;
      font-size: 13px;
      line-height: 1.45;
      max-width: 270px;
      box-shadow: var(--shadow-card);
    }
  }

  &.model-msg {
    justify-content: flex-start;

    .msg-avatar {
      width: 26px;
      height: 26px;
      border-radius: 8px;
      background: var(--accent-primary-container, #e7ede8);
      color: var(--accent-primary, #274135);
      border: 1px solid var(--border-subtle);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 2px;
    }

    .msg-bubble-container {
      align-items: flex-start;
      max-width: calc(100% - 34px);
    }

    .msg-bubble {
      background: var(--bg-surface, #0b1326);
      border: 1px solid var(--border-hairline, rgba(248, 250, 252, 0.08));
      border-radius: 14px 14px 14px 2px;
      padding: 12px 14px;
      font-size: 13px;
      line-height: 1.5;
      color: var(--text-primary, #dae2fd);
      box-shadow: var(--shadow-card, 0 2px 8px rgba(0, 0, 0, 0.15));

      &.msg-error {
        background: rgba(239, 68, 68, 0.15);
        border-color: rgba(239, 68, 68, 0.3);
        color: #fca5a5;
      }
    }
  }

  .msg-bubble-container {
    display: flex;
    flex-direction: column;
    gap: 3px;

    .msg-time {
      font-size: 10px;
      color: var(--text-muted, #64748b);
      padding: 0 4px;
    }
  }
}

/* Typing Bubble */
.typing-bubble {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 10px 14px !important;

  .typing-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--accent-primary, #274135);
    animation: bounce 1.4s infinite ease-in-out both;

    &:nth-child(1) {
      animation-delay: -0.32s;
    }

    &:nth-child(2) {
      animation-delay: -0.16s;
    }
  }
}

@keyframes bounce {

  0%,
  80%,
  100% {
    transform: scale(0);
  }

  40% {
    transform: scale(1);
  }
}

/* Follow Up Chips */
.followups-container {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 6px 0 2px 34px;

  .followup-label {
    font-size: 11px;
    font-weight: 600;
    color: var(--text-muted, #64748b);
  }

  .followup-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;

    .followup-chip {
      padding: 5px 10px;
      background: var(--bg-surface-container, #131b2e);
      border: 1px solid var(--accent-secondary-border, rgba(99, 102, 241, 0.22));
      border-radius: 12px;
      font-size: 11.5px;
      color: var(--accent-secondary-text, #a5b4fc);
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        background: var(--accent-secondary-container, rgba(99, 102, 241, 0.15));
        border-color: var(--accent-primary, #274135);
        color: var(--text-primary, #ffffff);
      }
    }
  }
}

/* Markdown Styling inside Model Message */
:deep(.model-markdown) {
  p {
    margin: 0 0 8px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  h4.chat-h4 {
    font-size: 13.5px;
    font-weight: 700;
    margin: 8px 0 4px;
    color: var(--text-primary, #dae2fd);
  }

  h5.chat-h5 {
    font-size: 12.5px;
    font-weight: 700;
    margin: 6px 0 3px;
    color: var(--text-primary, #dae2fd);
  }

  strong {
    color: var(--text-primary, #ffffff);
    font-weight: 700;
  }

  li.chat-li {
    margin: 2px 0;
    padding-left: 4px;
  }

  .chat-link {
    color: var(--accent-primary, #274135);
    text-decoration: underline;
    font-weight: 600;

    &:hover {
      color: var(--accent-primary-hover, #1d3329);
    }
  }

  .chat-inline-code {
    font-family: var(--font-mono, monospace);
    font-size: 11.5px;
    background: var(--bg-surface-container, #131b2e);
    color: var(--accent-primary, #274135);
    border: 1px solid var(--border-hairline, rgba(248, 250, 252, 0.08));
    padding: 1px 5px;
    border-radius: 4px;
  }

  .chat-code-block {
    background: var(--bg-surface-lowest, #060e20);
    color: var(--text-primary, #dae2fd);
    border: 1px solid var(--border-subtle, rgba(248, 250, 252, 0.1));
    border-radius: 8px;
    padding: 8px 10px;
    margin: 6px 0;
    overflow-x: auto;
    font-family: var(--font-mono, monospace);
    font-size: 11.5px;
  }
}

/* Footer */
.panel-footer {
  padding: 10px 14px 8px;
  background: var(--bg-surface, #0b1326);
  border-top: 1px solid var(--border-hairline, rgba(248, 250, 252, 0.08));

  .input-form {
    display: flex;
    align-items: center;
    gap: 8px;
    background: var(--bg-surface-container, #131b2e);
    border: 1px solid var(--border-subtle, rgba(248, 250, 252, 0.1));
    border-radius: 12px;
    padding: 4px 6px 4px 12px;
    transition: all 0.2s ease;

    &:focus-within {
      background: var(--bg-surface-high, #171f33);
      border-color: var(--accent-primary, #274135);
      box-shadow: 0 0 0 3px var(--accent-primary-container, #e7ede8);
    }

    .chat-input {
      flex: 1;
      border: none;
      background: transparent;
      outline: none;
      font-size: 12.5px;
      color: var(--text-primary, #dae2fd);

      &::placeholder {
        color: var(--text-muted, #64748b);
        font-size: 12px;
      }
    }

    .btn-send {
      width: 32px;
      height: 32px;
      border-radius: 9px;
      background: var(--accent-primary, #274135);
      border: none;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover:not(:disabled) {
        background: var(--accent-primary-hover, #1d3329);
        transform: scale(1.04);
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }
  }

  .footer-hint {
    font-size: 10px;
    color: var(--text-muted, #64748b);
    text-align: center;
    margin-top: 5px;
  }
}

/* Animations */
.pop-scale-enter-active,
.pop-scale-leave-active {
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.pop-scale-enter-from,
.pop-scale-leave-to {
  opacity: 0;
  transform: scale(0.8);
}

.chat-panel-slide-enter-active,
.chat-panel-slide-leave-active {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.chat-panel-slide-enter-from,
.chat-panel-slide-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}
</style>
