import React, { useEffect, useRef, useState, memo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useImageGeneration } from '@fastshot/ai';
import Svg, { Circle, Line } from 'react-native-svg';
import { Colors } from '@/constants/colors';

const { width } = Dimensions.get('window');

const QUIZ_IMAGE_CACHE_PREFIX = 'anima_quiz_img_v1_';
const IMAGE_HEIGHT = 200;

// ─── Sacred Geometry Corner Decoration ──────────────────────────────────────
function SacredCornerDot({ style }: { style?: object }) {
  return (
    <View style={[styles.cornerDot, style]}>
      <View style={styles.cornerDotInner} />
    </View>
  );
}

// ─── Loading Shimmer ─────────────────────────────────────────────────────────
function LoadingShimmer({ questionId }: { questionId: number }) {
  const shimmerX = useSharedValue(-1);
  const pulseOpacity = useSharedValue(0.4);

  useEffect(() => {
    shimmerX.value = withRepeat(
      withTiming(2, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
      -1,
      false
    );
    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 900, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.3, { duration: 900, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, [shimmerX, pulseOpacity]);

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmerX.value * (width - 40) }],
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
  }));

  const cx = (width - 40) / 2;
  const cy = IMAGE_HEIGHT / 2;

  return (
    <View style={styles.shimmerContainer}>
      {/* Deep background */}
      <LinearGradient
        colors={['#050E1F', '#0A192F', '#0d1f3c']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Sacred geometry placeholder */}
      <Animated.View style={[StyleSheet.absoluteFill, pulseStyle]}>
        <Svg
          width={width - 40}
          height={IMAGE_HEIGHT}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        >
          {[40, 70, 100, 130].map((r, i) => (
            <Circle
              key={`r-${i}`}
              cx={cx}
              cy={cy}
              r={r}
              stroke="rgba(212,175,55,0.18)"
              strokeWidth={0.8}
              fill="none"
            />
          ))}
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i / 12) * 2 * Math.PI;
            const x1 = cx + 40 * Math.cos(angle);
            const y1 = cy + 40 * Math.sin(angle);
            const x2 = cx + 130 * Math.cos(angle);
            const y2 = cy + 130 * Math.sin(angle);
            return (
              <Line
                key={`l-${i}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="rgba(212,175,55,0.10)"
                strokeWidth={0.6}
              />
            );
          })}
          {[40, 70, 100, 130].map((r, ri) =>
            Array.from({ length: 12 }).map((_, di) => {
              const angle = (di / 12) * 2 * Math.PI;
              const px = cx + r * Math.cos(angle);
              const py = cy + r * Math.sin(angle);
              return (
                <Circle
                  key={`d-${ri}-${di}`}
                  cx={px}
                  cy={py}
                  r={1.4}
                  fill="rgba(212,175,55,0.22)"
                />
              );
            })
          )}
        </Svg>
      </Animated.View>

      {/* Center glow */}
      <Animated.View style={[styles.shimmerCenterGlow, pulseStyle]}>
        <LinearGradient
          colors={['rgba(212,175,55,0.22)', 'transparent']}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Shimmer sweep */}
      <Animated.View style={[styles.shimmerSweep, shimmerStyle]}>
        <LinearGradient
          colors={[
            'transparent',
            'rgba(212,175,55,0.06)',
            'rgba(212,175,55,0.12)',
            'rgba(212,175,55,0.06)',
            'transparent',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Loading indicator */}
      <View style={styles.shimmerLabel}>
        <Text style={styles.shimmerLabelText}>
          ✦ Manifesting vision {questionId}... ✦
        </Text>
      </View>
    </View>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
interface QuizThematicImageProps {
  questionId: number;
  prompt: string;
  fallbackEmoji?: string;
  isAnswered?: boolean;
}

function QuizThematicImage({
  questionId,
  prompt,
  fallbackEmoji = '✨',
  isAnswered = false,
}: QuizThematicImageProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isCheckingCache, setIsCheckingCache] = useState(true);
  const [hasFailed, setHasFailed] = useState(false);

  const generateImageRef = useRef<typeof generateImage | null>(null);
  const hasTriggeredRef = useRef(false);

  const imageOpacity = useSharedValue(0);
  // Parallax zoom: start at 1, zoom to 1.09 when answered
  const imageScale = useSharedValue(1);
  // Corner dots pulse when answered
  const cornerPulse = useSharedValue(0.7);

  const { generateImage, isLoading: isGenerating } = useImageGeneration({
    onSuccess: async (response) => {
      const url = response.images?.[0];
      if (url) {
        try {
          await AsyncStorage.setItem(`${QUIZ_IMAGE_CACHE_PREFIX}${questionId}`, url);
        } catch {
          // ignore cache write failure
        }
        setImageUrl(url);
        imageOpacity.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) });
      } else {
        setHasFailed(true);
      }
    },
    onError: () => {
      setHasFailed(true);
    },
  });

  // Keep ref current so the cache-check effect can call it without re-running
  generateImageRef.current = generateImage;

  useEffect(() => {
    // Reset per question
    hasTriggeredRef.current = false;
    setImageUrl(null);
    setHasFailed(false);
    setIsCheckingCache(true);
    imageOpacity.value = 0;
    imageScale.value = 1;
    cornerPulse.value = 0.7;

    const cacheKey = `${QUIZ_IMAGE_CACHE_PREFIX}${questionId}`;

    AsyncStorage.getItem(cacheKey)
      .then((cached) => {
        if (cached) {
          setImageUrl(cached);
          imageOpacity.value = withTiming(1, { duration: 400 });
          setIsCheckingCache(false);
        } else {
          setIsCheckingCache(false);
          if (!hasTriggeredRef.current && generateImageRef.current) {
            hasTriggeredRef.current = true;
            generateImageRef.current({
              prompt,
              width: 1024,
              height: 640,
            });
          }
        }
      })
      .catch(() => {
        setIsCheckingCache(false);
        if (!hasTriggeredRef.current && generateImageRef.current) {
          hasTriggeredRef.current = true;
          generateImageRef.current({
            prompt,
            width: 1024,
            height: 640,
          });
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionId, prompt]);

  // ── Parallax zoom effect when answer selected ──────────────────────────────
  useEffect(() => {
    if (isAnswered) {
      // Zoom in for parallax effect
      imageScale.value = withTiming(1.09, {
        duration: 700,
        easing: Easing.out(Easing.cubic),
      });
      // Pulse corner dots to full brightness
      cornerPulse.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 350, easing: Easing.out(Easing.cubic) }),
          withTiming(0.55, { duration: 600, easing: Easing.inOut(Easing.sin) }),
          withTiming(1, { duration: 350, easing: Easing.out(Easing.cubic) })
        ),
        3,
        false
      );
    } else {
      imageScale.value = withTiming(1, { duration: 300 });
      cornerPulse.value = withTiming(0.7, { duration: 250 });
    }
  }, [isAnswered, imageScale, cornerPulse]);

  const imageStyle = useAnimatedStyle(() => ({
    opacity: imageOpacity.value,
    transform: [{ scale: imageScale.value }],
  }));

  const cornerStyle = useAnimatedStyle(() => ({
    opacity: cornerPulse.value,
  }));

  const isLoading = isCheckingCache || (isGenerating && !imageUrl);

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <View style={styles.wrapper}>
      {/* Outer gold border frame — glows when answered */}
      <View style={[
        styles.outerBorderFrame,
        isAnswered && styles.outerBorderFrameAnswered,
      ]}>
        {/* Container */}
        <View style={styles.container}>
          {/* Loading state */}
          {isLoading && !imageUrl && <LoadingShimmer questionId={questionId} />}

          {/* Failed fallback */}
          {hasFailed && !imageUrl && (
            <View style={styles.fallbackContainer}>
              <LinearGradient
                colors={['#050E1F', '#0A192F', '#0d1f3c']}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.fallbackGlow}>
                <LinearGradient
                  colors={['rgba(212,175,55,0.15)', 'transparent']}
                  style={StyleSheet.absoluteFill}
                />
              </View>
              <Text style={styles.fallbackEmoji}>{fallbackEmoji}</Text>
            </View>
          )}

          {/* Generated image with parallax scale */}
          {imageUrl && (
            <Animated.View style={[StyleSheet.absoluteFill, imageStyle]}>
              <Image
                source={{ uri: imageUrl }}
                style={styles.image}
                contentFit="cover"
                transition={400}
              />
            </Animated.View>
          )}

          {/* Bottom gradient overlay (always on top of image) */}
          <LinearGradient
            colors={['transparent', 'rgba(5,14,31,0.72)', 'rgba(5,14,31,0.95)']}
            start={{ x: 0.5, y: 0.3 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.bottomGradient}
            pointerEvents="none"
          />

          {/* Top vignette */}
          <LinearGradient
            colors={['rgba(5,14,31,0.45)', 'transparent']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 0.35 }}
            style={styles.topVignette}
            pointerEvents="none"
          />

          {/* Glassmorphism inner sheen */}
          <BlurView
            intensity={4}
            tint="dark"
            style={styles.glassSheen}
            pointerEvents="none"
          />

          {/* Answered golden glow overlay */}
          {isAnswered && (
            <LinearGradient
              colors={['rgba(212,175,55,0.12)', 'transparent', 'rgba(212,175,55,0.08)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
          )}

          {/* Sacred corner accents — pulse when answered */}
          <Animated.View style={[StyleSheet.absoluteFill, cornerStyle]} pointerEvents="none">
            <SacredCornerDot style={styles.cornerTL} />
            <SacredCornerDot style={styles.cornerTR} />
            <SacredCornerDot style={styles.cornerBL} />
            <SacredCornerDot style={styles.cornerBR} />
          </Animated.View>

          {/* Gold top edge shimmer line */}
          <LinearGradient
            colors={['transparent', Colors.gold, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.topEdgeLine}
            pointerEvents="none"
          />
        </View>
      </View>

      {/* Gold side accents */}
      <View style={[styles.sideAccentLeft, isAnswered && styles.sideAccentActive]} />
      <View style={[styles.sideAccentRight, isAnswered && styles.sideAccentActive]} />
    </View>
  );
}

QuizThematicImage.displayName = 'QuizThematicImage';
export default memo(QuizThematicImage);

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  outerBorderFrame: {
    width: '100%',
    borderRadius: 22,
    padding: 1.5,
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: 'rgba(212,175,55,0.45)',
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  outerBorderFrameAnswered: {
    borderColor: 'rgba(212,175,55,0.85)',
    shadowOpacity: 0.65,
    shadowRadius: 20,
    elevation: 14,
  },
  container: {
    width: '100%',
    height: IMAGE_HEIGHT,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#050E1F',
  },
  // ── Loading shimmer ──
  shimmerContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shimmerCenterGlow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    overflow: 'hidden',
    alignSelf: 'center',
    top: IMAGE_HEIGHT / 2 - 80,
  },
  shimmerSweep: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 120,
    left: -120,
  },
  shimmerLabel: {
    position: 'absolute',
    bottom: 14,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  shimmerLabelText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 10,
    color: 'rgba(212,175,55,0.55)',
    fontStyle: 'italic',
    letterSpacing: 0.8,
    textAlign: 'center',
  },
  // ── Image ──
  image: {
    width: '100%',
    height: '100%',
  },
  // ── Overlays ──
  bottomGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: IMAGE_HEIGHT * 0.55,
  },
  topVignette: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: IMAGE_HEIGHT * 0.4,
  },
  glassSheen: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.15,
  },
  topEdgeLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    opacity: 0.6,
  },
  // ── Corner decorations ──
  cornerDot: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cornerDotInner: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.gold,
  },
  cornerTL: { top: 10, left: 10 },
  cornerTR: { top: 10, right: 10 },
  cornerBL: { bottom: 10, left: 10 },
  cornerBR: { bottom: 10, right: 10 },
  // ── Side accents ──
  sideAccentLeft: {
    position: 'absolute',
    left: -2,
    top: IMAGE_HEIGHT * 0.3,
    bottom: IMAGE_HEIGHT * 0.3,
    width: 2,
    borderRadius: 1,
    backgroundColor: Colors.gold,
    opacity: 0.5,
  },
  sideAccentRight: {
    position: 'absolute',
    right: -2,
    top: IMAGE_HEIGHT * 0.3,
    bottom: IMAGE_HEIGHT * 0.3,
    width: 2,
    borderRadius: 1,
    backgroundColor: Colors.gold,
    opacity: 0.5,
  },
  sideAccentActive: {
    opacity: 1,
  },
  // ── Fallback ──
  fallbackContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackGlow: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    overflow: 'hidden',
    alignSelf: 'center',
    top: IMAGE_HEIGHT / 2 - 70,
  },
  fallbackEmoji: {
    fontSize: 64,
    textAlign: 'center',
    lineHeight: 80,
  },
});
