import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { ReligionAffinity } from '@/types';
import { Colors, RELIGION_COLORS } from '@/constants/colors';
import { religions, RELIGION_NAMES_EN, RELIGION_NAMES_IT } from '@/constants/religions';
import { useLanguage } from '@/context/LanguageContext';

const { width } = Dimensions.get('window');
const BAR_MAX_WIDTH = width - 200;

interface AffinityBarProps {
  affinity: ReligionAffinity;
  index: number;
  isTop: boolean;
  languageIT: boolean;
}

function AffinityBar({ affinity, index, isTop, languageIT }: AffinityBarProps) {
  const barWidth = useSharedValue(0);
  const religion = religions[affinity.religionId];
  const color = RELIGION_COLORS[affinity.religionId];
  const name = languageIT
    ? RELIGION_NAMES_IT[affinity.religionId]
    : RELIGION_NAMES_EN[affinity.religionId];

  const targetWidth = (affinity.percentage / 100) * BAR_MAX_WIDTH;

  useEffect(() => {
    barWidth.value = withDelay(
      index * 80,
      withTiming(targetWidth, {
        duration: 700,
        easing: Easing.out(Easing.cubic),
      })
    );
  }, [affinity.percentage, barWidth, index, targetWidth]);

  const barStyle = useAnimatedStyle(() => ({
    width: barWidth.value,
  }));

  return (
    <View style={[styles.barRow, isTop && styles.barRowTop]}>
      <Text style={styles.emoji}>{religion.symbol}</Text>
      <Text style={[styles.religionName, isTop && styles.religionNameTop]} numberOfLines={1}>
        {name}
      </Text>
      <View style={styles.barTrack}>
        <Animated.View style={[styles.barFill, barStyle]}>
          <LinearGradient
            colors={[color, `${color}99`]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
          {isTop && <View style={[styles.glowOverlay, { backgroundColor: `${color}40` }]} />}
        </Animated.View>
      </View>
      <Text style={[styles.percentage, isTop && styles.percentageTop]}>
        {affinity.percentage}%
      </Text>
    </View>
  );
}

interface AffinityChartProps {
  affinities: ReligionAffinity[];
}

export default function AffinityChart({ affinities }: AffinityChartProps) {
  const { isIT } = useLanguage();

  if (!affinities || affinities.length === 0) {
    return null;
  }

  const topAffinity = affinities[0];
  const topReligion = religions[topAffinity.religionId];
  const topColor = RELIGION_COLORS[topAffinity.religionId];
  const topName = isIT
    ? RELIGION_NAMES_IT[topAffinity.religionId]
    : RELIGION_NAMES_EN[topAffinity.religionId];

  return (
    <View style={styles.container}>
      {/* Top match circular display */}
      <View style={styles.topMatchContainer}>
        <View
          style={[
            styles.topMatchCircle,
            {
              borderColor: topColor,
              shadowColor: topColor,
            },
          ]}
        >
          <Text style={styles.topSymbol}>{topReligion.symbol}</Text>
        </View>
        <View style={styles.topMatchInfo}>
          <Text style={styles.topMatchLabel}>
            {isIT ? 'La tua affinità principale' : 'Your top match'}
          </Text>
          <Text style={[styles.topMatchName, { color: topColor }]}>{topName}</Text>
          <View style={styles.topMatchPill}>
            <Text style={[styles.topMatchPct, { color: topColor }]}>
              {topAffinity.percentage}% {isIT ? 'affinità' : 'affinity'}
            </Text>
          </View>
        </View>
      </View>

      {/* All religions bars */}
      <View style={styles.barsContainer}>
        <Text style={styles.allAffinitiesLabel}>
          {isIT ? 'Tutte le affinità spirituali' : 'All spiritual affinities'}
        </Text>
        {affinities.map((affinity, index) => (
          <AffinityBar
            key={affinity.religionId}
            affinity={affinity}
            index={index}
            isTop={index === 0}
            languageIT={isIT}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  topMatchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 28,
    paddingHorizontal: 4,
  },
  topMatchCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    backgroundColor: Colors.glassBg,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 8,
    marginRight: 16,
  },
  topSymbol: {
    fontSize: 36,
  },
  topMatchInfo: {
    flex: 1,
  },
  topMatchLabel: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.textDim,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  topMatchName: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    marginBottom: 6,
  },
  topMatchPill: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    backgroundColor: Colors.glassBg,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  topMatchPct: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    fontWeight: '600',
  },
  barsContainer: {
    width: '100%',
  },
  allAffinitiesLabel: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.textDim,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  barRowTop: {
    marginBottom: 12,
  },
  emoji: {
    fontSize: 16,
    width: 28,
    textAlign: 'center',
  },
  religionName: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
    width: 90,
    marginLeft: 4,
  },
  religionNameTop: {
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  barTrack: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 4,
    overflow: 'hidden',
    marginHorizontal: 8,
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
    overflow: 'hidden',
  },
  glowOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 4,
  },
  percentage: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.textDim,
    width: 36,
    textAlign: 'right',
  },
  percentageTop: {
    color: Colors.gold,
    fontWeight: '600',
  },
});
