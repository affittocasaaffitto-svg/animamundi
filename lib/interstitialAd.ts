import {
  InterstitialAd,
  AdEventType,
} from 'react-native-google-mobile-ads';
import { AD_UNIT_IDS } from '@/constants/ads';

// ═══════════════════════════════════════════════════════════════════════════════
// Interstitial Ad Helper
//
// Manages preloading and showing an interstitial ad.
// - `preload()` begins fetching the ad in the background.
// - `show()` returns a Promise that resolves when the ad closes (or immediately
//   if the ad isn't ready yet — never blocks the user).
// ═══════════════════════════════════════════════════════════════════════════════

const interstitial = InterstitialAd.createForAdRequest(AD_UNIT_IDS.INTERSTITIAL, {
  requestNonPersonalizedAdsOnly: true,
});

let isLoaded = false;

// Listen for the ad finishing its load
const loadListener = interstitial.addAdEventListener(AdEventType.LOADED, () => {
  isLoaded = true;
});

// Reset the flag when the ad is closed so a new one can be loaded
const closeListener = interstitial.addAdEventListener(AdEventType.CLOSED, () => {
  isLoaded = false;
});

/**
 * Begin loading the interstitial ad.
 * Safe to call multiple times — subsequent calls are no-ops while loading.
 */
export function preloadInterstitial(): void {
  if (!isLoaded) {
    try {
      interstitial.load();
    } catch {
      // Graceful no-op — native module may not be available yet
    }
  }
}

/**
 * Show the interstitial ad.
 *
 * @returns A Promise that:
 *   - Resolves when the user closes the ad.
 *   - Resolves immediately if the ad hasn't loaded yet (never blocks UX).
 */
export function showInterstitial(): Promise<void> {
  return new Promise<void>((resolve) => {
    if (!isLoaded) {
      // Ad not ready — resolve immediately so the app flow isn't blocked
      resolve();
      return;
    }

    // Listen for the close event to resolve the promise
    const unsubscribe = interstitial.addAdEventListener(AdEventType.CLOSED, () => {
      unsubscribe();
      resolve();
    });

    try {
      interstitial.show();
    } catch {
      // If show() fails for any reason, resolve immediately
      unsubscribe();
      resolve();
    }
  });
}

/**
 * Clean up listeners. Call on app teardown if needed.
 */
export function cleanupInterstitial(): void {
  loadListener();
  closeListener();
}
