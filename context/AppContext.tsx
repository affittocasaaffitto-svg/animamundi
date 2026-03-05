import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { QuizAnswer, ReligionAffinity, Bookmark, ReligionId } from '@/types';
import { calculateAffinities, TOTAL_QUESTIONS } from '@/constants/quiz';

const QUIZ_ANSWERS_KEY = 'anima_quiz_answers';
const BOOKMARKS_KEY = 'anima_bookmarks';

interface AppContextType {
  quizAnswers: QuizAnswer[];
  quizCompleted: boolean;
  topMatch: ReligionId | null;
  affinities: ReligionAffinity[];
  bookmarks: Bookmark[];
  dailyFactIndex: number;
  setQuizResults: (answers: QuizAnswer[]) => void;
  addBookmark: (bookmark: Omit<Bookmark, 'id' | 'timestamp'>) => void;
  removeBookmark: (id: string) => void;
  isBookmarked: (text: string) => boolean;
  resetQuiz: () => void;
}

const defaultContext: AppContextType = {
  quizAnswers: [],
  quizCompleted: false,
  topMatch: null,
  affinities: [],
  bookmarks: [],
  dailyFactIndex: 0,
  setQuizResults: () => {},
  addBookmark: () => {},
  removeBookmark: () => {},
  isBookmarked: () => false,
  resetQuiz: () => {},
};

export const AppContext = createContext<AppContextType>(defaultContext);

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [quizAnswers, setQuizAnswers] = useState<QuizAnswer[]>([]);
  const [affinities, setAffinities] = useState<ReligionAffinity[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loaded, setLoaded] = useState(false);

  const dailyFactIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % 10;

  useEffect(() => {
    async function loadData() {
      try {
        const [answersStr, bookmarksStr] = await Promise.all([
          AsyncStorage.getItem(QUIZ_ANSWERS_KEY),
          AsyncStorage.getItem(BOOKMARKS_KEY),
        ]);

        if (answersStr) {
          const parsed: QuizAnswer[] = JSON.parse(answersStr);
          setQuizAnswers(parsed);
          setAffinities(calculateAffinities(parsed));
        }

        if (bookmarksStr) {
          const parsed: Bookmark[] = JSON.parse(bookmarksStr);
          setBookmarks(parsed);
        }
      } catch {
        // If data loading fails, start fresh
      } finally {
        setLoaded(true);
      }
    }

    loadData();
  }, []);

  const setQuizResults = useCallback((answers: QuizAnswer[]) => {
    setQuizAnswers(answers);
    const computed = calculateAffinities(answers);
    setAffinities(computed);
    AsyncStorage.setItem(QUIZ_ANSWERS_KEY, JSON.stringify(answers)).catch(() => {});
  }, []);

  const addBookmark = useCallback((bookmark: Omit<Bookmark, 'id' | 'timestamp'>) => {
    const newBookmark: Bookmark = {
      ...bookmark,
      id: generateId(),
      timestamp: Date.now(),
    };
    setBookmarks((prev) => {
      const updated = [newBookmark, ...prev];
      AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const removeBookmark = useCallback((id: string) => {
    setBookmarks((prev) => {
      const updated = prev.filter((b) => b.id !== id);
      AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const isBookmarked = useCallback(
    (text: string) => bookmarks.some((b) => b.text === text),
    [bookmarks]
  );

  const resetQuiz = useCallback(() => {
    setQuizAnswers([]);
    setAffinities([]);
    AsyncStorage.removeItem(QUIZ_ANSWERS_KEY).catch(() => {});
    // Also clean up any lingering progress key from incomplete sessions
    AsyncStorage.removeItem('anima_quiz_progress').catch(() => {});
  }, []);

  const quizCompleted = quizAnswers.length >= TOTAL_QUESTIONS;
  const topMatch: ReligionId | null =
    affinities.length > 0 ? affinities[0].religionId : null;

  if (!loaded) {
    return null;
  }

  return (
    <AppContext.Provider
      value={{
        quizAnswers,
        quizCompleted,
        topMatch,
        affinities,
        bookmarks,
        dailyFactIndex,
        setQuizResults,
        addBookmark,
        removeBookmark,
        isBookmarked,
        resetQuiz,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
