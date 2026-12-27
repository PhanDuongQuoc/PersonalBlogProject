<template>
  <section class="simple-map-section">
    <div class="simple-map-container">
      <!-- Minimal Header Bar -->
      <div class="map-top-bar">
        <div class="location-badge">
          <q-icon name="fa-solid fa-location-dot" size="16px" class="loc-icon" />
          <span class="location-text">{{ locationName || 'Thành phố Hồ Chí Minh, Việt Nam' }}</span>
        </div>

        <a
          :href="googleMapsLink"
          target="_blank"
          rel="noopener noreferrer"
          class="open-maps-link"
        >
          <span>{{ text.openInGoogleMaps || 'Mở Google Maps' }}</span>
          <q-icon name="fa-solid fa-arrow-up-right-from-square" size="12px" />
        </a>
      </div>

      <!-- Default Google Map Viewport (Bright / Standard Color) -->
      <div class="map-frame">
        <iframe
          title="Google Map - Ho Chi Minh City"
          class="google-map-iframe"
          :src="mapEmbedUrl"
          width="100%"
          height="100%"
          style="border: 0;"
          allowfullscreen="false"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
        ></iframe>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { usePortfolioLocale } from '@/composables/usePortfolioLocale';

defineProps<{
  locationName?: string | null;
}>();

const { text } = usePortfolioLocale();

// Google Maps link & embed URL for Ho Chi Minh City (Standard bright view)
const googleMapsLink = 'https://maps.google.com/?q=Ho+Chi+Minh+City,+Vietnam';
const mapEmbedUrl =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d125414.77458156743!2d106.6297!3d10.8231!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x317529292e42c671%3A0x9c4262111d44865!2zVGjDoG5oIHBo4buRIEjhu5MgQ2jDrSBNaW5oLCBWaeG7h3QgTmFt!5e0!3m2!1svi!2s!4v1700000000000!5m2!1svi!2s';
</script>

<style scoped lang="scss">
.simple-map-section {
  width: 100%;
  margin-top: 0;
}

.simple-map-container {
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 18px;
  overflow: hidden;
  box-shadow: var(--shadow-card);
  transition: border-color 0.2s ease;

  &:hover {
    border-color: var(--border-subtle);
  }
}

.map-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 20px;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border-hairline);

  .location-badge {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--text-primary);
    font-family: var(--font-body);
    font-size: 0.92rem;
    font-weight: 600;

    .loc-icon {
      color: var(--accent-sage);
      flex-shrink: 0;
    }

    .location-text {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .open-maps-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: var(--font-body);
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--accent-secondary-text);
    background: var(--accent-primary-container);
    border: 1px solid var(--border-hairline);
    padding: 6px 14px;
    border-radius: var(--radius-pill);
    text-decoration: none;
    flex-shrink: 0;
    transition: background-color 0.18s ease, color 0.18s ease;

    &:hover {
      background: var(--accent-primary);
      color: var(--accent-on-primary);
    }
  }
}

.map-frame {
  width: 100%;
  height: 380px;
  background: var(--bg-canvas);
  position: relative;
  overflow: hidden;

  .google-map-iframe {
    width: 100%;
    height: 100%;
    display: block;
    border: none;
    filter: var(--map-iframe-filter, none);
    transition: filter 0.3s ease;
  }
}

@media (max-width: 600px) {
  .map-top-bar {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;

    .open-maps-link {
      width: 100%;
      justify-content: center;
    }
  }

  .map-frame {
    height: 280px;
  }
}
</style>
