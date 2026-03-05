import React, { useEffect, memo, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { Colors, RELIGION_COLORS } from '@/constants/colors';
import { religions, RELIGION_NAMES_IT, RELIGION_NAMES_EN } from '@/constants/religions';
import type { ReligionId } from '@/types';

const { width } = Dimensions.get('window');
export const GALLERY_CARD_WIDTH = (width - 48) / 2;
export const GALLERY_CARD_HEIGHT = 220;

// ─── Static curated images — zero credit consumption ─────────────────────────
const RELIGION_STATIC_IMAGES: Record<ReligionId, number> = {
  christianity: require('@/assets/religions/christianity.jpg'),
  islam: require('@/assets/religions/islam.jpg'),
  hinduism: require('@/assets/religions/hinduism.jpg'),
  buddhism: require('@/assets/religions/buddhism.jpg'),
  judaism: require('@/assets/religions/judaism.jpg'),
  sikhism: require('@/assets/religions/sikhism.jpg'),
  taoism: require('@/assets/religions/taoism.jpg'),
  shintoism: require('@/assets/religions/shintoism.jpg'),
  zoroastrianism: require('@/assets/religions/zoroastrianism.jpg'),
  animism: require('@/assets/religions/animism.jpg'),
};

// ─── Sacred Corner Decoration ─────────────────────────────────────────────────
function SacredCorner({ style }: { style?: object }) {
  return (
    <View style={[galleryStyles.sacredCorner, style]}>
      <View style={galleryStyles.sacredCornerInner} />
    </View>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
interface ReligionGalleryCardProps {
  religionId: ReligionId;
  isIT: boolean;
  onPress: () => void;
}

function ReligionGalleryCard({ religionId, isIT, onPress }: ReligionGalleryCardProps) {
  const religion = religions[religionId];
  const accentColor = RELIGION_COLORS[religionId];
  const name = isIT ? RELIGION_NAMES_IT[religionId] : RELIGION_NAMES_EN[religionId];

  const imageOpacity = useSharedValue(0);
  const borderGlow = useSharedValue(0);
  const cardScale = useSharedValue(1);

  // Static image — pre-bundled, no network/generation required
  const staticImage = RELIGION_STATIC_IMAGES[religionId];

  useEffect(() => {
    imageOpacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) });
  }, [religionId, imageOpacity]);

  const imageAnimStyle = useAnimatedStyle(() => ({
    opacity: imageOpacity.value,
  }));

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: 0.15 + borderGlow.value * 0.75,
    shadowRadius: 8 + borderGlow.value * 18,
    borderColor: `rgba(212,175,55,${0.35 + borderGlow.value * 0.65})`,
  }));

  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));

  const handlePressIn = useCallback(() => {
    borderGlow.value = withTiming(1, { duration: 120 });
    cardScale.value = withSpring(0.97, { damping: 10, stiffness: 350 });
  }, [borderGlow, cardScale]);

  const handlePressOut = useCallback(() => {
    borderGlow.value = withTiming(0, { duration: 500 });
    cardScale.value = withSpring(1, { damping: 14, stiffness: 300 });
  }, [borderGlow, cardScale]);

  return (
    <Animated.View
      style={[
        galleryStyles.cardOuter,
        glowStyle,
        scaleStyle,
        { width: GALLERY_CARD_WIDTH },
      ]}
    >
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
        style={galleryStyles.cardTouch}
        accessibilityRole="button"
        accessibilityLabel={name}
      >
        {/* Background gradient (always visible as fallback) */}
        <LinearGradient
          colors={[religion.gradientColors[0] + 'FF', religion.gradientColors[1] + 'CC']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Static curated image */}
        <Animated.View style={[StyleSheet.absoluteFill, imageAnimStyle]}>
          <Image
            source={staticImage}
            style={galleryStyles.cardImage}
            contentFit="cover"
            transition={400}
          />
        </Animated.View>

        {/* Deep gradient overlay for text legibility */}
        <LinearGradient
          colors={['transparent', 'rgba(5,14,31,0.45)', 'rgba(5,14,31,0.92)']}
          start={{ x: 0.5, y: 0.25 }}
          end={{ x: 0.5, y: 1 }}
          style={galleryStyles.imageOverlay}
          pointerEvents="none"
        />

        {/* Frosted glass title area */}
        <View style={galleryStyles.titleArea}>
          <BlurView intensity={28} tint="dark" style={StyleSheet.absoluteFill} />
          <LinearGradient
            colors={['rgba(10,25,47,0.55)', 'rgba(10,25,47,0.75)']}
            style={StyleSheet.absoluteFill}
          />
          <View style={[galleryStyles.titleAccentLine, { backgroundColor: accentColor }]} />
          <View style={galleryStyles.titleContent}>
            <Text style={galleryStyles.titleSymbol}>{religion.symbol}</Text>
            <Text style={galleryStyles.titleName} numberOfLines={1}>
              {name}
            </Text>
          </View>
        </View>

        {/* Sacred corner points */}
        <SacredCorner style={galleryStyles.cornerTL} />
        <SacredCorner style={galleryStyles.cornerTR} />
        <SacredCorner style={galleryStyles.cornerBL} />
        <SacredCorner style={galleryStyles.cornerBR} />

        {/* Top gold edge shimmer */}
        <LinearGradient
          colors={['transparent', 'rgba(212,175,55,0.65)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={galleryStyles.topEdgeLine}
          pointerEvents="none"
        />

        {/* Pressed glow overlay */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            galleryStyles.pressGlowOverlay,
            useAnimatedStyle(() => ({ opacity: borderGlow.value * 0.18 })),
          ]}
          pointerEvents="none"
        >
          <LinearGradient
            colors={[Colors.gold, Colors.amber, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

ReligionGalleryCard.displayName = 'ReligionGalleryCard';
export default memo(ReligionGalleryCard);

// ─── Styles ───────────────────────────────────────────────────────────────────
const galleryStyles = StyleSheet.create({
  cardOuter: {
    height: GALLERY_CARD_HEIGHT,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.35)',
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    overflow: 'hidden',
  },
  cardTouch: {
    flex: 1,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: GALLERY_CARD_HEIGHT * 0.7,
  },
  titleArea: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 52,
    overflow: 'hidden',
  },
  titleAccentLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    opacity: 0.7,
  },
  titleContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  titleSymbol: {
    fontSize: 16,
  },
  titleName: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 13,
    color: Colors.textPrimary,
    flex: 1,
    letterSpacing: 0.3,
  },
  // ── Sacred corners ──
  sacredCorner: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: 'rgba(212,175,55,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  sacredCornerInner: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.gold,
  },
  cornerTL: { top: 8, left: 8 },
  cornerTR: { top: 8, right: 8 },
  cornerBL: { bottom: 56, left: 8 },
  cornerBR: { bottom: 56, right: 8 },
  // ── Decorative ──
  topEdgeLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    opacity: 0.7,
  },
  pressGlowOverlay: {
    borderRadius: 20,
  },
});
