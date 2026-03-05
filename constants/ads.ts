import { Platform } from 'react-native';
import { TestIds } from 'react-native-google-mobile-ads';

// ═══════════════════════════════════════════════════════════════════════════════
// Ad Unit IDs — Replace with your production IDs before release.
//
// Current values use Google's official test IDs which display test ads.
// To get production IDs:
//   1. Create an AdMob account at https://admob.google.com
//   2. Register your app
//   3. Create ad units (Banner & Interstitial)
//   4. Replace the IDs below
// ═══════════════════════════════════════════════════════════════════════════════

const PRODUCTION_BANNER_ANDROID = 'ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx';
const PRODUCTION_BANNER_IOS = 'ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx';
const PRODUCTION_INTERSTITIAL_ANDROID = 'ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx';
const PRODUCTION_INTERSTITIAL_IOS = 'ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx';

// Set to true when you have real Ad Unit IDs and are ready for production
const USE_PRODUCTION_ADS = false;

export const AD_UNIT_IDS = {
  BANNER: USE_PRODUCTION_ADS
    ? Platform.select({
        android: PRODUCTION_BANNER_ANDROID,
        ios: PRODUCTION_BANNER_IOS,
        default: PRODUCTION_BANNER_ANDROID,
      })
    : TestIds.ADAPTIVE_BANNER,

  INTERSTITIAL: USE_PRODUCTION_ADS
    ? Platform.select({
        android: PRODUCTION_INTERSTITIAL_ANDROID,
        ios: PRODUCTION_INTERSTITIAL_IOS,
        default: PRODUCTION_INTERSTITIAL_ANDROID,
      })
    : TestIds.INTERSTITIAL,
} as const;
