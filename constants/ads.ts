import { Platform } from 'react-native';

// ═══════════════════════════════════════════════════════════════════════════════
// Ad Unit IDs — Replace with your production IDs before release.
//
// Current values use Google's official test IDs which display test ads.
// To get production IDs:
//   1. Create an AdMob account at https://admob.google.com
//   2. Register your app
//   3. Create ad units (Banner & Interstitial)
//   4. Replace the IDs below
//
// Safety: TestIds are loaded safely — if react-native-google-mobile-ads is
// unavailable (e.g. Expo Go, web preview), fallback strings are used.
// ═══════════════════════════════════════════════════════════════════════════════

const PRODUCTION_BANNER_ANDROID = 'ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx';
const PRODUCTION_BANNER_IOS = 'ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx';
const PRODUCTION_INTERSTITIAL_ANDROID = 'ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx';
const PRODUCTION_INTERSTITIAL_IOS = 'ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx';

// Set to true when you have real Ad Unit IDs and are ready for production
const USE_PRODUCTION_ADS = false;

// Google's official test ad-unit IDs (used as fallbacks if the module is absent)
const FALLBACK_BANNER_TEST = 'ca-app-pub-3940256099942544/9214589741';
const FALLBACK_INTERSTITIAL_TEST = 'ca-app-pub-3940256099942544/1033173712';

// Safe import — the native module may not exist in Expo Go / web previews
let _TestIds: { ADAPTIVE_BANNER: string; INTERSTITIAL: string } | null = null;
try {
  _TestIds = require('react-native-google-mobile-ads').TestIds;
} catch {
  // Module unavailable — fallbacks will be used below
}

export const AD_UNIT_IDS = {
  BANNER: USE_PRODUCTION_ADS
    ? Platform.select({
        android: PRODUCTION_BANNER_ANDROID,
        ios: PRODUCTION_BANNER_IOS,
        default: PRODUCTION_BANNER_ANDROID,
      })
    : (_TestIds?.ADAPTIVE_BANNER ?? FALLBACK_BANNER_TEST),

  INTERSTITIAL: USE_PRODUCTION_ADS
    ? Platform.select({
        android: PRODUCTION_INTERSTITIAL_ANDROID,
        ios: PRODUCTION_INTERSTITIAL_IOS,
        default: PRODUCTION_INTERSTITIAL_ANDROID,
      })
    : (_TestIds?.INTERSTITIAL ?? FALLBACK_INTERSTITIAL_TEST),
} as const;
