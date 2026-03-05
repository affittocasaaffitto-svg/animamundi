import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
  FlatList,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  Easing,
  interpolate,
  FadeInDown,
} from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useImageGeneration, useTextGeneration } from '@fastshot/ai';
import { Colors, RELIGION_COLORS } from '@/constants/colors';
import { translations } from '@/constants/i18n';
import { useLanguage } from '@/context/LanguageContext';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import SacredBackground from '@/components/SacredBackground';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const HERO_HEIGHT = SCREEN_HEIGHT * 0.48;
const WISDOM_CARD_WIDTH = 150;
const WISDOM_CARD_HEIGHT = 200;
const PAST_CARD_HEIGHT = 220;

// ─── Cache Keys ────────────────────────────────────────────────────────
const HERO_IMAGE_CACHE = 'anima_daily_hero_v2_';
const REFLECTION_BG_CACHE = 'anima_daily_refbg_v2_';
const WISDOM_IMAGE_CACHE = 'anima_daily_wisdom_v2_';
const PAST_REFLECTIONS_KEY = 'anima_past_reflections_v2';

// ─── Types ─────────────────────────────────────────────────────────────
interface DailyQuestion {
  textIT: string;
  textEN: string;
  heroPrompt: string;
}

interface Perspective {
  emoji: string;
  religionKey: string;
  religionColorKey: string;
  textIT: string;
  textEN: string;
  wisdomPrompt: string;
}

interface PastReflection {
  date: string;
  questionIT: string;
  questionEN: string;
  reflection: string;
  questionIndex: number;
}

// ─── Data ──────────────────────────────────────────────────────────────
const DAILY_QUESTIONS: DailyQuestion[] = [
  {
    textIT: 'Cosa significa trovare la pace interiore?',
    textEN: 'What does finding inner peace mean to you?',
    heroPrompt: 'A golden eclipse emerging from deep navy clouds, rays of sacred golden light piercing through ethereal mist, divine atmosphere, ultra realistic photography, 8k, cinematic lighting, deep navy blue #0A192F background with gold #D4AF37 accents',
  },
  {
    textIT: 'Come vivi il concetto di perdono?',
    textEN: 'How do you experience the concept of forgiveness?',
    heroPrompt: 'An ancient sacred temple at dawn with golden light streaming through ornate windows, ethereal fog, photorealistic, deep navy atmosphere with golden sunbeams, 8k cinematic, spiritual forgiveness theme',
  },
  {
    textIT: "Cosa è il sacro nella vita quotidiana?",
    textEN: 'What is sacred in everyday life?',
    heroPrompt: 'A mystical enchanted forest with golden light filtering through ancient trees, sacred ground covered in luminous golden particles, deep navy twilight sky, photorealistic 8k, ethereal atmosphere',
  },
  {
    textIT: 'Come affronti la paura della morte?',
    textEN: 'How do you face the fear of death?',
    heroPrompt: 'A vast cosmic gateway between golden nebulae, stars forming sacred geometry patterns, deep navy void with brilliant golden constellations, photorealistic 8k space photography, transcendence theme',
  },
  {
    textIT: 'Cosa ti insegna la sofferenza?',
    textEN: 'What does suffering teach you?',
    heroPrompt: 'A single golden lotus flower blooming from dark navy waters under moonlight, sacred golden petals glowing with inner light, photorealistic macro photography 8k, transformation through suffering theme',
  },
  {
    textIT: "Come si manifesta l'amore universale?",
    textEN: 'How does universal love manifest?',
    heroPrompt: 'Thousands of golden lanterns floating into a deep navy night sky over a sacred river, reflections creating paths of light on water, photorealistic 8k photography, universal love and connection theme',
  },
  {
    textIT: 'Qual è la tua fonte di forza interiore?',
    textEN: 'What is your source of inner strength?',
    heroPrompt: 'A majestic golden mountain peak emerging above clouds at sunrise, sacred light emanating from the summit, deep navy sky transitioning to golden horizon, photorealistic 8k landscape, inner strength theme',
  },
];

const PERSPECTIVES_BY_QUESTION: Perspective[][] = [
  [
    { emoji: '✝️', religionKey: 'Christianity', religionColorKey: 'christianity', textIT: "La pace interiore è dono di Dio che supera ogni comprensione (Filippesi 4:7). Non si trova attraverso il mondo esterno, ma nella preghiera e nell'abbandono alla volontà divina.", textEN: "Inner peace is God's gift that surpasses all understanding (Philippians 4:7). It is not found through the external world, but in prayer and surrender to the divine will.", wisdomPrompt: 'Sacred golden chalice with divine light radiating outward, navy background, photorealistic miniature' },
    { emoji: '☸️', religionKey: 'Buddhism', religionColorKey: 'buddhism', textIT: "La pace viene da dentro. Non cercarla all'esterno — Buddha. La pace si raggiunge attraverso la meditazione, il distacco e la comprensione della natura impermanente di tutte le cose.", textEN: "Peace comes from within. Do not seek it without — Buddha. Peace is achieved through meditation, detachment, and understanding the impermanent nature of all things.", wisdomPrompt: 'Golden Buddha statue in serene meditation surrounded by sacred flame, navy atmosphere, photorealistic miniature' },
    { emoji: '☯️', religionKey: 'Taoism', religionColorKey: 'taoism', textIT: "Quando sei in armonia con il Tao, la pace è la tua natura naturale. La pace emerge quando smetti di resistere al flusso naturale della vita.", textEN: "When in harmony with the Tao, peace is your natural state. Peace emerges when you stop resisting the natural flow of life.", wisdomPrompt: 'Golden yin-yang symbol floating on dark sacred water with golden ripples, navy background, photorealistic miniature' },
    { emoji: '🕉️', religionKey: 'Hinduism', religionColorKey: 'hinduism', textIT: "La pace è Shanti — lo stato di equilibrio dell'Atman con Brahman. Attraverso la meditazione e la pratica dello yoga, l'anima individuale si ricongiunge all'anima universale.", textEN: "Peace is Shanti — the state of balance of Atman with Brahman. Through meditation and yoga practice, the individual soul reunites with the universal soul.", wisdomPrompt: 'Golden Om symbol radiating sacred light against deep navy cosmos, photorealistic miniature' },
  ],
  [
    { emoji: '✝️', religionKey: 'Christianity', religionColorKey: 'christianity', textIT: "Il perdono è al cuore del messaggio cristiano. Come Dio ci ha perdonato attraverso Cristo, siamo chiamati a perdonare gli altri.", textEN: "Forgiveness is at the heart of the Christian message. As God forgave us through Christ, we are called to forgive others.", wisdomPrompt: 'Sacred golden cross with light beams piercing through darkness, navy background, photorealistic miniature' },
    { emoji: '☪️', religionKey: 'Islam', religionColorKey: 'islam', textIT: "Allah è il Più Misericordioso, il Più Clemente. L'Islam insegna che il perdono è una virtù divina.", textEN: "Allah is the Most Merciful, the Most Compassionate. Islam teaches that forgiveness is a divine virtue.", wisdomPrompt: 'Golden crescent moon and star shining over a sacred mosque silhouette, navy night, photorealistic miniature' },
    { emoji: '☸️', religionKey: 'Buddhism', religionColorKey: 'buddhism', textIT: "Il rancore è come tenere in mano una brace ardente — sei tu a bruciarti. Il perdono dissolve il karma negativo.", textEN: "Holding onto anger is like holding a burning coal — you are the one who gets burned. Forgiveness dissolves negative karma.", wisdomPrompt: 'Golden dharma wheel spinning with sacred fire trails, navy atmosphere, photorealistic miniature' },
    { emoji: '🪯', religionKey: 'Sikhism', religionColorKey: 'sikhism', textIT: "Nel Sikhismo, il perdono è una qualità del Waheguru. I Sikh sono incoraggiati a praticare il perdono come forma di elevazione spirituale.", textEN: "In Sikhism, forgiveness is a quality of Waheguru. Sikhs are encouraged to practice forgiveness as spiritual elevation.", wisdomPrompt: 'Golden Khanda symbol glowing with divine radiance, sacred navy background, photorealistic miniature' },
  ],
  [
    { emoji: '⛩️', religionKey: 'Shintoism', religionColorKey: 'shintoism', textIT: "Lo Shinto vede il sacro (kami) in ogni aspetto della natura e della vita quotidiana.", textEN: "Shinto sees the sacred (kami) in every aspect of nature and daily life.", wisdomPrompt: 'Golden torii gate at sunset reflecting in sacred water, navy twilight, photorealistic miniature' },
    { emoji: '🌿', religionKey: 'Animism', religionColorKey: 'animism', textIT: "Per l'Animismo, ogni elemento della vita quotidiana è abitato da spiriti. La vita stessa è sacra.", textEN: "For Animism, every element of daily life is inhabited by spirits. Life itself is sacred.", wisdomPrompt: 'Sacred golden tree of life with glowing roots and branches, navy background, photorealistic miniature' },
    { emoji: '☸️', religionKey: 'Buddhism', religionColorKey: 'buddhism', textIT: "La pratica buddhista trasforma il quotidiano in sacro attraverso la consapevolezza.", textEN: "Buddhist practice transforms the everyday into the sacred through mindfulness.", wisdomPrompt: 'Golden sacred flame of enlightenment hovering in darkness, navy atmosphere, photorealistic miniature' },
    { emoji: '🔥', religionKey: 'Zoroastrianism', religionColorKey: 'zoroastrianism', textIT: "Per lo Zoroastrismo, ogni azione buona sostiene Ahura Mazda nella lotta contro l'oscurità.", textEN: "For Zoroastrianism, every good action supports Ahura Mazda in the struggle against darkness.", wisdomPrompt: 'Eternal golden sacred fire burning in an ancient vessel, navy darkness, photorealistic miniature' },
  ],
  [
    { emoji: '✝️', religionKey: 'Christianity', religionColorKey: 'christianity', textIT: "Per il Cristianesimo, la morte non è la fine ma il passaggio verso la vita eterna.", textEN: "For Christianity, death is not the end but the passage to eternal life.", wisdomPrompt: 'Golden resurrection light breaking through ancient stone tomb, navy shadows, photorealistic miniature' },
    { emoji: '🕉️', religionKey: 'Hinduism', religionColorKey: 'hinduism', textIT: "L'Induismo insegna che l'Atman è eterno e non muore mai. La morte è transizione nel Samsara.", textEN: "Hinduism teaches that the Atman is eternal and never dies. Death is transition in Samsara.", wisdomPrompt: 'Golden lotus floating on sacred river at twilight, cycle of life, navy atmosphere, photorealistic miniature' },
    { emoji: '☸️', religionKey: 'Buddhism', religionColorKey: 'buddhism', textIT: "Il Buddhismo insegna che la paura della morte nasce dall'attaccamento all'ego.", textEN: "Buddhism teaches that the fear of death arises from attachment to the ego.", wisdomPrompt: 'Golden mandala dissolving into sacred particles of light, navy void, photorealistic miniature' },
    { emoji: '☯️', religionKey: 'Taoism', religionColorKey: 'taoism', textIT: "Il Taoismo insegna che la morte è naturale come le stagioni.", textEN: "Taoism teaches that death is as natural as the seasons.", wisdomPrompt: 'Golden autumn leaves transforming into light on sacred wind, navy sky, photorealistic miniature' },
  ],
  [
    { emoji: '✝️', religionKey: 'Christianity', religionColorKey: 'christianity', textIT: "Nel Cristianesimo, la sofferenza può essere redemptiva quando unita alla sofferenza di Cristo.", textEN: "In Christianity, suffering can be redemptive when united with Christ's suffering.", wisdomPrompt: 'Golden crown of thorns radiating sacred light, navy background, photorealistic miniature' },
    { emoji: '☸️', religionKey: 'Buddhism', religionColorKey: 'buddhism', textIT: "Il Buddhismo pone la sofferenza (dukkha) al centro del suo insegnamento.", textEN: "Buddhism places suffering (dukkha) at the center of its teaching.", wisdomPrompt: 'Golden drop of sacred water falling into still navy ocean, creating ripples of light, photorealistic miniature' },
    { emoji: '🕉️', religionKey: 'Hinduism', religionColorKey: 'hinduism', textIT: "L'Induismo vede la sofferenza come il risultato del karma.", textEN: "Hinduism sees suffering as the result of karma.", wisdomPrompt: 'Sacred golden fire of purification with divine sparks, navy atmosphere, photorealistic miniature' },
    { emoji: '🪯', religionKey: 'Sikhism', religionColorKey: 'sikhism', textIT: "Nel Sikhismo, la sofferenza è la volontà di Waheguru. Accettarla con gratitudine è la via.", textEN: "In Sikhism, suffering is the will of Waheguru. Accepting it with gratitude is the path.", wisdomPrompt: 'Golden sword of truth cutting through sacred darkness, navy background, photorealistic miniature' },
  ],
  [
    { emoji: '✝️', religionKey: 'Christianity', religionColorKey: 'christianity', textIT: "Il Christianesimo proclama che 'Dio è amore' (1 Giovanni 4:8).", textEN: "Christianity proclaims that 'God is love' (1 John 4:8).", wisdomPrompt: 'Sacred golden heart radiating divine light rays, navy cosmos, photorealistic miniature' },
    { emoji: '☸️', religionKey: 'Buddhism', religionColorKey: 'buddhism', textIT: "Il Buddhismo coltiva la Metta (benevolenza amorevole) come pratica centrale.", textEN: "Buddhism cultivates Metta (loving-kindness) as a central practice.", wisdomPrompt: 'Thousand golden lotus flowers opening simultaneously, sacred navy water, photorealistic miniature' },
    { emoji: '🕉️', religionKey: 'Hinduism', religionColorKey: 'hinduism', textIT: "L'Induismo riconosce il Divino in ogni essere vivente.", textEN: "Hinduism recognizes the Divine in every living being.", wisdomPrompt: 'Golden divine hands in namaste surrounded by sacred light particles, navy background, photorealistic miniature' },
    { emoji: '🪯', religionKey: 'Sikhism', religionColorKey: 'sikhism', textIT: "Il Sikhismo pratica Seva (servizio disinteressato) come espressione dell'amore universale.", textEN: "Sikhism practices Seva (selfless service) as an expression of universal love.", wisdomPrompt: 'Golden langar bowl overflowing with sacred golden light, navy atmosphere, photorealistic miniature' },
  ],
  [
    { emoji: '✝️', religionKey: 'Christianity', religionColorKey: 'christianity', textIT: "'Posso fare tutto in Colui che mi fortifica' (Filippesi 4:13).", textEN: "'I can do all things through Christ who strengthens me' (Philippians 4:13).", wisdomPrompt: 'Sacred golden light beam breaking through storm clouds, navy sky, photorealistic miniature' },
    { emoji: '☸️', religionKey: 'Buddhism', religionColorKey: 'buddhism', textIT: "La forza interiore buddhista nasce dalla pratica della meditazione.", textEN: "Buddhist inner strength arises from meditation practice.", wisdomPrompt: 'Golden vajra diamond thunderbolt surrounded by sacred energy, navy background, photorealistic miniature' },
    { emoji: '☯️', religionKey: 'Taoism', religionColorKey: 'taoism', textIT: "Il Taoismo insegna che la vera forza non è rigidità ma flessibilità — come l'acqua.", textEN: "Taoism teaches that true strength is not rigidity but flexibility — like water.", wisdomPrompt: 'Golden sacred waterfall flowing over ancient rocks, navy twilight, photorealistic miniature' },
    { emoji: '🕉️', religionKey: 'Hinduism', religionColorKey: 'hinduism', textIT: "L'Induismo insegna che la forza interiore (Shakti) è già dentro ognuno di noi.", textEN: "Hinduism teaches that inner strength (Shakti) is already within each of us.", wisdomPrompt: 'Golden Shakti energy spiral rising from sacred lotus, navy cosmos, photorealistic miniature' },
  ],
];

// ─── Hero Image with Breathing Animation ───────────────────────────────
function HeroPortal({
  heroImageUrl,
  isLoadingHero,
  questionText,
  badgeText,
  meditateText,
}: {
  heroImageUrl: string | null;
  isLoadingHero: boolean;
  questionText: string;
  badgeText: string;
  meditateText: string;
}) {
  const breathScale = useSharedValue(1);
  const shimmerPos = useSharedValue(0);

  useEffect(() => {
    breathScale.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: 4000, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    shimmerPos.value = withRepeat(
      withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
  }, [breathScale, shimmerPos]);

  const breathStyle = useAnimatedStyle(() => ({
    transform: [{ scale: breathScale.value }],
  }));

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shimmerPos.value, [0, 0.5, 1], [0.3, 0.8, 0.3]),
  }));

  return (
    <View style={heroStyles.container}>
      {/* Background image with breathing */}
      {heroImageUrl ? (
        <Animated.View style={[StyleSheet.absoluteFill, breathStyle]}>
          <Image
            source={{ uri: heroImageUrl }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={800}
          />
        </Animated.View>
      ) : (
        <View style={StyleSheet.absoluteFill}>
          <LinearGradient
            colors={['#050E1F', '#0A192F', '#0d2040', '#0A192F']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          {isLoadingHero && (
            <View style={heroStyles.loadingContainer}>
              <ActivityIndicator size="small" color={Colors.gold} />
              <Text style={heroStyles.loadingText}>✦ Manifesting vision... ✦</Text>
            </View>
          )}
        </View>
      )}

      {/* Gradient overlays */}
      <LinearGradient
        colors={['rgba(5,14,31,0.6)', 'transparent']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.4 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <LinearGradient
        colors={['transparent', 'rgba(5,14,31,0.7)', 'rgba(5,14,31,0.98)']}
        start={{ x: 0.5, y: 0.4 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {/* Top gold shimmer line */}
      <Animated.View style={[heroStyles.topShimmer, shimmerStyle]}>
        <LinearGradient
          colors={['transparent', Colors.gold, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Frosted glass question panel */}
      <View style={heroStyles.questionPanel}>
        <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,25,47,0.5)' }]} />

        {/* Double gold border */}
        <View style={heroStyles.outerBorder} />
        <View style={heroStyles.innerBorder} />

        <View style={heroStyles.questionContent}>
          <View style={heroStyles.badge}>
            <Text style={heroStyles.badgeText}>{badgeText}</Text>
          </View>
          <Text style={heroStyles.questionText}>{questionText}</Text>
          <View style={heroStyles.divider}>
            <LinearGradient
              colors={['transparent', Colors.gold, 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          </View>
          <Text style={heroStyles.meditateText}>{meditateText}</Text>
        </View>
      </View>
    </View>
  );
}

// ─── Wisdom Miniature Card ─────────────────────────────────────────────
function WisdomMiniCard({
  perspective,
  index,
  isIT,
  onPress,
}: {
  perspective: Perspective;
  index: number;
  isIT: boolean;
  onPress: (p: Perspective) => void;
}) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const cardScale = useSharedValue(1);
  const glowOpacity = useSharedValue(0);
  const hasGenerated = useRef(false);

  const religionColor =
    RELIGION_COLORS[perspective.religionColorKey as keyof typeof RELIGION_COLORS] || Colors.gold;

  const { generateImage } = useImageGeneration({
    onSuccess: async (response) => {
      const url = response.images?.[0];
      if (url) {
        const cacheKey = `${WISDOM_IMAGE_CACHE}${perspective.religionColorKey}_${index}`;
        try { await AsyncStorage.setItem(cacheKey, url); } catch { /* ignore */ }
        setImageUrl(url);
      }
    },
    onError: () => { /* silently fail, gradient fallback is shown */ },
  });

  useEffect(() => {
    const cacheKey = `${WISDOM_IMAGE_CACHE}${perspective.religionColorKey}_${index}`;
    AsyncStorage.getItem(cacheKey).then((cached) => {
      if (cached) {
        setImageUrl(cached);
      } else if (!hasGenerated.current) {
        hasGenerated.current = true;
        generateImage({ prompt: perspective.wisdomPrompt, width: 512, height: 512 });
      }
    }).catch(() => {
      if (!hasGenerated.current) {
        hasGenerated.current = true;
        generateImage({ prompt: perspective.wisdomPrompt, width: 512, height: 512 });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perspective.religionColorKey, index]);

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    cardScale.value = withSpring(1.08, { damping: 12, stiffness: 200 });
    glowOpacity.value = withTiming(1, { duration: 300 });
  };

  const handlePressOut = () => {
    cardScale.value = withSpring(1, { damping: 12, stiffness: 200 });
    glowOpacity.value = withTiming(0, { duration: 400 });
  };

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={() => onPress(perspective)}
    >
      <Animated.View style={[wisdomStyles.card, animatedCardStyle]}>
        {/* Background image or gradient */}
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={600}
          />
        ) : (
          <LinearGradient
            colors={[Colors.darkNavy, religionColor + '40', Colors.darkNavy]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        )}

        {/* Dark overlay for text readability */}
        <LinearGradient
          colors={['rgba(5,14,31,0.2)', 'rgba(5,14,31,0.85)']}
          start={{ x: 0.5, y: 0.2 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Inner Glow Effect */}
        <Animated.View style={[wisdomStyles.innerGlow, glowStyle]}>
          <LinearGradient
            colors={[religionColor + '50', 'transparent', religionColor + '30']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        {/* Gold border */}
        <View style={[wisdomStyles.borderFrame, { borderColor: religionColor + '60' }]} />

        {/* Content */}
        <View style={wisdomStyles.content}>
          <Text style={wisdomStyles.emoji}>{perspective.emoji}</Text>
          <Text style={[wisdomStyles.religionName, { color: religionColor }]}>
            {perspective.religionKey}
          </Text>
          <Text style={wisdomStyles.snippet} numberOfLines={3}>
            {isIT ? perspective.textIT : perspective.textEN}
          </Text>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
}

// ─── Fade-In Paragraph ─────────────────────────────────────────────────
function FadeInParagraph({ text, delay }: { text: string; delay: number }) {
  return (
    <Animated.Text
      entering={FadeInDown.delay(delay).duration(600).easing(Easing.out(Easing.cubic))}
      style={reflectionStyles.paragraph}
    >
      {text}
    </Animated.Text>
  );
}

// ─── Past Reflection Cover ─────────────────────────────────────────────
function PastReflectionCover({
  reflection,
  index,
  scrollY,
  isIT,
}: {
  reflection: PastReflection;
  index: number;
  scrollY: number;
  isIT: boolean;
}) {
  const displayDate = useMemo(() => {
    const d = new Date(reflection.date);
    const months = isIT
      ? ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic']
      : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d.getDate()} ${months[d.getMonth()]}`;
  }, [reflection.date, isIT]);

  // Parallax offset based on index
  const parallaxOffset = (index * 0.03) * scrollY * -1;

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 150).duration(500)}
      style={[
        pastStyles.cover,
        { transform: [{ translateY: parallaxOffset }] },
      ]}
    >
      <LinearGradient
        colors={['#0d1f3c', '#0A192F', '#071425']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Double gold frame */}
      <View style={pastStyles.outerFrame} />
      <View style={pastStyles.innerFrame} />

      {/* Gold date badge */}
      <View style={pastStyles.dateBadge}>
        <Text style={pastStyles.dateText}>{displayDate}</Text>
      </View>

      {/* Content */}
      <View style={pastStyles.coverContent}>
        <Text style={pastStyles.coverQuestion} numberOfLines={2}>
          {isIT ? reflection.questionIT : reflection.questionEN}
        </Text>
        <View style={pastStyles.coverDivider} />
        <Text style={pastStyles.coverReflection} numberOfLines={4}>
          {reflection.reflection}
        </Text>
      </View>

      {/* Bottom gradient */}
      <LinearGradient
        colors={['transparent', 'rgba(5,14,31,0.9)']}
        start={{ x: 0.5, y: 0.6 }}
        end={{ x: 0.5, y: 1 }}
        style={pastStyles.coverGradient}
        pointerEvents="none"
      />

      {/* Magazine page edge effect */}
      <View style={pastStyles.pageEdge} />
    </Animated.View>
  );
}

// ─── Main Screen ───────────────────────────────────────────────────────
export default function DailyScreen() {
  const { isIT, language } = useLanguage();
  const { addBookmark, isBookmarked, topMatch } = useApp();
  const t = translations[language];

  const [heroImageUrl, setHeroImageUrl] = useState<string | null>(null);
  const [reflectionBgUrl, setReflectionBgUrl] = useState<string | null>(null);
  const [aiReflection, setAiReflection] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [pastReflections, setPastReflections] = useState<PastReflection[]>([]);
  const [expandedWisdom, setExpandedWisdom] = useState<Perspective | null>(null);
  const [scrollY, setScrollY] = useState(0);

  const heroGenRef = useRef(false);
  const reflBgGenRef = useRef(false);

  const questionIndex = useMemo(() => new Date().getDate() % 7, []);
  const currentQuestion = DAILY_QUESTIONS[questionIndex];
  const currentPerspectives = PERSPECTIVES_BY_QUESTION[questionIndex] ?? PERSPECTIVES_BY_QUESTION[0];

  // Border glow animation
  const borderGlow = useSharedValue(0.3);
  useEffect(() => {
    borderGlow.value = withRepeat(
      withSequence(
        withTiming(0.9, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.3, { duration: 2000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, [borderGlow]);

  const borderGlowStyle = useAnimatedStyle(() => ({
    opacity: borderGlow.value,
  }));

  // ── AI Hooks ──
  const { generateImage: generateHeroImage, isLoading: isLoadingHero } = useImageGeneration({
    onSuccess: async (response) => {
      const url = response.images?.[0];
      if (url) {
        const todayKey = `${HERO_IMAGE_CACHE}${new Date().toISOString().split('T')[0]}`;
        try { await AsyncStorage.setItem(todayKey, url); } catch { /* ignore */ }
        setHeroImageUrl(url);
      }
    },
    onError: () => { /* Hero will show gradient fallback */ },
  });

  const { generateImage: generateReflectionBg } = useImageGeneration({
    onSuccess: async (response) => {
      const url = response.images?.[0];
      if (url) {
        const bgKey = `${REFLECTION_BG_CACHE}${topMatch || 'universal'}_${questionIndex}`;
        try { await AsyncStorage.setItem(bgKey, url); } catch { /* ignore */ }
        setReflectionBgUrl(url);
      }
    },
    onError: () => { /* Gradient fallback */ },
  });

  const { generateText, isLoading: aiLoading } = useTextGeneration({
    onError: () => {
      setAiError(isIT ? 'Impossibile generare la riflessione. Riprova.' : 'Could not generate reflection. Please try again.');
    },
  });

  // ── Load cached hero image or generate ──
  useEffect(() => {
    const todayKey = `${HERO_IMAGE_CACHE}${new Date().toISOString().split('T')[0]}`;
    AsyncStorage.getItem(todayKey).then((cached) => {
      if (cached) {
        setHeroImageUrl(cached);
      } else if (!heroGenRef.current) {
        heroGenRef.current = true;
        generateHeroImage({ prompt: currentQuestion.heroPrompt, width: 1024, height: 1024 });
      }
    }).catch(() => {
      if (!heroGenRef.current) {
        heroGenRef.current = true;
        generateHeroImage({ prompt: currentQuestion.heroPrompt, width: 1024, height: 1024 });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionIndex]);

  // ── Load reflection background ──
  useEffect(() => {
    const bgKey = `${REFLECTION_BG_CACHE}${topMatch || 'universal'}_${questionIndex}`;
    AsyncStorage.getItem(bgKey).then((cached) => {
      if (cached) {
        setReflectionBgUrl(cached);
      } else if (!reflBgGenRef.current) {
        reflBgGenRef.current = true;
        const religionSymbol = topMatch || 'universal spirituality';
        generateReflectionBg({
          prompt: `Sacred personalized spiritual background for ${religionSymbol} tradition, ethereal golden light patterns, deep navy #0A192F atmosphere with gold #D4AF37 sacred symbols, abstract divine energy, photorealistic 8k`,
          width: 1024,
          height: 640,
        });
      }
    }).catch(() => {
      if (!reflBgGenRef.current) {
        reflBgGenRef.current = true;
        generateReflectionBg({
          prompt: `Sacred universal spiritual background, ethereal golden light patterns, deep navy atmosphere with gold sacred geometry, abstract divine energy, photorealistic 8k`,
          width: 1024,
          height: 640,
        });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topMatch, questionIndex]);

  // ── Load past reflections ──
  useEffect(() => {
    AsyncStorage.getItem(PAST_REFLECTIONS_KEY).then((data) => {
      if (data) {
        const parsed: PastReflection[] = JSON.parse(data);
        setPastReflections(parsed.slice(0, 10)); // Keep last 10
      }
    }).catch(() => {});
  }, []);

  // ── Generate AI Reflection ──
  const handleAskAI = async () => {
    setAiError(null);
    setAiReflection(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const prompt = `As a spiritual guide for AnimaMundi app, provide a 4-5 sentence poetic reflection on the question: "${currentQuestion.textEN}". Split into 2-3 short paragraphs. Be deeply poetic, mystical, and insightful. Reference universal wisdom traditions. Respond in ${isIT ? 'Italian' : 'English'}.`;
    const result = await generateText(prompt);
    if (result) {
      setAiReflection(result);
      // Save to past reflections
      const newReflection: PastReflection = {
        date: new Date().toISOString(),
        questionIT: currentQuestion.textIT,
        questionEN: currentQuestion.textEN,
        reflection: result,
        questionIndex,
      };
      const updated = [newReflection, ...pastReflections].slice(0, 10);
      setPastReflections(updated);
      AsyncStorage.setItem(PAST_REFLECTIONS_KEY, JSON.stringify(updated)).catch(() => {});
    }
  };

  const handleBookmarkAI = () => {
    if (aiReflection && !isBookmarked(aiReflection)) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      addBookmark({ type: 'quote', text: aiReflection });
    }
  };

  const handleWisdomPress = (p: Perspective) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedWisdom(expandedWisdom?.religionKey === p.religionKey ? null : p);
  };

  const handleScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setScrollY(e.nativeEvent.contentOffset.y);
  }, []);

  // Split reflection into paragraphs for fade-in effect
  const reflectionParagraphs = useMemo(() => {
    if (!aiReflection) return [];
    return aiReflection.split('\n').filter((p) => p.trim().length > 0);
  }, [aiReflection]);

  return (
    <SacredBackground>
      <Header />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* ═══ 1. HERO PORTAL ═══ */}
        <HeroPortal
          heroImageUrl={heroImageUrl}
          isLoadingHero={isLoadingHero}
          questionText={isIT ? currentQuestion.textIT : currentQuestion.textEN}
          badgeText={t.daily.question_of_day}
          meditateText={t.daily.meditate_prompt}
        />

        {/* ═══ 2. PERSONAL REFLECTION CARD ═══ */}
        <View style={reflectionStyles.section}>
          <View style={reflectionStyles.sectionHeader}>
            <Text style={reflectionStyles.sectionTitle}>{t.daily.ai_reflection}</Text>
          </View>

          <View style={reflectionStyles.cardWrapper}>
            {/* Animated double gold border */}
            <Animated.View style={[reflectionStyles.outerGoldBorder, borderGlowStyle]} />
            <View style={reflectionStyles.innerGoldBorder} />

            <View style={reflectionStyles.card}>
              {/* Background image or gradient */}
              {reflectionBgUrl ? (
                <Image
                  source={{ uri: reflectionBgUrl }}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                  transition={800}
                />
              ) : (
                <LinearGradient
                  colors={['#0A192F', '#0d2040', '#071425']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
              )}
              <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(5,14,31,0.6)' }]} />

              <View style={reflectionStyles.cardContent}>
                {!aiReflection && !aiLoading && !aiError && (
                  <>
                    <Text style={reflectionStyles.promptText}>{t.daily.reflection_prompt}</Text>
                    <TouchableOpacity
                      onPress={handleAskAI}
                      style={reflectionStyles.askButton}
                      activeOpacity={0.85}
                    >
                      <LinearGradient
                        colors={[Colors.gold, Colors.amber, Colors.terracotta]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={reflectionStyles.askButtonGradient}
                      >
                        <Text style={reflectionStyles.askButtonText}>{t.daily.ask_ai}</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </>
                )}

                {aiLoading && (
                  <View style={reflectionStyles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.gold} />
                    <Text style={reflectionStyles.loadingText}>{t.daily.generating}</Text>
                  </View>
                )}

                {aiError && (
                  <View style={reflectionStyles.errorContainer}>
                    <Text style={reflectionStyles.errorText}>{aiError}</Text>
                    <TouchableOpacity onPress={handleAskAI} style={reflectionStyles.retryButton}>
                      <Text style={reflectionStyles.retryText}>{isIT ? 'Riprova' : 'Try again'}</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {aiReflection && !aiLoading && (
                  <View>
                    <View style={reflectionStyles.resultHeader}>
                      <View style={reflectionStyles.aiBadge}>
                        <Text style={reflectionStyles.aiBadgeText}>AI</Text>
                      </View>
                      <TouchableOpacity
                        onPress={handleBookmarkAI}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <View style={reflectionStyles.bookmarkCircle}>
                          <Text style={{ color: isBookmarked(aiReflection) ? Colors.gold : Colors.textDim, fontSize: 16 }}>
                            {isBookmarked(aiReflection) ? '★' : '☆'}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    </View>
                    {reflectionParagraphs.map((para, i) => (
                      <FadeInParagraph key={i} text={para} delay={i * 400} />
                    ))}
                    <TouchableOpacity
                      onPress={handleAskAI}
                      style={reflectionStyles.regenerateBtn}
                    >
                      <Text style={reflectionStyles.regenerateText}>
                        {isIT ? '↻ Rigenera' : '↻ Regenerate'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* ═══ 3. WISDOM GALLERY — Briciole di Saggezza ═══ */}
        <View style={wisdomStyles.section}>
          <View style={wisdomStyles.sectionHeader}>
            <Text style={wisdomStyles.sectionTitle}>{t.daily.wisdom_gallery}</Text>
            <Text style={wisdomStyles.sectionSubtitle}>{t.daily.wisdom_subtitle}</Text>
          </View>

          <FlatList
            horizontal
            data={currentPerspectives}
            keyExtractor={(item, i) => `${item.religionKey}-${i}`}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={wisdomStyles.listContent}
            renderItem={({ item, index }) => (
              <WisdomMiniCard
                perspective={item}
                index={index}
                isIT={isIT}
                onPress={handleWisdomPress}
              />
            )}
          />

          {/* Expanded wisdom detail */}
          {expandedWisdom && (
            <Animated.View
              entering={FadeInDown.duration(400).easing(Easing.out(Easing.cubic))}
              style={wisdomStyles.expandedCard}
            >
              <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
              <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,25,47,0.7)' }]} />
              <View style={wisdomStyles.expandedBorder} />
              <View style={wisdomStyles.expandedContent}>
                <View style={wisdomStyles.expandedHeader}>
                  <Text style={wisdomStyles.expandedEmoji}>{expandedWisdom.emoji}</Text>
                  <Text style={[wisdomStyles.expandedReligion, {
                    color: RELIGION_COLORS[expandedWisdom.religionColorKey as keyof typeof RELIGION_COLORS] || Colors.gold,
                  }]}>
                    {expandedWisdom.religionKey}
                  </Text>
                </View>
                <Text style={wisdomStyles.expandedText}>
                  {isIT ? expandedWisdom.textIT : expandedWisdom.textEN}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    const text = isIT ? expandedWisdom.textIT : expandedWisdom.textEN;
                    if (!isBookmarked(text)) {
                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                      addBookmark({ type: 'quote', text });
                    }
                  }}
                  style={wisdomStyles.expandedBookmark}
                >
                  <Text style={wisdomStyles.expandedBookmarkText}>
                    {isBookmarked(isIT ? expandedWisdom.textIT : expandedWisdom.textEN)
                      ? (isIT ? '★ Salvato' : '★ Saved')
                      : (isIT ? '☆ Salva' : '☆ Save')}
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}
        </View>

        {/* ═══ 4. PAST REFLECTIONS HISTORY ═══ */}
        {pastReflections.length > 0 && (
          <View style={pastStyles.section}>
            <View style={pastStyles.sectionHeader}>
              <Text style={pastStyles.sectionTitle}>{t.daily.past_reflections}</Text>
              <Text style={pastStyles.sectionSubtitle}>{t.daily.past_subtitle}</Text>
            </View>
            {pastReflections.map((reflection, index) => (
              <PastReflectionCover
                key={reflection.date}
                reflection={reflection}
                index={index}
                scrollY={scrollY}
                isIT={isIT}
              />
            ))}
          </View>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SacredBackground>
  );
}

// ─── Main Styles ───────────────────────────────────────────────────────
const styles = StyleSheet.create({
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 30 },
  bottomSpacer: { height: 40 },
});

// ─── Hero Styles ───────────────────────────────────────────────────────
const heroStyles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    height: HERO_HEIGHT,
    overflow: 'hidden',
    position: 'relative',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: 'rgba(212,175,55,0.5)',
    marginTop: 10,
    fontStyle: 'italic',
    letterSpacing: 0.8,
  },
  topShimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1.5,
    zIndex: 10,
  },
  questionPanel: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    borderRadius: 20,
    overflow: 'hidden',
    minHeight: 140,
  },
  outerBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: 'rgba(212,175,55,0.5)',
    zIndex: 5,
  },
  innerBorder: {
    position: 'absolute',
    top: 3,
    left: 3,
    right: 3,
    bottom: 3,
    borderRadius: 17,
    borderWidth: 0.5,
    borderColor: 'rgba(212,175,55,0.3)',
    zIndex: 5,
  },
  questionContent: {
    padding: 20,
    zIndex: 10,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(212,175,55,0.15)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.4)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 12,
  },
  badgeText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 9,
    color: Colors.gold,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  questionText: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    color: Colors.textPrimary,
    lineHeight: 32,
    marginBottom: 14,
  },
  divider: {
    height: 1,
    marginBottom: 10,
    borderRadius: 0.5,
    overflow: 'hidden',
  },
  meditateText: {
    fontFamily: 'PlayfairDisplay_400Regular_Italic',
    fontSize: 13,
    color: Colors.textSecondary,
  },
});

// ─── Reflection Styles ─────────────────────────────────────────────────
const reflectionStyles = StyleSheet.create({
  section: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  sectionHeader: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    color: Colors.textPrimary,
    letterSpacing: 0.3,
  },
  cardWrapper: {
    position: 'relative',
    borderRadius: 22,
  },
  outerGoldBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.gold,
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 10,
    zIndex: 2,
  },
  innerGoldBorder: {
    position: 'absolute',
    top: 4,
    left: 4,
    right: 4,
    bottom: 4,
    borderRadius: 18,
    borderWidth: 0.5,
    borderColor: 'rgba(212,175,55,0.4)',
    zIndex: 2,
  },
  card: {
    borderRadius: 22,
    overflow: 'hidden',
    minHeight: 180,
  },
  cardContent: {
    padding: 24,
    zIndex: 5,
  },
  promptText: {
    fontFamily: 'PlayfairDisplay_400Regular_Italic',
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  askButton: {
    borderRadius: 28,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  askButtonGradient: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 28,
    alignItems: 'center',
  },
  askButtonText: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 15,
    color: Colors.darkNavy,
    letterSpacing: 0.5,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  loadingText: {
    fontFamily: 'PlayfairDisplay_400Regular_Italic',
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 16,
  },
  errorContainer: {
    alignItems: 'center',
  },
  errorText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: 'rgba(255,120,120,0.9)',
    textAlign: 'center',
    marginBottom: 14,
  },
  retryButton: {
    borderWidth: 1,
    borderColor: Colors.gold + '50',
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  retryText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 13,
    color: Colors.gold,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  aiBadge: {
    backgroundColor: Colors.gold,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  aiBadgeText: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 11,
    color: Colors.darkNavy,
    letterSpacing: 1,
  },
  bookmarkCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(212,175,55,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  paragraph: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 16,
    color: Colors.textPrimary,
    lineHeight: 28,
    marginBottom: 14,
  },
  regenerateBtn: {
    alignSelf: 'flex-end',
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(212,175,55,0.08)',
    borderWidth: 0.5,
    borderColor: 'rgba(212,175,55,0.2)',
  },
  regenerateText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.textDim,
  },
});

// ─── Wisdom Gallery Styles ─────────────────────────────────────────────
const wisdomStyles = StyleSheet.create({
  section: {
    marginTop: 32,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    color: Colors.textPrimary,
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontFamily: 'PlayfairDisplay_400Regular_Italic',
    fontSize: 13,
    color: Colors.textDim,
  },
  listContent: {
    paddingHorizontal: 16,
    gap: 14,
  },
  card: {
    width: WISDOM_CARD_WIDTH,
    height: WISDOM_CARD_HEIGHT,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  innerGlow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 16,
    zIndex: 2,
  },
  borderFrame: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 16,
    borderWidth: 1,
    zIndex: 3,
  },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 12,
    zIndex: 4,
  },
  emoji: {
    fontSize: 28,
    marginBottom: 6,
  },
  religionName: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 11,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  snippet: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 10,
    color: 'rgba(245,230,184,0.7)',
    lineHeight: 14,
  },
  expandedCard: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
  },
  expandedBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 18,
    borderWidth: 0.5,
    borderColor: 'rgba(212,175,55,0.4)',
    zIndex: 5,
  },
  expandedContent: {
    padding: 20,
    zIndex: 5,
  },
  expandedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  expandedEmoji: {
    fontSize: 26,
    marginRight: 10,
  },
  expandedReligion: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 18,
  },
  expandedText: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 15,
    color: Colors.textPrimary,
    lineHeight: 26,
    marginBottom: 14,
  },
  expandedBookmark: {
    alignSelf: 'flex-end',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(212,175,55,0.1)',
    borderWidth: 0.5,
    borderColor: 'rgba(212,175,55,0.3)',
  },
  expandedBookmarkText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 12,
    color: Colors.gold,
  },
});

// ─── Past Reflections Styles ───────────────────────────────────────────
const pastStyles = StyleSheet.create({
  section: {
    marginTop: 36,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    marginBottom: 18,
  },
  sectionTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    color: Colors.textPrimary,
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontFamily: 'PlayfairDisplay_400Regular_Italic',
    fontSize: 13,
    color: Colors.textDim,
  },
  cover: {
    width: '100%',
    height: PAST_CARD_HEIGHT,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 16,
    position: 'relative',
  },
  outerFrame: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 18,
    borderWidth: 0.5,
    borderColor: 'rgba(212,175,55,0.5)',
    zIndex: 5,
  },
  innerFrame: {
    position: 'absolute',
    top: 3,
    left: 3,
    right: 3,
    bottom: 3,
    borderRadius: 15,
    borderWidth: 0.5,
    borderColor: 'rgba(212,175,55,0.25)',
    zIndex: 5,
  },
  dateBadge: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: Colors.gold,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
    zIndex: 10,
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  dateText: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 11,
    color: Colors.darkNavy,
    letterSpacing: 0.5,
  },
  coverContent: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    zIndex: 4,
  },
  coverQuestion: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 17,
    color: Colors.gold,
    lineHeight: 24,
    marginBottom: 10,
  },
  coverDivider: {
    width: 40,
    height: 1,
    backgroundColor: 'rgba(212,175,55,0.4)',
    marginBottom: 10,
  },
  coverReflection: {
    fontFamily: 'PlayfairDisplay_400Regular_Italic',
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  coverGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: PAST_CARD_HEIGHT * 0.4,
    zIndex: 3,
  },
  pageEdge: {
    position: 'absolute',
    right: 0,
    top: 10,
    bottom: 10,
    width: 3,
    backgroundColor: 'rgba(212,175,55,0.15)',
    zIndex: 6,
    borderTopLeftRadius: 1,
    borderBottomLeftRadius: 1,
  },
});
