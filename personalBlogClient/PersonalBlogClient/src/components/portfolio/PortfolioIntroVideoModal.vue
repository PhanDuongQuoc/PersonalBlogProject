<template>
  <q-dialog
    v-model="dialogModel"
    transition-show="scale"
    transition-hide="fade"
    class="portfolio-intro-video-dialog"
    @show="handleDialogShow"
    @hide="handleDialogHide"
  >
    <div
      class="intro-video-modal"
      role="dialog"
      aria-modal="true"
      :aria-label="copy.dialogAria"
    >
      <!-- Cinematic Video Frame -->
      <div class="intro-video-stage" @click="handleStageClick">
        <button
          type="button"
          class="intro-close-btn"
          :aria-label="copy.close"
          :title="copy.close"
          @click.stop="handleClose"
        >
          <q-icon name="fa-solid fa-xmark" size="15px" />
        </button>

        <video
          ref="videoRef"
          class="intro-video-el"
          src="/media/introduce.mp4"
          playsinline
          webkit-playsinline
          preload="auto"
          :muted="isMuted"
          @timeupdate="handleTimeUpdate"
          @loadedmetadata="handleLoadedMetadata"
          @ended="handleEnded"
          @play="isPlaying = true"
          @pause="isPlaying = false"
        />

        <!-- Bottom Readability Scrim -->
        <div class="video-bottom-scrim" aria-hidden="true"></div>

        <!-- Subtle Captions (always helpful when muted or reading quickly) -->
        <transition name="caption-fade">
          <div v-if="showCaption" class="video-caption-bar">
            <p class="video-caption-text">{{ copy.caption }}</p>
          </div>
        </transition>

        <!-- Center Play / Replay Button when paused or ended -->
        <transition name="overlay-fade">
          <div v-if="!isPlaying" class="video-center-overlay">
            <button
              type="button"
              class="center-play-btn"
              :aria-label="hasEnded ? copy.replay : copy.play"
              @click.stop="handleCenterAction"
            >
              <q-icon
                :name="hasEnded ? 'fa-solid fa-rotate-right' : 'fa-solid fa-play'"
                :size="hasEnded ? '20px' : '22px'"
              />
            </button>
            <span class="center-play-label">{{ hasEnded ? copy.replay : copy.play }}</span>
          </div>
        </transition>

        <!-- Bottom-Right Sound Toggle Pill (functional & neatly covers bottom-right corner mark) -->
        <button
          type="button"
          class="sound-corner-pill"
          :class="{ 'is-muted': isMuted }"
          :aria-label="isMuted ? copy.unmute : copy.mute"
          @click.stop="toggleMute"
        >
          <q-icon
            :name="isMuted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high'"
            size="13px"
          />
          <span>{{ isMuted ? copy.unmute : copy.soundOn }}</span>
        </button>

        <!-- Thin Editorial Progress Bar -->
        <div class="video-progress-track" aria-hidden="true">
          <div class="video-progress-fill" :style="{ width: `${progressPercent}%` }"></div>
        </div>
      </div>

      <!-- Editorial Footer -->
      <footer class="intro-modal-footer">
        <label class="dont-show-checkbox">
          <input v-model="dontShowAgain" type="checkbox" />
          <span class="checkbox-box" aria-hidden="true">
            <q-icon v-if="dontShowAgain" name="fa-solid fa-check" size="10px" />
          </span>
          <span class="checkbox-label">{{ copy.dontShowAgain }}</span>
        </label>

        <div class="intro-footer-actions">
          <button
            type="button"
            class="btn-replay-ghost"
            @click="replayWithSound"
          >
            <q-icon name="fa-solid fa-rotate-right" size="12px" />
            <span>{{ copy.replay }}</span>
          </button>

          <button
            type="button"
            class="btn-explore-primary"
            @click="handleClose"
          >
            <span>{{ copy.explore }}</span>
            <q-icon name="fa-solid fa-arrow-right" size="12px" />
          </button>
        </div>
      </footer>
    </div>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import { useIntroVideo } from '@/composables/useIntroVideo';
import { usePortfolioLocale } from '@/composables/usePortfolioLocale';

const { locale } = usePortfolioLocale();
const { isIntroOpen, startWithSound, isPermanentlyDismissed, closeIntroVideo } = useIntroVideo();

const videoRef = ref<HTMLVideoElement | null>(null);
const isMuted = ref(true);
const isPlaying = ref(false);
const hasEnded = ref(false);
const duration = ref(0);
const currentTime = ref(0);
const dontShowAgain = ref(isPermanentlyDismissed());
let hasRewoundOnFirstUnmute = false;

const dialogModel = computed({
  get: () => isIntroOpen.value,
  set: (val: boolean) => {
    if (!val) {
      closeIntroVideo(dontShowAgain.value);
    }
  }
});

const copy = computed(() =>
  locale.value === 'vi'
    ? {
        dialogAria: 'Video giới thiệu tác giả',
        caption: '“Xin chào. Mình là một web developer đam mê công nghệ, với nền tảng ASP.NET Core và VueJS.”',
        unmute: 'Bật tiếng',
        soundOn: 'Đang bật tiếng',
        mute: 'Tắt tiếng',
        play: 'Phát video',
        replay: 'Xem lại',
        dontShowAgain: 'Không hiện lại lần sau',
        explore: 'Khám phá Portfolio',
        close: 'Đóng'
      }
    : {
        dialogAria: 'Author introduction video',
        caption: '“Hello! I’m a tech-passionate web developer building with ASP.NET Core and Vue.js.”',
        unmute: 'Unmute',
        soundOn: 'Sound on',
        mute: 'Mute',
        play: 'Play video',
        replay: 'Replay',
        dontShowAgain: "Don't show again",
        explore: 'Explore Portfolio',
        close: 'Close'
      }
);

const progressPercent = computed(() => {
  if (!duration.value || duration.value <= 0) return 0;
  return Math.min(100, Math.max(0, (currentTime.value / duration.value) * 100));
});

const showCaption = computed(() => isMuted.value || locale.value === 'en');

async function startPlayback() {
  await nextTick();
  const el = videoRef.value;
  if (!el) return;

  hasEnded.value = false;
  currentTime.value = 0;
  el.currentTime = 0;
  hasRewoundOnFirstUnmute = false;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion && !startWithSound.value) {
    isMuted.value = true;
    el.muted = true;
    isPlaying.value = false;
    return;
  }

  if (startWithSound.value) {
    isMuted.value = false;
    el.muted = false;
    hasRewoundOnFirstUnmute = true;
    try {
      await el.play();
      isPlaying.value = true;
      return;
    } catch {
      // Fallback to muted autoplay if browser rejects unmuted playback
    }
  }

  isMuted.value = true;
  el.muted = true;
  try {
    await el.play();
    isPlaying.value = true;
  } catch {
    isPlaying.value = false;
  }
}

function handleDialogShow() {
  dontShowAgain.value = isPermanentlyDismissed();
  void startPlayback();
}

function handleDialogHide() {
  const el = videoRef.value;
  if (el) {
    el.pause();
    el.currentTime = 0;
  }
  isPlaying.value = false;
  hasEnded.value = false;
}

function handleLoadedMetadata() {
  if (videoRef.value && Number.isFinite(videoRef.value.duration)) {
    duration.value = videoRef.value.duration;
  }
}

function handleTimeUpdate() {
  if (videoRef.value) {
    currentTime.value = videoRef.value.currentTime;
  }
}

function handleEnded() {
  isPlaying.value = false;
  hasEnded.value = true;
  if (duration.value > 0) {
    currentTime.value = duration.value;
  }
}

async function toggleMute() {
  const el = videoRef.value;
  if (!el) return;

  if (isMuted.value) {
    isMuted.value = false;
    el.muted = false;
    // Rewind to 0:00 on first unmute so the visitor hears the full greeting
    if (!hasRewoundOnFirstUnmute || hasEnded.value) {
      el.currentTime = 0;
      currentTime.value = 0;
      hasEnded.value = false;
      hasRewoundOnFirstUnmute = true;
    }
    try {
      await el.play();
      isPlaying.value = true;
    } catch {
      // Ignore play rejection
    }
  } else {
    isMuted.value = true;
    el.muted = true;
  }
}

async function replayWithSound() {
  const el = videoRef.value;
  if (!el) return;

  isMuted.value = false;
  el.muted = false;
  hasRewoundOnFirstUnmute = true;
  hasEnded.value = false;
  el.currentTime = 0;
  currentTime.value = 0;
  try {
    await el.play();
    isPlaying.value = true;
  } catch {
    isMuted.value = true;
    el.muted = true;
    void el.play();
  }
}

async function handleCenterAction() {
  if (hasEnded.value) {
    await replayWithSound();
    return;
  }

  const el = videoRef.value;
  if (!el) return;
  try {
    await el.play();
    isPlaying.value = true;
  } catch {
    // Ignore
  }
}

function handleStageClick() {
  const el = videoRef.value;
  if (!el) return;

  if (hasEnded.value) {
    void replayWithSound();
    return;
  }

  // If currently muted and playing, tapping the video unmutes & restarts cleanly
  if (isMuted.value && isPlaying.value) {
    void toggleMute();
    return;
  }

  if (isPlaying.value) {
    el.pause();
  } else {
    void el.play();
  }
}

function handleClose() {
  closeIntroVideo(dontShowAgain.value);
}
</script>

<style scoped lang="scss">
.intro-video-modal {
  pointer-events: all;
  width: min(92vw, 760px);
  max-width: 760px !important;
  height: min(86dvh, 580px);
  max-height: 580px !important;
  background: var(--bg-surface, #fcfbf8);
  color: var(--text-primary, #1f2421);
  border: 1px solid var(--border-hairline, #e7e3d9);
  border-radius: 24px !important;
  box-shadow: 0 24px 60px rgba(15, 23, 18, 0.28);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* Floating Close Button on Video Top-Right */
.intro-close-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 6;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid rgba(246, 244, 239, 0.28);
  background: rgba(19, 24, 22, 0.72);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #f6f4ef;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.18s ease, border-color 0.18s ease, transform 0.18s ease;

  &:hover {
    background: var(--accent-primary, #274135);
    border-color: rgba(246, 244, 239, 0.55);
    transform: scale(1.05);
  }
}

/* Video Stage */
.intro-video-stage {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  background: #101513;
  cursor: pointer;
  overflow: hidden;
  user-select: none;
}

.intro-video-el {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  object-position: center 22%;
  background: #101513;
}

.video-bottom-scrim {
  position: absolute;
  inset: auto 0 0 0;
  height: 46%;
  background: linear-gradient(
    to top,
    rgba(11, 16, 14, 0.82) 0%,
    rgba(11, 16, 14, 0.34) 55%,
    transparent 100%
  );
  pointer-events: none;
}

/* Captions */
.video-caption-bar {
  position: absolute;
  left: 14px;
  right: 146px;
  bottom: 12px;
  pointer-events: none;
  z-index: 2;
}

.video-caption-text {
  margin: 0;
  display: inline-block;
  padding: 5px 10px;
  border-radius: 10px;
  background: rgba(16, 21, 19, 0.68);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #f6f4ef;
  font-family: var(--font-body);
  font-size: 0.78rem;
  line-height: 1.4;
  font-weight: 500;
}

/* Center Play / Replay Overlay */
.video-center-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: rgba(11, 16, 14, 0.34);
  z-index: 3;
}

.center-play-btn {
  width: 62px;
  height: 62px;
  border-radius: 50%;
  border: 2px solid rgba(246, 244, 239, 0.85);
  background: rgba(39, 65, 53, 0.92);
  color: #fcfbf8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
  transition: transform 0.18s ease, background-color 0.18s ease;

  &:hover {
    transform: scale(1.06);
    background: #1d3329;
  }
}

.center-play-label {
  font-family: var(--font-body);
  font-size: 0.8rem;
  font-weight: 600;
  color: #f6f4ef;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.6);
}

/* Bottom-right Sound Pill */
.sound-corner-pill {
  position: absolute;
  right: 10px;
  bottom: 10px;
  z-index: 4;
  min-width: 126px;
  height: 34px;
  padding: 0 13px;
  border-radius: var(--radius-pill, 9999px);
  border: 1px solid rgba(246, 244, 239, 0.28);
  background: rgba(19, 24, 22, 0.92);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: #f6f4ef;
  font-family: var(--font-body);
  font-size: 0.76rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.32);
  transition: background-color 0.18s ease, transform 0.18s ease, border-color 0.18s ease;

  &.is-muted {
    background: var(--accent-primary, #274135);
    border-color: rgba(246, 244, 239, 0.45);
  }

  &:hover {
    background: var(--accent-primary-hover, #1d3329);
    transform: translateY(-1px);
  }
}

/* Progress Bar */
.video-progress-track {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: rgba(246, 244, 239, 0.22);
  z-index: 5;
}

.video-progress-fill {
  height: 100%;
  background: var(--accent-sage, #8eb69b);
  transition: width 0.12s linear;
}

/* Footer */
.intro-modal-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px 16px;
  padding: 14px 20px 16px;
  border-top: 1px solid var(--border-hairline, #e7e3d9);
  background: var(--bg-surface, #fcfbf8);
}

.dont-show-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  cursor: pointer;
  user-select: none;
  color: var(--text-secondary, #535c56);
  font-family: var(--font-body);
  font-size: 0.82rem;

  input {
    position: absolute;
    opacity: 0;
    width: 1px;
    height: 1px;
    pointer-events: none;
  }

  .checkbox-box {
    width: 17px;
    height: 17px;
    border-radius: 5px;
    border: 1.5px solid var(--border-subtle, #d8d3c6);
    background: var(--bg-surface-high, #f1efe8);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--accent-on-primary, #fcfbf8);
    transition: background-color 0.16s ease, border-color 0.16s ease;
  }

  input:checked + .checkbox-box {
    background: var(--accent-primary, #274135);
    border-color: var(--accent-primary, #274135);
  }

  &:hover .checkbox-label {
    color: var(--text-primary, #1f2421);
  }
}

.intro-footer-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn-replay-ghost {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 15px;
  border-radius: var(--radius-pill, 9999px);
  border: 1px solid var(--border-subtle, #d8d3c6);
  background: transparent;
  color: var(--text-secondary, #535c56);
  font-family: var(--font-body);
  font-size: 0.84rem;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.18s ease, color 0.18s ease, background-color 0.18s ease;

  &:hover {
    border-color: var(--accent-sage, #4a6b5d);
    color: var(--text-primary, #1f2421);
    background: var(--accent-primary-container, #e7ede8);
  }
}

.btn-explore-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: var(--radius-pill, 9999px);
  border: none;
  background: var(--accent-primary, #274135);
  color: var(--accent-on-primary, #fcfbf8);
  font-family: var(--font-body);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.18s ease, transform 0.18s ease;

  &:hover {
    background: var(--accent-primary-hover, #1d3329);
  }
}

.caption-fade-enter-active,
.caption-fade-leave-active,
.overlay-fade-enter-active,
.overlay-fade-leave-active {
  transition: opacity 0.2s ease;
}

.caption-fade-enter-from,
.caption-fade-leave-to,
.overlay-fade-enter-from,
.overlay-fade-leave-to {
  opacity: 0;
}

@media (max-width: 640px) {
  .intro-video-modal {
    width: min(95vw, 760px);
    height: auto;
    max-height: 90dvh !important;
    border-radius: 18px !important;
  }

  .intro-video-stage {
    flex: none;
    aspect-ratio: 4 / 3;
  }

  .video-caption-bar {
    left: 10px;
    right: 10px;
    bottom: 50px;
  }

  .video-caption-text {
    font-size: 0.75rem;
    padding: 5px 9px;
  }

  .sound-corner-pill {
    right: 8px;
    bottom: 8px;
    min-width: 118px;
    height: 32px;
    padding: 0 12px;
    font-size: 0.74rem;
  }

  .intro-modal-footer {
    padding: 12px 15px 14px;
    flex-direction: column;
    align-items: stretch;
  }

  .intro-footer-actions {
    width: 100%;
    justify-content: flex-end;
  }

  .btn-explore-primary {
    flex: 1;
    justify-content: center;
  }
}
</style>
