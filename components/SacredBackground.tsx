import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, { Circle, G } from 'react-native-svg';
import { Colors } from '@/constants/colors';

const { width, height } = Dimensions.get('window');

interface OrbConfig {
  x: number;
  y: number;
  radius: number;
  color: string;
  delay: number;
  duration: number;
}

const ORBS: OrbConfig[] = [
  { x: width * 0.15, y: height * 0.2, radius: 80, color: 'rgba(212,175,55,0.08)', delay: 0, duration: 4000 },
  { x: width * 0.8, y: height * 0.15, radius: 60, color: 'rgba(188,108,37,0.1)', delay: 800, duration: 5200 },
  { x: width * 0.5, y: height * 0.5, radius: 100, color: 'rgba(212,175,55,0.05)', delay: 1600, duration: 6000 },
  { x: width * 0.1, y: height * 0.7, radius: 50, color: 'rgba(255,183,0,0.07)', delay: 400, duration: 4800 },
  { x: width * 0.85, y: height * 0.65, radius: 70, color: 'rgba(212,175,55,0.06)', delay: 1200, duration: 5500 },
];

function AnimatedOrb({ orb }: { orb: OrbConfig }) {
  const opacity = useSharedValue(0.3);
  const scale = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.3, { duration: orb.delay }),
        withTiming(1, { duration: orb.duration / 2, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.3, { duration: orb.duration / 2, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    scale.value = withRepeat(
      withSequence(
        withTiming(1, { duration: orb.delay }),
        withTiming(1.15, { duration: orb.duration / 2, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: orb.duration / 2, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, [orb.delay, orb.duration, opacity, scale]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        animStyle,
        {
          left: orb.x - orb.radius,
          top: orb.y - orb.radius,
          width: orb.radius * 2,
          height: orb.radius * 2,
          borderRadius: orb.radius,
          backgroundColor: orb.color,
          position: 'absolute',
        },
      ]}
    />
  );
}

function MandalaDecoration() {
  const cx = width / 2;
  const cy = height * 0.35;
  const radii = [40, 70, 100, 130, 160];
  const dotCount = 8;

  return (
    <Svg
      width={width}
      height={height * 0.7}
      style={[StyleSheet.absoluteFill, { top: height * 0.1 }]}
      pointerEvents="none"
    >
      <G opacity={0.06}>
        {radii.map((r, i) => (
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
        {radii.map((r, ri) =>
          Array.from({ length: dotCount }).map((_, di) => {
            const angle = (di / dotCount) * 2 * Math.PI;
            const x = cx + r * Math.cos(angle);
            const y = cy + r * Math.sin(angle);
            return (
              <Circle
                key={`dot-${ri}-${di}`}
                cx={x}
                cy={y}
                r={1.5}
                fill={Colors.gold}
              />
            );
          })
        )}
      </G>
    </Svg>
  );
}

interface SacredBackgroundProps {
  colors?: readonly [string, string, ...string[]];
  children?: React.ReactNode;
  style?: ViewStyle;
}

export default function SacredBackground({
  colors = [Colors.darkNavy, Colors.navy, '#0d2040'],
  children,
  style,
}: SacredBackgroundProps) {
  return (
    <View style={[styles.container, style]}>
      <LinearGradient
        colors={colors}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {ORBS.map((orb, index) => (
        <AnimatedOrb key={index} orb={orb} />
      ))}

      <MandalaDecoration />

      <View style={styles.childrenContainer}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  childrenContainer: {
    flex: 1,
    zIndex: 10,
  },
});
