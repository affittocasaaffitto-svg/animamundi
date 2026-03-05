import React, { useEffect, useState, useCallback, useRef, memo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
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

const { width, height } = Dimensions.get('window');
const QUIZ_PROGRESS_KEY = 'anima_quiz_progress';
const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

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

  const handlePress = useCallback(() => {
    if (disabled) return;
    scale.value = withSequence(
      withSpring(0.97, { damping: 8, stiffness: 320 }),
      withSpring(1, { damping: 12, stiffness: 300 })
    );
    onPress();
  }, [disabled, onPress, scale]);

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
        {/* Glassmorphism base */}
        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />

        {/* Base tint */}
        <View style={styles.optionGlassBase} />

        {/* Vibrant gold selection glow — rich gradient when selected */}
        <Animated.View style={[StyleSheet.absoluteFill, glowStyle]}>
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
        <Animated.View style={[StyleSheet.absoluteFill, shimmerStyle]}>
          <LinearGradient
            colors={['transparent', 'rgba(255,220,80,0.20)', 'transparent']}
            start={{ x: 0, y: 1 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        {/* Left gold accent bar (selected) */}
        {selected && <View style={styles.selectedAccentBar} />}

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
              {selected ? '✓' : letter}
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

  // ── State-based question progression ──────────────────────────────────────
  // URL param sets the initial question only. All subsequent transitions
  // update internal state — no router.replace between questions.
  const startIndex = useRef(Math.max(0, parseInt(id ?? '1', 10) - 1)).current;
  const [questionIndex, setQuestionIndex] = useState(startIndex);
  const questionNumber = questionIndex + 1;
  const currentQuestion = quizQuestions[questionIndex];

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [optionsDisabled, setOptionsDisabled] = useState(false);
  // Synchronous ref lock prevents double-tap even before React re-renders
  const lockedRef = useRef(false);

  // All collected answers for this quiz session (local ref — no async deps)
  const answersRef = useRef<QuizAnswer[]>([]);

  // Timer refs for deterministic cleanup
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(fn, ms);
    timersRef.current.push(t);
    return t;
  }, []);

  // ── Animations ────────────────────────────────────────────────────────────
  const contentOpacity = useSharedValue(0);
  const contentTranslateY = useSharedValue(30);
  const iconScale = useSharedValue(0.92);

  // ── Load saved progress on mount ──────────────────────────────────────────
  useEffect(() => {
    AsyncStorage.getItem(QUIZ_PROGRESS_KEY)
      .then((stored) => {
        if (stored) {
          try {
            const parsed: QuizAnswer[] = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              answersRef.current = parsed;
              // Pre-select saved answer for the starting question if it exists
              const existing = parsed.find(
                (a) => a.questionId === quizQuestions[startIndex]?.id
              );
              if (existing && !lockedRef.current) {
                setSelectedOption(existing.optionIndex);
              }
            }
          } catch {
            /* ignore parse errors */
          }
        }
      })
      .catch(() => {});

    // Cleanup all timers on unmount
    return clearAllTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Reset + animate in whenever questionIndex changes ─────────────────────
  useEffect(() => {
    const question = quizQuestions[questionIndex];
    if (!question) return;

    // Reset locks and interaction state for the new question
    lockedRef.current = false;
    setOptionsDisabled(false);

    // Check if we have a saved answer for this question (e.g. going back)
    const savedAnswer = answersRef.current.find((a) => a.questionId === question.id);
    setSelectedOption(savedAnswer ? savedAnswer.optionIndex : null);

    // Scroll to top for the new question
    scrollRef.current?.scrollTo({ y: 0, animated: false });

    // Start entrance animation
    contentOpacity.value = 0;
    contentTranslateY.value = 30;
    iconScale.value = 0.92;

    contentOpacity.value = withTiming(1, {
      duration: 450,
      easing: Easing.out(Easing.cubic),
    });
    contentTranslateY.value = withTiming(0, {
      duration: 450,
      easing: Easing.out(Easing.cubic),
    });
    iconScale.value = withSpring(1, { damping: 14, stiffness: 160 });
  }, [questionIndex, contentOpacity, contentTranslateY, iconScale]);

  const contentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateY: contentTranslateY.value }],
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
  }));

  // ── Option Selection Handler (SYNCHRONOUS — no async/await) ───────────────
  const handleOptionSelect = useCallback(
    (optionIndex: number) => {
      // Synchronous double-tap guard
      if (lockedRef.current || !currentQuestion) return;
      lockedRef.current = true;
      setOptionsDisabled(true);
      setSelectedOption(optionIndex);

      // Record the answer locally (no async dependency)
      const qId = currentQuestion.id;
      const filtered = answersRef.current.filter((a) => a.questionId !== qId);
      const updatedAnswers: QuizAnswer[] = [
        ...filtered,
        { questionId: qId, optionIndex },
      ];
      answersRef.current = updatedAnswers;

      // Fire-and-forget: persist progress to AsyncStorage (non-blocking)
      AsyncStorage.setItem(
        QUIZ_PROGRESS_KEY,
        JSON.stringify(updatedAnswers)
      ).catch(() => {});

      // Capture current question number for the timer closure
      const capturedQNum = questionNumber;

      // Clear any stale timers before scheduling new ones
      clearAllTimers();

      // Visual feedback pause (gold glow shows on selected card), then advance
      scheduleTimer(() => {
        if (capturedQNum >= TOTAL_QUESTIONS) {
          // ── Quiz complete ──
          // Save results to context (synchronous state update)
          setQuizResults(updatedAnswers);
          // Clean up progress key (fire-and-forget)
          AsyncStorage.removeItem(QUIZ_PROGRESS_KEY).catch(() => {});
          // Small delay to let React commit the context state update
          scheduleTimer(() => {
            router.replace('/quiz/results');
          }, 80);
        } else {
          // ── Advance to next question ──
          // Fade out current content
          contentOpacity.value = withTiming(0, {
            duration: 200,
            easing: Easing.in(Easing.cubic),
          });
          contentTranslateY.value = withTiming(-20, {
            duration: 200,
            easing: Easing.in(Easing.cubic),
          });

          // After fade-out completes, update state → useEffect handles the rest
          scheduleTimer(() => {
            setQuestionIndex((prev) => prev + 1);
          }, 220);
        }
      }, 420);
    },
    [
      currentQuestion,
      questionNumber,
      setQuizResults,
      contentOpacity,
      contentTranslateY,
      clearAllTimers,
      scheduleTimer,
    ]
  );

  // ── Back Navigation ───────────────────────────────────────────────────────
  const handleBack = useCallback(() => {
    if (lockedRef.current) return;

    if (questionIndex <= 0) {
      router.replace('/quiz');
      return;
    }

    lockedRef.current = true;
    setOptionsDisabled(true);

    // Fade out with reverse direction (slide down)
    contentOpacity.value = withTiming(0, {
      duration: 180,
      easing: Easing.in(Easing.cubic),
    });
    contentTranslateY.value = withTiming(20, {
      duration: 180,
      easing: Easing.in(Easing.cubic),
    });

    clearAllTimers();
    scheduleTimer(() => {
      setQuestionIndex((prev) => prev - 1);
      // useEffect on questionIndex resets lockedRef, optionsDisabled, selectedOption
    }, 200);
  }, [
    questionIndex,
    contentOpacity,
    contentTranslateY,
    clearAllTimers,
    scheduleTimer,
  ]);

  // ── Invalid question guard ────────────────────────────────────────────────
  if (!currentQuestion) {
    return <Redirect href="/quiz" />;
  }

  const progress = (questionIndex / TOTAL_QUESTIONS) * 100;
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
      />

      {/* Radial-like glow at top */}
      <LinearGradient
        colors={[`${BG_COLORS[0]}90`, 'transparent']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.5 }}
        style={styles.topGlow}
      />

      {/* Animated background orbs */}
      <BackgroundOrb
        x={width * 0.2}
        y={height * 0.2}
        radius={90}
        color={ORB_COLOR_1}
        duration={5200}
        delay={0}
      />
      <BackgroundOrb
        x={width * 0.8}
        y={height * 0.15}
        radius={70}
        color={ORB_COLOR_2}
        duration={4800}
        delay={800}
      />
      <BackgroundOrb
        x={width * 0.5}
        y={height * 0.55}
        radius={120}
        color={'rgba(212,175,55,0.06)'}
        duration={6000}
        delay={1400}
      />
      <BackgroundOrb
        x={width * 0.1}
        y={height * 0.75}
        radius={60}
        color={ORB_COLOR_1}
        duration={4400}
        delay={600}
      />
      <BackgroundOrb
        x={width * 0.9}
        y={height * 0.65}
        radius={80}
        color={ORB_COLOR_2}
        duration={5600}
        delay={1100}
      />

      {/* Subtle mandala decoration */}
      <QuizMandalaDecoration />

      {/* Dark veil for legibility */}
      <View style={styles.overlayVeil} />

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
          <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={styles.backButtonOverlay} />
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>

        <View style={styles.progressSection}>
          <Text style={styles.questionLabel}>{questionLabel}</Text>
          <ProgressBar progress={progress} />
        </View>

        <View style={styles.questionNumberBadge}>
          <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={styles.badgeOverlay} />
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
        <Animated.View style={[styles.questionBlock, contentStyle]}>
          {/* Curated Thematic Image */}
          <Animated.View style={[styles.thematicImageWrapper, iconStyle]}>
            <QuizThematicImage
              questionId={currentQuestion.id}
              fallbackEmoji={currentQuestion.iconEmoji}
              isAnswered={selectedOption !== null}
            />
          </Animated.View>

          {/* Golden divider */}
          <View style={styles.iconDivider}>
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
                ? '✦ Scegli la risposta che ti risuona di più ✦'
                : '✦ Choose the answer that resonates most ✦'}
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
                disabled={optionsDisabled}
              />
            ))}
          </View>
        </Animated.View>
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
