import { ref } from 'vue';
import api from '@/boot/ApiGateway/axios';
import type { PublicLandingResponse, PublicProfile } from '@/types/public-landing';

const profileState = ref<Partial<PublicProfile>>({
  name: 'Phan Dương Quốc',
  jobTitle: 'Fullstack Web Developer',
  role: 'Fullstack Developer',
  email: 'phanduongquoc111@gmail.com',
  location: 'TP. Hồ Chí Minh, Việt Nam'
});

let hasFetched = false;
let pendingRequest: Promise<void> | null = null;

export const usePublicProfile = () => {
  const ensureLoaded = async (username?: string) => {
    if (hasFetched && !username) return;
    if (pendingRequest) return pendingRequest;

    pendingRequest = (async () => {
      try {
        const res = await api.get<PublicLandingResponse>('/public/landing', {
          params: username ? { username } : undefined
        });
        if (res.data?.profile) {
          profileState.value = res.data.profile;
          hasFetched = true;
        }
      } catch {
        // Keep clean fallback values when offline or loading
      } finally {
        pendingRequest = null;
      }
    })();

    return pendingRequest;
  };

  return {
    sidebarProfile: profileState,
    ensureProfileLoaded: ensureLoaded
  };
};
