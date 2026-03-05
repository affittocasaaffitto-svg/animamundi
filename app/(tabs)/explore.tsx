import React, { useCallback, memo } from 'react';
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
} from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { useLanguage } from '@/context/LanguageContext';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import SacredBackground from '@/components/SacredBackground';
import AdBanner from '@/components/AdBanner';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const H_PAD = 16;
const TILE_GAP = 10;
const FULL_W = SCREEN_WIDTH - H_PAD * 2;
const HALF_W = (FULL_W - TILE_GAP) / 2;

// ─── Static Images ────────────────────────────────────────────────────────
const EXPLORE_IMAGES = {
  hero: require('@/assets/images/explore/hero.webp'),
  comparison: require('@/assets/images/home/comparison.webp'),
  sacredMap: require('@/assets/images/explore/sacred-map.webp'),
  portal: require('@/assets/images/explore/divine-portal.webp'),
};

const WISDOM_IMAGES: Record<string, number> = {
  '1': require('@/assets/images/home/buddhism.webp'),
  '2': require('@/assets/images/home/islam.webp'),
  '3': require('@/assets/images/home/hinduism.webp'),
  '4': require('@/assets/images/home/christianity.webp'),
  '5': require('@/assets/images/home/taoism.webp'),
  '6': require('@/assets/images/home/judaism.webp'),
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

// ─── Reusable Static Tile ──────────────────────────────────────────────────
interface StaticTileProps {
  image: number;
  tileW: number;
  tileH: number;
  onPress: () => void;
  children: React.ReactNode;
  extraStyle?: object;
}

function StaticTile({
  image,
  tileW,
  tileH,
  onPress,
  children,
  extraStyle,
}: StaticTileProps) {
  const { glowStyle, scaleStyle, overlayStyle, onIn, onOut } = useTilePress();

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
        {/* Static image background */}
        <Image source={image} style={{ width: '100%', height: '100%' }} contentFit="cover" />

        {/* Gold pressed overlay */}
        <Animated.View style={[StyleSheet.absoluteFill, tileBase.pressOverlay, overlayStyle]} pointerEvents="none">
          <LinearGradient
            colors={[Colors.gold, Colors.amber, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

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
  return (
    <StaticTile
      image={EXPLORE_IMAGES.hero}
      tileW={FULL_W}
      tileH={300}
      onPress={() => router.push('/(tabs)/daily')}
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
    </StaticTile>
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

// ─── Comparison Tile ─────────────────────────────────────────────────
function ComparisonTile({ isIT }: { isIT: boolean }) {
  return (
    <StaticTile
      image={EXPLORE_IMAGES.comparison}
      tileW={FULL_W}
      tileH={180}
      onPress={() => router.push('/comparison')}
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
    </StaticTile>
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

// ─── Sacred Map Tile ───────────────────────────────────────────────
function SacredMapTile({ isIT }: { isIT: boolean }) {
  return (
    <StaticTile
      image={EXPLORE_IMAGES.sacredMap}
      tileW={HALF_W}
      tileH={200}
      onPress={() => router.push('/comparison')}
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
    </StaticTile>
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

// ─── Daily Portal Tile ─────────────────────────────────────────────
function PortalTile({ isIT }: { isIT: boolean }) {
  return (
    <StaticTile
      image={EXPLORE_IMAGES.portal}
      tileW={HALF_W}
      tileH={200}
      onPress={() => router.push('/(tabs)/daily')}
    >
      <LinearGradient
        colors={['transparent', 'rgba(5,14,31,0.88)']}
        start={{ x: 0.5, y: 0.1 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View style={portalStyles.content}>
        <Text style={portalStyles.label}>{isIT ? 'SAGGEZZA' : 'WISDOM'}</Text>
        <Text style={portalStyles.title}>{isIT ? 'Portale\nDivino' : 'Divine\nPortal'}</Text>
      </View>
    </StaticTile>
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

// ─── Micro Wisdom Card (static backgrounds) ─────────────────────────────
interface WisdomItem { id: string; text: string; tradition: string }

const MicroWisdomCard = memo(function MicroWisdomCard({ item }: { item: WisdomItem }) {
  const glow = useSharedValue(0);
  const scale = useSharedValue(1);

  const staticImage = WISDOM_IMAGES[item.id] ?? null;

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
        {/* Static image background */}
        {staticImage ? (
          <Image source={staticImage} style={{ width: '100%', height: '100%' }} contentFit="cover" />
        ) : (
          <LinearGradient
            colors={['#060F20', '#0A192F']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        )}

        {/* Dark overlay for text legibility */}
        <LinearGradient
          colors={['rgba(5,14,31,0.2)', 'rgba(5,14,31,0.55)', 'rgba(5,14,31,0.92)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {/* Content over image */}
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
});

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

        {/* ── Ad Banner ── */}
        <AdBanner marginTop={20} marginBottom={12} />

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
