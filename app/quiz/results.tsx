import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Share,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SacredBackground from '@/components/SacredBackground';
import GlassCard from '@/components/GlassCard';
import AffinityChart from '@/components/AffinityChart';
import { Colors } from '@/constants/colors';
import { useLanguage } from '@/context/LanguageContext';
import { useApp } from '@/context/AppContext';
import { religions } from '@/constants/religions';
import { ReligionId, QuizAnswer, ReligionAffinity } from '@/types';
import { TOTAL_QUESTIONS, calculateAffinities } from '@/constants/quiz';

function useCountUp(target: number, duration: number, started: boolean) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!started) return;
    let startTime: number | null = null;
    let frameId: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration, started]);

  return value;
}

export default function QuizResultsScreen() {
  const insets = useSafeAreaInsets();
  const { isIT } = useLanguage();
  const { quizCompleted, topMatch, affinities, resetQuiz, setQuizResults } = useApp();
  const [isReady, setIsReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  // Local state — calculated directly from answers for immediate display,
  // avoids the race condition where context hasn't propagated yet.
  const [localAffinities, setLocalAffinities] = useState<ReligionAffinity[]>([]);
  const [localTopMatch, setLocalTopMatch] = useState<ReligionId | null>(null);

  // Use context if available, otherwise fall back to locally computed values
  const displayAffinities = affinities.length > 0 ? affinities : localAffinities;
  const displayTopMatch = topMatch || localTopMatch;
  const displayCompleted = quizCompleted || localAffinities.length > 0;

  // Animation refs
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleTranslateY = useRef(new Animated.Value(-20)).current;
  const circleScale = useRef(new Animated.Value(0.2)).current;
  const circleOpacity = useRef(new Animated.Value(0)).current;
  const nameOpacity = useRef(new Animated.Value(0)).current;
  const chartOpacity = useRef(new Animated.Value(0)).current;
  const actionsOpacity = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0.5)).current;

  const [countStarted, setCountStarted] = useState(false);

  const topAffinity = displayAffinities[0];
  const topPercentage = topAffinity?.percentage ?? 0;
  const countedPercentage = useCountUp(topPercentage, 1200, countStarted);

  // Ensure quiz data is available — retries with increasing delays.
  // Computes affinities locally so display doesn't depend on context propagation.
  useEffect(() => {
    let cancelled = false;
    let attempt = 0;
    const MAX_ATTEMPTS = 10;

    function applyAnswers(answers: QuizAnswer[]): boolean {
      if (cancelled) return false;
      const computed = calculateAffinities(answers);
      if (computed.length > 0 && computed[0].religionId) {
        setLocalAffinities(computed);
        setLocalTopMatch(computed[0].religionId);
        setQuizResults(answers); // Also sync to context for other screens
        setIsReady(true);
        return true;
      }
      return false;
    }

    async function ensureQuizData(): Promise<void> {
      // 1. Context already has the data
      if (quizCompleted && topMatch && affinities.length > 0) {
        if (!cancelled) setIsReady(true);
        return;
      }

      // 2. Try AsyncStorage — quiz answers key
      try {
        const storedAnswers = await AsyncStorage.getItem('anima_quiz_answers');
        if (storedAnswers) {
          const answers: QuizAnswer[] = JSON.parse(storedAnswers);
          if (answers.length >= TOTAL_QUESTIONS) {
            if (applyAnswers(answers)) return;
          }
        }
      } catch {
        // ignore
      }

      // 3. Try AsyncStorage — progress key (answers may still be here)
      try {
        const storedProgress = await AsyncStorage.getItem('anima_quiz_progress');
        if (storedProgress) {
          const answers: QuizAnswer[] = JSON.parse(storedProgress);
          if (answers.length >= TOTAL_QUESTIONS) {
            AsyncStorage.removeItem('anima_quiz_progress').catch(() => {});
            if (applyAnswers(answers)) return;
          }
        }
      } catch {
        // ignore
      }

      // 4. Retry with increasing back-off (150ms, 300ms, 450ms, ...)
      if (attempt < MAX_ATTEMPTS && !cancelled) {
        attempt++;
        await new Promise<void>((resolve) => setTimeout(resolve, 150 * attempt));
        return ensureQuizData();
      }

      // 5. All retries exhausted — show fallback UI
      if (!cancelled) {
        setLoadFailed(true);
      }
    }

    ensureQuizData();
    return () => {
      cancelled = true;
    };
  }, [quizCompleted, topMatch, affinities.length, setQuizResults]);

  // Also react to context becoming available after initial load
  useEffect(() => {
    if (quizCompleted && topMatch && affinities.length > 0 && !isReady) {
      setIsReady(true);
      setLoadFailed(false);
    }
  }, [quizCompleted, topMatch, affinities.length, isReady]);

  // Start animations once data is ready
  useEffect(() => {
    if (!isReady || !displayCompleted) return;

    const sequence = Animated.sequence([
      Animated.parallel([
        Animated.timing(titleOpacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(titleTranslateY, { toValue: 0, duration: 700, useNativeDriver: true }),
      ]),
      Animated.delay(200),
      Animated.parallel([
        Animated.spring(circleScale, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
        Animated.timing(circleOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
      Animated.delay(300),
      Animated.timing(nameOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.delay(400),
      Animated.timing(chartOpacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.delay(200),
      Animated.timing(actionsOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]);

    sequence.start(() => {
      setCountStarted(true);
    });

    setTimeout(() => setCountStarted(true), 1200);

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.5, duration: 1800, useNativeDriver: true }),
      ])
    ).start();
  }, [isReady, displayCompleted]);

  async function handleShare() {
    if (!displayTopMatch) return;
    const religion = religions[displayTopMatch];
    const religionName = isIT ? religion.nameIT : religion.nameEN;
    const message = isIT
      ? `Ho scoperto che la mia affinità spirituale è con ${religionName} (${topPercentage}%)! Scopri la tua su AnimaMundi ✨`
      : `I discovered my spiritual affinity is with ${religionName} (${topPercentage}%)! Discover yours on AnimaMundi ✨`;

    try {
      await Share.share({ message });
    } catch {
      // ignore
    }
  }

  function handleExplore() {
    if (!displayTopMatch) return;
    router.push(`/religion/${displayTopMatch}`);
  }

  function handleRetake() {
    resetQuiz();
    router.replace('/quiz');
  }

  if (!isReady || !displayCompleted || !displayTopMatch) {
    return (
      <SacredBackground colors={['#0f0c29', '#1a0533', '#0A192F']}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 }}>
          {loadFailed ? (
            <>
              <Text
                style={{
                  fontFamily: 'PlayfairDisplay_700Bold',
                  fontSize: 20,
                  color: Colors.textPrimary,
                  textAlign: 'center',
                  marginBottom: 8,
                }}
              >
                {isIT ? 'Risultati non disponibili' : 'Results unavailable'}
              </Text>
              <Text
                style={{
                  fontFamily: 'Montserrat_400Regular',
                  fontSize: 14,
                  color: Colors.textSecondary,
                  textAlign: 'center',
                  marginBottom: 24,
                }}
              >
                {isIT
                  ? 'Completa il quiz per vedere i tuoi risultati.'
                  : 'Complete the quiz to see your results.'}
              </Text>
              <TouchableOpacity
                onPress={() => router.replace('/quiz')}
                activeOpacity={0.8}
                style={{
                  paddingVertical: 14,
                  paddingHorizontal: 28,
                  borderRadius: 50,
                  borderWidth: 1.5,
                  borderColor: Colors.gold,
                }}
              >
                <Text
                  style={{
                    fontFamily: 'Montserrat_600SemiBold',
                    fontSize: 16,
                    color: Colors.gold,
                  }}
                >
                  {isIT ? 'Torna al Quiz' : 'Back to Quiz'}
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <ActivityIndicator size="large" color={Colors.gold} />
              <Text
                style={{
                  fontFamily: 'Montserrat_400Regular',
                  fontSize: 14,
                  color: Colors.textSecondary,
                  marginTop: 16,
                  textAlign: 'center',
                }}
              >
                {isIT ? 'Calcolo dei risultati...' : 'Calculating results...'}
              </Text>
            </>
          )}
        </View>
      </SacredBackground>
    );
  }

  const religion = religions[displayTopMatch as ReligionId];
  const religionName = isIT ? religion.nameIT : religion.nameEN;
  const topColor = religion.primaryColor;

  return (
    <SacredBackground colors={['#0f0c29', '#1a0533', '#0A192F']}>
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel={isIT ? 'Indietro' : 'Back'}
        >
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <Animated.View
          style={{
            opacity: titleOpacity,
            transform: [{ translateY: titleTranslateY }],
            alignItems: 'center',
            marginTop: 8,
            marginBottom: 28,
          }}
        >
          <Text style={styles.preTitle}>
            {isIT ? '✦ Il Tuo Risultato ✦' : '✦ Your Result ✦'}
          </Text>
          <Text style={styles.resultTitle}>
            {isIT ? 'La Tua Anima Vibra con' : 'Your Soul Resonates with'}
          </Text>
        </Animated.View>

        {/* Religion circle reveal */}
        <Animated.View
          style={{
            opacity: circleOpacity,
            transform: [{ scale: circleScale }],
            alignItems: 'center',
            marginBottom: 8,
          }}
        >
          <Animated.View
            style={[
              styles.religionCircleGlow,
              {
                shadowColor: topColor,
                shadowOpacity: glowAnim,
                borderColor: topColor,
              },
            ]}
          >
            <LinearGradient
              colors={religion.gradientColors}
              style={styles.religionCircleGradient}
            >
              <Text style={styles.religionEmoji}>{religion.symbol}</Text>
            </LinearGradient>
          </Animated.View>
        </Animated.View>

        {/* Religion name + percentage */}
        <Animated.View
          style={{
            opacity: nameOpacity,
            alignItems: 'center',
            marginBottom: 28,
          }}
        >
          <Text style={[styles.religionName, { color: topColor }]}>{religionName}</Text>
          <View style={styles.percentageRow}>
            <Text style={[styles.percentageNumber, { color: topColor }]}>
              {countedPercentage}
            </Text>
            <Text style={[styles.percentageSign, { color: topColor }]}>%</Text>
          </View>
          <Text style={styles.affinityLabel}>
            {isIT ? 'di affinità spirituale' : 'spiritual affinity'}
          </Text>
        </Animated.View>

        {/* Affinity chart */}
        <Animated.View style={{ opacity: chartOpacity, width: '100%', paddingHorizontal: 16 }}>
          <GlassCard style={styles.chartCard} padding={20}>
            <Text style={styles.sectionTitle}>
              {isIT ? 'Tutte le tue Affinità' : 'All Your Affinities'}
            </Text>
            <AffinityChart affinities={displayAffinities} />
          </GlassCard>
        </Animated.View>

        {/* Action buttons */}
        <Animated.View
          style={{
            opacity: actionsOpacity,
            width: '100%',
            paddingHorizontal: 16,
            marginTop: 24,
            gap: 12,
          }}
        >
          {/* Explore */}
          <TouchableOpacity onPress={handleExplore} activeOpacity={0.85}>
            <LinearGradient
              colors={[Colors.gold, Colors.amber]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryButton}
            >
              <Text style={styles.primaryButtonText}>
                {isIT ? `Esplora ${religionName}` : `Explore ${religionName}`}
              </Text>
              <Text style={styles.primaryButtonArrow}> →</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Share */}
          <TouchableOpacity
            onPress={handleShare}
            style={styles.outlineButton}
            activeOpacity={0.8}
          >
            <Text style={styles.outlineButtonText}>
              {isIT ? 'Condividi il Risultato' : 'Share Result'}
            </Text>
            <Text style={styles.outlineButtonIcon}> ↗</Text>
          </TouchableOpacity>

          {/* Retake */}
          <TouchableOpacity
            onPress={handleRetake}
            style={styles.ghostButton}
            activeOpacity={0.7}
          >
            <Text style={styles.ghostButtonText}>
              {isIT ? 'Rifai il Quiz' : 'Retake Quiz'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </SacredBackground>
  );
}

const styles = StyleSheet.create({
  topBar: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    zIndex: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  backArrow: {
    fontSize: 28,
    color: Colors.gold,
    lineHeight: 32,
    marginTop: -2,
  },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: 0,
  },
  preTitle: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.gold,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  resultTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 26,
    color: Colors.textPrimary,
    textAlign: 'center',
    fontStyle: 'italic',
    letterSpacing: 0.3,
    lineHeight: 34,
  },
  religionCircleGlow: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 3,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 30,
    elevation: 16,
    overflow: 'hidden',
  },
  religionCircleGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  religionEmoji: {
    fontSize: 68,
  },
  religionName: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 30,
    textAlign: 'center',
    marginBottom: 10,
  },
  percentageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  percentageNumber: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 56,
    lineHeight: 62,
  },
  percentageSign: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 28,
    lineHeight: 44,
    marginTop: 6,
  },
  affinityLabel: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  chartCard: {
    width: '100%',
  },
  sectionTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 18,
    color: Colors.gold,
    marginBottom: 20,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 50,
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  primaryButtonText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 17,
    color: Colors.darkNavy,
  },
  primaryButtonArrow: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 17,
    color: Colors.darkNavy,
  },
  outlineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 24,
    borderRadius: 50,
    borderWidth: 1.5,
    borderColor: Colors.gold,
    backgroundColor: 'transparent',
  },
  outlineButtonText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 16,
    color: Colors.gold,
  },
  outlineButtonIcon: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 16,
    color: Colors.gold,
  },
  ghostButton: {
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  ghostButtonText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 15,
    color: Colors.textSecondary,
    textDecorationLine: 'underline',
  },
});
