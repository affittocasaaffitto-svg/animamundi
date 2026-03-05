import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { quizQuestions, TOTAL_QUESTIONS } from '@/constants/quiz';
import { Colors } from '@/constants/colors';
import { useLanguage } from '@/context/LanguageContext';
import { useApp } from '@/context/AppContext';
import { QuizAnswer } from '@/types';

Dimensions.get('window');
const QUIZ_PROGRESS_KEY = 'anima_quiz_progress';
const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

interface ProgressBarProps {
  progress: number;
}

function ProgressBar({ progress }: ProgressBarProps) {
  const barWidth = useSharedValue(0);

  useEffect(() => {
    barWidth.value = withTiming(progress, {
      duration: 500,
      easing: Easing.out(Easing.cubic),
    });
  }, [progress]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${barWidth.value}%` as `${number}%`,
  }));

  return (
    <View style={styles.progressTrack}>
      <Animated.View style={[styles.progressFill, barStyle]}>
        <LinearGradient
          colors={[Colors.gold, Colors.amber]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

interface OptionCardProps {
  letter: string;
  text: string;
  selected: boolean;
  onPress: () => void;
  disabled: boolean;
}

function OptionCard({ letter, text, selected, onPress, disabled }: OptionCardProps) {
  const scale = useSharedValue(1);
  const borderOpacity = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    borderOpacity.value = withTiming(selected ? 1 : 0, { duration: 200 });
  }, [selected]);

  const handlePress = useCallback(() => {
    if (disabled) return;
    scale.value = withSequence(
      withSpring(0.96, { damping: 8, stiffness: 300 }),
      withSpring(1, { damping: 10, stiffness: 300 })
    );
    onPress();
  }, [disabled, onPress, scale]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    borderColor: selected
      ? Colors.gold
      : Colors.glassBorder,
    borderWidth: selected ? 1.5 : 1,
  }));

  return (
    <Animated.View style={[styles.optionCardWrapper, cardStyle]}>
      <TouchableOpacity
        onPress={handlePress}
        disabled={disabled}
        activeOpacity={0.8}
        style={styles.optionCardInner}
        accessibilityRole="button"
      >
        <LinearGradient
          colors={
            selected
              ? ['rgba(212,175,55,0.18)', 'rgba(212,175,55,0.06)']
              : ['rgba(255,255,255,0.07)', 'rgba(255,255,255,0.03)']
          }
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.letterBadge, selected && styles.letterBadgeSelected]}>
          <Text style={[styles.letterText, selected && styles.letterTextSelected]}>{letter}</Text>
        </View>
        <Text style={[styles.optionText, selected && styles.optionTextSelected]} numberOfLines={3}>
          {text}
        </Text>
        {selected && <Text style={styles.checkmark}>✓</Text>}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function QuizQuestionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { isIT } = useLanguage();
  const { setQuizResults } = useApp();

  const questionIndex = Math.max(0, parseInt(id ?? '1', 10) - 1);
  const questionNumber = questionIndex + 1;
  const currentQuestion = quizQuestions[questionIndex];

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);

  const contentOpacity = useSharedValue(0);
  const contentTranslateX = useSharedValue(40);

  useEffect(() => {
    setSelectedOption(null);
    setIsNavigating(false);

    contentOpacity.value = 0;
    contentTranslateX.value = 40;

    contentOpacity.value = withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) });
    contentTranslateX.value = withTiming(0, { duration: 400, easing: Easing.out(Easing.cubic) });

    AsyncStorage.getItem(QUIZ_PROGRESS_KEY)
      .then((stored) => {
        if (stored) {
          const parsed: QuizAnswer[] = JSON.parse(stored);
          const existing = parsed.find((a) => a.questionId === currentQuestion.id);
          if (existing) {
            setSelectedOption(existing.optionIndex);
          }
        }
      })
      .catch(() => {});
  }, [questionIndex, currentQuestion.id]);

  const contentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateX: contentTranslateX.value }],
  }));

  const handleOptionSelect = useCallback(
    async (optionIndex: number) => {
      if (isNavigating) return;
      setSelectedOption(optionIndex);

      try {
        const stored = await AsyncStorage.getItem(QUIZ_PROGRESS_KEY);
        const existingAnswers: QuizAnswer[] = stored ? JSON.parse(stored) : [];
        const filtered = existingAnswers.filter((a) => a.questionId !== currentQuestion.id);
        const updatedAnswers: QuizAnswer[] = [
          ...filtered,
          { questionId: currentQuestion.id, optionIndex },
        ];
        await AsyncStorage.setItem(QUIZ_PROGRESS_KEY, JSON.stringify(updatedAnswers));

        setIsNavigating(true);

        setTimeout(async () => {
          if (questionNumber >= TOTAL_QUESTIONS) {
            setQuizResults(updatedAnswers);
            try {
              await AsyncStorage.removeItem(QUIZ_PROGRESS_KEY);
            } catch {
              // ignore
            }
            router.push('/quiz/results');
          } else {
            router.push(`/quiz/${questionNumber + 1}`);
          }
        }, 400);
      } catch {
        setIsNavigating(false);
      }
    },
    [currentQuestion.id, isNavigating, questionNumber, setQuizResults]
  );

  function handleBack() {
    if (questionNumber <= 1) {
      router.replace('/quiz');
    } else {
      router.back();
    }
  }

  if (!currentQuestion) {
    return null;
  }

  const progress = (questionIndex / TOTAL_QUESTIONS) * 100;
  const questionLabel = isIT
    ? `Domanda ${questionNumber} di 20`
    : `Question ${questionNumber} of 20`;

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={currentQuestion.backgroundColors as [string, string]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Subtle overlay for readability */}
      <View style={styles.overlayVeil} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          onPress={handleBack}
          style={styles.backButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel={isIT ? 'Indietro' : 'Back'}
        >
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>

        <View style={styles.progressSection}>
          <Text style={styles.questionLabel}>{questionLabel}</Text>
          <ProgressBar progress={progress} />
        </View>

        <View style={styles.questionNumberBadge}>
          <Text style={styles.questionNumberText}>{questionNumber}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.questionBlock, contentStyle]}>
          {/* Icon */}
          <Text style={styles.questionIcon}>{currentQuestion.iconEmoji}</Text>

          {/* Question text */}
          <Text style={styles.questionText}>
            {isIT ? currentQuestion.textIT : currentQuestion.textEN}
          </Text>

          {/* Options */}
          <View style={styles.optionsContainer}>
            {currentQuestion.options.map((option, index) => (
              <OptionCard
                key={index}
                letter={OPTION_LETTERS[index]}
                text={isIT ? option.textIT : option.textEN}
                selected={selectedOption === index}
                onPress={() => handleOptionSelect(index)}
                disabled={isNavigating}
              />
            ))}
          </View>

          {/* Hint */}
          {selectedOption === null && (
            <Text style={styles.hintText}>
              {isIT ? 'Seleziona la risposta che ti risuona di più' : 'Select the answer that resonates most with you'}
            </Text>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0A192F',
  },
  overlayVeil: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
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
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  backArrow: {
    fontSize: 28,
    color: Colors.gold,
    lineHeight: 32,
    marginTop: -2,
  },
  progressSection: {
    flex: 1,
  },
  questionLabel: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 11,
    color: Colors.textDim,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    overflow: 'hidden',
  },
  questionNumberBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(212,175,55,0.15)',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  questionNumberText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 14,
    color: Colors.gold,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  questionBlock: {
    flex: 1,
    alignItems: 'center',
  },
  questionIcon: {
    fontSize: 72,
    marginBottom: 20,
    textAlign: 'center',
  },
  questionText: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 24,
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 34,
    marginBottom: 32,
    paddingHorizontal: 8,
  },
  optionsContainer: {
    width: '100%',
    gap: 12,
    marginBottom: 20,
  },
  optionCardWrapper: {
    borderRadius: 18,
    overflow: 'hidden',
  },
  optionCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    minHeight: 62,
    gap: 14,
  },
  letterBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  letterBadgeSelected: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  letterText: {
    fontFamily: 'Montserrat_600SemiBold',
    fontSize: 13,
    color: Colors.textSecondary,
  },
  letterTextSelected: {
    color: Colors.darkNavy,
  },
  optionText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 15,
    color: Colors.textPrimary,
    flex: 1,
    lineHeight: 22,
  },
  optionTextSelected: {
    color: Colors.lightGold,
  },
  checkmark: {
    fontSize: 18,
    color: Colors.gold,
    flexShrink: 0,
  },
  hintText: {
    fontFamily: 'Montserrat_400Regular',
    fontSize: 12,
    color: Colors.textDim,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
