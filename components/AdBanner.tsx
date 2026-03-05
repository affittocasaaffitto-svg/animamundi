import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { AD_UNIT_IDS } from '@/constants/ads';

// ═══════════════════════════════════════════════════════════════════════════════
// AdBanner — Sacred Magazine–styled adaptive banner
//
// Wraps Google's BannerAd in a glassmorphism container with a thin gold border
// and subtle gradient accents. Renders nothing when the ad fails to load or
// when the native Google Mobile Ads module is unavailable (Expo Go, web, etc.).
// ═══════════════════════════════════════════════════════════════════════════════

// ── Safe module import ──────────────────────────────────────────────────────
let BannerAd: any = null;
let BannerAdSize: any = null;
let _adsAvailable = false;

try {
  const ads = require('react-native-google-mobile-ads');
  BannerAd = ads.BannerAd;
  BannerAdSize = ads.BannerAdSize;
  _adsAvailable = !!(BannerAd && BannerAdSize);
} catch {
  // Native ads module unavailable — component will render nothing
}

interface AdBannerProps {
  /** Extra margin-top applied to the wrapper (default 20) */
  marginTop?: number;
  /** Extra margin-bottom applied to the wrapper (default 20) */
  marginBottom?: number;
  /** Override the default banner ad-unit ID */
  adUnitId?: string;
}

export default function AdBanner({
  marginTop = 20,
  marginBottom = 20,
  adUnitId,
}: AdBannerProps) {
  const [hasAd, setHasAd] = useState(false);
  const [adFailed, setAdFailed] = useState(false);

  // If the native module is missing or the ad failed, render nothing
  if (!_adsAvailable || adFailed) return null;

  return (
    <View
      style={[
        styles.wrapper,
        { marginTop, marginBottom },
        // Keep the space collapsed until the ad is ready
        !hasAd && styles.hidden,
      ]}
    >
      {/* Outer gold border frame */}
      <View style={styles.outerBorder}>
        {/* Inner glassmorphic card */}
        <View style={styles.innerCard}>
          <BlurView intensity={25} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={styles.glassOverlay} />

          {/* Top gold accent line */}
          <LinearGradient
            colors={['transparent', 'rgba(212,175,55,0.5)', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.topAccent}
            pointerEvents="none"
          />

          {/* Banner ad */}
          <View style={styles.adContainer}>
            <BannerAd
              unitId={adUnitId ?? AD_UNIT_IDS.BANNER}
              size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
              requestOptions={{ requestNonPersonalizedAdsOnly: true }}
              onAdLoaded={() => setHasAd(true)}
              onAdFailedToLoad={() => setAdFailed(true)}
            />
          </View>

          {/* Bottom gold accent line */}
          <LinearGradient
            colors={['transparent', 'rgba(212,175,55,0.35)', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.bottomAccent}
            pointerEvents="none"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'center',
    width: '100%',
    paddingHorizontal: 16,
  },
  hidden: {
    opacity: 0,
    height: 0,
    overflow: 'hidden',
    marginTop: 0,
    marginBottom: 0,
  },
  outerBorder: {
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: 'rgba(212,175,55,0.35)',
    overflow: 'hidden',
  },
  innerCard: {
    borderRadius: 13,
    overflow: 'hidden',
    position: 'relative',
  },
  glassOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,25,47,0.55)',
  },
  topAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    zIndex: 5,
  },
  adContainer: {
    alignItems: 'center',
    paddingVertical: 6,
    zIndex: 1,
  },
  bottomAccent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 1,
    zIndex: 5,
  },
});
