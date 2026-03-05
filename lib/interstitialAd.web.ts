// ═══════════════════════════════════════════════════════════════════════════════
// Interstitial Ad Helper — Web stub
//
// On web, react-native-google-mobile-ads is not available.
// All functions are graceful no-ops so consuming code works unchanged.
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * No-op on web — interstitial ads are not supported.
 */
export function preloadInterstitial(): void {
  // No-op on web
}

/**
 * No-op on web — resolves immediately.
 */
export function showInterstitial(): Promise<void> {
  return Promise.resolve();
}

/**
 * No-op on web — nothing to clean up.
 */
export function cleanupInterstitial(): void {
  // No-op on web
}
