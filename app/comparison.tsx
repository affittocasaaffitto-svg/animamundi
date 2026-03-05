import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  FlatList,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SacredBackground from '@/components/SacredBackground';
import GlassCard from '@/components/GlassCard';
import { Colors } from '@/constants/colors';
import { useLanguage } from '@/context/LanguageContext';
import { religions, ALL_RELIGION_IDS } from '@/constants/religions';
import { translations } from '@/constants/i18n';
import { ReligionId } from '@/types';

type SelectorSide = 'left' | 'right';

interface ReligionPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (id: ReligionId) => void;
  excludeId?: ReligionId;
  isIT: boolean;
}

function ReligionPicker({ visible, onClose, onSelect, excludeId, isIT }: ReligionPickerProps) {
  const insets = useSafeAreaInsets();

  function handleSelect(id: ReligionId) {
    onSelect(id);
    onClose();
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={pickerStyles.overlay}>
        <TouchableOpacity style={pickerStyles.backdrop} onPress={onClose} activeOpacity={1} />
        <View style={[pickerStyles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={pickerStyles.handle} />
          <Text style={pickerStyles.sheetTitle}>
            {isIT ? 'Seleziona una Religione' : 'Select a Religion'}
          </Text>
          <FlatList
            data={ALL_RELIGION_IDS}
            keyExtractor={(item) => item}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const rel = religions[item];
              const name = isIT ? rel.nameIT : rel.nameEN;
              const isExcluded = item === excludeId;
              return (
                <TouchableOpacity
                  onPress={() => !isExcluded && handleSelect(item)}
                  style={[pickerStyles.option, isExcluded && pickerStyles.optionDisabled]}
                  disabled={isExcluded}
                  activeOpacity={0.7}
                >
                  <LinearGradient
                    colors={rel.gradientColors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={pickerStyles.optionGradient}
                  >
                    <Text style={pickerStyles.optionEmoji}>{rel.symbol}</Text>
                  </LinearGradient>
                  <View style={pickerStyles.optionInfo}>
                    <Text style={[pickerStyles.optionName, isExcluded && pickerStyles.optionNameDisabled]}>
                      {name}
                    </Text>
                    <Text style={pickerStyles.optionFollowers}>
                      {rel.followersM}M {isIT ? 'fedeli' : 'followers'}
                    </Text>
                  </View>
                  {isExcluded && (
                    <Text style={pickerStyles.selectedBadge}>
                      {isIT ? 'Selezionato' : 'Selected'}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

const pickerStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheet: {
    backgroundColor: '#0d1f3a',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: Colors.glassBorder,
    maxHeight: '75%',
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.glassBorder,
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 20,
    color: Colors.gold,
    textAlign: 'center',
    marginBottom: 16,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.glassBorder,
  },
  optionDisabled: {
    opacity: 0.4,
  },
  optionGradient: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionEmoji: {
    fontSize: 24,
  },
  optionInfo: {
    flex: 1,
  },
  optionName: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 15,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  optionNameDisabled: {
    color: Colors.textDim,
  },
  optionFollowers: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.textDim,
  },
  selectedBadge: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.gold,
  },
});

interface CompareRowProps {
  leftValue: string;
  centerLabel: string;
  rightValue: string;
}

function CompareRow({ leftValue, centerLabel, rightValue }: CompareRowProps) {
  return (
    <View style={compareStyles.row}>
      <Text style={compareStyles.valueLeft} numberOfLines={3}>{leftValue}</Text>
      <View style={compareStyles.centerLabel}>
        <Text style={compareStyles.centerText}>{centerLabel}</Text>
      </View>
      <Text style={compareStyles.valueRight} numberOfLines={3}>{rightValue}</Text>
    </View>
  );
}

const compareStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.glassBorder,
    gap: 8,
  },
  valueLeft: {
    flex: 2,
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'left',
    lineHeight: 19,
  },
  centerLabel: {
    flex: 1.5,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  centerText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 10,
    color: Colors.gold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  valueRight: {
    flex: 2,
    fontFamily: 'Montserrat_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'right',
    lineHeight: 19,
  },
});

export default function ComparisonScreen() {
  const insets = useSafeAreaInsets();
  const { isIT, language } = useLanguage();
  const t = translations[language];

  const [leftId, setLeftId] = useState<ReligionId>('christianity');
  const [rightId, setRightId] = useState<ReligionId>('buddhism');
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerSide, setPickerSide] = useState<SelectorSide>('left');

  const leftReligion = religions[leftId];
  const rightReligion = religions[rightId];

  function openPicker(side: SelectorSide) {
    setPickerSide(side);
    setPickerVisible(true);
  }

  function handlePickerSelect(id: ReligionId) {
    if (pickerSide === 'left') {
      setLeftId(id);
    } else {
      setRightId(id);
    }
  }

  const leftName = isIT ? leftReligion.nameIT : leftReligion.nameEN;
  const rightName = isIT ? rightReligion.nameIT : rightReligion.nameEN;

  return (
    <SacredBackground>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel={isIT ? 'Indietro' : 'Back'}
        >
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t.comparison.title}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Selector Row */}
        <View style={styles.selectorRow}>
          {/* Left selector */}
          <TouchableOpacity
            onPress={() => openPicker('left')}
            style={styles.selectorBox}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={leftReligion.gradientColors}
              style={styles.selectorGradient}
            >
              <Text style={styles.selectorEmoji}>{leftReligion.symbol}</Text>
            </LinearGradient>
            <Text style={styles.selectorName} numberOfLines={2}>{leftName}</Text>
            <Text style={styles.selectorChange}>{isIT ? 'Cambia' : 'Change'}</Text>
          </TouchableOpacity>

          {/* VS badge */}
          <View style={styles.vsBadge}>
            <Text style={styles.vsText}>VS</Text>
          </View>

          {/* Right selector */}
          <TouchableOpacity
            onPress={() => openPicker('right')}
            style={styles.selectorBox}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={rightReligion.gradientColors}
              style={styles.selectorGradient}
            >
              <Text style={styles.selectorEmoji}>{rightReligion.symbol}</Text>
            </LinearGradient>
            <Text style={styles.selectorName} numberOfLines={2}>{rightName}</Text>
            <Text style={styles.selectorChange}>{isIT ? 'Cambia' : 'Change'}</Text>
          </TouchableOpacity>
        </View>

        {/* Main comparison table */}
        <GlassCard style={styles.comparisonCard} padding={20}>
          <Text style={styles.comparisonSectionTitle}>
            {isIT ? 'Confronto Generale' : 'General Comparison'}
          </Text>

          {/* Column headers */}
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, { textAlign: 'left', flex: 2 }]} numberOfLines={1}>
              {leftName}
            </Text>
            <View style={{ flex: 1.5 }} />
            <Text style={[styles.tableHeaderText, { textAlign: 'right', flex: 2 }]} numberOfLines={1}>
              {rightName}
            </Text>
          </View>

          <CompareRow
            leftValue={leftReligion.sacredText}
            centerLabel={isIT ? 'Testo Sacro' : 'Sacred Text'}
            rightValue={rightReligion.sacredText}
          />
          <CompareRow
            leftValue={leftReligion.foundedYear}
            centerLabel={isIT ? 'Fondato' : 'Founded'}
            rightValue={rightReligion.foundedYear}
          />
          <CompareRow
            leftValue={isIT ? leftReligion.founderIT : leftReligion.founderEN}
            centerLabel={isIT ? 'Fondatore' : 'Founder'}
            rightValue={isIT ? rightReligion.founderIT : rightReligion.founderEN}
          />
          <CompareRow
            leftValue={`${leftReligion.followersM}M`}
            centerLabel={isIT ? 'Fedeli' : 'Followers'}
            rightValue={`${rightReligion.followersM}M`}
          />
          <CompareRow
            leftValue={
              leftReligion.coreBeliefs[0]
                ? (isIT ? leftReligion.coreBeliefs[0].titleIT : leftReligion.coreBeliefs[0].titleEN)
                : '—'
            }
            centerLabel={isIT ? 'Credenza Chiave' : 'Core Belief'}
            rightValue={
              rightReligion.coreBeliefs[0]
                ? (isIT ? rightReligion.coreBeliefs[0].titleIT : rightReligion.coreBeliefs[0].titleEN)
                : '—'
            }
          />
          <CompareRow
            leftValue={
              leftReligion.sacredPlaces[0]
                ? `${isIT ? leftReligion.sacredPlaces[0].nameIT : leftReligion.sacredPlaces[0].nameEN}, ${leftReligion.sacredPlaces[0].country}`
                : '—'
            }
            centerLabel={isIT ? 'Luogo Sacro' : 'Sacred Place'}
            rightValue={
              rightReligion.sacredPlaces[0]
                ? `${isIT ? rightReligion.sacredPlaces[0].nameIT : rightReligion.sacredPlaces[0].nameEN}, ${rightReligion.sacredPlaces[0].country}`
                : '—'
            }
          />
          <CompareRow
            leftValue={leftReligion.keyConcepts.slice(0, 2).join(', ')}
            centerLabel={isIT ? 'Concetti Chiave' : 'Key Concepts'}
            rightValue={rightReligion.keyConcepts.slice(0, 2).join(', ')}
          />
        </GlassCard>

        {/* Wisdom comparison */}
        <GlassCard style={styles.comparisonCard} padding={20}>
          <Text style={styles.comparisonSectionTitle}>
            {isIT ? 'Saggezza a Confronto' : 'Wisdom Comparison'}
          </Text>

          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, { textAlign: 'left', flex: 2 }]} numberOfLines={1}>
              {leftName}
            </Text>
            <View style={{ flex: 1.5 }} />
            <Text style={[styles.tableHeaderText, { textAlign: 'right', flex: 2 }]} numberOfLines={1}>
              {rightName}
            </Text>
          </View>

          <CompareRow
            leftValue={isIT ? leftReligion.wisdom.love.it : leftReligion.wisdom.love.en}
            centerLabel={isIT ? 'Amore' : 'Love'}
            rightValue={isIT ? rightReligion.wisdom.love.it : rightReligion.wisdom.love.en}
          />
          <CompareRow
            leftValue={isIT ? leftReligion.wisdom.death.it : leftReligion.wisdom.death.en}
            centerLabel={isIT ? 'Morte' : 'Death'}
            rightValue={isIT ? rightReligion.wisdom.death.it : rightReligion.wisdom.death.en}
          />
          <CompareRow
            leftValue={isIT ? leftReligion.wisdom.happiness.it : leftReligion.wisdom.happiness.en}
            centerLabel={isIT ? 'Felicità' : 'Happiness'}
            rightValue={isIT ? rightReligion.wisdom.happiness.it : rightReligion.wisdom.happiness.en}
          />
        </GlassCard>

        {/* Explore both buttons */}
        <View style={styles.exploreRow}>
          <TouchableOpacity
            onPress={() => router.push(`/religion/${leftId}`)}
            style={styles.exploreButton}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={leftReligion.gradientColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.exploreGradient}
            >
              <Text style={styles.exploreText} numberOfLines={1}>
                {isIT ? `Esplora` : 'Explore'} {leftName}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push(`/religion/${rightId}`)}
            style={styles.exploreButton}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={rightReligion.gradientColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.exploreGradient}
            >
              <Text style={styles.exploreText} numberOfLines={1}>
                {isIT ? `Esplora` : 'Explore'} {rightName}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <ReligionPicker
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        onSelect={handlePickerSelect}
        excludeId={pickerSide === 'left' ? rightId : leftId}
        isIT={isIT}
      />
    </SacredBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  backArrow: {
    fontSize: 28,
    color: Colors.gold,
    lineHeight: 32,
    marginTop: -2,
  },
  headerTitle: {
    flex: 1,
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 16,
  },
  selectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  selectorBox: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    backgroundColor: Colors.glassBg,
    paddingVertical: 16,
    paddingHorizontal: 12,
    gap: 8,
  },
  selectorGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectorEmoji: {
    fontSize: 32,
  },
  selectorName: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 13,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  selectorChange: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.gold,
    textDecorationLine: 'underline',
  },
  vsBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.glassBg,
    borderWidth: 1.5,
    borderColor: Colors.gold,
    justifyContent: 'center',
    alignItems: 'center',
  },
  vsText: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 14,
    color: Colors.gold,
  },
  comparisonCard: {
    width: '100%',
  },
  comparisonSectionTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 18,
    color: Colors.gold,
    marginBottom: 14,
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 8,
    borderBottomWidth: 1.5,
    borderBottomColor: Colors.glassBorder,
    marginBottom: 4,
    gap: 8,
  },
  tableHeaderText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 12,
    color: Colors.textPrimary,
  },
  exploreRow: {
    flexDirection: 'row',
    gap: 12,
  },
  exploreButton: {
    flex: 1,
    borderRadius: 50,
    overflow: 'hidden',
  },
  exploreGradient: {
    paddingVertical: 13,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exploreText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 13,
    color: Colors.white,
  },
});
