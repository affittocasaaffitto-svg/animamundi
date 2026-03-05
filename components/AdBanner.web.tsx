// ═══════════════════════════════════════════════════════════════════════════════
// AdBanner — Web stub
//
// On web, react-native-google-mobile-ads is not available.
// This component renders nothing so pages that include <AdBanner /> work
// without pulling in the native module.
// ═══════════════════════════════════════════════════════════════════════════════

interface AdBannerProps {
  /** Extra margin-top applied to the wrapper (default 20) */
  marginTop?: number;
  /** Extra margin-bottom applied to the wrapper (default 20) */
  marginBottom?: number;
  /** Override the default banner ad-unit ID */
  adUnitId?: string;
}

export default function AdBanner(_props: AdBannerProps) {
  // Ads are not supported on web — render nothing
  return null;
}
