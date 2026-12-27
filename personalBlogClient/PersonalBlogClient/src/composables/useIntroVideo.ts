import { ref } from 'vue';

const PERMANENT_DISMISS_KEY = 'pdq-intro-video-dismissed';

const isIntroOpen = ref(false);
const startWithSound = ref(false);
// In-memory flag resets on every full page load / F5, while avoiding repeat popups on in-app route switches
let hasAutoShownInPageLoad = false;

const safeLocalGet = (key: string): string | null => {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
  } catch {
    return null;
  }
};

const safeLocalSet = (key: string, value: string) => {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
};

const safeLocalRemove = (key: string) => {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
};

export const useIntroVideo = () => {
  const isPermanentlyDismissed = () => safeLocalGet(PERMANENT_DISMISS_KEY) === '1';

  const shouldAutoShow = () => {
    if (isPermanentlyDismissed()) return false;
    if (hasAutoShownInPageLoad) return false;
    return true;
  };

  const openIntroVideo = (options?: { withSound?: boolean }) => {
    startWithSound.value = Boolean(options?.withSound);
    hasAutoShownInPageLoad = true;
    isIntroOpen.value = true;
  };

  const closeIntroVideo = (dontShowAgain?: boolean) => {
    isIntroOpen.value = false;
    hasAutoShownInPageLoad = true;
    if (dontShowAgain === true) {
      safeLocalSet(PERMANENT_DISMISS_KEY, '1');
    } else if (dontShowAgain === false) {
      safeLocalRemove(PERMANENT_DISMISS_KEY);
    }
  };

  return {
    isIntroOpen,
    startWithSound,
    isPermanentlyDismissed,
    shouldAutoShow,
    openIntroVideo,
    closeIntroVideo
  };
};
