import React, { useEffect, useState, useRef, memo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
  Animated as RNAnimated,
} from 'react-native';
import { router, useLocalSearchParams, Redirect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  withRepeat,
  Easing,
} from 'react-native-reanimated';
import Svg, { Circle, G, Line } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { quizQuestions, TOTAL_QUESTIONS } from '@/constants/quiz';
import { Colors } from '@/constants/colors';
import { useLanguage } from '@/context/LanguageContext';
import { useApp } from '@/context/AppContext';
import { QuizAnswer } from '@/types';
import GoldenParticles from '@/components/GoldenParticles';
import QuizThematicImage from '@/components/QuizThematicImage';
import { preloadInterstitial, showInterstitial } from '@/lib/interstitialAd';

const { width, height } = Dimensions.get('window');
const QUIZ_PROGRESS_KEY = 'anima_quiz_progress';
const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

// ─── Timing constants ─────────────────────────────────────────────────────────
const SELECTION_DELAY_MS = 420; // visual feedback before advancing
const FADE_OUT_MS = 200;
const FADE_IN_MS = 400;

// ─── Background Orb ────────────────────────────────────────────────────────────
interface OrbProps {
  x: number;
  y: number;
  radius: number;
  color: string;
  duration: number;
  delay: number;
}

const BackgroundOrb = memo(({ x, y, radius, color, duration, delay }: OrbProps) => {
  const opacity = useSharedValue(0.2);
  const scale = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.2, { duration: delay }),
        withTiming(0.9, { duration: duration / 2, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.2, { duration: duration / 2, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    scale.value = withRepeat(
      withSequence(
        withTiming(1, { duration: delay }),
        withTiming(1.2, { duration: duration / 2, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: duration / 2, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, [delay, duration, opacity, scale]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        style,
        {
          position: 'absolute',
          left: x - radius,
          top: y - radius,
          width: radius * 2,
          height: radius * 2,
          borderRadius: radius,
          backgroundColor: color,
        },
      ]}
    />
  );
});
BackgroundOrb.displayName = 'BackgroundOrb';

// ─── Quiz Mandala Decoration ────────────────────────────────────────────────
function QuizMandalaDecoration() {
  const cx = width / 2;
  const cy = height * 0.55;
  const rings = [50, 90, 130, 170];
  const spokes = 8;

  return (
    <Svg
      width={width}
      height={height}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <G opacity={0.04}>
        {rings.map((r, i) => (
          <Circle
            key={`ring-${i}`}
            cx={cx}
            cy={cy}
            r={r}
            stroke={Colors.gold}
            strokeWidth={0.8}
            fill="none"
          />
        ))}
        {Array.from({ length: spokes }).map((_, i) => {
          const angle = (i / spokes) * 2 * Math.PI;
          const innerR = 50;
          const outerR = 170;
          const x1 = cx + innerR * Math.cos(angle);
          const y1 = cy + innerR * Math.sin(angle);
          const x2 = cx + outerR * Math.cos(angle);
          const y2 = cy + outerR * Math.sin(angle);
          return (
            <Line
              key={`spoke-${i}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={Colors.gold}
              strokeWidth={0.6}
            />
          );
        })}
        {rings.map((r, ri) =>
          Array.from({ length: 8 }).map((_, di) => {
            const angle = (di / 8) * 2 * Math.PI;
            const px = cx + r * Math.cos(angle);
            const py = cy + r * Math.sin(angle);
            return (
              <Circle key={`dot-${ri}-${di}`} cx={px} cy={py} r={1.8} fill={Colors.gold} />
            );
          })
        )}
      </G>
    </Svg>
  );
}

// ─── Progress Bar ───────────────────────────────────────────────────────────
interface ProgressBarProps {
  progress: number;
}

function ProgressBar({ progress }: ProgressBarProps) {
  const barWidth = useSharedValue(0);

  useEffect(() => {
    barWidth.value = withTiming(progress, {
      duration: 500,
      easing: Easing.out(Easing.cubic),
    });
  }, [progress, barWidth]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${barWidth.value}%` as `${number}%`,
  }));

  return (
    <View style={styles.progressTrack}>
      <Animated.View style={[styles.progressFill, barStyle]}>
        <LinearGradient
          colors={[Colors.gold, Colors.amber, Colors.gold]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      {/* Shimmer line */}
      <View style={styles.progressShimmer} />
    </View>
  );
}

// ─── Option Card ────────────────────────────────────────────────────────────
interface OptionCardProps {
  letter: string;
  text: string;
  selected: boolean;
  onPress: () => void;
  disabled: boolean;
}

function OptionCard({ letter, text, selected, onPress, disabled }: OptionCardProps) {
  const scale = useSharedValue(1);
  const glowOpacity = useSharedValue(selected ? 1 : 0);
  const borderGlow = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    glowOpacity.value = withTiming(selected ? 1 : 0, { duration: 280 });
    borderGlow.value = withTiming(selected ? 1 : 0, { duration: 200 });
  }, [selected, glowOpacity, borderGlow]);

  const handlePress = () => {
    if (disabled) return;
    scale.value = withSequence(
      withSpring(0.97, { damping: 8, stiffness: 320 }),
      withSpring(1, { damping: 12, stiffness: 300 })
    );
    onPress();
  };

  // Outer wrapper carries the gold shadow glow (no overflow hidden)
  const shadowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    shadowOpacity: borderGlow.value * 0.7,
    shadowRadius: 6 + borderGlow.value * 18,
  }));

  // Inner card carries the border color
  const borderStyle = useAnimatedStyle(() => ({
    borderColor: `rgba(212,175,55,${0.25 + borderGlow.value * 0.75})`,
    borderWidth: 1 + borderGlow.value * 0.5,
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value * 0.55,
  }));

  return (
    <Animated.View style={[styles.optionShadowWrapper, shadowStyle]}>
      <Animated.View style={[styles.optionCardWrapper, borderStyle]}>
        {/* Glassmorphism base — pointerEvents none so touch passes through */}
        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} pointerEvents="none" />

        {/* Base tint */}
        <View style={styles.optionGlassBase} pointerEvents="none" />

        {/* Vibrant gold selection glow */}
        <Animated.View style={[StyleSheet.absoluteFill, glowStyle]} pointerEvents="none">
          <LinearGradient
            colors={[
              'rgba(212,175,55,0.48)',
              'rgba(212,175,55,0.22)',
              'rgba(255,183,0,0.10)',
              'rgba(212,175,55,0.04)',
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        {/* Diagonal shimmer sweep for extra luxury */}
        <Animated.View style={[StyleSheet.absoluteFill, shimmerStyle]} pointerEvents="none">
          <LinearGradient
            colors={['transparent', 'rgba(255,220,80,0.20)', 'transparent']}
            start={{ x: 0, y: 1 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        {/* Left gold accent bar (selected) */}
        {selected && <View style={styles.selectedAccentBar} pointerEvents="none" />}

        <TouchableOpacity
          onPress={handlePress}
          disabled={disabled}
          activeOpacity={0.85}
          style={styles.optionCardInner}
          accessibilityRole="button"
        >
          <View style={[styles.letterBadge, selected && styles.letterBadgeSelected]}>
            {selected ? (
              <LinearGradient
                colors={[Colors.gold, Colors.amber]}
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              />
            ) : null}
            <Text style={[styles.letterText, selected && styles.letterTextSelected]}>
              {selected ? '\u2713' : letter}
            </Text>
          </View>
          <Text
            style={[styles.optionText, selected && styles.optionTextSelected]}
            numberOfLines={3}
          >
            {text}
          </Text>
          {selected && (
            <View style={styles.selectedDot}>
              <LinearGradient
                colors={[Colors.gold, Colors.amber]}
                style={StyleSheet.absoluteFill}
              />
            </View>
          )}
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

// ─── Main Screen ────────────────────────────────────────────────────────────
export default function QuizQuestionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { isIT } = useLanguage();
  const { setQuizResults } = useApp();
  const scrollRef = useRef<ScrollView>(null);

  // ──────────────────────────────────────────────────────────────────────────
  // CORE STATE — entire 20-question flow managed by a simple index
  // ──────────────────────────────────────────────────────────────────────────
  const initialIndex = Math.max(0, Math.min(parseInt(id ?? '1', 10) - 1, TOTAL_QUESTIONS - 1));
  const [questionIndex, setQuestionIndex] = useState(initialIndex);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  // Ref mirrors for use inside timers (avoids stale closures)
  const qIndexRef = useRef(questionIndex);
  qIndexRef.current = questionIndex;

  // Accumulated answers (ref — never blocks rendering)
  const answersRef = useRef<QuizAnswer[]>([]);

  // Single timer ref — only one advancement timer can exist at a time
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Navigation guard — prevents navigating to results twice
  const hasNavigatedRef = useRef(false);

  // Derived values
  const currentQuestion = quizQuestions[questionIndex];
  const questionNumber = questionIndex + 1;
  const progress = (questionIndex / TOTAL_QUESTIONS) * 100;

  // ── Content transition animation (React Native Animated — no Reanimated) ──
  const fadeAnim = useRef(new RNAnimated.Value(1)).current;
  const slideAnim = useRef(new RNAnimated.Value(0)).current;

  // ── Decorative icon scale (Reanimated — purely visual) ──
  const iconScale = useSharedValue(1);
  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
  }));

  // ── Preload interstitial ad early so it's ready when quiz finishes ──
  useEffect(() => {
    preloadInterstitial();
  }, []);

  // ── Cleanup on unmount ──────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) {
        clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
    };
  }, []);

  // ── Load saved progress on mount (fire-and-forget) ────────────────────
  useEffect(() => {
    AsyncStorage.getItem(QUIZ_PROGRESS_KEY)
      .then((stored) => {
        if (stored) {
          try {
            const parsed: QuizAnswer[] = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              answersRef.current = parsed;
            }
          } catch {
            /* ignore parse errors */
          }
        }
      })
      .catch(() => {});
  }, []);

  // ──────────────────────────────────────────────────────────────────────────
  // QUESTION TRANSITION — runs whenever questionIndex changes
  // Resets interaction state and animates in the new question.
  // ──────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    // Reset interaction for the new question
    setSelectedOption(null);

    // Scroll to top
    scrollRef.current?.scrollTo({ y: 0, animated: false });

    // Decorative icon bounce
    iconScale.value = 0.92;
    iconScale.value = withSpring(1, { damping: 14, stiffness: 160 });

    // Fade + slide in
    fadeAnim.setValue(0);
    slideAnim.setValue(30);
    RNAnimated.parallel([
      RNAnimated.timing(fadeAnim, {
        toValue: 1,
        duration: FADE_IN_MS,
        useNativeDriver: true,
      }),
      RNAnimated.timing(slideAnim, {
        toValue: 0,
        duration: FADE_IN_MS,
        useNativeDriver: true,
      }),
    ]).start();
  }, [questionIndex, fadeAnim, slideAnim, iconScale]);

  // ──────────────────────────────────────────────────────────────────────────
  // OPTION SELECTION — the core of the quiz flow
  //
  // Design: purely synchronous guard (selectedOption !== null) prevents
  // double-taps. A single setTimeout handles the visual delay before
  // advancing. No refs-as-locks, no nested timers, no async dependencies.
  // ──────────────────────────────────────────────────────────────────────────
  function handleOptionSelect(optionIndex: number) {
    // ── Guard: already answered this question ──
    if (selectedOption !== null) return;
    if (!currentQuestion) return;

    // ── 1. Visual feedback (instant) ──
    setSelectedOption(optionIndex);

    // ── 2. Record the answer (synchronous) ──
    const qId = currentQuestion.id;
    const filtered = answersRef.current.filter((a) => a.questionId !== qId);
    const updatedAnswers: QuizAnswer[] = [...filtered, { questionId: qId, optionIndex }];
    answersRef.current = updatedAnswers;

    // ── 3. Persist progress (fire-and-forget — NEVER blocks) ──
    AsyncStorage.setItem(QUIZ_PROGRESS_KEY, JSON.stringify(updatedAnswers)).catch(() => {});

    // ── 4. Clear any stale timer (defensive) ──
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }

    // ── 5. Schedule advancement after visual feedback pause ──
    advanceTimerRef.current = setTimeout(() => {
      advanceTimerRef.current = null;

      // Snapshot the current index via ref (avoids stale closure)
      const idx = qIndexRef.current;
      const isLastQuestion = idx >= TOTAL_QUESTIONS - 1;

      if (isLastQuestion) {
        // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
        // QUIZ COMPLETE → save results + navigate to results
        // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

        // Guard against double navigation
        if (hasNavigatedRef.current) return;
        hasNavigatedRef.current = true;

        const finalAnswers = answersRef.current;

        // CRITICAL: Persist to AsyncStorage BEFORE navigation so the results
        // screen can always find the data, even if context hasn't propagated yet.
        (async () => {
          try {
            await AsyncStorage.setItem('anima_quiz_answers', JSON.stringify(finalAnswers));
            await AsyncStorage.removeItem(QUIZ_PROGRESS_KEY);
          } catch {
            // Best-effort — context will still have the data
          }

          // Update context (state update is batched, may not propagate instantly)
          setQuizResults(finalAnswers);

          // Show interstitial ad before navigating to results.
          // If the ad isn't ready it resolves immediately — never blocks the user.
          await showInterstitial();

          // Navigate — use replace so user can't go "back" into the quiz
          try {
            router.replace('/quiz/results');
          } catch {
            try {
              router.push('/quiz/results');
            } catch {
              // If router fails entirely, at least the data is saved
            }
          }
        })();
      } else {
        // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
        // NOT LAST → fade out then advance index
        // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

        RNAnimated.parallel([
          RNAnimated.timing(fadeAnim, {
            toValue: 0,
            duration: FADE_OUT_MS,
            useNativeDriver: true,
          }),
          RNAnimated.timing(slideAnim, {
            toValue: -20,
            duration: FADE_OUT_MS,
            useNativeDriver: true,
          }),
        ]).start(() => {
          // Animation complete → advance to next question
          // The questionIndex useEffect will handle reset + fade-in
          setQuestionIndex((prev) => {
            const next = prev + 1;
            return next < TOTAL_QUESTIONS ? next : prev;
          });
        });

        // Safety net: if animation callback never fires (shouldn't happen,
        // but this guarantees progression), force advance after a timeout
        advanceTimerRef.current = setTimeout(() => {
          advanceTimerRef.current = null;
          setQuestionIndex((prev) => {
            const next = prev + 1;
            return next < TOTAL_QUESTIONS ? next : prev;
          });
        }, FADE_OUT_MS + 100);
      }
    }, SELECTION_DELAY_MS);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // BACK NAVIGATION
  // ──────────────────────────────────────────────────────────────────────────
  function handleBack() {
    // Don't navigate back while transitioning
    if (selectedOption !== null) return;

    if (questionIndex <= 0) {
      router.replace('/quiz');
      return;
    }

    // Clear any pending timer
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }

    // Fade out with reverse slide direction
    RNAnimated.parallel([
      RNAnimated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      RNAnimated.timing(slideAnim, {
        toValue: 20,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setQuestionIndex((prev) => Math.max(prev - 1, 0));
    });

    // Safety net for animation callback
    advanceTimerRef.current = setTimeout(() => {
      advanceTimerRef.current = null;
      setQuestionIndex((prev) => Math.max(prev - 1, 0));
    }, 250);
  }

  // ── Invalid question guard ────────────────────────────────────────────────
  if (!currentQuestion) {
    return <Redirect href="/quiz" />;
  }

  const questionLabel = isIT
    ? `Domanda ${questionNumber} di ${TOTAL_QUESTIONS}`
    : `Question ${questionNumber} of ${TOTAL_QUESTIONS}`;

  // Per-question background orbs
  const BG_COLORS = currentQuestion.backgroundColors as [string, string];
  const ORB_COLOR_1 = `${BG_COLORS[0]}55`;
  const ORB_COLOR_2 = `${BG_COLORS[1]}44`;

  return (
    <View style={styles.screen}>
      {/* ── Full-Screen Immersive Background ── */}
      <LinearGradient
        colors={[BG_COLORS[0], BG_COLORS[1], Colors.darkNavy]}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {/* Radial-like glow at top */}
      <LinearGradient
        colors={[`${BG_COLORS[0]}90`, 'transparent']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.5 }}
        style={styles.topGlow}
        pointerEvents="none"
      />

      {/* Animated background orbs */}
      <BackgroundOrb x={width * 0.2} y={height * 0.2} radius={90} color={ORB_COLOR_1} duration={5200} delay={0} />
      <BackgroundOrb x={width * 0.8} y={height * 0.15} radius={70} color={ORB_COLOR_2} duration={4800} delay={800} />
      <BackgroundOrb x={width * 0.5} y={height * 0.55} radius={120} color={'rgba(212,175,55,0.06)'} duration={6000} delay={1400} />
      <BackgroundOrb x={width * 0.1} y={height * 0.75} radius={60} color={ORB_COLOR_1} duration={4400} delay={600} />
      <BackgroundOrb x={width * 0.9} y={height * 0.65} radius={80} color={ORB_COLOR_2} duration={5600} delay={1100} />

      {/* Subtle mandala decoration */}
      <QuizMandalaDecoration />

      {/* Dark veil for legibility — MUST be pointer-events none */}
      <View style={styles.overlayVeil} pointerEvents="none" />

      {/* Golden particles */}
      <GoldenParticles count={10} />

      {/* ── Header ── */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity
          onPress={handleBack}
          style={styles.backButton}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel={isIT ? 'Indietro' : 'Back'}
        >
          <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} pointerEvents="none" />
          <View style={styles.backButtonOverlay} pointerEvents="none" />
          <Text style={styles.backArrow}>{'\u2039'}</Text>
        </TouchableOpacity>

        <View style={styles.progressSection}>
          <Text style={styles.questionLabel}>{questionLabel}</Text>
          <ProgressBar progress={progress} />
        </View>

        <View style={styles.questionNumberBadge}>
          <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} pointerEvents="none" />
          <View style={styles.badgeOverlay} pointerEvents="none" />
          <Text style={styles.questionNumberText}>{questionNumber}</Text>
        </View>
      </View>

      {/* ── Scroll Content ── */}
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <RNAnimated.View
          style={[
            styles.questionBlock,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Curated Thematic Image */}
          <Animated.View style={[styles.thematicImageWrapper, iconStyle]}>
            <QuizThematicImage
              questionId={currentQuestion.id}
              fallbackEmoji={currentQuestion.iconEmoji}
              isAnswered={selectedOption !== null}
            />
          </Animated.View>

          {/* Golden divider */}
          <View style={styles.iconDivider} pointerEvents="none">
            <LinearGradient
              colors={['transparent', Colors.gold, 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.dividerLine}
            />
          </View>

          {/* Question text */}
          <Text style={styles.questionText}>
            {isIT ? currentQuestion.textIT : currentQuestion.textEN}
          </Text>

          {/* Hint */}
          {selectedOption === null && (
            <Text style={styles.hintText}>
              {isIT
                ? '\u2726 Scegli la risposta che ti risuona di pi\u00f9 \u2726'
                : '\u2726 Choose the answer that resonates most \u2726'}
            </Text>
          )}

          {/* Options */}
          <View style={styles.optionsContainer}>
            {currentQuestion.options.map((option, index) => (
              <OptionCard
                key={`q${questionIndex}-opt${index}`}
                letter={OPTION_LETTERS[index]}
                text={isIT ? option.textIT : option.textEN}
                selected={selectedOption === index}
                onPress={() => handleOptionSelect(index)}
                disabled={selectedOption !== null}
              />
            ))}
          </View>
        </RNAnimated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.darkNavy,
  },
  topGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: height * 0.4,
    zIndex: 1,
  },
  overlayVeil: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5,14,31,0.35)',
    zIndex: 2,
  },
  // ── Header ──
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 14,
    gap: 12,
    zIndex: 20,
  },
  backButton: {
    width: 42,
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 21,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.30)',
  },
  backButtonOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(212,175,55,0.06)',
  },
  backArrow: {
    fontSize: 28,
    color: Colors.gold,
    lineHeight: 32,
    marginTop: -2,
    position: 'relative',
    zIndex: 1,
  },
  progressSection: {
    flex: 1,
  },
  questionLabel: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 10,
    color: Colors.textDim,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 7,
  },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressShimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  questionNumberBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(212,175,55,0.08)',
  },
  questionNumberText: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 15,
    color: Colors.gold,
    position: 'relative',
    zIndex: 1,
  },
  // ── Scroll Content ──
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    zIndex: 10,
  },
  questionBlock: {
    flex: 1,
    alignItems: 'center',
  },
  // ── Thematic Image ──
  thematicImageWrapper: {
    width: '100%',
    marginBottom: 4,
  },
  iconDivider: {
    width: '60%',
    height: 1,
    marginBottom: 18,
    marginTop: 4,
    overflow: 'hidden',
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  // ── Question Text ──
  questionText: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 24,
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 36,
    marginBottom: 14,
    paddingHorizontal: 6,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    letterSpacing: 0.3,
  },
  hintText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: 'rgba(212,175,55,0.55)',
    textAlign: 'center',
    fontStyle: 'italic',
    letterSpacing: 0.5,
    marginBottom: 18,
  },
  // ── Options ──
  optionsContainer: {
    width: '100%',
    gap: 11,
  },
  optionShadowWrapper: {
    borderRadius: 30,
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 6,
    elevation: 0,
  },
  optionCardWrapper: {
    borderRadius: 30,
    overflow: 'hidden',
  },
  optionGlassBase: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  selectedAccentBar: {
    position: 'absolute',
    left: 0,
    top: 10,
    bottom: 10,
    width: 3,
    borderRadius: 2,
    backgroundColor: Colors.gold,
    zIndex: 2,
  },
  optionCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 18,
    minHeight: 64,
    gap: 14,
    position: 'relative',
    zIndex: 1,
  },
  letterBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  letterBadgeSelected: {
    borderColor: Colors.gold,
    overflow: 'hidden',
  },
  letterText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 13,
    color: Colors.textSecondary,
    position: 'relative',
    zIndex: 1,
  },
  letterTextSelected: {
    color: Colors.darkNavy,
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 14,
  },
  optionText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 15,
    color: Colors.textPrimary,
    flex: 1,
    lineHeight: 22,
  },
  optionTextSelected: {
    color: Colors.lightGold,
    fontFamily: 'Montserrat_600SemiBold',
  },
  selectedDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    flexShrink: 0,
  },
});
