import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTextGeneration } from '@fastshot/ai';
import { Colors, RELIGION_COLORS } from '@/constants/colors';
import { translations } from '@/constants/i18n';
import { useLanguage } from '@/context/LanguageContext';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import GlassCard from '@/components/GlassCard';
import SacredBackground from '@/components/SacredBackground';

interface DailyQuestion {
  textIT: string;
  textEN: string;
}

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

interface Perspective {
  emoji: string;
  religionKey: string;
  religionColorKey: string;
  textIT: string;
  textEN: string;
}

const PERSPECTIVES_BY_QUESTION: Perspective[][] = [
  // Question 0: Inner peace
  [
    {
      emoji: '✝️',
      religionKey: 'Christianity',
      religionColorKey: 'christianity',
      textIT: "La pace interiore è dono di Dio che supera ogni comprensione (Filippesi 4:7). Non si trova attraverso il mondo esterno, ma nella preghiera e nell'abbandono alla volontà divina.",
      textEN: "Inner peace is God's gift that surpasses all understanding (Philippians 4:7). It is not found through the external world, but in prayer and surrender to the divine will.",
    },
    {
      emoji: '☸️',
      religionKey: 'Buddhism',
      religionColorKey: 'buddhism',
      textIT: "La pace viene da dentro. Non cercarla all'esterno — Buddha. La pace si raggiunge attraverso la meditazione, il distacco e la comprensione della natura impermanente di tutte le cose.",
      textEN: "Peace comes from within. Do not seek it without — Buddha. Peace is achieved through meditation, detachment, and understanding the impermanent nature of all things.",
    },
    {
      emoji: '☯️',
      religionKey: 'Taoism',
      religionColorKey: 'taoism',
      textIT: "Quando sei in armonia con il Tao, la pace è la tua natura naturale. La pace emerge quando smetti di resistere al flusso naturale della vita.",
      textEN: "When in harmony with the Tao, peace is your natural state. Peace emerges when you stop resisting the natural flow of life.",
    },
    {
      emoji: '🕉️',
      religionKey: 'Hinduism',
      religionColorKey: 'hinduism',
      textIT: "La pace è Shanti — lo stato di equilibrio dell'Atman con Brahman. Attraverso la meditazione e la pratica dello yoga, l'anima individuale si ricongiunge all'anima universale.",
      textEN: "Peace is Shanti — the state of balance of Atman with Brahman. Through meditation and yoga practice, the individual soul reunites with the universal soul.",
    },
  ],
  // Question 1: Forgiveness
  [
    {
      emoji: '✝️',
      religionKey: 'Christianity',
      religionColorKey: 'christianity',
      textIT: "Il perdono è al cuore del messaggio cristiano. Come Dio ci ha perdonato attraverso Cristo, siamo chiamati a perdonare gli altri. Il perdono libera sia chi perdona che chi è perdonato.",
      textEN: "Forgiveness is at the heart of the Christian message. As God forgave us through Christ, we are called to forgive others. Forgiveness liberates both the forgiver and the forgiven.",
    },
    {
      emoji: '☪️',
      religionKey: 'Islam',
      religionColorKey: 'islam',
      textIT: "Allah è il Più Misericordioso, il Più Clemente. L'Islam insegna che il perdono è una virtù divina. Perdonare gli altri è un atto di adorazione e avvicina l'uomo a Dio.",
      textEN: "Allah is the Most Merciful, the Most Compassionate. Islam teaches that forgiveness is a divine virtue. Forgiving others is an act of worship and brings one closer to God.",
    },
    {
      emoji: '☸️',
      religionKey: 'Buddhism',
      religionColorKey: 'buddhism',
      textIT: "Il rancore è come tenere in mano una brace ardente con l'intenzione di scagliarla su qualcuno — sei tu a bruciarti. Il perdono dissolve il karma negativo e porta liberazione.",
      textEN: "Holding onto anger is like holding a burning coal with the intention of throwing it at someone — you are the one who gets burned. Forgiveness dissolves negative karma and brings liberation.",
    },
    {
      emoji: '🪯',
      religionKey: 'Sikhism',
      religionColorKey: 'sikhism',
      textIT: "Nel Sikhismo, il perdono è una qualità del Waheguru (Dio meraviglioso). I Sikh sono incoraggiati a praticare il perdono come forma di elevazione spirituale e servizio all'umanità.",
      textEN: "In Sikhism, forgiveness is a quality of Waheguru (Wondrous God). Sikhs are encouraged to practice forgiveness as a form of spiritual elevation and service to humanity.",
    },
  ],
  // Question 2: The sacred in everyday life
  [
    {
      emoji: '⛩️',
      religionKey: 'Shintoism',
      religionColorKey: 'shintoism',
      textIT: "Lo Shinto vede il sacro (kami) in ogni aspetto della natura e della vita quotidiana. Ogni azione compiuta con consapevolezza e rispetto diventa un atto sacro.",
      textEN: "Shinto sees the sacred (kami) in every aspect of nature and daily life. Every action performed with awareness and respect becomes a sacred act.",
    },
    {
      emoji: '🌿',
      religionKey: 'Animism',
      religionColorKey: 'animism',
      textIT: "Per l'Animismo, ogni elemento della vita quotidiana — il cibo, l'acqua, il fuoco — è abitato da spiriti. La vita stessa è sacra e ogni momento merita gratitudine e rispetto.",
      textEN: "For Animism, every element of daily life — food, water, fire — is inhabited by spirits. Life itself is sacred and every moment deserves gratitude and respect.",
    },
    {
      emoji: '☸️',
      religionKey: 'Buddhism',
      religionColorKey: 'buddhism',
      textIT: "La pratica buddhista trasforma il quotidiano in sacro attraverso la consapevolezza (mindfulness). Lavare i piatti, camminare, respirare — tutto può essere meditazione.",
      textEN: "Buddhist practice transforms the everyday into the sacred through mindfulness. Washing dishes, walking, breathing — everything can be meditation.",
    },
    {
      emoji: '🔥',
      religionKey: 'Zoroastrianism',
      religionColorKey: 'zoroastrianism',
      textIT: "Per lo Zoroastrismo, ogni azione buona compiuta nella vita quotidiana sostiene Ahura Mazda (il Dio della luce) nella sua lotta contro Ahriman (l'oscurità). Ogni giorno è un atto di fede.",
      textEN: "For Zoroastrianism, every good action in daily life supports Ahura Mazda (the God of light) in the struggle against Ahriman (darkness). Every day is an act of faith.",
    },
  ],
  // Question 3: Fear of death
  [
    {
      emoji: '✝️',
      religionKey: 'Christianity',
      religionColorKey: 'christianity',
      textIT: "Per il Cristianesimo, la morte non è la fine ma il passaggio verso la vita eterna. La risurrezione di Cristo è la promessa che la morte è sconfitta. La fede trasforma la paura in speranza.",
      textEN: "For Christianity, death is not the end but the passage to eternal life. The resurrection of Christ is the promise that death is defeated. Faith transforms fear into hope.",
    },
    {
      emoji: '🕉️',
      religionKey: 'Hinduism',
      religionColorKey: 'hinduism',
      textIT: "L'Induismo insegna che l'Atman (anima) è eterno e non muore mai. La morte è semplicemente la transizione da un corpo a un altro nel ciclo del Samsara. Il saggio non teme ciò che è inevitabile.",
      textEN: "Hinduism teaches that the Atman (soul) is eternal and never dies. Death is simply the transition from one body to another in the Samsara cycle. The wise do not fear what is inevitable.",
    },
    {
      emoji: '☸️',
      religionKey: 'Buddhism',
      religionColorKey: 'buddhism',
      textIT: "Il Buddhismo insegna che la paura della morte nasce dall'attaccamento all'ego. Attraverso la pratica, si comprende che il sé è impermanente, e la morte diventa semplicemente un cambiamento.",
      textEN: "Buddhism teaches that the fear of death arises from attachment to the ego. Through practice, one understands that the self is impermanent, and death simply becomes a change.",
    },
    {
      emoji: '☯️',
      religionKey: 'Taoism',
      religionColorKey: 'taoism',
      textIT: "Il Taoismo insegna che la morte è naturale come le stagioni. Zhuangzi disse che piangere la morte è come non capire il Tao. La vita e la morte sono trasformazioni della stessa forza.",
      textEN: "Taoism teaches that death is as natural as the seasons. Zhuangzi said that mourning death is like not understanding the Tao. Life and death are transformations of the same force.",
    },
  ],
  // Question 4: What suffering teaches
  [
    {
      emoji: '✝️',
      religionKey: 'Christianity',
      religionColorKey: 'christianity',
      textIT: "Nel Cristianesimo, la sofferenza può essere redemptiva quando unita alla sofferenza di Cristo. Le prove rafforzano la fede e ci avvicinano a Dio, che non abbandona mai il fedele.",
      textEN: "In Christianity, suffering can be redemptive when united with Christ's suffering. Trials strengthen faith and bring us closer to God, who never abandons the faithful.",
    },
    {
      emoji: '☸️',
      religionKey: 'Buddhism',
      religionColorKey: 'buddhism',
      textIT: "Il Buddhismo pone la sofferenza (dukkha) al centro del suo insegnamento. Essa nasce dall'attaccamento e ci invita a cercare la Via Nobile verso la liberazione. La sofferenza è il maestro.",
      textEN: "Buddhism places suffering (dukkha) at the center of its teaching. It arises from attachment and invites us to seek the Noble Path to liberation. Suffering is the teacher.",
    },
    {
      emoji: '🕉️',
      religionKey: 'Hinduism',
      religionColorKey: 'hinduism',
      textIT: "L'Induismo vede la sofferenza come il risultato del karma. Ogni dolore è un'opportunità di purificazione e crescita spirituale, avvicinandoci al moksha (liberazione).",
      textEN: "Hinduism sees suffering as the result of karma. Every pain is an opportunity for purification and spiritual growth, bringing us closer to moksha (liberation).",
    },
    {
      emoji: '🪯',
      religionKey: 'Sikhism',
      religionColorKey: 'sikhism',
      textIT: "Nel Sikhismo, la sofferenza è la volontà di Waheguru. Accettarla con gratitudine (Hukam) è la via per la pace interiore. Il vero sikh mantiene la fede anche nell'oscurità.",
      textEN: "In Sikhism, suffering is the will of Waheguru. Accepting it with gratitude (Hukam) is the path to inner peace. The true Sikh maintains faith even in darkness.",
    },
  ],
  // Question 5: Universal love
  [
    {
      emoji: '✝️',
      religionKey: 'Christianity',
      religionColorKey: 'christianity',
      textIT: "Il Christianesimo proclama che 'Dio è amore' (1 Giovanni 4:8). L'amore universale si manifesta nel comandamento di amare Dio con tutto il cuore e il prossimo come se stessi.",
      textEN: "Christianity proclaims that 'God is love' (1 John 4:8). Universal love manifests in the commandment to love God with all your heart and your neighbor as yourself.",
    },
    {
      emoji: '☸️',
      religionKey: 'Buddhism',
      religionColorKey: 'buddhism',
      textIT: "Il Buddhismo coltiva la Metta (benevolenza amorevole) come pratica centrale. L'amore universale significa augurare felicità a tutti gli esseri viventi, senza esclusioni o condizioni.",
      textEN: "Buddhism cultivates Metta (loving-kindness) as a central practice. Universal love means wishing happiness to all living beings, without exclusions or conditions.",
    },
    {
      emoji: '🕉️',
      religionKey: 'Hinduism',
      religionColorKey: 'hinduism',
      textIT: "L'Induismo riconosce il Divino in ogni essere vivente (Vasudhaiva Kutumbakam — il mondo è una famiglia). L'amore universale nasce dalla comprensione che tutto è manifestazione di Brahman.",
      textEN: "Hinduism recognizes the Divine in every living being (Vasudhaiva Kutumbakam — the world is one family). Universal love arises from understanding that everything is a manifestation of Brahman.",
    },
    {
      emoji: '🪯',
      religionKey: 'Sikhism',
      religionColorKey: 'sikhism',
      textIT: "Il Sikhismo pratica Seva (servizio disinteressato) come espressione dell'amore universale. Il Langar (mensa comunitaria) è un atto concreto di amore verso tutti gli esseri.",
      textEN: "Sikhism practices Seva (selfless service) as an expression of universal love. The Langar (community kitchen) is a concrete act of love toward all beings.",
    },
  ],
  // Question 6: Inner strength
  [
    {
      emoji: '✝️',
      religionKey: 'Christianity',
      religionColorKey: 'christianity',
      textIT: "'Posso fare tutto in Colui che mi fortifica' (Filippesi 4:13). La forza interiore cristiana nasce dalla relazione con Dio attraverso la preghiera, la fede e i sacramenti.",
      textEN: "'I can do all things through Christ who strengthens me' (Philippians 4:13). Christian inner strength comes from the relationship with God through prayer, faith, and sacraments.",
    },
    {
      emoji: '☸️',
      religionKey: 'Buddhism',
      religionColorKey: 'buddhism',
      textIT: "La forza interiore buddhista nasce dalla pratica della meditazione e dal coltivare le Cinque Facoltà Spirituali: fede, energia, consapevolezza, concentrazione e saggezza.",
      textEN: "Buddhist inner strength arises from meditation practice and cultivating the Five Spiritual Faculties: faith, energy, mindfulness, concentration, and wisdom.",
    },
    {
      emoji: '☯️',
      religionKey: 'Taoism',
      religionColorKey: 'taoism',
      textIT: "Il Taoismo insegna che la vera forza non è rigidità ma flessibilità — come l'acqua che supera la roccia. La forza interiore emerge dall'allineamento con il Tao.",
      textEN: "Taoism teaches that true strength is not rigidity but flexibility — like water that overcomes rock. Inner strength emerges from alignment with the Tao.",
    },
    {
      emoji: '🕉️',
      religionKey: 'Hinduism',
      religionColorKey: 'hinduism',
      textIT: "L'Induismo insegna che la forza interiore (Shakti) è già dentro ognuno di noi. La pratica dello yoga, del pranayama e della meditazione ci aiuta a riscoprire questa forza divina.",
      textEN: "Hinduism teaches that inner strength (Shakti) is already within each of us. The practice of yoga, pranayama, and meditation helps us rediscover this divine strength.",
    },
  ],
];

export default function DailyScreen() {
  const { isIT, language } = useLanguage();
  const { addBookmark, isBookmarked } = useApp();
  const t = translations[language];
  const [aiReflection, setAiReflection] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const { generateText, isLoading: aiLoading } = useTextGeneration({
    onError: () => {
      setAiError(isIT ? 'Impossibile generare la riflessione. Riprova.' : 'Could not generate reflection. Please try again.');
    },
  });

  const questionIndex = useMemo(() => new Date().getDate() % 7, []);
  const currentQuestion = DAILY_QUESTIONS[questionIndex];
  const currentPerspectives = PERSPECTIVES_BY_QUESTION[questionIndex] ?? PERSPECTIVES_BY_QUESTION[0];

  const handleAskAI = async () => {
    setAiError(null);
    setAiReflection(null);
    const prompt = `As a spiritual guide for AnimaMundi app, provide a 3-sentence reflection on the question: "${currentQuestion.textEN}" from a universal, non-denominational perspective. Be poetic and insightful. Respond in ${isIT ? 'Italian' : 'English'}.`;
    const result = await generateText(prompt);
    if (result) {
      setAiReflection(result);
    }
  };

  const handleBookmarkPerspective = (perspective: Perspective) => {
    const text = isIT ? perspective.textIT : perspective.textEN;
    if (!isBookmarked(text)) {
      addBookmark({ type: 'quote', text });
    }
  };

  const handleBookmarkAI = () => {
    if (aiReflection && !isBookmarked(aiReflection)) {
      addBookmark({ type: 'quote', text: aiReflection });
    }
  };

  return (
    <SacredBackground>
      <Header title={t.daily.title} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Daily Question Card */}
        <View style={styles.questionSection}>
          <View style={styles.questionBadge}>
            <Text style={styles.questionBadgeText}>
              {isIT ? 'Domanda del Giorno' : "Today's Question"}
            </Text>
          </View>
          <GlassCard borderColor={Colors.gold + '60'} padding={24} style={styles.questionCard}>
            <LinearGradient
              colors={['rgba(212,175,55,0.05)', 'transparent']}
              style={StyleSheet.absoluteFill}
            />
            <Text style={styles.questionEmoji}>🌟</Text>
            <Text style={styles.questionText}>
              {isIT ? currentQuestion.textIT : currentQuestion.textEN}
            </Text>
            <View style={styles.questionDivider} />
            <Text style={styles.questionMeditation}>
              {isIT
                ? 'Prenditi un momento per riflettere in silenzio...'
                : 'Take a moment to reflect in silence...'}
            </Text>
          </GlassCard>
        </View>

        {/* Perspectives section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t.daily.perspectives}</Text>
          <Text style={styles.sectionSubtitle}>
            {isIT ? 'Cosa dicono le tradizioni' : 'What the traditions say'}
          </Text>
        </View>

        <View style={styles.perspectivesContainer}>
          {currentPerspectives.map((perspective, index) => {
            const text = isIT ? perspective.textIT : perspective.textEN;
            const color = RELIGION_COLORS[perspective.religionColorKey as keyof typeof RELIGION_COLORS] || Colors.gold;
            return (
              <GlassCard
                key={index}
                borderColor={color + '50'}
                padding={16}
                style={styles.perspectiveCard}
              >
                <View style={styles.perspectiveHeader}>
                  <View style={styles.perspectiveReligion}>
                    <Text style={styles.perspectiveEmoji}>{perspective.emoji}</Text>
                    <Text style={[styles.perspectiveReligionName, { color }]}>
                      {perspective.religionKey}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleBookmarkPerspective(perspective)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="button"
                    accessibilityLabel={isBookmarked(text) ? 'Remove bookmark' : 'Add bookmark'}
                  >
                    <Ionicons
                      name={isBookmarked(text) ? 'bookmark' : 'bookmark-outline'}
                      size={18}
                      color={isBookmarked(text) ? Colors.gold : Colors.textDim}
                    />
                  </TouchableOpacity>
                </View>
                <View style={[styles.perspectiveAccent, { backgroundColor: color }]} />
                <Text style={styles.perspectiveText}>{text}</Text>
              </GlassCard>
            );
          })}
        </View>

        {/* AI Reflection section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t.daily.ai_reflection}</Text>
        </View>

        <View style={styles.aiContainer}>
          {!aiReflection && !aiLoading && !aiError && (
            <GlassCard borderColor={Colors.gold + '40'} padding={20} style={styles.aiPromptCard}>
              <Text style={styles.aiPromptText}>
                {isIT
                  ? "Chiedi all'intelligenza artificiale una riflessione personale su questa domanda spirituale"
                  : 'Ask the AI for a personal reflection on this spiritual question'}
              </Text>
              <TouchableOpacity
                onPress={handleAskAI}
                style={styles.aiButton}
                activeOpacity={0.85}
                accessibilityRole="button"
              >
                <LinearGradient
                  colors={[Colors.gold, Colors.amber, Colors.terracotta]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.aiButtonGradient}
                >
                  <Ionicons name="sparkles" size={18} color={Colors.darkNavy} style={{ marginRight: 8 }} />
                  <Text style={styles.aiButtonText}>{t.daily.ask_ai}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </GlassCard>
          )}

          {aiLoading && (
            <GlassCard borderColor={Colors.gold + '40'} padding={24} style={styles.aiLoadingCard}>
              <ActivityIndicator size="large" color={Colors.gold} />
              <Text style={styles.aiLoadingText}>{t.daily.generating}</Text>
            </GlassCard>
          )}

          {aiError && (
            <GlassCard borderColor={'rgba(255,80,80,0.4)'} padding={20} style={styles.aiErrorCard}>
              <Text style={styles.aiErrorText}>{aiError}</Text>
              <TouchableOpacity
                onPress={handleAskAI}
                style={styles.retryButton}
                accessibilityRole="button"
              >
                <Text style={styles.retryButtonText}>
                  {isIT ? 'Riprova' : 'Try again'}
                </Text>
              </TouchableOpacity>
            </GlassCard>
          )}

          {aiReflection && !aiLoading && (
            <GlassCard borderColor={Colors.gold + '60'} padding={20} style={styles.aiResultCard}>
              <View style={styles.aiResultHeader}>
                <View style={styles.aiResultBadge}>
                  <Ionicons name="sparkles" size={14} color={Colors.darkNavy} style={{ marginRight: 4 }} />
                  <Text style={styles.aiResultBadgeText}>AI</Text>
                </View>
                <TouchableOpacity
                  onPress={handleBookmarkAI}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityRole="button"
                >
                  <Ionicons
                    name={isBookmarked(aiReflection) ? 'bookmark' : 'bookmark-outline'}
                    size={18}
                    color={isBookmarked(aiReflection) ? Colors.gold : Colors.textDim}
                  />
                </TouchableOpacity>
              </View>
              <Text style={styles.aiReflectionText}>{aiReflection}</Text>
              <TouchableOpacity
                onPress={handleAskAI}
                style={styles.regenerateButton}
                accessibilityRole="button"
              >
                <Ionicons name="refresh-outline" size={14} color={Colors.textDim} style={{ marginRight: 4 }} />
                <Text style={styles.regenerateText}>
                  {isIT ? 'Rigenera' : 'Regenerate'}
                </Text>
              </TouchableOpacity>
            </GlassCard>
          )}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SacredBackground>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  questionSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  questionBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.glassBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.gold + '40',
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 12,
  },
  questionBadgeText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 10,
    color: Colors.gold,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  questionCard: {
    position: 'relative',
    overflow: 'hidden',
  },
  questionEmoji: {
    fontSize: 36,
    marginBottom: 14,
  },
  questionText: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    color: Colors.textPrimary,
    lineHeight: 32,
    marginBottom: 16,
  },
  questionDivider: {
    height: 1,
    backgroundColor: Colors.gold + '30',
    marginBottom: 12,
  },
  questionMeditation: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 12,
  },
  sectionTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 20,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.textDim,
  },
  perspectivesContainer: {
    paddingHorizontal: 16,
    gap: 12,
  },
  perspectiveCard: {
    marginBottom: 0,
  },
  perspectiveHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  perspectiveReligion: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  perspectiveEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  perspectiveReligionName: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 14,
  },
  perspectiveAccent: {
    height: 2,
    borderRadius: 1,
    width: 30,
    marginBottom: 10,
    opacity: 0.8,
  },
  perspectiveText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  aiContainer: {
    paddingHorizontal: 16,
  },
  aiPromptCard: {
    alignItems: 'center',
  },
  aiPromptText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  aiButton: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  aiButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 24,
  },
  aiButtonText: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 15,
    color: Colors.darkNavy,
  },
  aiLoadingCard: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  aiLoadingText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 16,
    fontStyle: 'italic',
  },
  aiErrorCard: {
    alignItems: 'center',
  },
  aiErrorText: {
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
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  retryButtonText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 13,
    color: Colors.gold,
  },
  aiResultCard: {
    marginBottom: 0,
  },
  aiResultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  aiResultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gold,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  aiResultBadgeText: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 11,
    color: Colors.darkNavy,
    letterSpacing: 0.5,
  },
  aiReflectionText: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 15,
    color: Colors.textPrimary,
    lineHeight: 26,
    marginBottom: 14,
    fontStyle: 'italic',
  },
  regenerateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
  },
  regenerateText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.textDim,
  },
  bottomSpacer: {
    height: 20,
  },
});
