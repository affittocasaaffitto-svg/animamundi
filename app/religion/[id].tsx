import React, { useState, useRef, useCallback, useEffect, memo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  FlatList,
  Image,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, { Circle, G } from 'react-native-svg';
import GlassCard from '@/components/GlassCard';
import GoldenParticles from '@/components/GoldenParticles';
import { Colors } from '@/constants/colors';
import { useLanguage } from '@/context/LanguageContext';
import { useApp } from '@/context/AppContext';
import { religions, ReligionData } from '@/constants/religions';
import { translations } from '@/constants/i18n';
import { ReligionId } from '@/types';

const { width } = Dimensions.get('window');
const HERO_HEIGHT = 380;
const SLIDE_WIDTH = width;

// ─── AI-Generated Hero Images ─────────────────────────────────────────────────
const RELIGION_IMAGES: Record<string, number> = {
  christianity:   require('@/assets/religions/christianity.jpg') as number,
  islam:          require('@/assets/religions/islam.jpg') as number,
  hinduism:       require('@/assets/religions/hinduism.jpg') as number,
  buddhism:       require('@/assets/religions/buddhism.jpg') as number,
  judaism:        require('@/assets/religions/judaism.jpg') as number,
  sikhism:        require('@/assets/religions/sikhism.jpg') as number,
  taoism:         require('@/assets/religions/taoism.jpg') as number,
  shintoism:      require('@/assets/religions/shintoism.jpg') as number,
  zoroastrianism: require('@/assets/religions/zoroastrianism.jpg') as number,
  animism:        require('@/assets/religions/animism.jpg') as number,
};

type TabId = 'origins' | 'beliefs' | 'practice' | 'sacred_places' | 'celebrations' | 'wisdom';
const TAB_IDS: TabId[] = ['origins', 'beliefs', 'practice', 'sacred_places', 'celebrations', 'wisdom'];

interface ReligionDetailProps {
  religion: ReligionData;
  isIT: boolean;
  addBookmark: (bookmark: { type: 'quote' | 'fact'; text: string; religionId?: ReligionId }) => void;
  isBookmarked: (text: string) => boolean;
}

// ─── Hero Gallery Slides ──────────────────────────────────────────────────────

interface HeroSlide {
  type: 'identity' | 'beliefs' | 'wisdom';
}

const HERO_SLIDES: HeroSlide[] = [
  { type: 'identity' },
  { type: 'beliefs' },
  { type: 'wisdom' },
];

function IdentitySlide({ religion, isIT }: { religion: ReligionData; isIT: boolean }) {
  return (
    <View style={[heroSlideStyles.slide, { width: SLIDE_WIDTH }]}>
      {/* Symbol with glow backdrop */}
      <View style={heroSlideStyles.symbolWrapper}>
        <View style={[heroSlideStyles.symbolGlow, { backgroundColor: `${religion.primaryColor}30` }]} />
        <View style={heroSlideStyles.symbolInnerGlow} />
        <Text style={heroSlideStyles.symbol}>{religion.symbol}</Text>
      </View>
      <Text style={heroSlideStyles.name}>{isIT ? religion.nameIT : religion.nameEN}</Text>
      <Text style={heroSlideStyles.shortDesc} numberOfLines={3}>
        {isIT ? religion.shortDescIT : religion.shortDescEN}
      </Text>
      <View style={heroSlideStyles.metaRow}>
        <View style={heroSlideStyles.metaPill}>
          <Text style={heroSlideStyles.metaLabel}>{isIT ? 'Fedeli' : 'Followers'}</Text>
          <Text style={heroSlideStyles.metaValue}>{religion.followersM}M</Text>
        </View>
        <View style={heroSlideStyles.metaDivider} />
        <View style={heroSlideStyles.metaPill}>
          <Text style={heroSlideStyles.metaLabel}>{isIT ? 'Fondato' : 'Founded'}</Text>
          <Text style={heroSlideStyles.metaValue}>{religion.foundedYear}</Text>
        </View>
        <View style={heroSlideStyles.metaDivider} />
        <View style={heroSlideStyles.metaPill}>
          <Text style={heroSlideStyles.metaLabel}>{isIT ? 'Testo' : 'Text'}</Text>
          <Text style={heroSlideStyles.metaValue} numberOfLines={1}>{religion.sacredText}</Text>
        </View>
      </View>
    </View>
  );
}

function BeliefsSlide({ religion, isIT }: { religion: ReligionData; isIT: boolean }) {
  const preview = religion.coreBeliefs.slice(0, 2);
  return (
    <View style={[heroSlideStyles.slide, { width: SLIDE_WIDTH }]}>
      <Text style={heroSlideStyles.slideTagline}>
        {isIT ? '✦ Credenze Fondamentali ✦' : '✦ Core Beliefs ✦'}
      </Text>
      {/* glassmorphism content card */}
      <View style={heroSlideStyles.glassContentCard}>
        <BlurView intensity={22} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={heroSlideStyles.glassCardOverlay} />
        <View style={heroSlideStyles.beliefList}>
          {preview.map((b, i) => (
            <View key={i} style={heroSlideStyles.beliefRow}>
              <View style={[heroSlideStyles.beliefDot, { backgroundColor: religion.primaryColor }]} />
              <Text style={heroSlideStyles.beliefPreviewTitle}>
                {isIT ? b.titleIT : b.titleEN}
              </Text>
            </View>
          ))}
          {religion.coreBeliefs.length > 2 && (
            <Text style={heroSlideStyles.moreBeliefs}>
              +{religion.coreBeliefs.length - 2} {isIT ? 'altri...' : 'more...'}
            </Text>
          )}
        </View>
      </View>
      <View style={heroSlideStyles.conceptPillsRow}>
        {religion.keyConcepts.slice(0, 3).map((c, i) => (
          <View key={i} style={heroSlideStyles.conceptPill}>
            <Text style={heroSlideStyles.conceptPillText}>{c}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function WisdomSlide({ religion, isIT }: { religion: ReligionData; isIT: boolean }) {
  return (
    <View style={[heroSlideStyles.slide, { width: SLIDE_WIDTH }]}>
      <Text style={heroSlideStyles.slideTagline}>
        {isIT ? '✦ Saggezza Antica ✦' : '✦ Ancient Wisdom ✦'}
      </Text>
      {/* glassmorphism quote card */}
      <View style={heroSlideStyles.glassContentCard}>
        <BlurView intensity={22} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={heroSlideStyles.glassCardOverlay} />
        {/* top gold accent */}
        <LinearGradient
          colors={[`${religion.primaryColor}80`, Colors.gold, `${religion.primaryColor}80`]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={heroSlideStyles.glassCardTopAccent}
        />
        <View style={{ position: 'relative', zIndex: 1 }}>
          <Text style={heroSlideStyles.quoteOpeningMark}>{'\u201C'}</Text>
          <Text style={heroSlideStyles.heroQuoteText} numberOfLines={4}>
            {religion.wisdom.quote.text}
          </Text>
          <Text style={heroSlideStyles.heroQuoteAuthor}>— {religion.wisdom.quote.author}</Text>
        </View>
      </View>
    </View>
  );
}

const heroSlideStyles = StyleSheet.create({
  slide: {
    paddingHorizontal: 28,
    paddingTop: 8,
    alignItems: 'center',
  },
  symbolWrapper: {
    width: 110,
    height: 110,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    position: 'relative',
  },
  symbolGlow: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
  },
  symbolInnerGlow: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(212,175,55,0.15)',
  },
  symbol: {
    fontSize: 68,
    textAlign: 'center',
    position: 'relative',
    zIndex: 1,
  },
  name: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 30,
    color: Colors.white,
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  shortDesc: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.80)',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
    paddingHorizontal: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 0,
  },
  metaPill: {
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.25)',
  },
  metaDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.10)',
    marginHorizontal: 8,
  },
  metaLabel: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 9,
    color: Colors.gold,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  metaValue: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 12,
    color: Colors.white,
    maxWidth: 70,
    textAlign: 'center',
  },
  slideTagline: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.gold,
    letterSpacing: 2,
    marginBottom: 18,
    textAlign: 'center',
  },
  beliefList: {
    width: '100%',
    gap: 10,
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  beliefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  beliefDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
  beliefPreviewTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 16,
    color: Colors.textPrimary,
    flex: 1,
  },
  moreBeliefs: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: 'rgba(212,175,55,0.65)',
    fontStyle: 'italic',
    marginLeft: 20,
  },
  conceptPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  conceptPill: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.35)',
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  conceptPillText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: 'rgba(255,255,255,0.75)',
  },
  quoteOpeningMark: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 64,
    color: Colors.gold,
    opacity: 0.5,
    lineHeight: 52,
    marginBottom: 8,
    textAlign: 'center',
  },
  heroQuoteText: {
    fontFamily: 'PlayfairDisplay_400Regular_Italic',
    fontSize: 17,
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  heroQuoteAuthor: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: 'rgba(212,175,55,0.85)',
    textAlign: 'center',
  },
  // Glassmorphism content card (for beliefs & wisdom slides over AI image)
  glassContentCard: {
    width: '100%',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.25)',
    marginBottom: 14,
    padding: 18,
  },
  glassCardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5,14,31,0.55)',
  },
  glassCardTopAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
  },
});

// ─── Hero Mandala Decoration ──────────────────────────────────────────────────
function HeroMandala({ color }: { color: string }) {
  const cx = width / 2;
  const cy = HERO_HEIGHT * 0.45;
  const rings = [55, 90, 130];

  return (
    <Svg
      width={width}
      height={HERO_HEIGHT}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <G opacity={0.07}>
        {rings.map((r, i) => (
          <Circle
            key={`ring-${i}`}
            cx={cx}
            cy={cy}
            r={r}
            stroke={color}
            strokeWidth={0.8}
            fill="none"
          />
        ))}
        {rings.map((r, ri) =>
          Array.from({ length: 8 }).map((_, di) => {
            const angle = (di / 8) * 2 * Math.PI;
            const px = cx + r * Math.cos(angle);
            const py = cy + r * Math.sin(angle);
            return (
              <Circle key={`dot-${ri}-${di}`} cx={px} cy={py} r={1.5} fill={color} />
            );
          })
        )}
      </G>
    </Svg>
  );
}

// ─── Hero Orb ─────────────────────────────────────────────────────────────────
const HeroOrb = memo(({ x, y, radius, color, duration, delay }: {
  x: number; y: number; radius: number; color: string; duration: number; delay: number;
}) => {
  const opacity = useSharedValue(0.15);
  const scale = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.15, { duration: delay }),
        withTiming(0.85, { duration: duration / 2, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.15, { duration: duration / 2, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    scale.value = withRepeat(
      withSequence(
        withTiming(1, { duration: delay }),
        withTiming(1.15, { duration: duration / 2, easing: Easing.inOut(Easing.sin) }),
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
      style={[style, {
        position: 'absolute',
        left: x - radius,
        top: y - radius,
        width: radius * 2,
        height: radius * 2,
        borderRadius: radius,
        backgroundColor: color,
      }]}
    />
  );
});
HeroOrb.displayName = 'HeroOrb';

// ─── Enhanced GlassCard for Beliefs ──────────────────────────────────────────
function BeliefCard({ religion, belief, index, isIT }: {
  religion: ReligionData;
  belief: { titleIT: string; titleEN: string; textIT: string; textEN: string };
  index: number;
  isIT: boolean;
}) {
  return (
    <View style={beliefCardStyles.wrapper}>
      <BlurView intensity={28} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={beliefCardStyles.overlay} />
      <LinearGradient
        colors={['rgba(212,175,55,0.06)', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Top gold accent line */}
      <LinearGradient
        colors={[`${religion.primaryColor}60`, Colors.gold + '50', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={beliefCardStyles.topAccent}
      />
      <View style={beliefCardStyles.content}>
        <View style={beliefCardStyles.header}>
          <View style={beliefCardStyles.numberBadge}>
            <LinearGradient
              colors={[Colors.gold, Colors.amber]}
              style={StyleSheet.absoluteFill}
            />
            <Text style={beliefCardStyles.numberText}>{index + 1}</Text>
          </View>
          <Text style={beliefCardStyles.title}>
            {isIT ? belief.titleIT : belief.titleEN}
          </Text>
        </View>
        <Text style={beliefCardStyles.text}>
          {isIT ? belief.textIT : belief.textEN}
        </Text>
      </View>
    </View>
  );
}

const beliefCardStyles = StyleSheet.create({
  wrapper: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.22)',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,25,47,0.55)',
  },
  topAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  content: {
    padding: 20,
    position: 'relative',
    zIndex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 14,
  },
  numberBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  numberText: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 14,
    color: Colors.darkNavy,
    position: 'relative',
    zIndex: 1,
  },
  title: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 16,
    color: Colors.textPrimary,
    flex: 1,
    letterSpacing: 0.2,
  },
  text: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
});

// ─── Golden Divider ───────────────────────────────────────────────────────────
function GoldDivider() {
  return (
    <View style={dividerStyles.wrapper}>
      <LinearGradient
        colors={['transparent', Colors.gold, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={dividerStyles.line}
      />
      <Text style={dividerStyles.diamond}>✦</Text>
    </View>
  );
}

const dividerStyles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    marginVertical: 4,
    position: 'relative',
  },
  line: {
    width: '70%',
    height: 1,
  },
  diamond: {
    position: 'absolute',
    top: -7,
    fontFamily: 'Montserrat_400Regular',
    fontSize: 10,
    color: Colors.gold,
    opacity: 0.7,
  },
});

// ─── Tab Components ───────────────────────────────────────────────────────────
function OriginsTab({ religion, isIT }: Pick<ReligionDetailProps, 'religion' | 'isIT'>) {
  return (
    <View style={styles.tabContent}>
      <GlassCard style={styles.sectionCard} padding={20} intensity={28}>
        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>{isIT ? 'Anno di Fondazione' : 'Founded'}</Text>
            <Text style={styles.metaValue}>{religion.foundedYear}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>{isIT ? 'Fondatore' : 'Founder'}</Text>
            <Text style={styles.metaValue}>{isIT ? religion.founderIT : religion.founderEN}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>{isIT ? 'Fedeli' : 'Followers'}</Text>
            <Text style={styles.metaValue}>{religion.followersM}M</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>{isIT ? 'Testo Sacro' : 'Sacred Text'}</Text>
            <Text style={styles.metaValue}>{religion.sacredText}</Text>
          </View>
        </View>
      </GlassCard>

      <GlassCard style={styles.sectionCard} padding={20} intensity={28}>
        <Text style={styles.sectionTitle}>{isIT ? 'Le Origini' : 'Origins'}</Text>
        <GoldDivider />
        <Text style={[styles.bodyText, { marginTop: 12 }]}>
          {isIT ? religion.originsIT : religion.originsEN}
        </Text>
      </GlassCard>

      <View style={styles.conceptsContainer}>
        <Text style={styles.sectionTitle}>{isIT ? 'Concetti Chiave' : 'Key Concepts'}</Text>
        <View style={styles.conceptTags}>
          {religion.keyConcepts.map((concept, i) => (
            <View key={i} style={styles.conceptTag}>
              <Text style={styles.conceptTagText}>{concept}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

function BeliefsTab({ religion, isIT }: Pick<ReligionDetailProps, 'religion' | 'isIT'>) {
  const t = translations[isIT ? 'it' : 'en'];
  return (
    <View style={styles.tabContent}>
      <Text style={styles.tabSectionTitle}>{t.religion.beliefs}</Text>
      <GoldDivider />
      <View style={{ gap: 12, marginTop: 4 }}>
        {religion.coreBeliefs.map((belief, i) => (
          <BeliefCard
            key={i}
            religion={religion}
            belief={belief}
            index={i}
            isIT={isIT}
          />
        ))}
      </View>
    </View>
  );
}

function PracticeTab({ religion, isIT }: Pick<ReligionDetailProps, 'religion' | 'isIT'>) {
  const t = translations[isIT ? 'it' : 'en'];
  return (
    <View style={styles.tabContent}>
      <Text style={styles.tabSectionTitle}>{t.religion.practice}</Text>
      <GoldDivider />
      <View style={{ gap: 12, marginTop: 4 }}>
        {religion.practices.map((practice, i) => (
          <GlassCard key={i} style={styles.practiceCard} padding={18} intensity={28}>
            <View style={styles.practiceNameRow}>
              <LinearGradient
                colors={[`${religion.primaryColor}40`, 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.practiceAccent}
              />
              <Text style={styles.practiceName}>{isIT ? practice.nameIT : practice.nameEN}</Text>
            </View>
            <Text style={styles.practiceDesc}>{isIT ? practice.descIT : practice.descEN}</Text>
          </GlassCard>
        ))}
      </View>
    </View>
  );
}

function SacredPlacesTab({ religion, isIT }: Pick<ReligionDetailProps, 'religion' | 'isIT'>) {
  const t = translations[isIT ? 'it' : 'en'];
  return (
    <View style={styles.tabContent}>
      <Text style={styles.tabSectionTitle}>{t.religion.sacred_places}</Text>
      <GoldDivider />
      <View style={[styles.placesGrid, { marginTop: 8 }]}>
        {religion.sacredPlaces.map((place, i) => (
          <GlassCard key={i} style={styles.placeCard} padding={16} intensity={28}>
            <Text style={styles.placeEmoji}>{place.emoji}</Text>
            <Text style={styles.placeName}>{isIT ? place.nameIT : place.nameEN}</Text>
            <View style={styles.placeLocationBadge}>
              <Text style={styles.placeLocation}>{place.city}, {place.country}</Text>
            </View>
            <Text style={styles.placeDesc} numberOfLines={3}>
              {isIT ? place.descIT : place.descEN}
            </Text>
          </GlassCard>
        ))}
      </View>
    </View>
  );
}

function CelebrationsTab({ religion, isIT }: Pick<ReligionDetailProps, 'religion' | 'isIT'>) {
  const t = translations[isIT ? 'it' : 'en'];

  const monthNames: Record<string, { it: string; en: string }> = {
    '01': { it: 'Gennaio', en: 'January' },
    '02': { it: 'Febbraio', en: 'February' },
    '03': { it: 'Marzo', en: 'March' },
    '04': { it: 'Aprile', en: 'April' },
    '05': { it: 'Maggio', en: 'May' },
    '06': { it: 'Giugno', en: 'June' },
    '07': { it: 'Luglio', en: 'July' },
    '08': { it: 'Agosto', en: 'August' },
    '09': { it: 'Settembre', en: 'September' },
    '10': { it: 'Ottobre', en: 'October' },
    '11': { it: 'Novembre', en: 'November' },
    '12': { it: 'Dicembre', en: 'December' },
  };

  const sorted = [...religion.celebrations].sort((a, b) => a.month.localeCompare(b.month));

  return (
    <View style={styles.tabContent}>
      <Text style={styles.tabSectionTitle}>{t.religion.celebrations}</Text>
      <GoldDivider />
      <View style={{ gap: 12, marginTop: 8 }}>
        {sorted.map((cel, i) => (
          <View key={i} style={styles.celebrationRow}>
            <View style={styles.celebrationTimeline}>
              <LinearGradient
                colors={[Colors.gold, Colors.amber]}
                style={styles.timelineDot}
              />
              {i < sorted.length - 1 && <View style={styles.timelineLine} />}
            </View>
            <GlassCard style={styles.celebrationCard} padding={16} intensity={28}>
              <View style={styles.celebrationMonthBadge}>
                <Text style={styles.celebrationMonth}>
                  {monthNames[cel.month]?.[isIT ? 'it' : 'en'] ?? cel.month}
                </Text>
              </View>
              <Text style={styles.celebrationName}>{isIT ? cel.nameIT : cel.nameEN}</Text>
              <Text style={styles.celebrationDesc}>{isIT ? cel.descIT : cel.descEN}</Text>
            </GlassCard>
          </View>
        ))}
      </View>
    </View>
  );
}

function WisdomTab({
  religion,
  isIT,
  addBookmark,
  isBookmarked,
}: Pick<ReligionDetailProps, 'religion' | 'isIT' | 'addBookmark' | 'isBookmarked'>) {
  const t = translations[isIT ? 'it' : 'en'];

  function handleBookmarkWisdom(wisdomType: 'love' | 'death' | 'happiness') {
    const text = isIT ? religion.wisdom[wisdomType].it : religion.wisdom[wisdomType].en;
    if (!isBookmarked(text)) {
      addBookmark({ type: 'quote', text, religionId: religion.id });
    }
  }

  function handleBookmarkQuote() {
    const text = `"${religion.wisdom.quote.text}" — ${religion.wisdom.quote.author}`;
    if (!isBookmarked(text)) {
      addBookmark({ type: 'quote', text, religionId: religion.id });
    }
  }

  const wisdomItems: { key: 'love' | 'death' | 'happiness'; emoji: string; label: string }[] = [
    { key: 'love', emoji: '❤️', label: t.religion.love },
    { key: 'death', emoji: '🕊️', label: t.religion.death },
    { key: 'happiness', emoji: '✨', label: t.religion.happiness },
  ];

  const quoteText = `"${religion.wisdom.quote.text}" — ${religion.wisdom.quote.author}`;

  return (
    <View style={styles.tabContent}>
      <Text style={styles.tabSectionTitle}>{t.religion.wisdom}</Text>
      <GoldDivider />

      <View style={{ gap: 12, marginTop: 4 }}>
        {wisdomItems.map(({ key, emoji, label }) => {
          const text = isIT ? religion.wisdom[key].it : religion.wisdom[key].en;
          const bookmarked = isBookmarked(text);
          return (
            <View key={key} style={wisdomStyles.card}>
              <BlurView intensity={28} tint="dark" style={StyleSheet.absoluteFill} />
              <View style={wisdomStyles.overlay} />
              <LinearGradient
                colors={['rgba(212,175,55,0.08)', 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              {/* Left golden accent */}
              <LinearGradient
                colors={[Colors.gold, Colors.amber, 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={wisdomStyles.leftAccent}
              />
              <View style={wisdomStyles.content}>
                <View style={wisdomStyles.header}>
                  <Text style={wisdomStyles.emoji}>{emoji}</Text>
                  <Text style={wisdomStyles.label}>{label}</Text>
                  <TouchableOpacity
                    onPress={() => handleBookmarkWisdom(key)}
                    style={wisdomStyles.bookmarkBtn}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    accessibilityRole="button"
                  >
                    <Text style={wisdomStyles.bookmarkIcon}>{bookmarked ? '🔖' : '📄'}</Text>
                  </TouchableOpacity>
                </View>
                <Text style={wisdomStyles.text}>{text}</Text>
                <TouchableOpacity onPress={() => handleBookmarkWisdom(key)} activeOpacity={0.75}>
                  <Text style={[wisdomStyles.saveText, bookmarked && wisdomStyles.saveTextSaved]}>
                    {bookmarked
                      ? (isIT ? '✓ Salvato' : '✓ Saved')
                      : (isIT ? 'Salva questo insegnamento' : 'Save this teaching')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </View>

      {/* Featured Quote */}
      <View style={wisdomStyles.quoteCard}>
        <BlurView intensity={32} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={wisdomStyles.quoteOverlay} />
        <LinearGradient
          colors={[`${religion.primaryColor}25`, 'transparent']}
          style={StyleSheet.absoluteFill}
        />
        {/* Top gold line */}
        <LinearGradient
          colors={[`${religion.primaryColor}70`, Colors.gold, `${religion.primaryColor}70`]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={wisdomStyles.quoteTopLine}
        />
        <View style={wisdomStyles.quoteContent}>
          <Text style={wisdomStyles.quoteDecor}>{'\u201C'}</Text>
          <Text style={wisdomStyles.quoteText}>{religion.wisdom.quote.text}</Text>
          <Text style={wisdomStyles.quoteAuthor}>— {religion.wisdom.quote.author}</Text>
          <TouchableOpacity
            onPress={handleBookmarkQuote}
            style={wisdomStyles.quoteBtn}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[Colors.gold, Colors.amber]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={wisdomStyles.quoteBtnGradient}
            >
              <Text style={wisdomStyles.quoteBtnText}>
                {isBookmarked(quoteText)
                  ? (isIT ? '✓ Salvato' : '✓ Saved')
                  : (isIT ? 'Salva la Citazione' : 'Save Quote')}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const wisdomStyles = StyleSheet.create({
  card: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.20)',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,25,47,0.50)',
  },
  leftAccent: {
    position: 'absolute',
    left: 0,
    top: 12,
    bottom: 12,
    width: 3,
    borderRadius: 2,
  },
  content: {
    padding: 20,
    paddingLeft: 24,
    position: 'relative',
    zIndex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  emoji: { fontSize: 22 },
  label: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 16,
    color: Colors.gold,
    flex: 1,
    letterSpacing: 0.2,
  },
  bookmarkBtn: { padding: 4 },
  bookmarkIcon: { fontSize: 17 },
  text: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  saveText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.gold,
    textDecorationLine: 'underline',
    letterSpacing: 0.3,
  },
  saveTextSaved: {
    color: Colors.success,
    textDecorationLine: 'none',
  },
  // Quote card
  quoteCard: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.30)',
    marginTop: 4,
  },
  quoteOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,25,47,0.55)',
  },
  quoteTopLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  quoteContent: {
    padding: 24,
    alignItems: 'center',
    position: 'relative',
    zIndex: 1,
  },
  quoteDecor: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 68,
    color: Colors.gold,
    opacity: 0.35,
    lineHeight: 52,
    marginBottom: 6,
  },
  quoteText: {
    fontFamily: 'PlayfairDisplay_400Regular_Italic',
    fontSize: 17,
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 28,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  quoteAuthor: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: 'rgba(212,175,55,0.8)',
    marginBottom: 22,
    letterSpacing: 0.3,
  },
  quoteBtn: {
    alignSelf: 'center',
    borderRadius: 50,
    overflow: 'hidden',
  },
  quoteBtnGradient: {
    paddingVertical: 11,
    paddingHorizontal: 28,
    borderRadius: 50,
  },
  quoteBtnText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 13,
    color: Colors.darkNavy,
    letterSpacing: 0.3,
  },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ReligionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { isIT, language } = useLanguage();
  const { addBookmark, isBookmarked } = useApp();
  const t = translations[language];

  const [activeTab, setActiveTab] = useState<TabId>('origins');
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const tabScrollRef = useRef<ScrollView>(null);
  const heroFlatListRef = useRef<FlatList<HeroSlide>>(null);

  const religionData = id ? religions[id as ReligionId] : null;

  const handleHeroScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const page = Math.round(e.nativeEvent.contentOffset.x / SLIDE_WIDTH);
      setHeroSlideIndex(page);
    },
    []
  );

  if (!religionData) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{t.common.error}</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.errorButton}>
          <Text style={styles.errorButtonText}>{t.common.back}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const religion: ReligionData = religionData;
  const tabLabels: Record<TabId, string> = {
    origins: t.religion.origins,
    beliefs: t.religion.beliefs,
    practice: t.religion.practice,
    sacred_places: t.religion.sacred_places,
    celebrations: t.religion.celebrations,
    wisdom: t.religion.wisdom,
  };

  function handleTabPress(tab: TabId, index: number) {
    setActiveTab(tab);
    tabScrollRef.current?.scrollTo({ x: Math.max(0, index * 90 - 40), animated: true });
  }

  function renderActiveTab() {
    switch (activeTab) {
      case 'origins':
        return <OriginsTab religion={religion} isIT={isIT} />;
      case 'beliefs':
        return <BeliefsTab religion={religion} isIT={isIT} />;
      case 'practice':
        return <PracticeTab religion={religion} isIT={isIT} />;
      case 'sacred_places':
        return <SacredPlacesTab religion={religion} isIT={isIT} />;
      case 'celebrations':
        return <CelebrationsTab religion={religion} isIT={isIT} />;
      case 'wisdom':
        return (
          <WisdomTab
            religion={religion}
            isIT={isIT}
            addBookmark={addBookmark}
            isBookmarked={isBookmarked}
          />
        );
      default:
        return null;
    }
  }

  const primaryColor = religion.primaryColor;
  const gradColors = religion.gradientColors;

  return (
    <View style={styles.screen}>
      {/* ── Hero Gallery Section ── */}
      <View style={styles.hero}>
        {/* AI-generated hero image */}
        {RELIGION_IMAGES[religion.id] ? (
          <Image
            source={RELIGION_IMAGES[religion.id]}
            style={styles.heroImage}
            resizeMode="cover"
          />
        ) : null}

        {/* Navy glassmorphism overlay (makes image feel part of the design) */}
        <LinearGradient
          colors={[
            'rgba(5,14,31,0.45)',
            `${gradColors[0]}55`,
            `${gradColors[1]}50`,
            'rgba(5,14,31,0.80)',
          ]}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Subtle vignette on top edge */}
        <LinearGradient
          colors={['rgba(5,14,31,0.70)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.heroTopVignette}
        />

        {/* Animated orbs */}
        <HeroOrb
          x={width * 0.15}
          y={HERO_HEIGHT * 0.3}
          radius={70}
          color={`${primaryColor}30`}
          duration={5000}
          delay={0}
        />
        <HeroOrb
          x={width * 0.85}
          y={HERO_HEIGHT * 0.25}
          radius={55}
          color={'rgba(212,175,55,0.12)'}
          duration={4200}
          delay={800}
        />
        <HeroOrb
          x={width * 0.5}
          y={HERO_HEIGHT * 0.6}
          radius={90}
          color={`${primaryColor}18`}
          duration={6200}
          delay={1200}
        />

        {/* Mandala decoration */}
        <HeroMandala color={primaryColor} />

        {/* Golden particles */}
        <GoldenParticles count={8} />

        {/* Back button */}
        <View style={[styles.heroTopBar, { top: insets.top + 10 }]}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.heroBackButton}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityRole="button"
            accessibilityLabel={isIT ? 'Indietro' : 'Back'}
          >
            <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
            <View style={styles.heroBackOverlay} />
            <Text style={styles.heroBackArrow}>‹</Text>
          </TouchableOpacity>
        </View>

        {/* Swipeable Slides */}
        <FlatList
          ref={heroFlatListRef}
          data={HERO_SLIDES}
          keyExtractor={(_, i) => String(i)}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleHeroScroll}
          renderItem={({ item }) => {
            if (item.type === 'identity') {
              return <IdentitySlide religion={religion} isIT={isIT} />;
            }
            if (item.type === 'beliefs') {
              return <BeliefsSlide religion={religion} isIT={isIT} />;
            }
            return <WisdomSlide religion={religion} isIT={isIT} />;
          }}
          style={[styles.heroFlatList, { marginTop: insets.top + 42 }]}
        />

        {/* Pagination dots */}
        <View style={styles.heroPagination}>
          {HERO_SLIDES.map((_, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => {
                heroFlatListRef.current?.scrollToIndex({ index: i, animated: true });
                setHeroSlideIndex(i);
              }}
            >
              <View
                style={[
                  styles.heroDot,
                  i === heroSlideIndex && styles.heroDotActive,
                  i === heroSlideIndex && { backgroundColor: primaryColor },
                ]}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Bottom gradient fade into content */}
        <LinearGradient
          colors={['transparent', Colors.darkNavy]}
          style={styles.heroBottomFade}
        />
      </View>

      {/* ── Tabs ── */}
      <View style={styles.tabsWrapper}>
        <ScrollView
          ref={tabScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContainer}
        >
          {TAB_IDS.map((tab, index) => (
            <TouchableOpacity
              key={tab}
              onPress={() => handleTabPress(tab, index)}
              style={[
                styles.tab,
                activeTab === tab && {
                  backgroundColor: `${primaryColor}28`,
                  borderColor: primaryColor,
                },
              ]}
              accessibilityRole="tab"
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && { color: primaryColor, fontFamily: 'Montserrat_600SemiBold' },
                ]}
              >
                {tabLabels[tab]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* ── Content ── */}
      <ScrollView
        style={styles.contentScroll}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: insets.bottom + 28 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {renderActiveTab()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.darkNavy,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.darkNavy,
    padding: 32,
  },
  errorText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 24,
    textAlign: 'center',
  },
  errorButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: Colors.gold,
  },
  errorButtonText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 15,
    color: Colors.gold,
  },
  // ── Hero ──
  hero: {
    height: HERO_HEIGHT,
    overflow: 'hidden',
    position: 'relative',
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  heroTopVignette: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    zIndex: 2,
  },
  heroTopBar: {
    position: 'absolute',
    top: 10,
    left: 16,
    zIndex: 30,
    paddingTop: 0,
  },
  heroBackButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.20)',
  },
  heroBackOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.20)',
  },
  heroBackArrow: {
    fontSize: 28,
    color: Colors.white,
    lineHeight: 32,
    marginTop: -2,
    position: 'relative',
    zIndex: 1,
  },
  heroFlatList: {
    flex: 1,
  },
  heroPagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 7,
    paddingBottom: 14,
    zIndex: 20,
  },
  heroDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  heroDotActive: {
    width: 20,
    height: 6,
    borderRadius: 3,
  },
  heroBottomFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 28,
    zIndex: 10,
  },
  // ── Tabs ──
  tabsWrapper: {
    backgroundColor: Colors.darkNavy,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212,175,55,0.15)',
  },
  tabsContainer: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.20)',
    backgroundColor: 'transparent',
  },
  tabText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
    letterSpacing: 0.3,
  },
  // ── Content ──
  contentScroll: {
    flex: 1,
    backgroundColor: Colors.darkNavy,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  tabContent: {
    gap: 14,
  },
  sectionCard: {
    marginBottom: 0,
  },
  sectionTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 18,
    color: Colors.gold,
    marginBottom: 10,
    letterSpacing: 0.3,
  },
  tabSectionTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    color: Colors.gold,
    marginBottom: 2,
    letterSpacing: 0.3,
  },
  bodyText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 23,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  metaItem: {
    width: (width - 80) / 2,
  },
  metaLabel: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 10,
    color: Colors.textDim,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  metaValue: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 14,
    color: Colors.textPrimary,
  },
  conceptsContainer: {
    paddingHorizontal: 4,
  },
  conceptTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  conceptTag: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.28)',
    backgroundColor: 'rgba(212,175,55,0.06)',
    paddingHorizontal: 13,
    paddingVertical: 6,
  },
  conceptTagText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  // Practice
  practiceCard: { marginBottom: 0 },
  practiceNameRow: {
    marginBottom: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  practiceAccent: {
    position: 'absolute',
    top: -4,
    left: -18,
    right: -18,
    height: 40,
  },
  practiceName: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 15,
    color: Colors.textPrimary,
    position: 'relative',
    zIndex: 1,
    letterSpacing: 0.2,
  },
  practiceDesc: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 21,
  },
  // Sacred places
  placesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  placeCard: {
    width: (width - 52) / 2,
    alignItems: 'center',
  },
  placeEmoji: {
    fontSize: 36,
    marginBottom: 8,
    textAlign: 'center',
  },
  placeName: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 13,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 6,
    letterSpacing: 0.2,
  },
  placeLocationBadge: {
    borderRadius: 10,
    backgroundColor: 'rgba(212,175,55,0.12)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginBottom: 8,
  },
  placeLocation: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 10,
    color: Colors.gold,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  placeDesc: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.textDim,
    textAlign: 'center',
    lineHeight: 16,
  },
  // Celebrations
  celebrationRow: {
    flexDirection: 'row',
    gap: 12,
  },
  celebrationTimeline: {
    alignItems: 'center',
    width: 16,
    paddingTop: 20,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: 'rgba(212,175,55,0.25)',
    marginTop: 4,
    marginBottom: -16,
  },
  celebrationCard: { flex: 1 },
  celebrationMonthBadge: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    backgroundColor: 'rgba(212,175,55,0.12)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginBottom: 6,
  },
  celebrationMonth: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 9,
    color: Colors.gold,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  celebrationName: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 15,
    color: Colors.textPrimary,
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  celebrationDesc: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
});
