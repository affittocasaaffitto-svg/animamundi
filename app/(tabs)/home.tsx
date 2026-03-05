import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, RELIGION_COLORS } from '@/constants/colors';
import { translations } from '@/constants/i18n';
import { religions, ALL_RELIGION_IDS, RELIGION_NAMES_IT, RELIGION_NAMES_EN } from '@/constants/religions';
import { useLanguage } from '@/context/LanguageContext';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import GlassCard from '@/components/GlassCard';
import SacredBackground from '@/components/SacredBackground';
import type { ReligionId } from '@/types';

const { width } = Dimensions.get('window');

interface FactItem {
  id: string;
  emoji: string;
  textIT: string;
  textEN: string;
  religionId?: ReligionId;
}

const FACTS: FactItem[] = [
  {
    id: 'f1',
    emoji: '🕉️',
    textIT: "L'induismo è la più antica religione ancora praticata, con oltre 4000 anni di storia",
    textEN: "Hinduism is the world's oldest living religion, with over 4,000 years of history",
    religionId: 'hinduism',
  },
  {
    id: 'f2',
    emoji: '☸️',
    textIT: 'Il Buddismo non prevede un Dio creatore ma si concentra sulla liberazione dalla sofferenza',
    textEN: "Buddhism doesn't have a creator God but focuses on liberation from suffering",
    religionId: 'buddhism',
  },
  {
    id: 'f3',
    emoji: '☪️',
    textIT: "L'Islam significa 'sottomissione alla volontà di Dio'",
    textEN: "Islam means 'submission to the will of God'",
    religionId: 'islam',
  },
  {
    id: 'f4',
    emoji: '☯️',
    textIT: 'Il Taoismo insegna che la vera sapienza viene dal non agire (Wu Wei)',
    textEN: 'Taoism teaches that true wisdom comes from non-action (Wu Wei)',
    religionId: 'taoism',
  },
  {
    id: 'f5',
    emoji: '⛩️',
    textIT: 'Lo Shintoismo riconosce gli spiriti (kami) in tutti gli elementi naturali',
    textEN: 'Shintoism recognizes spirits (kami) in all natural elements',
    religionId: 'shintoism',
  },
  {
    id: 'f6',
    emoji: '🪯',
    textIT: 'Il Sikhismo fu fondato nel 1469 da Guru Nanak nel Punjab',
    textEN: 'Sikhism was founded in 1469 by Guru Nanak in Punjab',
    religionId: 'sikhism',
  },
  {
    id: 'f7',
    emoji: '🔥',
    textIT: 'Il Zoroastrismo è una delle prime religioni monoteiste della storia',
    textEN: "Zoroastrianism is one of the world's first monotheistic religions",
    religionId: 'zoroastrianism',
  },
  {
    id: 'f8',
    emoji: '🌿',
    textIT: "L'Animismo è la più antica forma di spiritualità umana",
    textEN: 'Animism is the oldest form of human spirituality',
    religionId: 'animism',
  },
];

function FactCard({
  fact,
  isIT,
  onBookmark,
  bookmarked,
}: {
  fact: FactItem;
  isIT: boolean;
  onBookmark: () => void;
  bookmarked: boolean;
}) {
  const accentColor = fact.religionId ? RELIGION_COLORS[fact.religionId] : Colors.gold;
  return (
    <GlassCard
      style={styles.factCard}
      borderColor={accentColor + '60'}
      padding={16}
    >
      <View style={styles.factCardInner}>
        <View style={[styles.factAccentBar, { backgroundColor: accentColor }]} />
        <View style={styles.factContent}>
          <Text style={styles.factEmoji}>{fact.emoji}</Text>
          <Text style={styles.factText} numberOfLines={4}>
            {isIT ? fact.textIT : fact.textEN}
          </Text>
        </View>
        <TouchableOpacity
          onPress={onBookmark}
          style={styles.bookmarkBtn}
          accessibilityRole="button"
          accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={bookmarked ? 'bookmark' : 'bookmark-outline'}
            size={20}
            color={bookmarked ? Colors.gold : Colors.textDim}
          />
        </TouchableOpacity>
      </View>
    </GlassCard>
  );
}

function ReligionCard({
  religionId,
  isIT,
  onPress,
}: {
  religionId: ReligionId;
  isIT: boolean;
  onPress: () => void;
}) {
  const religion = religions[religionId];
  const color = RELIGION_COLORS[religionId];
  const name = isIT ? RELIGION_NAMES_IT[religionId] : RELIGION_NAMES_EN[religionId];
  const desc = isIT ? religion.shortDescIT : religion.shortDescEN;

  return (
    <TouchableOpacity onPress={onPress} style={styles.religionCard} activeOpacity={0.8}>
      <LinearGradient
        colors={[religion.gradientColors[0] + 'EE', religion.gradientColors[1] + 'CC']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.religionCardGradient}
      >
        <View style={[styles.religionCardBorder, { borderColor: color + '50' }]}>
          <Text style={styles.religionEmoji}>{religion.emoji}</Text>
          <Text style={styles.religionName} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.religionDesc} numberOfLines={2}>
            {desc}
          </Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const { isIT, language } = useLanguage();
  const { quizCompleted, topMatch, addBookmark, isBookmarked } = useApp();
  const t = translations[language];

  const topMatchName = topMatch
    ? isIT
      ? RELIGION_NAMES_IT[topMatch]
      : RELIGION_NAMES_EN[topMatch]
    : null;

  const handleFactBookmark = (fact: FactItem) => {
    const text = isIT ? fact.textIT : fact.textEN;
    if (isBookmarked(text)) {
      // Find bookmark by text to remove - handled via isBookmarked check
      // We need a different approach - just add if not bookmarked
    } else {
      addBookmark({
        type: 'fact',
        text,
        religionId: fact.religionId,
      });
    }
  };

  return (
    <SacredBackground>
      <Header />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          {quizCompleted && topMatch ? (
            <View style={styles.heroCompleted}>
              <Text style={styles.heroGreeting}>
                {isIT ? 'Benvenuto, Pellegrino' : 'Welcome, Pilgrim'}
              </Text>
              <View style={styles.heroTopMatch}>
                <Text style={styles.heroTopMatchLabel}>
                  {isIT ? 'La tua anima risuona con' : 'Your soul resonates with'}
                </Text>
                <View style={styles.heroTopMatchRow}>
                  <Text style={styles.heroTopMatchEmoji}>{religions[topMatch].symbol}</Text>
                  <Text style={[styles.heroTopMatchName, { color: RELIGION_COLORS[topMatch] }]}>
                    {topMatchName}
                  </Text>
                </View>
              </View>
            </View>
          ) : (
            <GlassCard style={styles.heroCard} padding={24}>
              <Text style={styles.heroTitle}>
                {isIT
                  ? 'Scopri la tua affinità spirituale'
                  : 'Discover your spiritual affinity'}
              </Text>
              <Text style={styles.heroSubtitle}>
                {isIT
                  ? 'Rispondi a 20 domande per trovare la tua via spirituale'
                  : 'Answer 20 questions to find your spiritual path'}
              </Text>
              <TouchableOpacity
                onPress={() => router.push('/quiz')}
                style={styles.quizButton}
                accessibilityRole="button"
              >
                <LinearGradient
                  colors={[Colors.gold, Colors.amber]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.quizButtonGradient}
                >
                  <Text style={styles.quizButtonText}>
                    {isIT ? 'Prendi il Quiz' : 'Take the Quiz'}
                  </Text>
                  <Ionicons name="arrow-forward" size={16} color={Colors.darkNavy} style={{ marginLeft: 6 }} />
                </LinearGradient>
              </TouchableOpacity>
            </GlassCard>
          )}
        </View>

        {/* Did You Know section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t.home.did_you_know}</Text>
          <Text style={styles.sectionSubtitle}>
            {isIT ? 'Curiosità spirituali' : 'Spiritual curiosities'}
          </Text>
        </View>
        <FlatList
          data={FACTS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.factsList}
          renderItem={({ item }) => {
            const text = isIT ? item.textIT : item.textEN;
            return (
              <FactCard
                fact={item}
                isIT={isIT}
                bookmarked={isBookmarked(text)}
                onBookmark={() => handleFactBookmark(item)}
              />
            );
          }}
          scrollEnabled
          nestedScrollEnabled
        />

        {/* Explore Religions section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t.home.explore_religions}</Text>
          <Text style={styles.sectionSubtitle}>
            {isIT ? 'Scopri le tradizioni spirituali' : 'Discover spiritual traditions'}
          </Text>
        </View>
        <FlatList
          data={ALL_RELIGION_IDS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.religionsList}
          renderItem={({ item }) => (
            <ReligionCard
              religionId={item}
              isIT={isIT}
              onPress={() => router.push(`/religion/${item}`)}
            />
          )}
          scrollEnabled
          nestedScrollEnabled
        />

        {/* Compare religions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t.home.compare}</Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/comparison')}
          style={styles.compareCard}
          activeOpacity={0.85}
          accessibilityRole="button"
        >
          <GlassCard borderColor={Colors.gold + '60'} padding={20}>
            <View style={styles.compareCardInner}>
              <View style={styles.compareIconsRow}>
                <Text style={styles.compareIcon}>☯️</Text>
                <Text style={styles.compareVs}>vs</Text>
                <Text style={styles.compareIcon}>✝️</Text>
              </View>
              <View style={styles.compareTextContainer}>
                <Text style={styles.compareTitle}>
                  {isIT ? 'Confronta le religioni' : 'Compare Religions'}
                </Text>
                <Text style={styles.compareSubtitle}>
                  {isIT
                    ? 'Esplora le similitudini e le differenze'
                    : 'Explore similarities and differences'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={Colors.gold} />
            </View>
          </GlassCard>
        </TouchableOpacity>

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
  heroSection: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  heroCard: {
    width: '100%',
  },
  heroCompleted: {
    paddingHorizontal: 4,
  },
  heroGreeting: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 28,
    color: Colors.gold,
    marginBottom: 12,
  },
  heroTopMatch: {
    backgroundColor: Colors.glassBg,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  heroTopMatchLabel: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  heroTopMatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroTopMatchEmoji: {
    fontSize: 28,
    marginRight: 10,
  },
  heroTopMatchName: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 24,
  },
  heroTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    color: Colors.textPrimary,
    marginBottom: 10,
    lineHeight: 30,
  },
  heroSubtitle: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 18,
    lineHeight: 20,
  },
  quizButton: {
    alignSelf: 'flex-start',
    borderRadius: 24,
    overflow: 'hidden',
  },
  quizButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
  },
  quizButtonText: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 14,
    color: Colors.darkNavy,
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
  factsList: {
    paddingHorizontal: 16,
    paddingBottom: 4,
    gap: 12,
  },
  factCard: {
    width: width * 0.72,
    minHeight: 130,
  },
  factCardInner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  factAccentBar: {
    width: 3,
    borderRadius: 2,
    marginRight: 10,
    alignSelf: 'stretch',
    minHeight: 70,
  },
  factContent: {
    flex: 1,
  },
  factEmoji: {
    fontSize: 22,
    marginBottom: 8,
  },
  factText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  bookmarkBtn: {
    paddingLeft: 8,
    paddingTop: 2,
  },
  religionsList: {
    paddingHorizontal: 16,
    paddingBottom: 4,
    gap: 12,
  },
  religionCard: {
    width: width * 0.42,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  religionCardGradient: {
    width: '100%',
    minHeight: 160,
  },
  religionCardBorder: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    minHeight: 160,
    justifyContent: 'center',
  },
  religionEmoji: {
    fontSize: 36,
    marginBottom: 10,
  },
  religionName: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 14,
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  religionDesc: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  compareCard: {
    marginHorizontal: 16,
  },
  compareCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  compareIconsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 14,
  },
  compareIcon: {
    fontSize: 26,
  },
  compareVs: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 11,
    color: Colors.textDim,
    marginHorizontal: 4,
  },
  compareTextContainer: {
    flex: 1,
  },
  compareTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 16,
    color: Colors.textPrimary,
    marginBottom: 3,
  },
  compareSubtitle: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  bottomSpacer: {
    height: 20,
  },
});
