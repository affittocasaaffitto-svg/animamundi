import { AD_UNIT_IDS } from '@/constants/ads';

// ═══════════════════════════════════════════════════════════════════════════════
// Interstitial Ad Helper
//
// Manages preloading and showing an interstitial ad.
// - `preload()` begins fetching the ad in the background.
// - `show()` returns a Promise that resolves when the ad closes (or immediately
//   if the ad isn't ready yet — never blocks the user).
//
// Safety: All access to the native Google Mobile Ads module is guarded.
// If the module is unavailable (Expo Go, web preview, etc.), every function
// is a graceful no-op.
// ═══════════════════════════════════════════════════════════════════════════════

// ── Safe module import ──────────────────────────────────────────────────────
let InterstitialAd: any = null;
let AdEventType: any = null;
let _adsAvailable = false;

try {
  const ads = require('react-native-google-mobile-ads');
  InterstitialAd = ads.InterstitialAd;
  AdEventType = ads.AdEventType;
  _adsAvailable = !!(InterstitialAd && AdEventType);
} catch {
  // Native ads module unavailable — all functions below will be no-ops
}

// ── Instance + listeners (only created if the module is available) ──────────
let interstitial: any = null;
let isLoaded = false;
let loadListener: (() => void) | null = null;
let closeListener: (() => void) | null = null;

if (_adsAvailable) {
  try {
    interstitial = InterstitialAd.createForAdRequest(AD_UNIT_IDS.INTERSTITIAL, {
      requestNonPersonalizedAdsOnly: true,
    });

    loadListener =
      interstitial?.addAdEventListener?.(AdEventType.LOADED, () => {
        isLoaded = true;
      }) ?? null;

    closeListener =
      interstitial?.addAdEventListener?.(AdEventType.CLOSED, () => {
        isLoaded = false;
      }) ?? null;
  } catch {
    // Creation failed — degrade gracefully
    interstitial = null;
    _adsAvailable = false;
  }
}

/**
 * Begin loading the interstitial ad.
 * Safe to call multiple times — subsequent calls are no-ops while loading.
 * No-ops entirely when the native module is unavailable.
 */
export function preloadInterstitial(): void {
  if (!_adsAvailable || !interstitial) return;
  if (!isLoaded) {
    try {
      interstitial.load();
    } catch {
      // Graceful no-op
    }
  }
}

/**
 * Show the interstitial ad.
 *
 * @returns A Promise that:
 *   - Resolves when the user closes the ad.
 *   - Resolves immediately if the ad hasn't loaded yet (never blocks UX).
 *   - Resolves immediately if the native module is unavailable.
 */
export function showInterstitial(): Promise<void> {
  return new Promise<void>((resolve) => {
    if (!_adsAvailable || !interstitial || !isLoaded) {
      // Ad not ready or module unavailable — resolve immediately
      resolve();
      return;
    }

    // Listen for the close event to resolve the promise
    let unsubscribe: (() => void) | null = null;
    try {
      unsubscribe =
        interstitial.addAdEventListener?.(AdEventType.CLOSED, () => {
          unsubscribe?.();
          resolve();
        }) ?? null;
    } catch {
      resolve();
      return;
    }

    try {
      interstitial.show();
    } catch {
      // If show() fails for any reason, resolve immediately
      unsubscribe?.();
      resolve();
    }
  });
}

/**
 * Clean up listeners. Call on app teardown if needed.
 */
export function cleanupInterstitial(): void {
  try {
    loadListener?.();
    closeListener?.();
  } catch {
    // Graceful no-op
  }
}
