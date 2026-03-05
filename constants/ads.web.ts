import { Platform } from 'react-native';

// ═══════════════════════════════════════════════════════════════════════════════
// Ad Unit IDs — Web stub
//
// On web, react-native-google-mobile-ads is not available. This file provides
// the same exports with fallback test strings so dependent code can import
// AD_UNIT_IDS without pulling in the native module.
// ═══════════════════════════════════════════════════════════════════════════════

const PRODUCTION_BANNER_ANDROID = 'ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx';
const PRODUCTION_BANNER_IOS = 'ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx';
const PRODUCTION_INTERSTITIAL_ANDROID = 'ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx';
const PRODUCTION_INTERSTITIAL_IOS = 'ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx';

const USE_PRODUCTION_ADS = false;

const FALLBACK_BANNER_TEST = 'ca-app-pub-3940256099942544/9214589741';
const FALLBACK_INTERSTITIAL_TEST = 'ca-app-pub-3940256099942544/1033173712';

export const AD_UNIT_IDS = {
  BANNER: USE_PRODUCTION_ADS
    ? Platform.select({
        android: PRODUCTION_BANNER_ANDROID,
        ios: PRODUCTION_BANNER_IOS,
        default: PRODUCTION_BANNER_ANDROID,
      })
    : FALLBACK_BANNER_TEST,

  INTERSTITIAL: USE_PRODUCTION_ADS
    ? Platform.select({
        android: PRODUCTION_INTERSTITIAL_ANDROID,
        ios: PRODUCTION_INTERSTITIAL_IOS,
        default: PRODUCTION_INTERSTITIAL_ANDROID,
      })
    : FALLBACK_INTERSTITIAL_TEST,
} as const;
