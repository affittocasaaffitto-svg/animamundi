import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import GlassCard from '@/components/GlassCard';
import { Colors } from '@/constants/colors';
import { useLanguage } from '@/context/LanguageContext';
import { useApp } from '@/context/AppContext';
import { religions, ReligionData } from '@/constants/religions';
import { translations } from '@/constants/i18n';
import { ReligionId } from '@/types';

const { width } = Dimensions.get('window');

type TabId = 'origins' | 'beliefs' | 'practice' | 'sacred_places' | 'celebrations' | 'wisdom';

const TAB_IDS: TabId[] = ['origins', 'beliefs', 'practice', 'sacred_places', 'celebrations', 'wisdom'];

interface ReligionDetailProps {
  religion: ReligionData;
  isIT: boolean;
  addBookmark: (bookmark: { type: 'quote' | 'fact'; text: string; religionId?: ReligionId }) => void;
  isBookmarked: (text: string) => boolean;
}

function OriginsTab({ religion, isIT }: Pick<ReligionDetailProps, 'religion' | 'isIT'>) {
  return (
    <View style={styles.tabContent}>
      <GlassCard style={styles.sectionCard} padding={20}>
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

      <GlassCard style={styles.sectionCard} padding={20}>
        <Text style={styles.sectionTitle}>{isIT ? 'Le Origini' : 'Origins'}</Text>
        <Text style={styles.bodyText}>{isIT ? religion.originsIT : religion.originsEN}</Text>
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
      {religion.coreBeliefs.map((belief, i) => (
        <GlassCard key={i} style={styles.beliefCard} padding={18}>
          <View style={styles.beliefHeader}>
            <View style={styles.beliefNumberBadge}>
              <Text style={styles.beliefNumber}>{i + 1}</Text>
            </View>
            <Text style={styles.beliefTitle}>{isIT ? belief.titleIT : belief.titleEN}</Text>
          </View>
          <Text style={styles.beliefText}>{isIT ? belief.textIT : belief.textEN}</Text>
        </GlassCard>
      ))}
    </View>
  );
}

function PracticeTab({ religion, isIT }: Pick<ReligionDetailProps, 'religion' | 'isIT'>) {
  const t = translations[isIT ? 'it' : 'en'];
  return (
    <View style={styles.tabContent}>
      <Text style={styles.tabSectionTitle}>{t.religion.practice}</Text>
      {religion.practices.map((practice, i) => (
        <GlassCard key={i} style={styles.practiceCard} padding={18}>
          <Text style={styles.practiceName}>{isIT ? practice.nameIT : practice.nameEN}</Text>
          <Text style={styles.practiceDesc}>{isIT ? practice.descIT : practice.descEN}</Text>
        </GlassCard>
      ))}
    </View>
  );
}

function SacredPlacesTab({ religion, isIT }: Pick<ReligionDetailProps, 'religion' | 'isIT'>) {
  const t = translations[isIT ? 'it' : 'en'];
  return (
    <View style={styles.tabContent}>
      <Text style={styles.tabSectionTitle}>{t.religion.sacred_places}</Text>
      <View style={styles.placesGrid}>
        {religion.sacredPlaces.map((place, i) => (
          <GlassCard key={i} style={styles.placeCard} padding={16}>
            <Text style={styles.placeEmoji}>{place.emoji}</Text>
            <Text style={styles.placeName}>{isIT ? place.nameIT : place.nameEN}</Text>
            <Text style={styles.placeLocation}>{place.city}, {place.country}</Text>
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
      {sorted.map((cel, i) => (
        <View key={i} style={styles.celebrationRow}>
          <View style={styles.celebrationTimeline}>
            <View style={styles.timelineDot} />
            {i < sorted.length - 1 && <View style={styles.timelineLine} />}
          </View>
          <GlassCard style={styles.celebrationCard} padding={16}>
            <Text style={styles.celebrationMonth}>
              {monthNames[cel.month]?.[isIT ? 'it' : 'en'] ?? cel.month}
            </Text>
            <Text style={styles.celebrationName}>{isIT ? cel.nameIT : cel.nameEN}</Text>
            <Text style={styles.celebrationDesc}>{isIT ? cel.descIT : cel.descEN}</Text>
          </GlassCard>
        </View>
      ))}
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

      {wisdomItems.map(({ key, emoji, label }) => {
        const text = isIT ? religion.wisdom[key].it : religion.wisdom[key].en;
        const bookmarked = isBookmarked(text);
        return (
          <GlassCard key={key} style={styles.wisdomCard} padding={20}>
            <View style={styles.wisdomHeader}>
              <Text style={styles.wisdomEmoji}>{emoji}</Text>
              <Text style={styles.wisdomLabel}>{label}</Text>
              <TouchableOpacity
                onPress={() => handleBookmarkWisdom(key)}
                style={styles.bookmarkButton}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
              >
                <Text style={styles.bookmarkIcon}>{bookmarked ? '🔖' : '📄'}</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.wisdomText}>{text}</Text>
            <TouchableOpacity onPress={() => handleBookmarkWisdom(key)} activeOpacity={0.75}>
              <Text style={[styles.saveTeachingText, bookmarked && styles.saveTeachingTextSaved]}>
                {bookmarked
                  ? (isIT ? '✓ Salvato' : '✓ Saved')
                  : (isIT ? 'Salva questo insegnamento' : 'Save this teaching')}
              </Text>
            </TouchableOpacity>
          </GlassCard>
        );
      })}

      <GlassCard
        style={styles.quoteCard}
        padding={24}
        borderColor={`${religion.primaryColor}60`}
      >
        <Text style={styles.quoteDecor}>{'\u201C'}</Text>
        <Text style={styles.quoteText}>{religion.wisdom.quote.text}</Text>
        <Text style={styles.quoteAuthor}>— {religion.wisdom.quote.author}</Text>
        <TouchableOpacity
          onPress={handleBookmarkQuote}
          style={styles.quoteBookmarkBtn}
          activeOpacity={0.75}
        >
          <LinearGradient
            colors={[Colors.gold, Colors.amber]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.quoteBookmarkGradient}
          >
            <Text style={styles.quoteBookmarkText}>
              {isBookmarked(quoteText)
                ? (isIT ? '✓ Salvato' : '✓ Saved')
                : (isIT ? 'Salva la Citazione' : 'Save Quote')}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </GlassCard>
    </View>
  );
}

export default function ReligionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { isIT, language } = useLanguage();
  const { addBookmark, isBookmarked } = useApp();
  const t = translations[language];

  const [activeTab, setActiveTab] = useState<TabId>('origins');
  const tabScrollRef = useRef<ScrollView>(null);

  const religionData = id ? religions[id as ReligionId] : null;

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
  const religionName = isIT ? religion.nameIT : religion.nameEN;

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

  return (
    <View style={styles.screen}>
      {/* Hero Section */}
      <LinearGradient
        colors={religion.gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.hero, { paddingTop: insets.top }]}
      >
        <View style={styles.heroTopBar}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.heroBackButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel={isIT ? 'Indietro' : 'Back'}
          >
            <Text style={styles.heroBackArrow}>‹</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.heroContent}>
          <Text style={styles.heroEmoji}>{religion.symbol}</Text>
          <Text style={styles.heroName}>{religionName}</Text>
          <Text style={styles.heroShortDesc}>
            {isIT ? religion.shortDescIT : religion.shortDescEN}
          </Text>

          <View style={styles.heroMetaRow}>
            <View style={styles.heroMetaPill}>
              <Text style={styles.heroMetaText}>
                {religion.followersM}M {isIT ? 'fedeli' : 'followers'}
              </Text>
            </View>
            <View style={styles.heroMetaPill}>
              <Text style={styles.heroMetaText}>{religion.foundedYear}</Text>
            </View>
            <View style={styles.heroMetaPill}>
              <Text style={styles.heroMetaText}>
                {isIT ? religion.founderIT : religion.founderEN}
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Tabs */}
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
                  backgroundColor: religion.primaryColor + '30',
                  borderColor: religion.primaryColor,
                },
              ]}
              accessibilityRole="tab"
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && { color: religion.primaryColor },
                ]}
              >
                {tabLabels[tab]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.contentScroll}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: insets.bottom + 24 },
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
  hero: {
    paddingBottom: 28,
  },
  heroTopBar: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
  },
  heroBackButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  heroBackArrow: {
    fontSize: 28,
    color: Colors.white,
    lineHeight: 32,
    marginTop: -2,
  },
  heroContent: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  heroEmoji: {
    fontSize: 80,
    marginBottom: 12,
    textAlign: 'center',
  },
  heroName: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 32,
    color: Colors.white,
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  heroShortDesc: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  heroMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  heroMetaPill: {
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  heroMetaText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
  },
  tabsWrapper: {
    backgroundColor: Colors.darkNavy,
    borderBottomWidth: 1,
    borderBottomColor: Colors.glassBorder,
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
    borderColor: Colors.glassBorder,
    backgroundColor: 'transparent',
  },
  tabText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
    letterSpacing: 0.3,
  },
  contentScroll: {
    flex: 1,
    backgroundColor: Colors.darkNavy,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  tabContent: {
    gap: 16,
  },
  sectionCard: {
    marginBottom: 0,
  },
  sectionTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 18,
    color: Colors.gold,
    marginBottom: 12,
  },
  tabSectionTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 20,
    color: Colors.gold,
    marginBottom: 4,
  },
  bodyText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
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
    marginTop: 4,
  },
  conceptTag: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    backgroundColor: Colors.glassBg,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  conceptTagText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  beliefCard: {
    marginBottom: 0,
  },
  beliefHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 12,
  },
  beliefNumberBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.glassBg,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  beliefNumber: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 12,
    color: Colors.gold,
  },
  beliefTitle: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 15,
    color: Colors.textPrimary,
    flex: 1,
  },
  beliefText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 21,
  },
  practiceCard: {
    marginBottom: 0,
  },
  practiceName: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 15,
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  practiceDesc: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 21,
  },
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
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 13,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  placeLocation: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.gold,
    textAlign: 'center',
    marginBottom: 8,
  },
  placeDesc: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.textDim,
    textAlign: 'center',
    lineHeight: 17,
  },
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
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.gold,
    borderWidth: 1,
    borderColor: Colors.amber,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: Colors.glassBorder,
    marginTop: 4,
    marginBottom: -16,
  },
  celebrationCard: {
    flex: 1,
  },
  celebrationMonth: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 10,
    color: Colors.gold,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  celebrationName: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 15,
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  celebrationDesc: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
  wisdomCard: {
    marginBottom: 0,
  },
  wisdomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  wisdomEmoji: {
    fontSize: 24,
  },
  wisdomLabel: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 16,
    color: Colors.gold,
    flex: 1,
  },
  bookmarkButton: {
    padding: 4,
  },
  bookmarkIcon: {
    fontSize: 18,
  },
  wisdomText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  saveTeachingText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.gold,
    textDecorationLine: 'underline',
  },
  saveTeachingTextSaved: {
    color: Colors.success,
    textDecorationLine: 'none',
  },
  quoteCard: {
    alignItems: 'center',
    marginBottom: 0,
  },
  quoteDecor: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 60,
    color: Colors.gold,
    opacity: 0.3,
    lineHeight: 48,
    marginBottom: 4,
  },
  quoteText: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 16,
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 26,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  quoteAuthor: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 20,
  },
  quoteBookmarkBtn: {
    alignSelf: 'center',
    borderRadius: 50,
    overflow: 'hidden',
  },
  quoteBookmarkGradient: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 50,
  },
  quoteBookmarkText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 13,
    color: Colors.darkNavy,
  },
});
