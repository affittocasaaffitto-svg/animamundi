import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  TextInput,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, RELIGION_COLORS } from '@/constants/colors';
import { translations } from '@/constants/i18n';
import {
  religions,
  ALL_RELIGION_IDS,
  RELIGION_NAMES_IT,
  RELIGION_NAMES_EN,
} from '@/constants/religions';
import { useLanguage } from '@/context/LanguageContext';
import Header from '@/components/Header';
import GlassCard from '@/components/GlassCard';
import SacredBackground from '@/components/SacredBackground';
import type { ReligionId } from '@/types';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

type TabId = 'religions' | 'sacred_sites' | 'compare';

interface SacredSiteItem {
  religionId: ReligionId;
  nameEN: string;
  nameIT: string;
  city: string;
  country: string;
  emoji: string;
}

function buildSacredSitesList(): SacredSiteItem[] {
  const items: SacredSiteItem[] = [];
  for (const id of ALL_RELIGION_IDS) {
    const religion = religions[id];
    for (const place of religion.sacredPlaces) {
      items.push({
        religionId: id,
        nameEN: place.nameEN,
        nameIT: place.nameIT,
        city: place.city,
        country: place.country,
        emoji: place.emoji,
      });
    }
  }
  return items;
}

const ALL_SACRED_SITES = buildSacredSitesList();

function ReligionGridCard({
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
    <TouchableOpacity
      onPress={onPress}
      style={[styles.gridCard, { width: CARD_WIDTH }]}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={name}
    >
      <LinearGradient
        colors={[religion.gradientColors[0] + 'F0', religion.gradientColors[1] + 'CC']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gridCardGradient}
      >
        <View style={[styles.gridCardBorder, { borderColor: color + '40' }]}>
          <Text style={styles.gridEmoji}>{religion.emoji}</Text>
          <Text style={styles.gridSymbol}>{religion.symbol}</Text>
          <Text style={styles.gridName} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.gridDesc} numberOfLines={3}>
            {desc}
          </Text>
          <View style={[styles.gridColorBar, { backgroundColor: color }]} />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

function SacredSiteRow({
  site,
  isIT,
  onPress,
}: {
  site: SacredSiteItem;
  isIT: boolean;
  onPress: () => void;
}) {
  const color = RELIGION_COLORS[site.religionId];
  const religionName = isIT
    ? RELIGION_NAMES_IT[site.religionId]
    : RELIGION_NAMES_EN[site.religionId];

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} accessibilityRole="button">
      <GlassCard style={styles.siteRow} borderColor={color + '50'} padding={14}>
        <View style={styles.siteRowInner}>
          <Text style={styles.siteEmoji}>{site.emoji}</Text>
          <View style={styles.siteInfo}>
            <Text style={styles.siteName} numberOfLines={1}>
              {isIT ? site.nameIT : site.nameEN}
            </Text>
            <Text style={styles.siteLocation}>
              {site.city}, {site.country}
            </Text>
          </View>
          <View style={[styles.siteReligionBadge, { backgroundColor: color + '25', borderColor: color + '50' }]}>
            <Text style={[styles.siteReligionText, { color }]} numberOfLines={1}>
              {religionName}
            </Text>
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}

export default function ExploreScreen() {
  const { isIT, language } = useLanguage();
  const t = translations[language];
  const [activeTab, setActiveTab] = useState<TabId>('religions');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredReligions = useMemo(() => {
    if (!searchQuery.trim()) return ALL_RELIGION_IDS;
    const q = searchQuery.toLowerCase();
    return ALL_RELIGION_IDS.filter((id) => {
      const nameIT = RELIGION_NAMES_IT[id].toLowerCase();
      const nameEN = RELIGION_NAMES_EN[id].toLowerCase();
      return nameIT.includes(q) || nameEN.includes(q);
    });
  }, [searchQuery]);

  const filteredSites = useMemo(() => {
    if (!searchQuery.trim()) return ALL_SACRED_SITES;
    const q = searchQuery.toLowerCase();
    return ALL_SACRED_SITES.filter((site) => {
      return (
        site.nameIT.toLowerCase().includes(q) ||
        site.nameEN.toLowerCase().includes(q) ||
        site.city.toLowerCase().includes(q) ||
        site.country.toLowerCase().includes(q)
      );
    });
  }, [searchQuery]);

  const tabs: { id: TabId; label: string }[] = [
    { id: 'religions', label: isIT ? 'Religioni' : 'Religions' },
    { id: 'sacred_sites', label: isIT ? 'Luoghi Sacri' : 'Sacred Sites' },
    { id: 'compare', label: isIT ? 'Confronta' : 'Compare' },
  ];

  return (
    <SacredBackground>
      <Header title={t.explore.title} />

      {/* Search bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={Colors.textDim} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={isIT ? 'Cerca...' : 'Search...'}
            placeholderTextColor={Colors.textDim}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel={isIT ? 'Cerca religioni' : 'Search religions'}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close-circle" size={18} color={Colors.textDim} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Tab pills */}
      <View style={styles.tabContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScroll}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              style={[styles.tabPill, activeTab === tab.id && styles.tabPillActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: activeTab === tab.id }}
            >
              {activeTab === tab.id ? (
                <LinearGradient
                  colors={[Colors.gold, Colors.amber]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.tabPillGradient}
                >
                  <Text style={styles.tabTextActive}>{tab.label}</Text>
                </LinearGradient>
              ) : (
                <Text style={styles.tabText}>{tab.label}</Text>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Content */}
      {activeTab === 'religions' && (
        <FlatList
          data={filteredReligions}
          numColumns={2}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.gridContainer}
          columnWrapperStyle={styles.gridRow}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <ReligionGridCard
              religionId={item}
              isIT={isIT}
              onPress={() => router.push(`/religion/${item}`)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                {isIT ? 'Nessun risultato trovato' : 'No results found'}
              </Text>
            </View>
          }
        />
      )}

      {activeTab === 'sacred_sites' && (
        <FlatList
          data={filteredSites}
          keyExtractor={(item, index) => `${item.religionId}-${item.nameEN}-${index}`}
          contentContainerStyle={styles.sitesContainer}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <SacredSiteRow
              site={item}
              isIT={isIT}
              onPress={() => router.push(`/religion/${item.religionId}`)}
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.siteSeparator} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                {isIT ? 'Nessun risultato trovato' : 'No results found'}
              </Text>
            </View>
          }
        />
      )}

      {activeTab === 'compare' && (
        <ScrollView contentContainerStyle={styles.compareContainer} showsVerticalScrollIndicator={false}>
          <GlassCard style={styles.compareHeroCard} padding={28}>
            <Text style={styles.compareHeroEmoji}>⚖️</Text>
            <Text style={styles.compareHeroTitle}>
              {isIT ? 'Confronta le Tradizioni' : 'Compare Traditions'}
            </Text>
            <Text style={styles.compareHeroDesc}>
              {isIT
                ? 'Esplora le similitudini e le differenze tra le grandi tradizioni spirituali del mondo'
                : 'Explore the similarities and differences between the great spiritual traditions of the world'}
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/comparison')}
              style={styles.compareButton}
              activeOpacity={0.85}
              accessibilityRole="button"
            >
              <LinearGradient
                colors={[Colors.gold, Colors.amber]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.compareButtonGradient}
              >
                <Text style={styles.compareButtonText}>
                  {isIT ? 'Inizia il Confronto' : 'Start Comparison'}
                </Text>
                <Ionicons name="git-compare-outline" size={18} color={Colors.darkNavy} style={{ marginLeft: 8 }} />
              </LinearGradient>
            </TouchableOpacity>
          </GlassCard>

          {/* Religion pairs preview */}
          <Text style={styles.pairsTitle}>
            {isIT ? 'Combinazioni popolari' : 'Popular comparisons'}
          </Text>
          {[
            ['christianity', 'islam'],
            ['buddhism', 'hinduism'],
            ['taoism', 'shintoism'],
          ].map(([a, b]) => {
            const rA = religions[a as ReligionId];
            const rB = religions[b as ReligionId];
            const nameA = isIT ? RELIGION_NAMES_IT[a as ReligionId] : RELIGION_NAMES_EN[a as ReligionId];
            const nameB = isIT ? RELIGION_NAMES_IT[b as ReligionId] : RELIGION_NAMES_EN[b as ReligionId];
            return (
              <TouchableOpacity
                key={`${a}-${b}`}
                onPress={() => router.push('/comparison')}
                activeOpacity={0.8}
                accessibilityRole="button"
              >
                <GlassCard style={styles.pairCard} padding={16}>
                  <View style={styles.pairCardInner}>
                    <View style={styles.pairReligion}>
                      <Text style={styles.pairEmoji}>{rA.emoji}</Text>
                      <Text style={styles.pairName}>{nameA}</Text>
                    </View>
                    <View style={styles.pairVsContainer}>
                      <Text style={styles.pairVs}>vs</Text>
                    </View>
                    <View style={styles.pairReligion}>
                      <Text style={styles.pairEmoji}>{rB.emoji}</Text>
                      <Text style={styles.pairName}>{nameB}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={Colors.textDim} />
                  </View>
                </GlassCard>
              </TouchableOpacity>
            );
          })}
          <View style={{ height: 30 }} />
        </ScrollView>
      )}
    </SacredBackground>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.glassBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.gold + '50',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: Colors.textPrimary,
    padding: 0,
  },
  tabContainer: {
    paddingBottom: 12,
  },
  tabScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tabPill: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.3)',
    overflow: 'hidden',
  },
  tabPillActive: {
    borderColor: Colors.gold,
  },
  tabPillGradient: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
  },
  tabText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 13,
    color: Colors.textSecondary,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  tabTextActive: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 13,
    color: Colors.darkNavy,
  },
  gridContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  gridCard: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  gridCardGradient: {
    minHeight: 180,
  },
  gridCardBorder: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    minHeight: 180,
    position: 'relative',
  },
  gridEmoji: {
    fontSize: 30,
    marginBottom: 4,
  },
  gridSymbol: {
    fontSize: 16,
    marginBottom: 6,
    opacity: 0.6,
  },
  gridName: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 14,
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  gridDesc: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 16,
    flex: 1,
  },
  gridColorBar: {
    height: 3,
    borderRadius: 2,
    marginTop: 8,
    opacity: 0.8,
  },
  sitesContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  siteRow: {
    marginBottom: 0,
  },
  siteRowInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  siteEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  siteInfo: {
    flex: 1,
  },
  siteName: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 14,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  siteLocation: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  siteReligionBadge: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    maxWidth: 90,
  },
  siteReligionText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 10,
    textAlign: 'center',
  },
  siteSeparator: {
    height: 8,
  },
  compareContainer: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  compareHeroCard: {
    alignItems: 'center',
    marginBottom: 24,
  },
  compareHeroEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  compareHeroTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    color: Colors.textPrimary,
    marginBottom: 10,
    textAlign: 'center',
  },
  compareHeroDesc: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  compareButton: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  compareButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 24,
  },
  compareButtonText: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 15,
    color: Colors.darkNavy,
  },
  pairsTitle: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 13,
    color: Colors.textDim,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  pairCard: {
    marginBottom: 10,
  },
  pairCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pairReligion: {
    flex: 1,
    alignItems: 'center',
  },
  pairEmoji: {
    fontSize: 26,
    marginBottom: 4,
  },
  pairName: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  pairVsContainer: {
    paddingHorizontal: 12,
  },
  pairVs: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 12,
    color: Colors.textDim,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: Colors.textDim,
  },
});
