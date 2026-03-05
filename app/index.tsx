import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import Svg, { Circle, G } from 'react-native-svg';
import { Colors } from '@/constants/colors';
import { translations } from '@/constants/i18n';
import { useLanguage } from '@/context/LanguageContext';

const { width, height } = Dimensions.get('window');


interface Particle {
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
  opacity: number;
}

const PARTICLES: Particle[] = [
  { x: width * 0.12, y: height * 0.75, size: 3, delay: 0, duration: 5000, opacity: 0.6 },
  { x: width * 0.25, y: height * 0.85, size: 2, delay: 600, duration: 6200, opacity: 0.4 },
  { x: width * 0.38, y: height * 0.9, size: 4, delay: 1200, duration: 5500, opacity: 0.5 },
  { x: width * 0.55, y: height * 0.8, size: 2.5, delay: 300, duration: 7000, opacity: 0.45 },
  { x: width * 0.68, y: height * 0.88, size: 3.5, delay: 900, duration: 5800, opacity: 0.55 },
  { x: width * 0.82, y: height * 0.78, size: 2, delay: 1500, duration: 6500, opacity: 0.4 },
  { x: width * 0.92, y: height * 0.92, size: 3, delay: 450, duration: 5200, opacity: 0.5 },
  { x: width * 0.48, y: height * 0.93, size: 2.5, delay: 1800, duration: 6800, opacity: 0.35 },
];

function FloatingParticle({ particle }: { particle: Particle }) {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    translateY.value = withDelay(
      particle.delay,
      withRepeat(
        withTiming(-height * 0.6, { duration: particle.duration, easing: Easing.linear }),
        -1,
        false
      )
    );
    opacity.value = withDelay(
      particle.delay,
      withRepeat(
        withSequence(
          withTiming(particle.opacity, { duration: particle.duration * 0.2 }),
          withTiming(particle.opacity * 0.8, { duration: particle.duration * 0.6 }),
          withTiming(0, { duration: particle.duration * 0.2 })
        ),
        -1,
        false
      )
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: particle.x - particle.size,
          top: particle.y - particle.size,
          width: particle.size * 2,
          height: particle.size * 2,
          borderRadius: particle.size,
          backgroundColor: Colors.gold,
        },
        animStyle,
      ]}
    />
  );
}

function MandalaLogo() {
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.95, { duration: 2000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    rotation.value = withRepeat(
      withTiming(360, { duration: 20000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotation.value}deg` }],
  }));

  const size = Math.min(width * 0.55, 220);
  const cx = size / 2;
  const cy = size / 2;
  const radii = [18, 32, 48, 64, 80, 96];
  const dotCounts = [6, 8, 10, 12, 14, 16];

  return (
    <Animated.View style={[{ width: size, height: size }, animStyle]}>
      <Svg width={size} height={size}>
        <G>
          {/* Outer glow rings */}
          {radii.map((r, i) => (
            <Circle
              key={`ring-${i}`}
              cx={cx}
              cy={cy}
              r={r}
              stroke={Colors.gold}
              strokeWidth={i === 0 ? 1.5 : 0.8}
              fill="none"
              opacity={0.15 + (i / radii.length) * 0.25}
            />
          ))}
          {/* Decorative dots on each ring */}
          {radii.map((r, ri) =>
            Array.from({ length: dotCounts[ri] }).map((_, di) => {
              const angle = (di / dotCounts[ri]) * 2 * Math.PI - Math.PI / 2;
              const x = cx + r * Math.cos(angle);
              const y = cy + r * Math.sin(angle);
              return (
                <Circle
                  key={`dot-${ri}-${di}`}
                  cx={x}
                  cy={y}
                  r={ri === 0 ? 2 : 1.2}
                  fill={Colors.gold}
                  opacity={0.5 + (ri / radii.length) * 0.4}
                />
              );
            })
          )}
          {/* Center lotus petals */}
          {Array.from({ length: 8 }).map((_, i) => {
            const angle = (i / 8) * 2 * Math.PI - Math.PI / 2;
            const pr = 10;
            const px = cx + pr * Math.cos(angle);
            const py = cy + pr * Math.sin(angle);
            return (
              <Circle
                key={`petal-${i}`}
                cx={px}
                cy={py}
                r={5}
                fill={Colors.gold}
                opacity={0.35}
              />
            );
          })}
          {/* Center circle */}
          <Circle cx={cx} cy={cy} r={6} fill={Colors.gold} opacity={0.9} />
          <Circle cx={cx} cy={cy} r={3} fill={Colors.darkNavy} opacity={0.8} />
        </G>
      </Svg>
    </Animated.View>
  );
}

function PulsingButton({ onPress, label }: { onPress: () => void; label: string }) {
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.7);
  const shadowRadius = useSharedValue(8);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.04, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
        withTiming(1.0, { duration: 1200, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0.4, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.8, { duration: 1200, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    shadowRadius.value = withRepeat(
      withSequence(
        withTiming(20, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
        withTiming(8, { duration: 1200, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, []);

  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    shadowRadius: shadowRadius.value,
    shadowOpacity: pulseOpacity.value,
  }));

  const rippleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pulseScale.value, [1.0, 1.04], [0.3, 0.0]),
    transform: [{ scale: interpolate(pulseScale.value, [1.0, 1.04], [1.0, 1.3]) }],
  }));

  return (
    <View style={styles.buttonWrapper}>
      {/* Ripple effect */}
      <Animated.View style={[styles.ripple, rippleStyle]} />
      <Animated.View style={[styles.buttonAnimContainer, buttonStyle]}>
        <TouchableOpacity onPress={onPress} activeOpacity={0.85} accessibilityRole="button">
          <LinearGradient
            colors={[Colors.gold, Colors.amber, Colors.terracotta]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.button}
          >
            <Text style={styles.buttonText}>{label}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

export default function SplashScreen() {
  const { language, setLanguage, isIT } = useLanguage();
  const t = translations[language].splash;

  const titleOpacity = useSharedValue(0);
  const subtitleOpacity = useSharedValue(0);
  const contentTranslateY = useSharedValue(30);

  useEffect(() => {
    titleOpacity.value = withDelay(300, withTiming(1, { duration: 1000 }));
    subtitleOpacity.value = withDelay(800, withTiming(1, { duration: 1000 }));
    contentTranslateY.value = withDelay(300, withTiming(0, { duration: 1000, easing: Easing.out(Easing.cubic) }));
  }, []);

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: contentTranslateY.value }],
  }));

  const subtitleStyle = useAnimatedStyle(() => ({
    opacity: subtitleOpacity.value,
    transform: [{ translateY: contentTranslateY.value }],
  }));

  const handleBegin = () => {
    router.replace('/(tabs)/home');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Background gradient */}
      <LinearGradient
        colors={[Colors.darkNavy, Colors.navy, '#1a1a2e', '#2d1b0e', Colors.terracotta + '60']}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Secondary gradient overlay for sunrise effect */}
      <LinearGradient
        colors={['transparent', 'transparent', Colors.terracotta + '30', Colors.gold + '20']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Floating particles */}
      {PARTICLES.map((particle, index) => (
        <FloatingParticle key={index} particle={particle} />
      ))}

      {/* Language switcher */}
      <View style={styles.languageSwitcher}>
        <TouchableOpacity
          onPress={() => setLanguage('it')}
          style={[styles.langBtn, isIT && styles.langBtnActive]}
          accessibilityRole="button"
          accessibilityLabel="Italiano"
        >
          <Text style={[styles.langBtnText, isIT && styles.langBtnTextActive]}>IT</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setLanguage('en')}
          style={[styles.langBtn, !isIT && styles.langBtnActive]}
          accessibilityRole="button"
          accessibilityLabel="English"
        >
          <Text style={[styles.langBtnText, !isIT && styles.langBtnTextActive]}>EN</Text>
        </TouchableOpacity>
      </View>

      {/* Center content */}
      <View style={styles.centerContent}>
        {/* Mandala */}
        <View style={styles.mandalaContainer}>
          <MandalaLogo />
        </View>

        {/* Title */}
        <Animated.View style={[styles.titleContainer, titleStyle]}>
          <Text style={styles.title}>{t.title}</Text>
          <View style={styles.titleDivider} />
        </Animated.View>

        {/* Subtitle */}
        <Animated.View style={[styles.subtitleContainer, subtitleStyle]}>
          <Text style={styles.subtitle}>{t.subtitle}</Text>
          <Text style={styles.tagline}>{t.tagline}</Text>
        </Animated.View>
      </View>

      {/* Bottom section */}
      <View style={styles.bottomSection}>
        <PulsingButton onPress={handleBegin} label={t.button} />
        <Text style={styles.footerText}>
          {isIT ? 'Esplora · Scopri · Illuminati' : 'Explore · Discover · Illuminate'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.darkNavy,
  },
  languageSwitcher: {
    position: 'absolute',
    top: 60,
    right: 20,
    flexDirection: 'row',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.3)',
    overflow: 'hidden',
    zIndex: 100,
  },
  langBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'transparent',
  },
  langBtnActive: {
    backgroundColor: Colors.gold,
  },
  langBtnText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 12,
    color: 'rgba(212,175,55,0.7)',
    letterSpacing: 0.5,
  },
  langBtnTextActive: {
    color: Colors.darkNavy,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  mandalaContainer: {
    marginBottom: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: Math.min(width * 0.14, 56),
    color: Colors.gold,
    letterSpacing: 2,
    textAlign: 'center',
    textShadowColor: 'rgba(212,175,55,0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  titleDivider: {
    width: 60,
    height: 1,
    backgroundColor: Colors.gold,
    marginTop: 12,
    opacity: 0.5,
  },
  subtitleContainer: {
    alignItems: 'center',
  },
  subtitle: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 16,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  tagline: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  bottomSection: {
    paddingBottom: 60,
    paddingHorizontal: 40,
    alignItems: 'center',
  },
  buttonWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  ripple: {
    position: 'absolute',
    width: width * 0.75,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.gold,
  },
  buttonAnimContainer: {
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.7,
    shadowRadius: 12,
    elevation: 10,
  },
  button: {
    width: width * 0.7,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 17,
    color: Colors.darkNavy,
    letterSpacing: 1,
  },
  footerText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.textDim,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});
