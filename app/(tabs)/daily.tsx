import React, { useState, useMemo, useEffect, useCallback } from 'react';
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

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const HERO_HEIGHT = SCREEN_HEIGHT * 0.48;
const WISDOM_CARD_WIDTH = 150;
const WISDOM_CARD_HEIGHT = 200;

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

// ─── Hero Image with Breathing Animation ───────────────────────────────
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
      <Animated.View style={[StyleSheet.absoluteFill, breathStyle]}>
        <Image
          source={heroImage}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
      </Animated.View>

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
  const cardScale = useSharedValue(1);
  const glowOpacity = useSharedValue(0);

  const religionColor =
    RELIGION_COLORS[perspective.religionColorKey as keyof typeof RELIGION_COLORS] || Colors.gold;

  // Use static religion image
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

// ─── Main Screen ───────────────────────────────────────────────────────
export default function DailyScreen() {
  const { isIT, language } = useLanguage();
  const { addBookmark, isBookmarked } = useApp();
  const t = translations[language];

  const [expandedWisdom, setExpandedWisdom] = useState<Perspective | null>(null);

  const questionIndex = useMemo(() => new Date().getDate() % 7, []);
  const currentQuestion = DAILY_QUESTIONS[questionIndex];
  const currentPerspectives = PERSPECTIVES_BY_QUESTION[questionIndex] ?? PERSPECTIVES_BY_QUESTION[0];

  // Static hero image based on question
  const heroImage = DAILY_HERO_IMAGES[questionIndex];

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
        {/* ═══ 1. HERO PORTAL ═══ */}
        <HeroPortal
          heroImage={heroImage}
          questionText={isIT ? currentQuestion.textIT : currentQuestion.textEN}
          badgeText={t.daily.question_of_day}
          meditateText={t.daily.meditate_prompt}
        />

        {/* ═══ 2. WISDOM GALLERY — Briciole di Saggezza ═══ */}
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
