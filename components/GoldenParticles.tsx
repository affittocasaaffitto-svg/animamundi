import React, { useEffect, memo } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  withSequence,
  Easing,
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

interface ParticleConfig {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
  moveY: number;
}

const PARTICLES: ParticleConfig[] = [
  { id: 0,  x: width * 0.07,  y: height * 0.76, size: 2.4, delay: 0,    duration: 5200, moveY: -height * 0.22 },
  { id: 1,  x: width * 0.17,  y: height * 0.62, size: 1.7, delay: 380,  duration: 4300, moveY: -height * 0.18 },
  { id: 2,  x: width * 0.27,  y: height * 0.83, size: 3.0, delay: 720,  duration: 6100, moveY: -height * 0.26 },
  { id: 3,  x: width * 0.40,  y: height * 0.70, size: 1.9, delay: 1080, duration: 4900, moveY: -height * 0.20 },
  { id: 4,  x: width * 0.52,  y: height * 0.79, size: 1.4, delay: 210,  duration: 5600, moveY: -height * 0.24 },
  { id: 5,  x: width * 0.63,  y: height * 0.55, size: 2.7, delay: 620,  duration: 4600, moveY: -height * 0.19 },
  { id: 6,  x: width * 0.73,  y: height * 0.86, size: 1.8, delay: 940,  duration: 5300, moveY: -height * 0.27 },
  { id: 7,  x: width * 0.83,  y: height * 0.66, size: 2.1, delay: 1350, duration: 4800, moveY: -height * 0.21 },
  { id: 8,  x: width * 0.92,  y: height * 0.73, size: 1.5, delay: 460,  duration: 5900, moveY: -height * 0.23 },
  { id: 9,  x: width * 0.14,  y: height * 0.32, size: 1.9, delay: 820,  duration: 4500, moveY: -height * 0.15 },
  { id: 10, x: width * 0.46,  y: height * 0.42, size: 1.4, delay: 1120, duration: 5200, moveY: -height * 0.17 },
  { id: 11, x: width * 0.76,  y: height * 0.36, size: 2.2, delay: 260,  duration: 4700, moveY: -height * 0.16 },
  { id: 12, x: width * 0.35,  y: height * 0.50, size: 1.6, delay: 580,  duration: 5000, moveY: -height * 0.14 },
  { id: 13, x: width * 0.58,  y: height * 0.88, size: 2.5, delay: 980,  duration: 5700, moveY: -height * 0.28 },
];

const SingleParticle = memo(({ config }: { config: ParticleConfig }) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    const baseDelay = config.delay % 1800;

    opacity.value = withDelay(
      baseDelay,
      withRepeat(
        withSequence(
          withTiming(0, { duration: 0 }),
          withTiming(0.85, {
            duration: config.duration * 0.2,
            easing: Easing.out(Easing.quad),
          }),
          withTiming(0.6, { duration: config.duration * 0.5 }),
          withTiming(0, {
            duration: config.duration * 0.3,
            easing: Easing.in(Easing.quad),
          })
        ),
        -1,
        false
      )
    );

    translateY.value = withDelay(
      baseDelay,
      withRepeat(
        withSequence(
          withTiming(0, { duration: 0 }),
          withTiming(config.moveY, {
            duration: config.duration,
            easing: Easing.out(Easing.quad),
          })
        ),
        -1,
        false
      )
    );

    scale.value = withDelay(
      baseDelay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 0 }),
          withTiming(1.4, { duration: config.duration * 0.5, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.6, { duration: config.duration * 0.5, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      )
    );
  }, [config.delay, config.duration, config.moveY, opacity, scale, translateY]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          left: config.x,
          top: config.y,
          width: config.size,
          height: config.size,
          borderRadius: config.size / 2,
        },
        animStyle,
      ]}
    />
  );
});

SingleParticle.displayName = 'SingleParticle';

interface GoldenParticlesProps {
  count?: number;
  style?: object;
}

export default function GoldenParticles({ count = 14, style }: GoldenParticlesProps) {
  const visible = PARTICLES.slice(0, Math.min(count, PARTICLES.length));

  return (
    <View style={[StyleSheet.absoluteFill, styles.container, style]} pointerEvents="none">
      {visible.map((p) => (
        <SingleParticle key={p.id} config={p} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    zIndex: 5,
  },
  particle: {
    position: 'absolute',
    backgroundColor: '#D4AF37',
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 3,
  },
});
