import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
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
import { Colors, RELIGION_COLORS } from '@/constants/colors';
import { translations } from '@/constants/i18n';
import { useLanguage } from '@/context/LanguageContext';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import SacredBackground from '@/components/SacredBackground';
import AdBanner from '@/components/AdBanner';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const HERO_HEIGHT = SCREEN_HEIGHT * 0.52;
const WISDOM_CARD_WIDTH = 150;
const WISDOM_CARD_HEIGHT = 200;
const MAGAZINE_COVER_WIDTH = SCREEN_WIDTH * 0.42;
const MAGAZINE_COVER_HEIGHT = MAGAZINE_COVER_WIDTH * 1.35;

// ─── Static Hero Images (one per daily question) ─────────────────────
const DAILY_HERO_IMAGES = [
  require('@/assets/images/daily/hero-peace.webp'),
  require('@/assets/images/daily/hero-forgiveness.webp'),
  require('@/assets/images/daily/hero-sacred.webp'),
  require('@/assets/images/daily/hero-death.webp'),
  require('@/assets/images/daily/hero-suffering.webp'),
  require('@/assets/images/daily/hero-love.webp'),
  require('@/assets/images/daily/hero-strength.webp'),
];

// ─── Static Religion Images for Wisdom Cards ─────────────────────────
const RELIGION_IMAGES: Record<string, number> = {
  christianity: require('@/assets/images/home/christianity.webp'),
  buddhism: require('@/assets/images/home/buddhism.webp'),
  taoism: require('@/assets/images/home/taoism.webp'),
  hinduism: require('@/assets/images/home/hinduism.webp'),
  islam: require('@/assets/images/home/islam.webp'),
  shintoism: require('@/assets/images/home/shintoism.webp'),
  animism: require('@/assets/images/home/animism.webp'),
  zoroastrianism: require('@/assets/images/home/zoroastrianism.webp'),
  sikhism: require('@/assets/images/home/sikhism.webp'),
  judaism: require('@/assets/images/home/judaism.webp'),
};

// ─── Past Reflections cover images (reuse daily heroes + religion images) ────
const PAST_COVER_IMAGES = [
  require('@/assets/images/daily/hero-love.webp'),
  require('@/assets/images/daily/hero-sacred.webp'),
  require('@/assets/images/daily/hero-peace.webp'),
  require('@/assets/images/daily/hero-forgiveness.webp'),
  require('@/assets/images/daily/hero-suffering.webp'),
  require('@/assets/images/daily/hero-strength.webp'),
  require('@/assets/images/daily/hero-death.webp'),
];

// ─── Types ─────────────────────────────────────────────────────────────
interface DailyQuestion {
  textIT: string;
  textEN: string;
}

interface Perspective {
  emoji: string;
  religionKey: string;
  religionColorKey: string;
  textIT: string;
  textEN: string;
}

// ─── Data ──────────────────────────────────────────────────────────────
const DAILY_QUESTIONS: DailyQuestion[] = [
  {
    textIT: 'Cosa significa trovare la pace interiore?',
    textEN: 'What does finding inner peace mean to you?',
  },
  {
    textIT: 'Come vivi il concetto di perdono?',
    textEN: 'How do you experience the concept of forgiveness?',
  },
  {
    textIT: "Cosa è il sacro nella vita quotidiana?",
    textEN: 'What is sacred in everyday life?',
  },
  {
    textIT: 'Come affronti la paura della morte?',
    textEN: 'How do you face the fear of death?',
  },
  {
    textIT: 'Cosa ti insegna la sofferenza?',
    textEN: 'What does suffering teach you?',
  },
  {
    textIT: "Come si manifesta l'amore universale?",
    textEN: 'How does universal love manifest?',
  },
  {
    textIT: 'Qual è la tua fonte di forza interiore?',
    textEN: 'What is your source of inner strength?',
  },
];

const PERSPECTIVES_BY_QUESTION: Perspective[][] = [
  [
    { emoji: '✝️', religionKey: 'Christianity', religionColorKey: 'christianity', textIT: "La pace interiore è dono di Dio che supera ogni comprensione (Filippesi 4:7). Non si trova attraverso il mondo esterno, ma nella preghiera e nell'abbandono alla volontà divina.", textEN: "Inner peace is God's gift that surpasses all understanding (Philippians 4:7). It is not found through the external world, but in prayer and surrender to the divine will." },
    { emoji: '☸️', religionKey: 'Buddhism', religionColorKey: 'buddhism', textIT: "La pace viene da dentro. Non cercarla all'esterno — Buddha. La pace si raggiunge attraverso la meditazione, il distacco e la comprensione della natura impermanente di tutte le cose.", textEN: "Peace comes from within. Do not seek it without — Buddha. Peace is achieved through meditation, detachment, and understanding the impermanent nature of all things." },
    { emoji: '☯️', religionKey: 'Taoism', religionColorKey: 'taoism', textIT: "Quando sei in armonia con il Tao, la pace è la tua natura naturale. La pace emerge quando smetti di resistere al flusso naturale della vita.", textEN: "When in harmony with the Tao, peace is your natural state. Peace emerges when you stop resisting the natural flow of life." },
    { emoji: '🕉️', religionKey: 'Hinduism', religionColorKey: 'hinduism', textIT: "La pace è Shanti — lo stato di equilibrio dell'Atman con Brahman. Attraverso la meditazione e la pratica dello yoga, l'anima individuale si ricongiunge all'anima universale.", textEN: "Peace is Shanti — the state of balance of Atman with Brahman. Through meditation and yoga practice, the individual soul reunites with the universal soul." },
  ],
  [
    { emoji: '✝️', religionKey: 'Christianity', religionColorKey: 'christianity', textIT: "Il perdono è al cuore del messaggio cristiano. Come Dio ci ha perdonato attraverso Cristo, siamo chiamati a perdonare gli altri.", textEN: "Forgiveness is at the heart of the Christian message. As God forgave us through Christ, we are called to forgive others." },
    { emoji: '☪️', religionKey: 'Islam', religionColorKey: 'islam', textIT: "Allah è il Più Misericordioso, il Più Clemente. L'Islam insegna che il perdono è una virtù divina.", textEN: "Allah is the Most Merciful, the Most Compassionate. Islam teaches that forgiveness is a divine virtue." },
    { emoji: '☸️', religionKey: 'Buddhism', religionColorKey: 'buddhism', textIT: "Il rancore è come tenere in mano una brace ardente — sei tu a bruciarti. Il perdono dissolve il karma negativo.", textEN: "Holding onto anger is like holding a burning coal — you are the one who gets burned. Forgiveness dissolves negative karma." },
    { emoji: '🪯', religionKey: 'Sikhism', religionColorKey: 'sikhism', textIT: "Nel Sikhismo, il perdono è una qualità del Waheguru. I Sikh sono incoraggiati a praticare il perdono come forma di elevazione spirituale.", textEN: "In Sikhism, forgiveness is a quality of Waheguru. Sikhs are encouraged to practice forgiveness as spiritual elevation." },
  ],
  [
    { emoji: '⛩️', religionKey: 'Shintoism', religionColorKey: 'shintoism', textIT: "Lo Shinto vede il sacro (kami) in ogni aspetto della natura e della vita quotidiana.", textEN: "Shinto sees the sacred (kami) in every aspect of nature and daily life." },
    { emoji: '🌿', religionKey: 'Animism', religionColorKey: 'animism', textIT: "Per l'Animismo, ogni elemento della vita quotidiana è abitato da spiriti. La vita stessa è sacra.", textEN: "For Animism, every element of daily life is inhabited by spirits. Life itself is sacred." },
    { emoji: '☸️', religionKey: 'Buddhism', religionColorKey: 'buddhism', textIT: "La pratica buddhista trasforma il quotidiano in sacro attraverso la consapevolezza.", textEN: "Buddhist practice transforms the everyday into the sacred through mindfulness." },
    { emoji: '🔥', religionKey: 'Zoroastrianism', religionColorKey: 'zoroastrianism', textIT: "Per lo Zoroastrismo, ogni azione buona sostiene Ahura Mazda nella lotta contro l'oscurità.", textEN: "For Zoroastrianism, every good action supports Ahura Mazda in the struggle against darkness." },
  ],
  [
    { emoji: '✝️', religionKey: 'Christianity', religionColorKey: 'christianity', textIT: "Per il Cristianesimo, la morte non è la fine ma il passaggio verso la vita eterna.", textEN: "For Christianity, death is not the end but the passage to eternal life." },
    { emoji: '🕉️', religionKey: 'Hinduism', religionColorKey: 'hinduism', textIT: "L'Induismo insegna che l'Atman è eterno e non muore mai. La morte è transizione nel Samsara.", textEN: "Hinduism teaches that the Atman is eternal and never dies. Death is transition in Samsara." },
    { emoji: '☸️', religionKey: 'Buddhism', religionColorKey: 'buddhism', textIT: "Il Buddhismo insegna che la paura della morte nasce dall'attaccamento all'ego.", textEN: "Buddhism teaches that the fear of death arises from attachment to the ego." },
    { emoji: '☯️', religionKey: 'Taoism', religionColorKey: 'taoism', textIT: "Il Taoismo insegna che la morte è naturale come le stagioni.", textEN: "Taoism teaches that death is as natural as the seasons." },
  ],
  [
    { emoji: '✝️', religionKey: 'Christianity', religionColorKey: 'christianity', textIT: "Nel Cristianesimo, la sofferenza può essere redemptiva quando unita alla sofferenza di Cristo.", textEN: "In Christianity, suffering can be redemptive when united with Christ's suffering." },
    { emoji: '☸️', religionKey: 'Buddhism', religionColorKey: 'buddhism', textIT: "Il Buddhismo pone la sofferenza (dukkha) al centro del suo insegnamento.", textEN: "Buddhism places suffering (dukkha) at the center of its teaching." },
    { emoji: '🕉️', religionKey: 'Hinduism', religionColorKey: 'hinduism', textIT: "L'Induismo vede la sofferenza come il risultato del karma.", textEN: "Hinduism sees suffering as the result of karma." },
    { emoji: '🪯', religionKey: 'Sikhism', religionColorKey: 'sikhism', textIT: "Nel Sikhismo, la sofferenza è la volontà di Waheguru. Accettarla con gratitudine è la via.", textEN: "In Sikhism, suffering is the will of Waheguru. Accepting it with gratitude is the path." },
  ],
  [
    { emoji: '✝️', religionKey: 'Christianity', religionColorKey: 'christianity', textIT: "Il Christianesimo proclama che 'Dio è amore' (1 Giovanni 4:8).", textEN: "Christianity proclaims that 'God is love' (1 John 4:8)." },
    { emoji: '☸️', religionKey: 'Buddhism', religionColorKey: 'buddhism', textIT: "Il Buddhismo coltiva la Metta (benevolenza amorevole) come pratica centrale.", textEN: "Buddhism cultivates Metta (loving-kindness) as a central practice." },
    { emoji: '🕉️', religionKey: 'Hinduism', religionColorKey: 'hinduism', textIT: "L'Induismo riconosce il Divino in ogni essere vivente.", textEN: "Hinduism recognizes the Divine in every living being." },
    { emoji: '🪯', religionKey: 'Sikhism', religionColorKey: 'sikhism', textIT: "Il Sikhismo pratica Seva (servizio disinteressato) come espressione dell'amore universale.", textEN: "Sikhism practices Seva (selfless service) as an expression of universal love." },
  ],
  [
    { emoji: '✝️', religionKey: 'Christianity', religionColorKey: 'christianity', textIT: "'Posso fare tutto in Colui che mi fortifica' (Filippesi 4:13).", textEN: "'I can do all things through Christ who strengthens me' (Philippians 4:13)." },
    { emoji: '☸️', religionKey: 'Buddhism', religionColorKey: 'buddhism', textIT: "La forza interiore buddhista nasce dalla pratica della meditazione.", textEN: "Buddhist inner strength arises from meditation practice." },
    { emoji: '☯️', religionKey: 'Taoism', religionColorKey: 'taoism', textIT: "Il Taoismo insegna che la vera forza non è rigidità ma flessibilità — come l'acqua.", textEN: "Taoism teaches that true strength is not rigidity but flexibility — like water." },
    { emoji: '🕉️', religionKey: 'Hinduism', religionColorKey: 'hinduism', textIT: "L'Induismo insegna che la forza interiore (Shakti) è già dentro ognuno di noi.", textEN: "Hinduism teaches that inner strength (Shakti) is already within each of us." },
  ],
];

// ─── Reflection Quotes (static content for reflection cards) ─────────
const REFLECTION_QUOTES_IT = [
  'La risposta che cerchi è già dentro di te. Ascolta il silenzio.',
  'Ogni tradizione spirituale è un sentiero diverso verso la stessa vetta.',
  'Il sacro non è un luogo — è uno stato di coscienza.',
  'La sofferenza è la porta attraverso la quale entriamo nella comprensione.',
  'L\'amore universale non ha confini, non ha nazione, non ha religione.',
  'La forza più grande è la gentilezza applicata con saggezza.',
  'Il perdono è il profumo che il fiore lascia sul piede che lo ha calpestato.',
];

const REFLECTION_QUOTES_EN = [
  'The answer you seek is already within you. Listen to the silence.',
  'Every spiritual tradition is a different path to the same summit.',
  'The sacred is not a place — it is a state of consciousness.',
  'Suffering is the door through which we enter understanding.',
  'Universal love knows no boundaries, no nation, no religion.',
  'The greatest strength is kindness applied with wisdom.',
  'Forgiveness is the fragrance the flower leaves on the foot that crushed it.',
];

// ─── Past Reflections Data ───────────────────────────────────────────
interface PastReflection {
  id: string;
  titleIT: string;
  titleEN: string;
  subtitleIT: string;
  subtitleEN: string;
  coverImage: number;
  issueLabel: string;
}

const PAST_REFLECTIONS: PastReflection[] = [
  { id: 'pr1', titleIT: 'Amore Universale', titleEN: 'Universal Love', subtitleIT: 'Il linguaggio comune delle anime', subtitleEN: 'The common language of souls', coverImage: PAST_COVER_IMAGES[0], issueLabel: 'Vol. I' },
  { id: 'pr2', titleIT: 'Il Sacro Quotidiano', titleEN: 'The Daily Sacred', subtitleIT: 'Trovare il divino nel comune', subtitleEN: 'Finding the divine in the ordinary', coverImage: PAST_COVER_IMAGES[1], issueLabel: 'Vol. II' },
  { id: 'pr3', titleIT: 'Pace Interiore', titleEN: 'Inner Peace', subtitleIT: 'Il viaggio verso la serenità', subtitleEN: 'The journey to serenity', coverImage: PAST_COVER_IMAGES[2], issueLabel: 'Vol. III' },
  { id: 'pr4', titleIT: 'Il Perdono', titleEN: 'Forgiveness', subtitleIT: 'La via della liberazione', subtitleEN: 'The path to liberation', coverImage: PAST_COVER_IMAGES[3], issueLabel: 'Vol. IV' },
  { id: 'pr5', titleIT: 'Sofferenza e Luce', titleEN: 'Suffering & Light', subtitleIT: 'Trasformare il dolore in saggezza', subtitleEN: 'Transforming pain into wisdom', coverImage: PAST_COVER_IMAGES[4], issueLabel: 'Vol. V' },
  { id: 'pr6', titleIT: 'Forza Interiore', titleEN: 'Inner Strength', subtitleIT: 'Il potere nascosto dell\'anima', subtitleEN: 'The hidden power of the soul', coverImage: PAST_COVER_IMAGES[5], issueLabel: 'Vol. VI' },
  { id: 'pr7', titleIT: 'Oltre la Morte', titleEN: 'Beyond Death', subtitleIT: 'Le risposte delle tradizioni', subtitleEN: 'Answers from the traditions', coverImage: PAST_COVER_IMAGES[6], issueLabel: 'Vol. VII' },
];

// ═══════════════════════════════════════════════════════════════════════
// 1. HERO PORTAL — Full-bleed with breathing animation
// ═══════════════════════════════════════════════════════════════════════
function HeroPortal({
  heroImage,
  questionText,
  badgeText,
  meditateText,
}: {
  heroImage: number;
  questionText: string;
  badgeText: string;
  meditateText: string;
}) {
  const breathScale = useSharedValue(1);
  const shimmerPos = useSharedValue(0);

  React.useEffect(() => {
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
      {/* Background image with breathing scale animation */}
      <Animated.View style={[StyleSheet.absoluteFill, breathStyle]}>
        <Image
          source={heroImage}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
      </Animated.View>

      {/* Gradient overlays */}
      <LinearGradient
        colors={['rgba(5,14,31,0.55)', 'transparent']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.35 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <LinearGradient
        colors={['transparent', 'rgba(5,14,31,0.65)', 'rgba(5,14,31,0.98)']}
        start={{ x: 0.5, y: 0.35 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {/* SACRED MAGAZINE masthead */}
      <View style={heroStyles.mastheadRow}>
        <View style={heroStyles.mastheadLine} />
        <Text style={heroStyles.mastheadText}>SACRED MAGAZINE</Text>
        <View style={heroStyles.mastheadLine} />
      </View>

      {/* Top gold shimmer line */}
      <Animated.View style={[heroStyles.topShimmer, shimmerStyle]}>
        <LinearGradient
          colors={['transparent', Colors.gold, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Glassmorphism question panel with double-gold border */}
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

// ═══════════════════════════════════════════════════════════════════════
// 2. GLASSMORPHISM REFLECTION CARD — Double-gold borders
// ═══════════════════════════════════════════════════════════════════════
function ReflectionCard({
  quoteText,
  index,
}: {
  quoteText: string;
  index: number;
}) {
  const borderPulse = useSharedValue(0);

  React.useEffect(() => {
    borderPulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2500, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2500, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, [borderPulse]);

  const outerBorderStyle = useAnimatedStyle(() => ({
    borderColor: `rgba(212,175,55,${0.4 + borderPulse.value * 0.4})`,
  }));

  const innerBorderStyle = useAnimatedStyle(() => ({
    borderColor: `rgba(212,175,55,${0.2 + borderPulse.value * 0.25})`,
  }));

  return (
    <Animated.View
      entering={FadeInDown.delay(200 + index * 150).duration(500)}
      style={reflectionStyles.cardWrapper}
    >
      {/* Outer gold border */}
      <Animated.View style={[reflectionStyles.outerFrame, outerBorderStyle]}>
        {/* Inner gold border */}
        <Animated.View style={[reflectionStyles.innerFrame, innerBorderStyle]}>
          <BlurView intensity={35} tint="dark" style={StyleSheet.absoluteFill} />
          <LinearGradient
            colors={['rgba(10,25,47,0.65)', 'rgba(10,25,47,0.8)']}
            style={StyleSheet.absoluteFill}
          />
          <View style={reflectionStyles.content}>
            <Text style={reflectionStyles.ornament}>✦</Text>
            <Text style={reflectionStyles.quoteText}>{quoteText}</Text>
            <Text style={reflectionStyles.ornament}>✦</Text>
          </View>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// 3. WISDOM MINIATURE CARD — Photographic miniatures
// ═══════════════════════════════════════════════════════════════════════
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
  const cardScale = useSharedValue(1);
  const glowOpacity = useSharedValue(0);

  const religionColor =
    RELIGION_COLORS[perspective.religionColorKey as keyof typeof RELIGION_COLORS] || Colors.gold;

  const staticImage = RELIGION_IMAGES[perspective.religionColorKey] ?? null;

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
      <Animated.View
        entering={FadeInDown.delay(index * 120).duration(400)}
        style={[wisdomStyles.card, animatedCardStyle]}
      >
        {/* Background image or gradient */}
        {staticImage ? (
          <Image
            source={staticImage}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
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

        {/* Double gold border */}
        <View style={[wisdomStyles.borderFrame, { borderColor: religionColor + '60' }]} />
        <View style={[wisdomStyles.innerBorderFrame, { borderColor: religionColor + '30' }]} />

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

// ═══════════════════════════════════════════════════════════════════════
// 4. PAST REFLECTIONS — Magazine Cover Card
// ═══════════════════════════════════════════════════════════════════════
function MagazineCoverCard({
  item,
  index,
  isIT,
}: {
  item: PastReflection;
  index: number;
  isIT: boolean;
}) {
  const cardScale = useSharedValue(1);
  const glowOpacity = useSharedValue(0);

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    cardScale.value = withSpring(0.96, { damping: 12, stiffness: 200 });
    glowOpacity.value = withTiming(1, { duration: 200 });
  };

  const handlePressOut = () => {
    cardScale.value = withSpring(1, { damping: 14, stiffness: 280 });
    glowOpacity.value = withTiming(0, { duration: 400 });
  };

  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value * 0.3,
  }));

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View
        entering={FadeInDown.delay(index * 100).duration(500)}
        style={[magazineStyles.coverCard, scaleStyle]}
      >
        {/* Cover image */}
        <Image
          source={item.coverImage}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />

        {/* Gradient overlay */}
        <LinearGradient
          colors={['rgba(5,14,31,0.15)', 'rgba(5,14,31,0.55)', 'rgba(5,14,31,0.95)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {/* Gold glow on press */}
        <Animated.View
          style={[StyleSheet.absoluteFill, glowStyle]}
          pointerEvents="none"
        >
          <LinearGradient
            colors={[Colors.gold, Colors.amber, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        {/* Double gold border frame */}
        <View style={magazineStyles.outerBorderFrame} />
        <View style={magazineStyles.innerBorderFrame} />

        {/* Issue label */}
        <View style={magazineStyles.issueBadge}>
          <Text style={magazineStyles.issueText}>{item.issueLabel}</Text>
        </View>

        {/* Magazine title content */}
        <View style={magazineStyles.coverContent}>
          <Text style={magazineStyles.coverMasthead}>SACRED</Text>
          <Text style={magazineStyles.coverTitle}>
            {isIT ? item.titleIT : item.titleEN}
          </Text>
          <View style={magazineStyles.coverDivider}>
            <LinearGradient
              colors={['transparent', Colors.gold, 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          </View>
          <Text style={magazineStyles.coverSubtitle} numberOfLines={2}>
            {isIT ? item.subtitleIT : item.subtitleEN}
          </Text>
        </View>

        {/* Top gold edge */}
        <LinearGradient
          colors={['transparent', 'rgba(212,175,55,0.6)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={magazineStyles.topEdge}
          pointerEvents="none"
        />
      </Animated.View>
    </TouchableOpacity>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// MAIN SCREEN
// ═══════════════════════════════════════════════════════════════════════
export default function DailyScreen() {
  const { isIT, language } = useLanguage();
  const { addBookmark, isBookmarked } = useApp();
  const t = translations[language];

  const [expandedWisdom, setExpandedWisdom] = useState<Perspective | null>(null);

  const questionIndex = useMemo(() => new Date().getDate() % 7, []);
  const currentQuestion = DAILY_QUESTIONS[questionIndex];
  const currentPerspectives = PERSPECTIVES_BY_QUESTION[questionIndex] ?? PERSPECTIVES_BY_QUESTION[0];

  const heroImage = DAILY_HERO_IMAGES[questionIndex];
  const reflectionQuote = isIT
    ? REFLECTION_QUOTES_IT[questionIndex]
    : REFLECTION_QUOTES_EN[questionIndex];

  const handleWisdomPress = useCallback((p: Perspective) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedWisdom((prev) => (prev?.religionKey === p.religionKey ? null : p));
  }, []);

  return (
    <SacredBackground>
      <Header />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ═══ 1. HERO PORTAL — Full-bleed breathing image ═══ */}
        <HeroPortal
          heroImage={heroImage}
          questionText={isIT ? currentQuestion.textIT : currentQuestion.textEN}
          badgeText={t.daily.question_of_day}
          meditateText={t.daily.meditate_prompt}
        />

        {/* ═══ 2. REFLECTION CARD — Glassmorphism with double-gold borders ═══ */}
        <View style={reflectionStyles.section}>
          <View style={reflectionStyles.sectionHeader}>
            <View style={reflectionStyles.sectionLine} />
            <Text style={reflectionStyles.sectionLabel}>
              {isIT ? 'RIFLESSIONE SACRA' : 'SACRED REFLECTION'}
            </Text>
            <View style={reflectionStyles.sectionLine} />
          </View>
          <ReflectionCard quoteText={reflectionQuote} index={0} />
        </View>

        {/* ═══ 3. WISDOM GALLERY — Photographic miniatures ═══ */}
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
              {/* Double gold border on expanded card */}
              <View style={wisdomStyles.expandedOuterBorder} />
              <View style={wisdomStyles.expandedInnerBorder} />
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

        {/* ═══ Ad Banner ═══ */}
        <AdBanner marginTop={28} marginBottom={8} />

        {/* ═══ 4. PAST REFLECTIONS — Premium magazine covers library ═══ */}
        <View style={magazineStyles.section}>
          <View style={magazineStyles.sectionHeader}>
            <Text style={magazineStyles.sectionTitle}>{t.daily.past_reflections}</Text>
            <Text style={magazineStyles.sectionSubtitle}>{t.daily.past_subtitle}</Text>
          </View>

          <FlatList
            horizontal
            data={PAST_REFLECTIONS}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={magazineStyles.listContent}
            snapToInterval={MAGAZINE_COVER_WIDTH + 14}
            decelerationRate="fast"
            renderItem={({ item, index }) => (
              <MagazineCoverCard item={item} index={index} isIT={isIT} />
            )}
          />
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SacredBackground>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════════════════════════════════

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
  mastheadRow: {
    position: 'absolute',
    top: 14,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    zIndex: 10,
  },
  mastheadLine: {
    flex: 1,
    height: 0.5,
    backgroundColor: 'rgba(212,175,55,0.35)',
  },
  mastheadText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 9,
    color: 'rgba(212,175,55,0.7)',
    letterSpacing: 4,
    marginHorizontal: 14,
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
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
});

// ─── Reflection Card Styles ───────────────────────────────────────────
const reflectionStyles = StyleSheet.create({
  section: {
    marginTop: 28,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionLine: {
    flex: 1,
    height: 0.5,
    backgroundColor: 'rgba(212,175,55,0.25)',
  },
  sectionLabel: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 9,
    color: 'rgba(212,175,55,0.65)',
    letterSpacing: 3,
    marginHorizontal: 12,
  },
  cardWrapper: {
    width: '100%',
  },
  outerFrame: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.5)',
    padding: 4,
  },
  innerFrame: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.3)',
    overflow: 'hidden',
  },
  content: {
    paddingVertical: 28,
    paddingHorizontal: 24,
    alignItems: 'center',
    zIndex: 5,
  },
  ornament: {
    fontSize: 14,
    color: Colors.gold,
    marginBottom: 8,
  },
  quoteText: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 17,
    color: Colors.textPrimary,
    lineHeight: 28,
    textAlign: 'center',
    fontStyle: 'italic',
    letterSpacing: 0.3,
    marginVertical: 8,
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
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: Colors.textDim,
    fontStyle: 'italic',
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
  innerBorderFrame: {
    position: 'absolute',
    top: 3,
    left: 3,
    right: 3,
    bottom: 3,
    borderRadius: 13,
    borderWidth: 0.5,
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
  expandedOuterBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 18,
    borderWidth: 0.5,
    borderColor: 'rgba(212,175,55,0.4)',
    zIndex: 5,
  },
  expandedInnerBorder: {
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
  expandedContent: {
    padding: 20,
    zIndex: 6,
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

// ─── Magazine Cover / Past Reflections Styles ─────────────────────────
const magazineStyles = StyleSheet.create({
  section: {
    marginTop: 36,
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
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: Colors.textDim,
    fontStyle: 'italic',
  },
  listContent: {
    paddingHorizontal: 16,
    gap: 14,
  },
  coverCard: {
    width: MAGAZINE_COVER_WIDTH,
    height: MAGAZINE_COVER_HEIGHT,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  outerBorderFrame: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.45)',
    zIndex: 5,
  },
  innerBorderFrame: {
    position: 'absolute',
    top: 3,
    left: 3,
    right: 3,
    bottom: 3,
    borderRadius: 13,
    borderWidth: 0.5,
    borderColor: 'rgba(212,175,55,0.25)',
    zIndex: 5,
  },
  issueBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(212,175,55,0.2)',
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: 'rgba(212,175,55,0.5)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    zIndex: 10,
  },
  issueText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 8,
    color: Colors.gold,
    letterSpacing: 1,
  },
  coverContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 14,
    zIndex: 10,
  },
  coverMasthead: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 8,
    color: 'rgba(212,175,55,0.6)',
    letterSpacing: 3,
    marginBottom: 6,
  },
  coverTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 16,
    color: Colors.textPrimary,
    lineHeight: 22,
    marginBottom: 8,
  },
  coverDivider: {
    height: 0.5,
    marginBottom: 8,
    overflow: 'hidden',
  },
  coverSubtitle: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 10,
    color: Colors.textSecondary,
    lineHeight: 14,
    fontStyle: 'italic',
  },
  topEdge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    zIndex: 6,
  },
});
