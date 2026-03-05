import React, { useEffect, useCallback, useRef, useState, memo } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withRepeat,
  withSequence,
  Easing,
  FadeInDown,
} from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useImageGeneration } from '@fastshot/ai';
import { Colors } from '@/constants/colors';
import { translations } from '@/constants/i18n';
import { RELIGION_NAMES_IT, RELIGION_NAMES_EN } from '@/constants/religions';
import { useLanguage } from '@/context/LanguageContext';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import SacredBackground from '@/components/SacredBackground';
import type { ReligionId } from '@/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const H_PAD = 16;
const CONTENT_W = SCREEN_WIDTH - H_PAD * 2;
const BENTO_GAP = 10;
const FACT_CARD_W = SCREEN_WIDTH * 0.78;
const FACT_CARD_H = 200;
const LARGE_W = Math.floor(CONTENT_W * 0.58);
const SMALL_W = CONTENT_W - LARGE_W - BENTO_GAP;
const HALF_W = Math.floor((CONTENT_W - BENTO_GAP) / 2);
const LARGE_H = 200;
const SMALL_H = Math.floor((LARGE_H - BENTO_GAP) / 2);

// ─── Pre-generated AI Images (FLUX Schnell) ─────────────────────────────────
const HOME_IMAGES = {
  quizPortal: require('@/assets/images/home/quiz-portal.webp'),
  comparison: require('@/assets/images/home/comparison.webp'),
  religions: {
    christianity: require('@/assets/images/home/christianity.webp'),
    islam: require('@/assets/images/home/islam.webp'),
    buddhism: require('@/assets/images/home/buddhism.webp'),
    hinduism: require('@/assets/images/home/hinduism.webp'),
    judaism: require('@/assets/images/home/judaism.webp'),
    sikhism: require('@/assets/images/home/sikhism.webp'),
    taoism: require('@/assets/images/home/taoism.webp'),
    shintoism: require('@/assets/images/home/shintoism.webp'),
    zoroastrianism: require('@/assets/images/home/zoroastrianism.webp'),
    animism: require('@/assets/images/home/animism.webp'),
  } as Record<ReligionId, number>,
};

// ─── Personalized AI portal prompts ─────────────────────────────────────────
const PORTAL_PROMPTS: Record<string, string> = {
  christianity: 'Ethereal golden light streaming through sacred gothic cathedral rose window, deep navy cosmic void, divine spiritual energy, cinematic 8k',
  islam: 'Sacred golden crescent moon over celestial mosque dome with intricate arabesque, deep navy cosmic void, divine spiritual energy, cinematic 8k',
  buddhism: 'Golden Buddha emanating divine light in cosmic lotus meditation, deep navy void with sacred geometry, spiritual energy, cinematic 8k',
  hinduism: 'Sacred golden Om symbol floating in cosmic mandala of light, deep navy void, divine Hindu spiritual energy, cinematic 8k',
  judaism: 'Golden Star of David radiating divine light, sacred Hebrew letters floating, deep navy cosmic void, spiritual energy, cinematic 8k',
  sikhism: 'Sacred golden Khanda symbol radiating divine light, deep navy cosmic void, Sikh spiritual energy, cinematic 8k',
  taoism: 'Luminous golden Yin Yang symbol floating in cosmic harmony, deep navy void, Taoist spiritual energy, cinematic 8k',
  shintoism: 'Sacred golden Shinto gateway to divine realm, cherry blossoms in cosmic wind, deep navy void, spiritual energy, cinematic 8k',
  zoroastrianism: 'Eternal golden sacred fire ascending into cosmic Faravahar wings, deep navy void, Zoroastrian spiritual energy, cinematic 8k',
  animism: 'Golden nature spirits swirling around ancient world tree of life, deep navy cosmic void, primal spiritual energy, cinematic 8k',
};

// ─── Fact Data ──────────────────────────────────────────────────────────────
interface FactItem {
  id: string;
  textIT: string;
  textEN: string;
  religionId?: ReligionId;
}

const FACTS: FactItem[] = [
  { id: 'f1', textIT: "L'induismo è la più antica religione ancora praticata, con oltre 4000 anni di storia", textEN: "Hinduism is the world's oldest living religion, with over 4,000 years of history", religionId: 'hinduism' },
  { id: 'f2', textIT: 'Il Buddismo non prevede un Dio creatore ma si concentra sulla liberazione dalla sofferenza', textEN: "Buddhism doesn't have a creator God but focuses on liberation from suffering", religionId: 'buddhism' },
  { id: 'f3', textIT: "L'Islam significa 'sottomissione alla volontà di Dio'", textEN: "Islam means 'submission to the will of God'", religionId: 'islam' },
  { id: 'f4', textIT: 'Il Taoismo insegna che la vera sapienza viene dal non agire (Wu Wei)', textEN: 'Taoism teaches that true wisdom comes from non-action (Wu Wei)', religionId: 'taoism' },
  { id: 'f5', textIT: 'Lo Shintoismo riconosce gli spiriti (kami) in tutti gli elementi naturali', textEN: 'Shintoism recognizes spirits (kami) in all natural elements', religionId: 'shintoism' },
  { id: 'f6', textIT: 'Il Sikhismo fu fondato nel 1469 da Guru Nanak nel Punjab', textEN: 'Sikhism was founded in 1469 by Guru Nanak in Punjab', religionId: 'sikhism' },
  { id: 'f7', textIT: 'Il Zoroastrismo è una delle prime religioni monoteiste della storia', textEN: "Zoroastrianism is one of the world's first monotheistic religions", religionId: 'zoroastrianism' },
  { id: 'f8', textIT: "L'Animismo è la più antica forma di spiritualità umana", textEN: 'Animism is the oldest form of human spirituality', religionId: 'animism' },
];

// ═══════════════════════════════════════════════════════════════════════════════
// Animation Hooks
// ═══════════════════════════════════════════════════════════════════════════════

function useKenBurns() {
  const scale = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.18, { duration: 14000, easing: Easing.inOut(Easing.sin) }),
        withTiming(1.04, { duration: 14000, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      true,
    );
    tx.value = withRepeat(
      withSequence(
        withTiming(10, { duration: 16000, easing: Easing.inOut(Easing.sin) }),
        withTiming(-10, { duration: 16000, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      true,
    );
    ty.value = withRepeat(
      withSequence(
        withTiming(-5, { duration: 12000, easing: Easing.inOut(Easing.sin) }),
        withTiming(5, { duration: 12000, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      true,
    );
  }, [scale, tx, ty]);

  return useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { translateX: tx.value },
      { translateY: ty.value },
    ],
  }));
}

function usePulsingGoldBorder() {
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
  }, [pulse]);

  return useAnimatedStyle(() => ({
    borderColor: `rgba(212,175,55,${0.25 + pulse.value * 0.55})`,
    shadowOpacity: 0.15 + pulse.value * 0.35,
    shadowRadius: 3 + pulse.value * 10,
  }));
}

function useTilePress() {
  const glow = useSharedValue(0);
  const sc = useSharedValue(1);

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: 0.1 + glow.value * 0.6,
    shadowRadius: 4 + glow.value * 16,
  }));

  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sc.value }],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: glow.value * 0.22,
  }));

  const onIn = useCallback(() => {
    glow.value = withTiming(1, { duration: 120 });
    sc.value = withSpring(0.975, { damping: 10, stiffness: 380 });
  }, [glow, sc]);

  const onOut = useCallback(() => {
    glow.value = withTiming(0, { duration: 400 });
    sc.value = withSpring(1, { damping: 14, stiffness: 300 });
  }, [glow, sc]);

  return { glowStyle, scaleStyle, overlayStyle, onIn, onOut };
}

// ═══════════════════════════════════════════════════════════════════════════════
// Quiz Portal
// ═══════════════════════════════════════════════════════════════════════════════

function QuizPortal({
  isIT,
  quizCompleted,
  topMatch,
  personalizedImgUrl,
}: {
  isIT: boolean;
  quizCompleted: boolean;
  topMatch: ReligionId | null;
  personalizedImgUrl: string | null;
}) {
  const kenBurns = useKenBurns();
  const { glowStyle, scaleStyle, overlayStyle, onIn, onOut } = useTilePress();
  const personalizedOpacity = useSharedValue(0);

  useEffect(() => {
    if (personalizedImgUrl) {
      personalizedOpacity.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) });
    }
  }, [personalizedImgUrl, personalizedOpacity]);

  const personalizedStyle = useAnimatedStyle(() => ({
    opacity: personalizedOpacity.value,
  }));

  const topMatchName = topMatch
    ? isIT
      ? RELIGION_NAMES_IT[topMatch]
      : RELIGION_NAMES_EN[topMatch]
    : null;

  return (
    <Animated.View
      entering={FadeInDown.duration(600).delay(100)}
      style={[
        styles.portalOuter,
        scaleStyle,
        glowStyle,
        { shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 0 } },
      ]}
    >
      <TouchableOpacity
        onPress={() => {
          try {
            if (quizCompleted && topMatch) {
              router.push(`/religion/${topMatch}`);
            } else {
              router.push('/quiz');
            }
          } catch {
            // Fallback: use navigate if push fails
            router.navigate('/quiz');
          }
        }}
        onPressIn={onIn}
        onPressOut={onOut}
        activeOpacity={1}
        style={styles.portalTouch}
      >
        {/* Ken Burns animated background */}
        <View style={styles.portalImageWrap}>
          <Animated.View style={[StyleSheet.absoluteFill, kenBurns]}>
            <Image
              source={HOME_IMAGES.quizPortal}
              style={styles.fillImage}
              contentFit="cover"
            />
          </Animated.View>
          {personalizedImgUrl && (
            <Animated.View style={[StyleSheet.absoluteFill, kenBurns, personalizedStyle]}>
              <Image
                source={{ uri: personalizedImgUrl }}
                style={styles.fillImage}
                contentFit="cover"
              />
            </Animated.View>
          )}
        </View>

        {/* Overlay gradient */}
        <LinearGradient
          colors={['rgba(10,25,47,0.15)', 'rgba(10,25,47,0.5)', 'rgba(10,25,47,0.75)']}
          style={StyleSheet.absoluteFill}
        />

        {/* Inner glow on press */}
        <Animated.View
          style={[StyleSheet.absoluteFill, overlayStyle, { backgroundColor: '#D4AF37' }]}
          pointerEvents="none"
        />

        {/* Frosted glass title bar */}
        <View style={styles.portalGlassWrap}>
          <View style={styles.portalGlass}>
            <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
            <View style={[StyleSheet.absoluteFill, styles.portalGlassBg]} />
            <View style={styles.portalGlassInner}>
              {quizCompleted && topMatch ? (
                <>
                  <Text style={styles.portalSub}>
                    {isIT ? 'La tua anima risuona con' : 'Your soul resonates with'}
                  </Text>
                  <Text style={styles.portalTitle}>{topMatchName}</Text>
                </>
              ) : (
                <>
                  <Text style={styles.portalTitle}>
                    {isIT
                      ? 'Scopri le tue affinità spirituali'
                      : 'Discover your spiritual affinities'}
                  </Text>
                  <Text style={styles.portalSub}>
                    {isIT ? 'Inizia il viaggio interiore' : 'Begin your inner journey'}
                  </Text>
                </>
              )}
              <View style={styles.portalBtnRow}>
                <LinearGradient
                  colors={[Colors.gold, Colors.amber]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.portalBtn}
                >
                  <Text style={styles.portalBtnText}>
                    {quizCompleted
                      ? isIT
                        ? 'Esplora'
                        : 'Explore'
                      : isIT
                        ? 'Prendi il Quiz'
                        : 'Take the Quiz'}
                  </Text>
                </LinearGradient>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Fact Card
// ═══════════════════════════════════════════════════════════════════════════════

const FactCard = memo(function FactCard({
  fact,
  isIT,
  bookmarked,
  onBookmark,
}: {
  fact: FactItem;
  isIT: boolean;
  bookmarked: boolean;
  onBookmark: () => void;
}) {
  const pulsingBorder = usePulsingGoldBorder();
  const { overlayStyle, onIn, onOut } = useTilePress();
  const fallbackImg = fact.religionId
    ? HOME_IMAGES.religions[fact.religionId]
    : HOME_IMAGES.quizPortal;

  return (
    <Animated.View
      style={[
        styles.factOuter,
        pulsingBorder,
        { shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 0 } },
      ]}
    >
      <TouchableOpacity
        onPressIn={onIn}
        onPressOut={onOut}
        activeOpacity={1}
        style={styles.factTouch}
      >
        {/* Image background */}
        <Image source={fallbackImg} style={StyleSheet.absoluteFill} contentFit="cover" />

        {/* Dark overlay */}
        <LinearGradient
          colors={[
            'rgba(10,25,47,0.2)',
            'rgba(10,25,47,0.55)',
            'rgba(10,25,47,0.88)',
          ]}
          style={StyleSheet.absoluteFill}
        />

        {/* Inner glow on press */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            overlayStyle,
            { backgroundColor: '#D4AF37' },
          ]}
          pointerEvents="none"
        />

        {/* Content */}
        <View style={styles.factContentWrap}>
          <View style={styles.factTextArea}>
            <Text style={styles.factText} numberOfLines={5}>
              {isIT ? fact.textIT : fact.textEN}
            </Text>
          </View>
          <TouchableOpacity
            onPress={onBookmark}
            style={styles.factBookmark}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={bookmarked ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={bookmarked ? Colors.gold : 'rgba(245,230,184,0.6)'}
            />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

// ═══════════════════════════════════════════════════════════════════════════════
// Religion Tile for Bento Grid
// ═══════════════════════════════════════════════════════════════════════════════

const ReligionTile = memo(function ReligionTile({
  religionId,
  w,
  h,
  isIT,
}: {
  religionId: ReligionId;
  w: number;
  h: number;
  isIT: boolean;
}) {
  const name = isIT ? RELIGION_NAMES_IT[religionId] : RELIGION_NAMES_EN[religionId];
  const { glowStyle, scaleStyle, overlayStyle, onIn, onOut } = useTilePress();

  return (
    <Animated.View
      style={[
        styles.bentoTile,
        { width: w, height: h },
        scaleStyle,
        glowStyle,
        { shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 0 } },
      ]}
    >
      <TouchableOpacity
        onPress={() => router.push(`/religion/${religionId}`)}
        onPressIn={onIn}
        onPressOut={onOut}
        activeOpacity={1}
        style={styles.tileFill}
      >
        {/* Full-bleed image */}
        <Image
          source={HOME_IMAGES.religions[religionId]}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />

        {/* Bottom gradient for name */}
        <LinearGradient
          colors={['transparent', 'rgba(10,25,47,0.65)', 'rgba(10,25,47,0.92)']}
          locations={[0.3, 0.65, 1]}
          style={StyleSheet.absoluteFill}
        />

        {/* Press inner glow */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            overlayStyle,
            { backgroundColor: '#D4AF37' },
          ]}
          pointerEvents="none"
        />

        {/* Frosted glass name label */}
        <View style={styles.bentoNameWrap}>
          <View style={styles.bentoNameGlass}>
            <View style={styles.bentoNameBg} />
            <Text style={styles.bentoNameText} numberOfLines={1}>
              {name}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

// ═══════════════════════════════════════════════════════════════════════════════
// Bento Grid
// ═══════════════════════════════════════════════════════════════════════════════

function BentoGrid({ isIT }: { isIT: boolean }) {
  return (
    <Animated.View
      entering={FadeInDown.duration(600).delay(500)}
      style={styles.bentoContainer}
    >
      {/* Row 1: Large left + 2 stacked right */}
      <View style={styles.bentoRow}>
        <ReligionTile
          religionId="christianity"
          w={LARGE_W}
          h={LARGE_H}
          isIT={isIT}
        />
        <View style={styles.bentoStack}>
          <ReligionTile
            religionId="islam"
            w={SMALL_W}
            h={SMALL_H}
            isIT={isIT}
          />
          <ReligionTile
            religionId="buddhism"
            w={SMALL_W}
            h={SMALL_H}
            isIT={isIT}
          />
        </View>
      </View>

      {/* Row 2: 2 stacked left + Large right */}
      <View style={styles.bentoRow}>
        <View style={styles.bentoStack}>
          <ReligionTile
            religionId="hinduism"
            w={SMALL_W}
            h={SMALL_H}
            isIT={isIT}
          />
          <ReligionTile
            religionId="judaism"
            w={SMALL_W}
            h={SMALL_H}
            isIT={isIT}
          />
        </View>
        <ReligionTile
          religionId="sikhism"
          w={LARGE_W}
          h={LARGE_H}
          isIT={isIT}
        />
      </View>

      {/* Row 3: Two equal tiles */}
      <View style={styles.bentoRow}>
        <ReligionTile
          religionId="taoism"
          w={HALF_W}
          h={150}
          isIT={isIT}
        />
        <ReligionTile
          religionId="shintoism"
          w={HALF_W}
          h={150}
          isIT={isIT}
        />
      </View>

      {/* Row 4: Two equal tiles */}
      <View style={styles.bentoRow}>
        <ReligionTile
          religionId="zoroastrianism"
          w={HALF_W}
          h={150}
          isIT={isIT}
        />
        <ReligionTile
          religionId="animism"
          w={HALF_W}
          h={150}
          isIT={isIT}
        />
      </View>
    </Animated.View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Compare Card
// ═══════════════════════════════════════════════════════════════════════════════

function CompareCard({ isIT }: { isIT: boolean }) {
  const { glowStyle, scaleStyle, overlayStyle, onIn, onOut } = useTilePress();

  return (
    <Animated.View
      entering={FadeInDown.duration(600).delay(650)}
      style={[
        styles.compareOuter,
        scaleStyle,
        glowStyle,
        { shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 0 } },
      ]}
    >
      <TouchableOpacity
        onPress={() => router.push('/comparison')}
        onPressIn={onIn}
        onPressOut={onOut}
        activeOpacity={1}
        style={styles.compareTouch}
      >
        <Image
          source={HOME_IMAGES.comparison}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
        <LinearGradient
          colors={[
            'rgba(10,25,47,0.3)',
            'rgba(10,25,47,0.7)',
            'rgba(10,25,47,0.88)',
          ]}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            overlayStyle,
            { backgroundColor: '#D4AF37' },
          ]}
          pointerEvents="none"
        />

        <View style={styles.compareContent}>
          <View style={styles.compareGlass}>
            <View style={styles.compareGlassBg} />
            <View style={styles.compareGlassInner}>
              <Text style={styles.compareTitle}>
                {isIT ? 'Confronta le Religioni' : 'Compare Religions'}
              </Text>
              <Text style={styles.compareSub}>
                {isIT
                  ? 'Esplora similitudini e differenze'
                  : 'Explore similarities and differences'}
              </Text>
            </View>
          </View>
          <View style={styles.compareArrow}>
            <Ionicons name="chevron-forward" size={22} color={Colors.gold} />
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Main Screen
// ═══════════════════════════════════════════════════════════════════════════════

export default function HomeScreen() {
  const { isIT, language } = useLanguage();
  const { quizCompleted, topMatch, addBookmark, isBookmarked } = useApp();
  const t = translations[language];

  // ── Personalized AI portal image via @fastshot/ai ──
  const [personalizedImg, setPersonalizedImg] = useState<string | null>(null);
  const generateTriggered = useRef(false);
  const generateRef = useRef<
    ((p: { prompt: string; width: number; height: number }) => void) | null
  >(null);

  const { generateImage } = useImageGeneration({
    onSuccess: async (res) => {
      const url = res.images?.[0];
      if (url && topMatch) {
        try {
          await AsyncStorage.setItem(`home_portal_v2_${topMatch}`, url);
        } catch {
          /* ignore */
        }
        setPersonalizedImg(url);
      }
    },
    onError: () => {
      /* fallback to local image */
    },
  });

  generateRef.current = generateImage;

  useEffect(() => {
    generateTriggered.current = false;
    if (!topMatch) return;

    AsyncStorage.getItem(`home_portal_v2_${topMatch}`)
      .then((cached) => {
        if (cached) {
          setPersonalizedImg(cached);
        } else if (!generateTriggered.current && generateRef.current) {
          generateTriggered.current = true;
          const prompt =
            PORTAL_PROMPTS[topMatch] ||
            'Ethereal golden spiritual portal, deep navy blue cosmic atmosphere, divine light, sacred geometry, 8k cinematic';
          generateRef.current({ prompt, width: 1024, height: 768 });
        }
      })
      .catch(() => {
        /* ignore */
      });
  }, [topMatch]);

  const handleFactBookmark = useCallback(
    (fact: FactItem) => {
      const text = isIT ? fact.textIT : fact.textEN;
      if (!isBookmarked(text)) {
        addBookmark({ type: 'fact', text, religionId: fact.religionId });
      }
    },
    [isIT, isBookmarked, addBookmark],
  );

  return (
    <SacredBackground>
      <Header />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Quiz Portal ── */}
        <QuizPortal
          isIT={isIT}
          quizCompleted={quizCompleted}
          topMatch={topMatch}
          personalizedImgUrl={personalizedImg}
        />

        {/* ── Lo Sapevi? ── */}
        <Animated.View entering={FadeInDown.duration(600).delay(250)}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t.home.did_you_know}</Text>
            <Text style={styles.sectionSub}>
              {isIT ? 'Curiosità spirituali' : 'Spiritual curiosities'}
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.factsScroll}
            nestedScrollEnabled
            snapToInterval={FACT_CARD_W + 14}
            decelerationRate="fast"
            snapToAlignment="start"
          >
            {FACTS.map((fact) => {
              const text = isIT ? fact.textIT : fact.textEN;
              return (
                <FactCard
                  key={fact.id}
                  fact={fact}
                  isIT={isIT}
                  bookmarked={isBookmarked(text)}
                  onBookmark={() => handleFactBookmark(fact)}
                />
              );
            })}
          </ScrollView>
        </Animated.View>

        {/* ── Esplora le Religioni ── */}
        <Animated.View entering={FadeInDown.duration(600).delay(400)}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t.home.explore_religions}</Text>
            <Text style={styles.sectionSub}>
              {isIT
                ? 'Portali delle tradizioni spirituali'
                : 'Portals of spiritual traditions'}
            </Text>
          </View>
        </Animated.View>

        <BentoGrid isIT={isIT} />

        {/* ── Confronta ── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t.home.compare}</Text>
        </View>
        <CompareCard isIT={isIT} />

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SacredBackground>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Styles
// ═══════════════════════════════════════════════════════════════════════════════

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },

  /* ── Section Headers ── */
  sectionHeader: {
    paddingHorizontal: H_PAD,
    paddingTop: 24,
    paddingBottom: 12,
  },
  sectionTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 20,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  sectionSub: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.textDim,
  },

  /* ── Quiz Portal ── */
  portalOuter: {
    marginHorizontal: H_PAD,
    marginTop: 12,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 10,
  },
  portalTouch: {
    width: '100%',
    height: 230,
    borderRadius: 20,
    overflow: 'hidden',
  },
  portalImageWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  portalGlassWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  portalGlass: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.3)',
    width: '100%',
  },
  portalGlassBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,25,47,0.45)',
    borderRadius: 14,
  },
  portalGlassInner: {
    padding: 18,
    alignItems: 'center',
    position: 'relative',
    zIndex: 1,
  },
  portalTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 19,
    color: Colors.gold,
    textAlign: 'center',
    lineHeight: 26,
  },
  portalSub: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.lightGold,
    textAlign: 'center',
    marginTop: 4,
    opacity: 0.85,
  },
  portalBtnRow: {
    marginTop: 12,
  },
  portalBtn: {
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 20,
  },
  portalBtnText: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 13,
    color: Colors.darkNavy,
  },

  /* ── Fact Cards ── */
  factsScroll: {
    paddingHorizontal: H_PAD,
    gap: 14,
  },
  factOuter: {
    width: FACT_CARD_W,
    height: FACT_CARD_H,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 8,
    borderWidth: 1,
  },
  factTouch: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  factContentWrap: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  factTextArea: {
    flex: 1,
    marginRight: 8,
  },
  factText: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 14,
    color: Colors.gold,
    lineHeight: 21,
  },
  factBookmark: {
    paddingBottom: 2,
  },

  /* ── Bento Grid ── */
  bentoContainer: {
    paddingHorizontal: H_PAD,
    gap: BENTO_GAP,
  },
  bentoRow: {
    flexDirection: 'row',
    gap: BENTO_GAP,
  },
  bentoStack: {
    gap: BENTO_GAP,
  },
  bentoTile: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 8,
  },
  tileFill: {
    flex: 1,
  },
  bentoNameWrap: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
  },
  bentoNameGlass: {
    borderRadius: 10,
    overflow: 'hidden',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.2)',
  },
  bentoNameBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,25,47,0.6)',
    borderRadius: 10,
  },
  bentoNameText: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 12,
    color: Colors.lightGold,
    textAlign: 'center',
    position: 'relative',
    zIndex: 1,
  },

  /* ── Compare Card ── */
  compareOuter: {
    marginHorizontal: H_PAD,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 8,
  },
  compareTouch: {
    width: '100%',
    height: 120,
    borderRadius: 16,
    overflow: 'hidden',
  },
  compareContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  compareGlass: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.25)',
  },
  compareGlassBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,25,47,0.55)',
    borderRadius: 12,
  },
  compareGlassInner: {
    padding: 14,
    position: 'relative',
    zIndex: 1,
  },
  compareTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 16,
    color: Colors.gold,
  },
  compareSub: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.lightGold,
    opacity: 0.8,
    marginTop: 3,
  },
  compareArrow: {
    marginLeft: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(212,175,55,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  fillImage: {
    width: '100%',
    height: '100%',
  },

  bottomSpacer: {
    height: 24,
  },
});
