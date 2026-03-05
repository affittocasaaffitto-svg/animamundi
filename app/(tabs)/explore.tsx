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
  wisdom: (id: string) => `explore_wisdom_v2_${id}`,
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

// ─── Wisdom-card AI prompts per tradition key ─────────────────────────────────
const WISDOM_PROMPTS: Record<string, string> = {
  '1': 'Ethereal golden lotus floating on a tranquil cosmic navy pond, sacred Buddhist meditation aura, luminous petals of gold, miniature spiritual art, 8k cinematic',
  '2': 'Sacred Islamic geometric arabesque in radiant gold, celestial crescent moon glow, deep navy cosmos, miniature spiritual art, 8k cinematic',
  '3': 'Cosmic Hindu sacred fire and golden mandala spirals, divine Brahman energy swirls, deep navy void, miniature spiritual art, 8k cinematic',
  '4': 'Divine golden light rays piercing through a celestial cathedral, sacred beams on navy, miniature spiritual art, 8k cinematic',
  '5': 'Flowing golden Taoist energy, yin yang cosmic harmony, sacred mountain mist on deep navy sky, miniature spiritual art, 8k cinematic',
  '6': 'Sacred golden menorah light in a cosmic starfield, divine glow, deep navy firmament, miniature spiritual art, 8k cinematic',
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
  { id: '1', text: 'Il momento presente \u00e8 l\'unico tempo che esiste davvero.', tradition: 'Buddismo' },
  { id: '2', text: 'Dio \u00e8 pi\u00f9 vicino a te della tua vena giugulare.', tradition: 'Islam' },
  { id: '3', text: 'Atman \u00e8 Brahman \u2014 l\'anima \u00e8 l\'universo.', tradition: 'Induismo' },
  { id: '4', text: 'In principio era il Verbo, e il Verbo era Dio.', tradition: 'Cristianesimo' },
  { id: '5', text: 'Il Tao che pu\u00f2 essere nominato non \u00e8 il Tao eterno.', tradition: 'Taoismo' },
  { id: '6', text: 'Ascolta, Israele: il Signore \u00e8 uno solo.', tradition: 'Ebraismo' },
];

const WISDOM_EN = [
  { id: '1', text: 'The present moment is the only time that truly exists.', tradition: 'Buddhism' },
  { id: '2', text: 'God is closer to you than your jugular vein.', tradition: 'Islam' },
  { id: '3', text: 'Atman is Brahman \u2014 the soul is the universe.', tradition: 'Hinduism' },
  { id: '4', text: 'In the beginning was the Word, and the Word was God.', tradition: 'Christianity' },
  { id: '5', text: 'The Tao that can be named is not the eternal Tao.', tradition: 'Taoism' },
  { id: '6', text: 'Hear, O Israel, the Lord our God, the Lord is One.', tradition: 'Judaism' },
];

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
          Manifesting
        </Text>
      </View>
    </View>
  );
}

// ─── Mini shimmer for wisdom cards ──────────────────────────────────────────
function MiniShimmer({ w, h }: { w: number; h: number }) {
  const sweepX = useSharedValue(-1);

  useEffect(() => {
    sweepX.value = withRepeat(
      withTiming(2, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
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
      {SNOW_DEFS.slice(0, 4).map((p, i) => (
        <SnowFlake
          key={i}
          xAbs={p.xPct * w}
          yAbs={p.yPct * h}
          size={p.s * 0.7}
          delay={p.d}
          duration={p.dur}
        />
      ))}
      <Animated.View
        style={[{ position: 'absolute', top: 0, bottom: 0, width: 40, left: -40 }, sweepStyle]}
        pointerEvents="none"
      >
        <LinearGradient
          colors={['transparent', 'rgba(212,175,55,0.12)', 'rgba(212,175,55,0.20)', 'rgba(212,175,55,0.12)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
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
          <Text style={heroStyles.didYouKnow}>{isIT ? 'Lo Sapevi?' : 'Did You Know?'}</Text>
          <Text style={heroStyles.factText} numberOfLines={3}>{factText}</Text>
        </View>
      </View>

      {/* Top label */}
      <View style={heroStyles.topLabel}>
        <Text style={heroStyles.topLabelText}>{'SACRED MAGAZINE'}</Text>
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

// ─── Comparison Tile (pure AI art, no vector icons) ─────────────────────────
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
        <View style={compStyles.glassPill}>
          <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
          <LinearGradient
            colors={['rgba(10,25,47,0.5)', 'rgba(10,25,47,0.75)']}
            style={StyleSheet.absoluteFill}
          />
          <View style={compStyles.pillBorder} />
          <View style={compStyles.pillInner}>
            <Text style={compStyles.label}>{isIT ? 'STRUMENTO DI CONFRONTO' : 'COMPARISON TOOL'}</Text>
            <Text style={compStyles.title}>{isIT ? 'Confronta le Tradizioni' : 'Compare Traditions'}</Text>
            <Text style={compStyles.sub} numberOfLines={1}>
              {isIT ? 'Scopri similitudini tra le vie sacre' : 'Discover similarities between sacred paths'}
            </Text>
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
    padding: 14,
  },
  glassPill: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.25)',
  },
  pillBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(212,175,55,0.4)',
  },
  pillInner: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  label: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 9,
    color: Colors.gold,
    letterSpacing: 2,
    marginBottom: 4,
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
    marginTop: 3,
  },
});

// ─── Sacred Map Tile (pure AI art, no drawn map dots) ───────────────────────
function SacredMapTile({ isIT }: { isIT: boolean }) {
  const { glowStyle, scaleStyle, overlayStyle, onIn, onOut } = useTilePress();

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
      onIn={onIn}
      onOut={onOut}
    >
      <LinearGradient
        colors={['transparent', 'rgba(5,14,31,0.85)']}
        start={{ x: 0.5, y: 0.15 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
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

// ─── Daily Portal Tile (pure AI art, no drawn ring) ─────────────────────────
function PortalTile({ isIT }: { isIT: boolean }) {
  const { glowStyle, scaleStyle, overlayStyle, onIn, onOut } = useTilePress();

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
      <View style={portalStyles.content}>
        <Text style={portalStyles.label}>{isIT ? 'RIFLESSIONE AI' : 'AI REFLECTION'}</Text>
        <Text style={portalStyles.title}>{isIT ? 'Portale\nDivino' : 'Divine\nPortal'}</Text>
      </View>
    </AiTile>
  );
}

const portalStyles = StyleSheet.create({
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

// ─── Micro Wisdom Card (AI-generated miniature backgrounds) ─────────────────
interface WisdomItem { id: string; text: string; tradition: string }

function MicroWisdomCard({ item }: { item: WisdomItem }) {
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const imgOpacity = useSharedValue(0);
  const triggeredRef = useRef(false);
  const generateRef = useRef<((p: { prompt: string; width: number; height: number }) => void) | null>(null);

  const glow = useSharedValue(0);
  const scale = useSharedValue(1);

  const cacheKey = CACHE.wisdom(item.id);
  const prompt = WISDOM_PROMPTS[item.id] || WISDOM_PROMPTS['1'];

  const { generateImage } = useImageGeneration({
    onSuccess: async (res) => {
      const url = res.images?.[0];
      if (url) {
        try { await AsyncStorage.setItem(cacheKey, url); } catch { /* ignore */ }
        setImgUrl(url);
        imgOpacity.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) });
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
            generateRef.current({ prompt, width: 512, height: 512 });
          }
        }
      })
      .catch(() => {
        if (!triggeredRef.current && generateRef.current) {
          triggeredRef.current = true;
          generateRef.current({ prompt, width: 512, height: 512 });
        }
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey]);

  const imgAnimStyle = useAnimatedStyle(() => ({ opacity: imgOpacity.value }));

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
        {/* Dark gradient fallback */}
        <LinearGradient
          colors={['#060F20', '#0A192F']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Loading shimmer */}
        {loading && !imgUrl && <MiniShimmer w={WISDOM_CARD_W} h={210} />}

        {/* AI-generated miniature background */}
        {imgUrl && (
          <Animated.View style={[StyleSheet.absoluteFill, imgAnimStyle]}>
            <Image source={{ uri: imgUrl }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
          </Animated.View>
        )}

        {/* Dark overlay for text legibility */}
        <LinearGradient
          colors={['rgba(5,14,31,0.2)', 'rgba(5,14,31,0.55)', 'rgba(5,14,31,0.92)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {/* Content over AI art */}
        <View style={wisdomStyles.contentArea}>
          <Text style={wisdomStyles.text} numberOfLines={4}>{item.text}</Text>
          <View style={wisdomStyles.tradRow}>
            <View style={wisdomStyles.tradBadge}>
              <BlurView intensity={15} tint="dark" style={StyleSheet.absoluteFill} />
              <LinearGradient
                colors={['rgba(10,25,47,0.5)', 'rgba(10,25,47,0.7)']}
                style={StyleSheet.absoluteFill}
              />
              <Text style={wisdomStyles.tradText}>{item.tradition}</Text>
            </View>
          </View>
        </View>

        {/* Top gold edge */}
        <LinearGradient
          colors={['transparent', 'rgba(212,175,55,0.5)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={wisdomStyles.topEdge}
          pointerEvents="none"
        />
      </Animated.View>
    </TouchableOpacity>
  );
}

const WISDOM_CARD_W = 160;

const wisdomStyles = StyleSheet.create({
  card: {
    width: WISDOM_CARD_W,
    height: 210,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.35)',
    overflow: 'hidden',
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
  },
  contentArea: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 14,
  },
  text: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 12,
    color: Colors.textPrimary,
    lineHeight: 18,
    letterSpacing: 0.2,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  tradRow: {
    marginTop: 10,
    alignItems: 'flex-start',
  },
  tradBadge: {
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.35)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    overflow: 'hidden',
  },
  tradText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 9,
    color: Colors.gold,
    letterSpacing: 0.5,
  },
  topEdge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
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
      <Header title={isIT ? 'Esplora' : 'Explore'} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* ── Section: Daily Fact Hero ── */}
        <SectionTitle text={isIT ? 'SAGGEZZA DEL GIORNO' : 'DAILY WISDOM'} />
        <View style={styles.padded}>
          <HeroCard factText={factText} isIT={isIT} />
        </View>

        {/* ── Section: Sacred Compass ── */}
        <SectionTitle text={isIT ? 'BUSSOLA SACRA' : 'SACRED COMPASS'} />
        <View style={styles.padded}>
          <ComparisonTile isIT={isIT} />
          <View style={styles.halfRow}>
            <SacredMapTile isIT={isIT} />
            <PortalTile isIT={isIT} />
          </View>
        </View>

        {/* ── Section: Micro Wisdom ── */}
        <SectionTitle text={isIT ? 'MICRO-SAGGEZZA' : 'MICRO-WISDOM'} />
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
