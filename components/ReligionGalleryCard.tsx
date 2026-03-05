import React, { useEffect, useRef, useState, memo, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useImageGeneration } from '@fastshot/ai';
import { Colors, RELIGION_COLORS } from '@/constants/colors';
import { religions, RELIGION_NAMES_IT, RELIGION_NAMES_EN } from '@/constants/religions';
import type { ReligionId } from '@/types';

const { width } = Dimensions.get('window');
export const GALLERY_CARD_WIDTH = (width - 48) / 2;
export const GALLERY_CARD_HEIGHT = 220;
const RELIGION_IMAGE_CACHE_PREFIX = 'anima_religion_img_v2_';

// ─── Sacred Corner Decoration ─────────────────────────────────────────────────
function SacredCorner({ style }: { style?: object }) {
  return (
    <View style={[galleryStyles.sacredCorner, style]}>
      <View style={galleryStyles.sacredCornerInner} />
    </View>
  );
}

// ─── Loading Shimmer ──────────────────────────────────────────────────────────
function GalleryLoadingShimmer({ symbol }: { symbol: string }) {
  const shimmerX = useSharedValue(-1);
  const pulseOpacity = useSharedValue(0.3);

  useEffect(() => {
    shimmerX.value = withRepeat(
      withTiming(2, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
      -1,
      false
    );
    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0.65, { duration: 1000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.25, { duration: 1000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, [shimmerX, pulseOpacity]);

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmerX.value * GALLERY_CARD_WIDTH }],
  }));

  const symbolStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
  }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={['#060F20', '#0A192F', '#0d2240']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Animated.Text style={[galleryStyles.shimmerSymbol, symbolStyle]}>{symbol}</Animated.Text>
      <Animated.View style={[galleryStyles.shimmerSweep, shimmerStyle]}>
        <LinearGradient
          colors={[
            'transparent',
            'rgba(212,175,55,0.08)',
            'rgba(212,175,55,0.15)',
            'rgba(212,175,55,0.08)',
            'transparent',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      <View style={galleryStyles.shimmerLabel}>
        <Text style={galleryStyles.shimmerLabelText}>✦ Manifesting ✦</Text>
      </View>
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
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoadingImg, setIsLoadingImg] = useState(true);

  const religion = religions[religionId];
  const accentColor = RELIGION_COLORS[religionId];
  const name = isIT ? RELIGION_NAMES_IT[religionId] : RELIGION_NAMES_EN[religionId];

  const imageOpacity = useSharedValue(0);
  const borderGlow = useSharedValue(0);
  const cardScale = useSharedValue(1);

  const generateImageRef = useRef<typeof generateImage | null>(null);
  const hasTriggeredRef = useRef(false);

  const prompt = `Sacred architecture or mystical symbol ${name}, Navy and Gold style, ethereal light, 8k details, luxurious atmosphere, sacred spiritual site, ancient golden sanctum, deep navy blue background, radiant golden glow, ultra detailed`;

  const { generateImage } = useImageGeneration({
    onSuccess: async (response) => {
      const url = response.images?.[0];
      if (url) {
        try {
          await AsyncStorage.setItem(`${RELIGION_IMAGE_CACHE_PREFIX}${religionId}`, url);
        } catch {
          // ignore cache write failure
        }
        setImageUrl(url);
        imageOpacity.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) });
        setIsLoadingImg(false);
      } else {
        setIsLoadingImg(false);
      }
    },
    onError: () => {
      setIsLoadingImg(false);
    },
  });

  generateImageRef.current = generateImage;

  useEffect(() => {
    hasTriggeredRef.current = false;
    setImageUrl(null);
    setIsLoadingImg(true);
    imageOpacity.value = 0;

    const cacheKey = `${RELIGION_IMAGE_CACHE_PREFIX}${religionId}`;

    AsyncStorage.getItem(cacheKey)
      .then((cached) => {
        if (cached) {
          setImageUrl(cached);
          imageOpacity.value = withTiming(1, { duration: 400 });
          setIsLoadingImg(false);
        } else {
          if (!hasTriggeredRef.current && generateImageRef.current) {
            hasTriggeredRef.current = true;
            generateImageRef.current({ prompt, width: 768, height: 512 });
          }
        }
      })
      .catch(() => {
        if (!hasTriggeredRef.current && generateImageRef.current) {
          hasTriggeredRef.current = true;
          generateImageRef.current({ prompt, width: 768, height: 512 });
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [religionId]);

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

        {/* Loading shimmer */}
        {isLoadingImg && !imageUrl && (
          <GalleryLoadingShimmer symbol={religion.symbol} />
        )}

        {/* AI Generated Image */}
        {imageUrl && (
          <Animated.View style={[StyleSheet.absoluteFill, imageAnimStyle]}>
            <Image
              source={{ uri: imageUrl }}
              style={galleryStyles.cardImage}
              contentFit="cover"
              transition={500}
            />
          </Animated.View>
        )}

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
  // ── Shimmer ──
  shimmerSymbol: {
    position: 'absolute',
    alignSelf: 'center',
    top: GALLERY_CARD_HEIGHT / 2 - 36,
    fontSize: 52,
    opacity: 0.4,
  },
  shimmerSweep: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 80,
    left: -80,
  },
  shimmerLabel: {
    position: 'absolute',
    bottom: 60,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  shimmerLabelText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 9,
    color: 'rgba(212,175,55,0.5)',
    fontStyle: 'italic',
    letterSpacing: 0.5,
  },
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
