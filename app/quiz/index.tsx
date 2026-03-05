import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, G } from 'react-native-svg';
import SacredBackground from '@/components/SacredBackground';
import { Colors } from '@/constants/colors';
import { useLanguage } from '@/context/LanguageContext';

const MANDALA_SIZE = 220;
const CX = MANDALA_SIZE / 2;
const CY = MANDALA_SIZE / 2;

function SoulMandala() {
  const radii = [20, 40, 60, 80, 95];
  const lineCount = 12;

  return (
    <Svg width={MANDALA_SIZE} height={MANDALA_SIZE}>
      <G opacity={0.18}>
        {radii.map((r, i) => (
          <Circle
            key={`outer-${i}`}
            cx={CX}
            cy={CY}
            r={r + 10}
            stroke={Colors.gold}
            strokeWidth={0.6}
            fill="none"
          />
        ))}
      </G>
      <G opacity={0.12}>
        {Array.from({ length: lineCount }).map((_, i) => {
          const angle = (i / lineCount) * 2 * Math.PI;
          const x2 = CX + 100 * Math.cos(angle);
          const y2 = CY + 100 * Math.sin(angle);
          return (
            <Line
              key={`line-${i}`}
              x1={CX}
              y1={CY}
              x2={x2}
              y2={y2}
              stroke={Colors.gold}
              strokeWidth={0.8}
            />
          );
        })}
      </G>
      {radii.map((r, ri) => {
        const dotCount = ri * 4 + 6;
        return Array.from({ length: dotCount }).map((_, di) => {
          const angle = (di / dotCount) * 2 * Math.PI;
          const x = CX + r * Math.cos(angle);
          const y = CY + r * Math.sin(angle);
          return (
            <Circle
              key={`dot-${ri}-${di}`}
              cx={x}
              cy={y}
              r={1.2}
              fill={Colors.gold}
              opacity={0.4}
            />
          );
        });
      })}
      <Circle cx={CX} cy={CY} r={96} stroke={Colors.gold} strokeWidth={1.5} fill="none" opacity={0.5} />
      <Circle cx={CX} cy={CY} r={72} stroke={Colors.amber} strokeWidth={0.8} fill="none" opacity={0.3} />
      <Circle cx={CX} cy={CY} r={48} stroke={Colors.gold} strokeWidth={1} fill="none" opacity={0.4} />
      <Circle cx={CX} cy={CY} r={24} stroke={Colors.amber} strokeWidth={1.2} fill="none" opacity={0.5} />
      <Circle cx={CX} cy={CY} r={8} fill={Colors.gold} opacity={0.7} />
    </Svg>
  );
}

export default function QuizStartScreen() {
  const insets = useSafeAreaInsets();
  const { isIT } = useLanguage();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(30)).current;
  const glowAnim = useRef(new Animated.Value(0.6)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const mandalaRotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.timing(translateYAnim, {
        toValue: 0,
        duration: 900,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.6,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.04,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(mandalaRotate, {
        toValue: 1,
        duration: 24000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const mandalaRotateInterpolated = mandalaRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  function handleStart() {
    try {
      router.push('/quiz/1');
    } catch {
      router.navigate('/quiz/1');
    }
  }

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/home');
    }
  }

  return (
    <SacredBackground colors={['#1a0533', '#0A192F', '#2d1b69']}>
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          onPress={handleBack}
          style={styles.backButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel={isIT ? 'Indietro' : 'Back'}
        >
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: translateYAnim }],
            },
          ]}
        >
          {/* Mandala */}
          <Animated.View
            style={[
              styles.mandalaContainer,
              {
                opacity: glowAnim,
                transform: [{ rotate: mandalaRotateInterpolated }],
              },
            ]}
          >
            <SoulMandala />
          </Animated.View>

          {/* Soul star in center */}
          <View style={styles.soulStarWrapper}>
            <Text style={styles.soulStar}>✦</Text>
          </View>

          {/* Title */}
          <Text style={styles.title}>
            {isIT ? 'Il Quiz dell\'Anima' : 'The Soul Quiz'}
          </Text>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerDot}>◆</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Subtitle */}
          <Text style={styles.subtitle}>
            {isIT
              ? '20 domande per scoprire la tua affinità spirituale'
              : '20 questions to discover your spiritual affinity'}
          </Text>

          {/* Description */}
          <Text style={styles.description}>
            {isIT
              ? 'Rispondi onestamente alle domande per scoprire quale tradizione spirituale risuona di più con la tua anima'
              : 'Answer honestly to discover which spiritual tradition resonates most with your soul'}
          </Text>

          {/* Info pills */}
          <View style={styles.infoRow}>
            <View style={styles.infoPill}>
              <Text style={styles.infoPillText}>⏱ {isIT ? '5 minuti' : '5 minutes'}</Text>
            </View>
            <View style={styles.infoPill}>
              <Text style={styles.infoPillText}>✦ 20 {isIT ? 'domande' : 'questions'}</Text>
            </View>
            <View style={styles.infoPill}>
              <Text style={styles.infoPillText}>🌍 {isIT ? '10 religioni' : '10 religions'}</Text>
            </View>
          </View>

          {/* Start button */}
          <Animated.View
            style={[styles.buttonWrapper, { transform: [{ scale: pulseAnim }] }]}
          >
            <TouchableOpacity
              onPress={handleStart}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={isIT ? 'Inizia il Viaggio' : 'Begin the Journey'}
            >
              <LinearGradient
                colors={[Colors.gold, Colors.amber]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.startButton}
              >
                <Text style={styles.startButtonText}>
                  {isIT ? 'Inizia il Viaggio' : 'Begin the Journey'}
                </Text>
                <Text style={styles.startButtonArrow}> →</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          <View style={{ height: insets.bottom + 32 }} />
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
    flexGrow: 1,
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingTop: 20,
    width: '100%',
  },
  mandalaContainer: {
    width: MANDALA_SIZE,
    height: MANDALA_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: -MANDALA_SIZE / 2,
  },
  soulStarWrapper: {
    width: MANDALA_SIZE,
    height: MANDALA_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 0,
  },
  soulStar: {
    fontSize: 48,
    color: Colors.gold,
    textShadowColor: Colors.amber,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  title: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 34,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 18,
    letterSpacing: 0.5,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    width: '60%',
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.glassBorder,
  },
  dividerDot: {
    color: Colors.gold,
    fontSize: 10,
    marginHorizontal: 8,
  },
  subtitle: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 15,
    color: Colors.gold,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 22,
  },
  description: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
    paddingHorizontal: 8,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 36,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  infoPill: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    backgroundColor: Colors.glassBg,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  infoPillText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  buttonWrapper: {
    width: '100%',
    alignItems: 'center',
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 50,
    minWidth: 240,
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  startButtonText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 18,
    color: Colors.darkNavy,
    letterSpacing: 0.5,
  },
  startButtonArrow: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 18,
    color: Colors.darkNavy,
  },
});
