import React, { useEffect, useRef, useState, useCallback, memo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withRepeat,
  withSequence,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useImageGeneration } from '@fastshot/ai';
import { Colors } from '@/constants/colors';
import { useLanguage } from '@/context/LanguageContext';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import SacredBackground from '@/components/SacredBackground';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const H_PAD = 16;
const TILE_GAP = 10;
const FULL_W = SCREEN_WIDTH - H_PAD * 2;
const HALF_W = (FULL_W - TILE_GAP) / 2;

// ─── Cache keys ────────────────────────────────────────────────────────────────
const CACHE = {
  hero: 'explore_tile_v1_hero',
  comparison: 'explore_tile_v1_comparison',
  sacredMap: 'explore_tile_v1_sacred_map',
  portal: 'explore_tile_v1_daily_portal',
};

// ─── AI Prompts ────────────────────────────────────────────────────────────────
const PROMPTS = {
  hero: 'Golden waves in a deep navy sea, sacred geometry patterns, ethereal light beams, 8k resolution, cinematic luxury, ancient mystical atmosphere, luminous gold on midnight blue',
  comparison:
    'Abstract representation of two spiritual paths merging, golden light ribbons, sacred geometry, navy blue atmosphere, ultra-premium digital art, cinematic lighting, 8k resolution',
  sacredMap:
    'Mystical world map, constellations of sacred gold lines on deep navy velvet background, ethereal glowing points, 8k resolution, cinematic lighting, ancient cosmic cartography',
  portal:
    'A cosmic portal surrounded by blurred sacred symbols, golden light vortex, deep navy atmosphere, ethereal divine energy, ultra-premium spiritual art, 8k resolution',
};

// ─── Daily facts ───────────────────────────────────────────────────────────────
const FACTS_IT = [
  'Lo sapevi che il Buddismo non ha un concetto di Dio creatore, ma insegna la via verso l\'Illuminazione?',
  'Lo sapevi che l\'Islam è la seconda religione più praticata al mondo con oltre 1,8 miliardi di fedeli?',
  'Lo sapevi che l\'Induismo è una delle religioni più antiche, con testi sacri risalenti a 5.000 anni fa?',
  'Lo sapevi che il Taoismo enfatizza l\'armonia con la natura e il fluire spontaneo dell\'esistenza?',
  'Lo sapevi che tutte le grandi tradizioni religiose condividono il principio etico della Regola d\'Oro?',
  'Lo sapevi che il Sufismo, la corrente mistica dell\'Islam, usa la danza come forma di preghiera?',
  'Lo sapevi che i testi sacri dell\'Induismo, i Veda, sono considerati "rivelazione diretta" del cosmo?',
  'Lo sapevi che nel Giudaismo ci sono 613 comandamenti prescritti nella Torah?',
  'Lo sapevi che il Buddhismo Zen utilizza i kōan, paradossi irrisolvibili, per trascendere la logica?',
  'Lo sapevi che il Taoismo vede il vuoto come pieno di potenziale illimitato?',
];

const FACTS_EN = [
  'Did you know that Buddhism has no creator God, but teaches a path toward Enlightenment?',
  'Did you know that Islam is the second most practiced religion with over 1.8 billion followers?',
  'Did you know that Hinduism is one of the oldest religions, with sacred texts dating back 5,000 years?',
  'Did you know that Taoism emphasizes harmony with nature and the spontaneous flow of existence?',
  'Did you know that all great religious traditions share the ethical principle of the Golden Rule?',
  'Did you know that Sufism, the mystical branch of Islam, uses dance as a form of prayer?',
  'Did you know that the Hindu sacred texts, the Vedas, are considered a "direct revelation" of the cosmos?',
  'Did you know that in Judaism there are 613 commandments prescribed in the Torah?',
  'Did you know that Zen Buddhism uses kōans, unsolvable paradoxes, to transcend logic?',
  'Did you know that Taoism sees emptiness as full of unlimited potential?',
];

// ─── Micro-wisdom cards ────────────────────────────────────────────────────────
const WISDOM_IT = [
  { id: '1', text: 'Il momento presente è l\'unico tempo che esiste davvero.', tradition: 'Buddismo', emoji: '☸️' },
  { id: '2', text: 'Dio è più vicino a te della tua vena giugulare.', tradition: 'Islam', emoji: '☪️' },
  { id: '3', text: 'Atman è Brahman — l\'anima è l\'universo.', tradition: 'Induismo', emoji: '🕉️' },
  { id: '4', text: 'In principio era il Verbo, e il Verbo era Dio.', tradition: 'Cristianesimo', emoji: '✝️' },
  { id: '5', text: 'Il Tao che può essere nominato non è il Tao eterno.', tradition: 'Taoismo', emoji: '☯️' },
  { id: '6', text: 'Ascolta, Israele: il Signore è uno solo.', tradition: 'Ebraismo', emoji: '✡️' },
];

const WISDOM_EN = [
  { id: '1', text: 'The present moment is the only time that truly exists.', tradition: 'Buddhism', emoji: '☸️' },
  { id: '2', text: 'God is closer to you than your jugular vein.', tradition: 'Islam', emoji: '☪️' },
  { id: '3', text: 'Atman is Brahman — the soul is the universe.', tradition: 'Hinduism', emoji: '🕉️' },
  { id: '4', text: 'In the beginning was the Word, and the Word was God.', tradition: 'Christianity', emoji: '✝️' },
  { id: '5', text: 'The Tao that can be named is not the eternal Tao.', tradition: 'Taoism', emoji: '☯️' },
  { id: '6', text: 'Hear, O Israel, the Lord our God, the Lord is One.', tradition: 'Judaism', emoji: '✡️' },
];

// ─── Sacred corner points ──────────────────────────────────────────────────────
function SacredCorner({ style }: { style?: object }) {
  return (
    <View style={[cornerStyles.dot, style]}>
      <View style={cornerStyles.inner} />
    </View>
  );
}
const cornerStyles = StyleSheet.create({
  dot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: 'rgba(212,175,55,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    zIndex: 10,
  },
  inner: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.gold,
  },
});

// ─── Golden Snow Shimmer ───────────────────────────────────────────────────────
const SNOW_DEFS = [
  { xPct: 0.08, yPct: 0.2, s: 2.5, d: 0, dur: 2400 },
  { xPct: 0.22, yPct: 0.1, s: 1.8, d: 300, dur: 3100 },
  { xPct: 0.38, yPct: 0.35, s: 2, d: 600, dur: 2700 },
  { xPct: 0.55, yPct: 0.08, s: 1.5, d: 180, dur: 3400 },
  { xPct: 0.70, yPct: 0.28, s: 2.2, d: 450, dur: 2900 },
  { xPct: 0.85, yPct: 0.15, s: 1.7, d: 780, dur: 2600 },
  { xPct: 0.15, yPct: 0.55, s: 1.4, d: 920, dur: 3200 },
  { xPct: 0.48, yPct: 0.60, s: 2.8, d: 240, dur: 2500 },
  { xPct: 0.75, yPct: 0.50, s: 1.6, d: 660, dur: 3600 },
  { xPct: 0.30, yPct: 0.72, s: 2, d: 1100, dur: 2800 },
];

const SnowFlake = memo(({ xAbs, yAbs, size, delay, duration }: { xAbs: number; yAbs: number; size: number; delay: number; duration: number }) => {
  const op = useSharedValue(0);
  const ty = useSharedValue(0);

  useEffect(() => {
    op.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(0, { duration: 0 }),
          withTiming(0.9, { duration: duration * 0.25, easing: Easing.out(Easing.quad) }),
          withTiming(0.5, { duration: duration * 0.45 }),
          withTiming(0, { duration: duration * 0.3, easing: Easing.in(Easing.quad) }),
        ),
        -1,
        false,
      ),
    );
    ty.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(0, { duration: 0 }),
          withTiming(-50, { duration: duration, easing: Easing.out(Easing.sin) }),
        ),
        -1,
        false,
      ),
    );
  }, [op, ty, delay, duration]);

  const aStyle = useAnimatedStyle(() => ({
    opacity: op.value,
    transform: [{ translateY: ty.value }],
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: xAbs,
          top: yAbs,
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: Colors.gold,
          shadowColor: Colors.gold,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 1,
          shadowRadius: 4,
        },
        aStyle,
      ]}
    />
  );
});
SnowFlake.displayName = 'SnowFlake';

function GoldenSnow({ w, h }: { w: number; h: number }) {
  const sweepX = useSharedValue(-1);

  useEffect(() => {
    sweepX.value = withRepeat(
      withTiming(2, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
      -1,
      false,
    );
  }, [sweepX]);

  const sweepStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: sweepX.value * w }],
  }));

  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="none">
      <LinearGradient
        colors={['#060F20', '#0A192F', '#0d2240']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {SNOW_DEFS.map((p, i) => (
        <SnowFlake
          key={i}
          xAbs={p.xPct * w}
          yAbs={p.yPct * h}
          size={p.s}
          delay={p.d}
          duration={p.dur}
        />
      ))}
      <Animated.View
        style={[{ position: 'absolute', top: 0, bottom: 0, width: 80, left: -80 }, sweepStyle]}
        pointerEvents="none"
      >
        <LinearGradient
          colors={['transparent', 'rgba(212,175,55,0.10)', 'rgba(212,175,55,0.22)', 'rgba(212,175,55,0.10)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      <View style={{ position: 'absolute', bottom: 16, left: 0, right: 0, alignItems: 'center' }}>
        <Text style={{ fontFamily: 'Montserrat_400Regular', fontSize: 9, color: 'rgba(212,175,55,0.55)', fontStyle: 'italic', letterSpacing: 1.5 }}>
          ✦  Manifesting  ✦
        </Text>
      </View>
    </View>
  );
}

// ─── Tile press glow + border ──────────────────────────────────────────────────
function useTilePress() {
  const glow = useSharedValue(0);
  const scale = useSharedValue(1);

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: 0.12 + glow.value * 0.7,
    shadowRadius: 6 + glow.value * 20,
    borderColor: `rgba(212,175,55,${0.3 + glow.value * 0.7})`,
  }));

  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: glow.value * 0.15,
  }));

  const onIn = useCallback(() => {
    glow.value = withTiming(1, { duration: 110 });
    scale.value = withSpring(0.975, { damping: 10, stiffness: 380 });
  }, [glow, scale]);

  const onOut = useCallback(() => {
    glow.value = withTiming(0, { duration: 450 });
    scale.value = withSpring(1, { damping: 14, stiffness: 300 });
  }, [glow, scale]);

  return { glowStyle, scaleStyle, overlayStyle, onIn, onOut };
}

// ─── Reusable AI Tile ──────────────────────────────────────────────────────────
interface AiTileProps {
  cacheKey: string;
  prompt: string;
  tileW: number;
  tileH: number;
  onPress: () => void;
  children: React.ReactNode;
  extraStyle?: object;
  glowStyle?: object;
  scaleStyle?: object;
  onIn?: () => void;
  onOut?: () => void;
  overlayStyle?: object;
}

function AiTile({
  cacheKey,
  prompt,
  tileW,
  tileH,
  onPress,
  children,
  extraStyle,
  glowStyle,
  scaleStyle,
  onIn,
  onOut,
  overlayStyle,
}: AiTileProps) {
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const imgOpacity = useSharedValue(0);
  const triggeredRef = useRef(false);
  const generateRef = useRef<((p: { prompt: string; width: number; height: number }) => void) | null>(null);

  const { generateImage } = useImageGeneration({
    onSuccess: async (res) => {
      const url = res.images?.[0];
      if (url) {
        try { await AsyncStorage.setItem(cacheKey, url); } catch { /* ignore */ }
        setImgUrl(url);
        imgOpacity.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) });
      }
      setLoading(false);
    },
    onError: () => setLoading(false),
  });

  generateRef.current = generateImage;

  useEffect(() => {
    triggeredRef.current = false;
    setImgUrl(null);
    setLoading(true);
    imgOpacity.value = 0;

    AsyncStorage.getItem(cacheKey)
      .then((cached) => {
        if (cached) {
          setImgUrl(cached);
          imgOpacity.value = withTiming(1, { duration: 400 });
          setLoading(false);
        } else {
          if (!triggeredRef.current && generateRef.current) {
            triggeredRef.current = true;
            generateRef.current({ prompt, width: 1024, height: 768 });
          }
        }
      })
      .catch(() => {
        if (!triggeredRef.current && generateRef.current) {
          triggeredRef.current = true;
          generateRef.current({ prompt, width: 1024, height: 768 });
        }
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey]);

  const imgAnimStyle = useAnimatedStyle(() => ({ opacity: imgOpacity.value }));

  return (
    <Animated.View
      style={[
        tileBase.outer,
        { width: tileW, height: tileH, shadowColor: Colors.gold, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.12, shadowRadius: 6, elevation: 8 },
        glowStyle,
        scaleStyle,
        extraStyle,
      ]}
    >
      <TouchableOpacity
        onPress={onPress}
        onPressIn={onIn}
        onPressOut={onOut}
        activeOpacity={1}
        style={{ flex: 1 }}
        accessibilityRole="button"
      >
        {/* Dark gradient fallback */}
        <LinearGradient
          colors={['#060F20', '#0A192F']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Loading shimmer */}
        {loading && !imgUrl && <GoldenSnow w={tileW} h={tileH} />}

        {/* AI Image */}
        {imgUrl && (
          <Animated.View style={[StyleSheet.absoluteFill, imgAnimStyle]}>
            <Image source={{ uri: imgUrl }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
          </Animated.View>
        )}

        {/* Gold pressed overlay */}
        {overlayStyle && (
          <Animated.View style={[StyleSheet.absoluteFill, tileBase.pressOverlay, overlayStyle]} pointerEvents="none">
            <LinearGradient
              colors={[Colors.gold, Colors.amber, 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        )}

        {/* Tile content */}
        {children}

        {/* Sacred corner points */}
        <SacredCorner style={{ top: 8, left: 8 }} />
        <SacredCorner style={{ top: 8, right: 8 }} />
        <SacredCorner style={{ bottom: 8, left: 8 }} />
        <SacredCorner style={{ bottom: 8, right: 8 }} />

        {/* Top gold edge */}
        <LinearGradient
          colors={['transparent', 'rgba(212,175,55,0.7)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={tileBase.topEdge}
          pointerEvents="none"
        />
      </TouchableOpacity>
    </Animated.View>
  );
}

const tileBase = StyleSheet.create({
  outer: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.3)',
    overflow: 'hidden',
  },
  pressOverlay: {
    borderRadius: 20,
  },
  topEdge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    opacity: 0.8,
  },
});

// ─── Hero Card ─────────────────────────────────────────────────────────────────
function HeroCard({ factText, isIT }: { factText: string; isIT: boolean }) {
  const { glowStyle, scaleStyle, overlayStyle, onIn, onOut } = useTilePress();

  return (
    <AiTile
      cacheKey={CACHE.hero}
      prompt={PROMPTS.hero}
      tileW={FULL_W}
      tileH={300}
      onPress={() => router.push('/(tabs)/daily')}
      glowStyle={glowStyle}
      scaleStyle={scaleStyle}
      overlayStyle={overlayStyle}
      onIn={onIn}
      onOut={onOut}
      extraStyle={{ marginBottom: TILE_GAP }}
    >
      {/* Deep gradient from bottom for legibility */}
      <LinearGradient
        colors={['transparent', 'rgba(5,14,31,0.3)', 'rgba(5,14,31,0.88)']}
        start={{ x: 0.5, y: 0.2 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {/* Frosted glass band */}
      <View style={heroStyles.glassBand}>
        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
        <LinearGradient
          colors={['rgba(10,25,47,0.6)', 'rgba(10,25,47,0.82)']}
          style={StyleSheet.absoluteFill}
        />
        <View style={heroStyles.bandBorderTop} />
        <View style={heroStyles.bandContent}>
          <Text style={heroStyles.didYouKnow}>{isIT ? '✦ Lo Sapevi? ✦' : '✦ Did You Know? ✦'}</Text>
          <Text style={heroStyles.factText} numberOfLines={3}>{factText}</Text>
        </View>
      </View>

      {/* Top label */}
      <View style={heroStyles.topLabel}>
        <Text style={heroStyles.topLabelText}>{isIT ? 'SACRED MAGAZINE' : 'SACRED MAGAZINE'}</Text>
      </View>
    </AiTile>
  );
}

const heroStyles = StyleSheet.create({
  glassBand: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    minHeight: 100,
    overflow: 'hidden',
  },
  bandBorderTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(212,175,55,0.5)',
  },
  bandContent: {
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  didYouKnow: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 10,
    color: Colors.gold,
    letterSpacing: 2,
    marginBottom: 6,
  },
  factText: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 15,
    color: Colors.textPrimary,
    lineHeight: 22,
    letterSpacing: 0.3,
  },
  topLabel: {
    position: 'absolute',
    top: 14,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  topLabelText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 9,
    color: 'rgba(212,175,55,0.7)',
    letterSpacing: 4,
  },
});

// ─── Comparison Tile ───────────────────────────────────────────────────────────
function ComparisonTile({ isIT }: { isIT: boolean }) {
  const { glowStyle, scaleStyle, overlayStyle, onIn, onOut } = useTilePress();

  return (
    <AiTile
      cacheKey={CACHE.comparison}
      prompt={PROMPTS.comparison}
      tileW={FULL_W}
      tileH={180}
      onPress={() => router.push('/comparison')}
      glowStyle={glowStyle}
      scaleStyle={scaleStyle}
      overlayStyle={overlayStyle}
      onIn={onIn}
      onOut={onOut}
      extraStyle={{ marginBottom: TILE_GAP }}
    >
      <LinearGradient
        colors={['transparent', 'rgba(5,14,31,0.82)']}
        start={{ x: 0.5, y: 0.2 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View style={compStyles.content}>
        <View style={compStyles.row}>
          <View style={compStyles.iconBox}>
            <Text style={compStyles.iconText}>⚖️</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={compStyles.label}>{isIT ? 'STRUMENTO DI CONFRONTO' : 'COMPARISON TOOL'}</Text>
            <Text style={compStyles.title}>{isIT ? 'Confronta le Tradizioni' : 'Compare Traditions'}</Text>
            <Text style={compStyles.sub} numberOfLines={1}>
              {isIT ? 'Scopri similitudini tra le vie sacre' : 'Discover similarities between sacred paths'}
            </Text>
          </View>
          <View style={compStyles.arrowBox}>
            <Text style={compStyles.arrow}>→</Text>
          </View>
        </View>
      </View>
    </AiTile>
  );
}

const compStyles = StyleSheet.create({
  content: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(212,175,55,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: { fontSize: 22 },
  label: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 9,
    color: Colors.gold,
    letterSpacing: 2,
    marginBottom: 2,
  },
  title: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 17,
    color: Colors.textPrimary,
    letterSpacing: 0.3,
  },
  sub: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  arrowBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(212,175,55,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrow: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 16,
    color: Colors.gold,
  },
});

// ─── Sacred Map Tile ───────────────────────────────────────────────────────────
const MAP_LIGHTS = [
  { x: 0.18, y: 0.3 }, { x: 0.35, y: 0.45 }, { x: 0.55, y: 0.25 },
  { x: 0.72, y: 0.55 }, { x: 0.28, y: 0.68 }, { x: 0.82, y: 0.38 },
  { x: 0.45, y: 0.72 }, { x: 0.62, y: 0.62 },
];

function MapGlowPoints({ tileW, tileH, lit }: { tileW: number; tileH: number; lit: boolean }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {MAP_LIGHTS.map((p, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: p.x * tileW - 4,
            top: p.y * tileH - 4,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: Colors.gold,
            shadowColor: Colors.gold,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: lit ? 1 : 0,
            shadowRadius: lit ? 8 : 0,
            opacity: lit ? 1 : 0.25,
          }}
        />
      ))}
    </View>
  );
}

function SacredMapTile({ isIT }: { isIT: boolean }) {
  const { glowStyle, scaleStyle, overlayStyle, onIn, onOut } = useTilePress();
  const [lit, setLit] = useState(false);

  const handleIn = useCallback(() => {
    onIn();
    setLit(true);
  }, [onIn]);

  const handleOut = useCallback(() => {
    onOut();
    setLit(false);
  }, [onOut]);

  return (
    <AiTile
      cacheKey={CACHE.sacredMap}
      prompt={PROMPTS.sacredMap}
      tileW={HALF_W}
      tileH={200}
      onPress={() => router.push('/comparison')}
      glowStyle={glowStyle}
      scaleStyle={scaleStyle}
      overlayStyle={overlayStyle}
      onIn={handleIn}
      onOut={handleOut}
    >
      <LinearGradient
        colors={['transparent', 'rgba(5,14,31,0.85)']}
        start={{ x: 0.5, y: 0.15 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <MapGlowPoints tileW={HALF_W} tileH={200} lit={lit} />
      <View style={mapStyles.content}>
        <Text style={mapStyles.label}>{isIT ? 'LUOGHI SACRI' : 'SACRED MAP'}</Text>
        <Text style={mapStyles.title}>{isIT ? 'Mappa\nSacra' : 'Sacred\nMap'}</Text>
      </View>
    </AiTile>
  );
}

const mapStyles = StyleSheet.create({
  content: {
    position: 'absolute',
    bottom: 16,
    left: 14,
    right: 14,
  },
  label: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 8,
    color: Colors.gold,
    letterSpacing: 2,
    marginBottom: 4,
  },
  title: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 18,
    color: Colors.textPrimary,
    lineHeight: 24,
  },
});

// ─── Daily Portal Tile (breathing animation) ───────────────────────────────────
function PortalTile({ isIT }: { isIT: boolean }) {
  const { glowStyle, scaleStyle, overlayStyle, onIn, onOut } = useTilePress();
  const breathe = useSharedValue(1);

  useEffect(() => {
    breathe.value = withRepeat(
      withSequence(
        withTiming(1.04, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
        withTiming(1.0, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
  }, [breathe]);

  const breatheStyle = useAnimatedStyle(() => ({
    transform: [{ scale: breathe.value }],
  }));

  return (
    <AiTile
      cacheKey={CACHE.portal}
      prompt={PROMPTS.portal}
      tileW={HALF_W}
      tileH={200}
      onPress={() => router.push('/(tabs)/daily')}
      glowStyle={glowStyle}
      scaleStyle={scaleStyle}
      overlayStyle={overlayStyle}
      onIn={onIn}
      onOut={onOut}
    >
      <LinearGradient
        colors={['transparent', 'rgba(5,14,31,0.88)']}
        start={{ x: 0.5, y: 0.1 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {/* Breathing portal glow ring */}
      <View style={portalStyles.ringWrapper} pointerEvents="none">
        <Animated.View style={[portalStyles.ring, breatheStyle]}>
          <LinearGradient
            colors={['rgba(212,175,55,0.0)', 'rgba(212,175,55,0.35)', 'rgba(212,175,55,0.0)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </View>

      <View style={portalStyles.content}>
        <Text style={portalStyles.label}>{isIT ? 'RIFLESSIONE AI' : 'AI REFLECTION'}</Text>
        <Text style={portalStyles.title}>{isIT ? 'Portale\nDivino' : 'Divine\nPortal'}</Text>
      </View>
    </AiTile>
  );
}

const portalStyles = StyleSheet.create({
  ringWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    width: HALF_W * 0.75,
    height: HALF_W * 0.75,
    borderRadius: HALF_W * 0.375,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.35)',
  },
  content: {
    position: 'absolute',
    bottom: 16,
    left: 14,
    right: 14,
  },
  label: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 8,
    color: Colors.gold,
    letterSpacing: 2,
    marginBottom: 4,
  },
  title: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 18,
    color: Colors.textPrimary,
    lineHeight: 24,
  },
});

// ─── Micro Wisdom Card ─────────────────────────────────────────────────────────
interface WisdomItem { id: string; text: string; tradition: string; emoji: string }

function MicroWisdomCard({ item }: { item: WisdomItem }) {
  const glow = useSharedValue(0);
  const scale = useSharedValue(1);

  const cardStyle = useAnimatedStyle(() => ({
    borderColor: `rgba(212,175,55,${0.35 + glow.value * 0.65})`,
    transform: [{ scale: scale.value }],
  }));

  const onIn = useCallback(() => {
    glow.value = withTiming(1, { duration: 120 });
    scale.value = withSpring(0.96, { damping: 12, stiffness: 400 });
  }, [glow, scale]);

  const onOut = useCallback(() => {
    glow.value = withTiming(0, { duration: 400 });
    scale.value = withSpring(1, { damping: 14, stiffness: 300 });
  }, [glow, scale]);

  return (
    <TouchableOpacity
      onPressIn={onIn}
      onPressOut={onOut}
      activeOpacity={1}
      style={{ marginRight: 12 }}
    >
      <Animated.View style={[wisdomStyles.card, cardStyle]}>
        {/* Golden particles layer */}
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {[
            { l: 8, t: 8 }, { l: 90, t: 4 }, { l: 50, t: 20 }, { r: 10, t: 12 }, { l: 20, b: 10 }, { r: 14, b: 16 },
          ].map((pos, i) => (
            <View
              key={i}
              style={[
                {
                  position: 'absolute',
                  width: 2.5,
                  height: 2.5,
                  borderRadius: 1.25,
                  backgroundColor: Colors.gold,
                  opacity: 0.25 + (i % 3) * 0.1,
                  ...pos,
                },
              ]}
            />
          ))}
        </View>

        <BlurView intensity={18} tint="dark" style={StyleSheet.absoluteFill} />
        <LinearGradient
          colors={['rgba(10,25,47,0.78)', 'rgba(5,14,31,0.92)']}
          style={StyleSheet.absoluteFill}
        />

        <Text style={wisdomStyles.emoji}>{item.emoji}</Text>
        <Text style={wisdomStyles.text} numberOfLines={4}>{item.text}</Text>
        <View style={wisdomStyles.tradRow}>
          <View style={wisdomStyles.tradBadge}>
            <Text style={wisdomStyles.tradText}>{item.tradition}</Text>
          </View>
        </View>

        {/* Corner points */}
        <SacredCorner style={{ top: 6, left: 6 }} />
        <SacredCorner style={{ top: 6, right: 6 }} />
        <SacredCorner style={{ bottom: 6, left: 6 }} />
        <SacredCorner style={{ bottom: 6, right: 6 }} />
      </Animated.View>
    </TouchableOpacity>
  );
}

const WISDOM_CARD_W = 160;

const wisdomStyles = StyleSheet.create({
  card: {
    width: WISDOM_CARD_W,
    height: 190,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.35)',
    overflow: 'hidden',
    padding: 14,
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
  },
  emoji: {
    fontSize: 22,
    marginBottom: 8,
  },
  text: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 12,
    color: Colors.textPrimary,
    lineHeight: 18,
    flex: 1,
    letterSpacing: 0.2,
  },
  tradRow: {
    marginTop: 8,
    alignItems: 'flex-start',
  },
  tradBadge: {
    backgroundColor: 'rgba(212,175,55,0.12)',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.35)',
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  tradText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 9,
    color: Colors.gold,
    letterSpacing: 0.5,
  },
});

// ─── Section Title ─────────────────────────────────────────────────────────────
function SectionTitle({ text }: { text: string }) {
  return (
    <View style={secStyles.row}>
      <View style={secStyles.line} />
      <Text style={secStyles.text}>{text}</Text>
      <View style={secStyles.line} />
    </View>
  );
}

const secStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: H_PAD,
    marginBottom: TILE_GAP,
    marginTop: 6,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(212,175,55,0.22)',
  },
  text: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 10,
    color: 'rgba(212,175,55,0.65)',
    letterSpacing: 3,
    marginHorizontal: 12,
  },
});

// ─── Main Screen ───────────────────────────────────────────────────────────────
export default function ExploreScreen() {
  const { isIT } = useLanguage();
  const { dailyFactIndex } = useApp();

  const facts = isIT ? FACTS_IT : FACTS_EN;
  const wisdom = isIT ? WISDOM_IT : WISDOM_EN;
  const factText = facts[dailyFactIndex % facts.length];

  return (
    <SacredBackground>
      <Header title={isIT ? 'Scopri' : 'Explore'} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* ── Section: Daily Fact Hero ── */}
        <SectionTitle text={isIT ? '✦  SAGGEZZA DEL GIORNO  ✦' : '✦  DAILY WISDOM  ✦'} />
        <View style={styles.padded}>
          <HeroCard factText={factText} isIT={isIT} />
        </View>

        {/* ── Section: Sacred Compass ── */}
        <SectionTitle text={isIT ? '✦  BUSSOLA SACRA  ✦' : '✦  SACRED COMPASS  ✦'} />
        <View style={styles.padded}>
          <ComparisonTile isIT={isIT} />
          <View style={styles.halfRow}>
            <SacredMapTile isIT={isIT} />
            <PortalTile isIT={isIT} />
          </View>
        </View>

        {/* ── Section: Micro Wisdom ── */}
        <SectionTitle text={isIT ? '✦  MICRO-SAGGEZZA  ✦' : '✦  MICRO-WISDOM  ✦'} />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.wisdomScroll}
        >
          {wisdom.map((item) => (
            <MicroWisdomCard key={item.id} item={item} />
          ))}
        </ScrollView>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SacredBackground>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingTop: 8,
    paddingBottom: 24,
  },
  padded: {
    paddingHorizontal: H_PAD,
  },
  halfRow: {
    flexDirection: 'row',
    gap: TILE_GAP,
  },
  wisdomScroll: {
    paddingHorizontal: H_PAD,
    paddingBottom: 4,
  },
});
