import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, G } from 'react-native-svg';
import { Colors, RELIGION_COLORS } from '@/constants/colors';
import { translations } from '@/constants/i18n';
import {
  religions,
  RELIGION_NAMES_IT,
  RELIGION_NAMES_EN,
} from '@/constants/religions';
import { useLanguage } from '@/context/LanguageContext';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import GlassCard from '@/components/GlassCard';
import SacredBackground from '@/components/SacredBackground';
import AffinityChart from '@/components/AffinityChart';
import type { Bookmark } from '@/types';


function LotusEmpty() {
  const cx = 100;
  const cy = 100;
  return (
    <Svg width={200} height={200}>
      <G opacity={0.25}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
          const rad = (angle * Math.PI) / 180;
          const px = cx + 30 * Math.cos(rad);
          const py = cy + 30 * Math.sin(rad);
          return <Circle key={i} cx={px} cy={py} r={22} fill={Colors.gold} opacity={0.5} />;
        })}
        {[20, 40, 60, 80].map((r, i) => (
          <Circle key={`ring-${i}`} cx={cx} cy={cy} r={r} stroke={Colors.gold} strokeWidth={0.8} fill="none" opacity={0.4} />
        ))}
        <Circle cx={cx} cy={cy} r={12} fill={Colors.gold} opacity={0.8} />
        <Circle cx={cx} cy={cy} r={5} fill={Colors.darkNavy} opacity={0.9} />
      </G>
    </Svg>
  );
}

function BookmarkCard({
  bookmark,
  onDelete,
  isIT,
}: {
  bookmark: Bookmark;
  onDelete: () => void;
  isIT: boolean;
}) {
  const religionColor = bookmark.religionId
    ? RELIGION_COLORS[bookmark.religionId]
    : Colors.gold;
  const religionName = bookmark.religionId
    ? isIT
      ? RELIGION_NAMES_IT[bookmark.religionId]
      : RELIGION_NAMES_EN[bookmark.religionId]
    : null;

  return (
    <GlassCard borderColor={religionColor + '50'} padding={14} style={styles.bookmarkCard}>
      <View style={styles.bookmarkInner}>
        <View style={[styles.bookmarkAccent, { backgroundColor: religionColor }]} />
        <View style={styles.bookmarkContent}>
          {religionName && (
            <View style={[styles.religionBadge, { backgroundColor: religionColor + '20', borderColor: religionColor + '50' }]}>
              <Text style={[styles.religionBadgeText, { color: religionColor }]}>
                {bookmark.religionId ? religions[bookmark.religionId].emoji : ''} {religionName}
              </Text>
            </View>
          )}
          <Text style={styles.bookmarkText} numberOfLines={4}>
            {bookmark.text}
          </Text>
          <Text style={styles.bookmarkDate}>
            {new Date(bookmark.timestamp).toLocaleDateString(isIT ? 'it-IT' : 'en-US', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </Text>
        </View>
        <TouchableOpacity
          onPress={onDelete}
          style={styles.deleteButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={isIT ? 'Rimuovi segnalibro' : 'Remove bookmark'}
        >
          <Ionicons name="trash-outline" size={16} color={Colors.textDim} />
        </TouchableOpacity>
      </View>
    </GlassCard>
  );
}

function SettingsSection({ isIT }: { isIT: boolean }) {
  const { language, setLanguage } = useLanguage();

  return (
    <GlassCard style={styles.settingsCard} padding={20}>
      <Text style={styles.settingsTitle}>
        {isIT ? 'Impostazioni' : 'Settings'}
      </Text>

      {/* Language setting */}
      <View style={styles.settingRow}>
        <View style={styles.settingInfo}>
          <Ionicons name="language-outline" size={18} color={Colors.gold} style={{ marginRight: 10 }} />
          <Text style={styles.settingLabel}>
            {isIT ? 'Lingua' : 'Language'}
          </Text>
        </View>
        <View style={styles.languagePicker}>
          <TouchableOpacity
            onPress={() => setLanguage('it')}
            style={[styles.langOption, language === 'it' && styles.langOptionActive]}
            accessibilityRole="button"
          >
            <Text style={[styles.langOptionText, language === 'it' && styles.langOptionTextActive]}>
              IT
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setLanguage('en')}
            style={[styles.langOption, language === 'en' && styles.langOptionActive]}
            accessibilityRole="button"
          >
            <Text style={[styles.langOptionText, language === 'en' && styles.langOptionTextActive]}>
              EN
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* About row */}
      <View style={[styles.settingRow, { marginBottom: 0 }]}>
        <View style={styles.settingInfo}>
          <Ionicons name="information-circle-outline" size={18} color={Colors.gold} style={{ marginRight: 10 }} />
          <Text style={styles.settingLabel}>
            AnimaMundi v1.0
          </Text>
        </View>
        <Text style={styles.settingValue}>
          {isIT ? 'Scopri · Illuminati' : 'Discover · Illuminate'}
        </Text>
      </View>
    </GlassCard>
  );
}

export default function ProfileScreen() {
  const { isIT, language } = useLanguage();
  const { quizCompleted, topMatch, affinities, bookmarks, removeBookmark, resetQuiz } = useApp();
  const t = translations[language];

  const topMatchColor = topMatch ? RELIGION_COLORS[topMatch] : Colors.gold;

  return (
    <SacredBackground>
      <Header title={t.profile.title} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Quiz Results / Empty State */}
        {quizCompleted && topMatch ? (
          <View style={styles.resultsSection}>
            {/* Affinity Chart */}
            <GlassCard style={styles.affinityCard} borderColor={topMatchColor + '50'} padding={20}>
              <AffinityChart affinities={affinities} />
            </GlassCard>

            {/* Retake Quiz */}
            <TouchableOpacity
              onPress={resetQuiz}
              style={styles.retakeButton}
              activeOpacity={0.8}
              accessibilityRole="button"
            >
              <View style={styles.retakeButtonInner}>
                <Ionicons name="refresh-outline" size={16} color={Colors.gold} style={{ marginRight: 8 }} />
                <Text style={styles.retakeButtonText}>
                  {isIT ? 'Rifai il Quiz' : 'Retake Quiz'}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.emptyQuizSection}>
            <GlassCard style={styles.emptyQuizCard} padding={32}>
              <View style={styles.emptyLotus}>
                <LotusEmpty />
              </View>
              <Text style={styles.emptyQuizTitle}>
                {isIT ? 'Il tuo Santuario' : 'Your Sanctuary'}
              </Text>
              <Text style={styles.emptyQuizText}>
                {isIT
                  ? 'Completa il quiz per scoprire la tua affinità spirituale e personalizzare il tuo santuario interiore'
                  : 'Complete the quiz to discover your spiritual affinity and personalize your inner sanctuary'}
              </Text>
              <TouchableOpacity
                onPress={() => router.push('/quiz')}
                style={styles.takeQuizButton}
                activeOpacity={0.85}
                accessibilityRole="button"
              >
                <LinearGradient
                  colors={[Colors.gold, Colors.amber]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.takeQuizGradient}
                >
                  <Ionicons name="sparkles" size={16} color={Colors.darkNavy} style={{ marginRight: 8 }} />
                  <Text style={styles.takeQuizText}>
                    {isIT ? 'Prendi il Quiz' : 'Take the Quiz'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </GlassCard>
          </View>
        )}

        {/* Bookmarks Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t.profile.bookmarks}</Text>
          {bookmarks.length > 0 && (
            <View style={styles.bookmarkCountBadge}>
              <Text style={styles.bookmarkCountText}>{bookmarks.length}</Text>
            </View>
          )}
        </View>

        {bookmarks.length > 0 ? (
          <View style={styles.bookmarksContainer}>
            {bookmarks.map((bookmark) => (
              <BookmarkCard
                key={bookmark.id}
                bookmark={bookmark}
                isIT={isIT}
                onDelete={() => removeBookmark(bookmark.id)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyBookmarks}>
            <GlassCard padding={24} style={styles.emptyBookmarksCard}>
              <Ionicons name="bookmark-outline" size={32} color={Colors.textDim} style={{ marginBottom: 12 }} />
              <Text style={styles.emptyBookmarksText}>{t.profile.no_bookmarks}</Text>
              <Text style={styles.emptyBookmarksHint}>
                {isIT
                  ? 'Salva fatti e riflessioni interessanti toccando il simbolo segnalibro'
                  : 'Save interesting facts and reflections by tapping the bookmark icon'}
              </Text>
            </GlassCard>
          </View>
        )}

        {/* Settings */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {isIT ? 'Lingua e Impostazioni' : 'Language & Settings'}
          </Text>
        </View>
        <View style={styles.settingsContainer}>
          <SettingsSection isIT={isIT} />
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
  resultsSection: {
    padding: 16,
  },
  affinityCard: {
    marginBottom: 16,
  },
  retakeButton: {
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: Colors.gold + '60',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 11,
  },
  retakeButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  retakeButtonText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 14,
    color: Colors.gold,
  },
  emptyQuizSection: {
    padding: 16,
  },
  emptyQuizCard: {
    alignItems: 'center',
  },
  emptyLotus: {
    marginBottom: 16,
    opacity: 0.7,
  },
  emptyQuizTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 24,
    color: Colors.textPrimary,
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyQuizText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  takeQuizButton: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  takeQuizGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 24,
  },
  takeQuizText: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 15,
    color: Colors.darkNavy,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 20,
    color: Colors.textPrimary,
  },
  bookmarkCountBadge: {
    backgroundColor: Colors.gold,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 8,
  },
  bookmarkCountText: {
    fontFamily: 'Montserrat_700Bold',
    fontSize: 11,
    color: Colors.darkNavy,
  },
  bookmarksContainer: {
    paddingHorizontal: 16,
    gap: 10,
  },
  bookmarkCard: {
    marginBottom: 0,
  },
  bookmarkInner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bookmarkAccent: {
    width: 3,
    borderRadius: 2,
    alignSelf: 'stretch',
    minHeight: 50,
    marginRight: 12,
    opacity: 0.8,
  },
  bookmarkContent: {
    flex: 1,
  },
  religionBadge: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 8,
  },
  religionBadgeText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 10,
  },
  bookmarkText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 6,
  },
  bookmarkDate: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.textDim,
  },
  deleteButton: {
    paddingLeft: 12,
    paddingTop: 2,
  },
  emptyBookmarks: {
    paddingHorizontal: 16,
  },
  emptyBookmarksCard: {
    alignItems: 'center',
  },
  emptyBookmarksText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyBookmarksHint: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.textDim,
    textAlign: 'center',
    lineHeight: 18,
  },
  settingsContainer: {
    paddingHorizontal: 16,
  },
  settingsCard: {
    width: '100%',
  },
  settingsTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 16,
    color: Colors.textPrimary,
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingLabel: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  settingValue: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.textDim,
    fontStyle: 'italic',
  },
  languagePicker: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    overflow: 'hidden',
  },
  langOption: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'transparent',
  },
  langOptionActive: {
    backgroundColor: Colors.gold,
  },
  langOptionText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  langOptionTextActive: {
    color: Colors.darkNavy,
  },
  bottomSpacer: {
    height: 20,
  },
});
