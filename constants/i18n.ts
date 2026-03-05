export interface Translations {
  navigation: {
    home: string;
    explore: string;
    daily: string;
    profile: string;
    quiz: string;
    back: string;
  };
  common: {
    begin: string;
    next: string;
    back: string;
    skip: string;
    save: string;
    share: string;
    close: string;
    loading: string;
    error: string;
    retry: string;
    saved: string;
    language: string;
  };
  splash: {
    title: string;
    subtitle: string;
    button: string;
    tagline: string;
  };
  quiz: {
    title: string;
    start: string;
    question_of: string;
    complete: string;
    result_title: string;
    affinity: string;
    retake: string;
    share: string;
  };
  home: {
    discover: string;
    did_you_know: string;
    daily_wisdom: string;
    compare: string;
    explore_religions: string;
  };
  explore: {
    title: string;
    sacred_sites: string;
    all_religions: string;
    compare: string;
  };
  daily: {
    title: string;
    ai_reflection: string;
    perspectives: string;
    ask_ai: string;
    generating: string;
    wisdom_gallery: string;
    wisdom_subtitle: string;
    past_reflections: string;
    past_subtitle: string;
    sacred_magazine: string;
    question_of_day: string;
    meditate_prompt: string;
    reflection_prompt: string;
    no_reflections: string;
    touch_to_expand: string;
  };
  profile: {
    title: string;
    matches: string;
    bookmarks: string;
    no_quiz: string;
    no_bookmarks: string;
    take_quiz: string;
  };
  religion: {
    origins: string;
    beliefs: string;
    practice: string;
    sacred_places: string;
    celebrations: string;
    wisdom: string;
    love: string;
    death: string;
    happiness: string;
  };
  comparison: {
    title: string;
    select: string;
    compare: string;
  };
}

export const translations: Record<'it' | 'en', Translations> = {
  it: {
    navigation: {
      home: 'Home',
      explore: 'Esplora',
      daily: 'Quotidiano',
      profile: 'Profilo',
      quiz: 'Quiz',
      back: 'Indietro',
    },
    common: {
      begin: 'Inizia',
      next: 'Avanti',
      back: 'Indietro',
      skip: 'Salta',
      save: 'Salva',
      share: 'Condividi',
      close: 'Chiudi',
      loading: 'Caricamento...',
      error: 'Si è verificato un errore',
      retry: 'Riprova',
      saved: 'Salvato',
      language: 'Lingua',
    },
    splash: {
      title: 'AnimaMundi',
      subtitle: 'Scopri la tua anima spirituale',
      button: 'Inizia il Viaggio',
      tagline: 'Esplora le vie della saggezza universale',
    },
    quiz: {
      title: 'Il Quiz dell\'Anima',
      start: 'Inizia il Quiz',
      question_of: 'Domanda {n} di 20',
      complete: 'Completo!',
      result_title: 'La Tua Anima Vibra con',
      affinity: 'Affinità Spirituale',
      retake: 'Ripeti il Quiz',
      share: 'Condividi il Risultato',
    },
    home: {
      discover: 'Scopri Oggi',
      did_you_know: 'Lo Sapevi?',
      daily_wisdom: 'Saggezza Quotidiana',
      compare: 'Confronta Religioni',
      explore_religions: 'Esplora le Religioni',
    },
    explore: {
      title: 'Esplora',
      sacred_sites: 'Luoghi Sacri',
      all_religions: 'Tutte le Religioni',
      compare: 'Confronta',
    },
    daily: {
      title: 'Domanda del Giorno',
      ai_reflection: 'Riflessione dell\'IA',
      perspectives: 'Prospettive',
      ask_ai: 'Chiedi all\'IA',
      generating: 'Generando riflessione...',
      wisdom_gallery: 'Briciole di Saggezza',
      wisdom_subtitle: 'Frammenti di luce dalle tradizioni',
      past_reflections: 'Riflessioni Passate',
      past_subtitle: 'Il tuo diario sacro',
      sacred_magazine: 'Rivista Sacra',
      question_of_day: 'Domanda del Giorno',
      meditate_prompt: 'Prenditi un momento per riflettere in silenzio...',
      reflection_prompt: 'Chiedi all\'intelligenza artificiale una riflessione personale su questa domanda spirituale',
      no_reflections: 'Le tue riflessioni appariranno qui',
      touch_to_expand: 'Tocca per espandere',
    },
    profile: {
      title: 'Santuario Personale',
      matches: 'Le Tue Affinità',
      bookmarks: 'Segnalibri Sacri',
      no_quiz: 'Completa il quiz per scoprire le tue affinità',
      no_bookmarks: 'Nessun segnalibro ancora',
      take_quiz: 'Prendi il Quiz',
    },
    religion: {
      origins: 'Origini',
      beliefs: 'Credenze Fondamentali',
      practice: 'Pratica',
      sacred_places: 'Luoghi Sacri',
      celebrations: 'Celebrazioni',
      wisdom: 'Saggezza',
      love: 'Amore',
      death: 'Morte',
      happiness: 'Felicità',
    },
    comparison: {
      title: 'Confronto',
      select: 'Seleziona due religioni da confrontare',
      compare: 'Confronta',
    },
  },
  en: {
    navigation: {
      home: 'Home',
      explore: 'Explore',
      daily: 'Daily',
      profile: 'Profile',
      quiz: 'Quiz',
      back: 'Back',
    },
    common: {
      begin: 'Begin',
      next: 'Next',
      back: 'Back',
      skip: 'Skip',
      save: 'Save',
      share: 'Share',
      close: 'Close',
      loading: 'Loading...',
      error: 'An error occurred',
      retry: 'Retry',
      saved: 'Saved',
      language: 'Language',
    },
    splash: {
      title: 'AnimaMundi',
      subtitle: 'Discover your spiritual soul',
      button: 'Begin Your Journey',
      tagline: 'Explore the paths of universal wisdom',
    },
    quiz: {
      title: 'The Soul Quiz',
      start: 'Start the Quiz',
      question_of: 'Question {n} of 20',
      complete: 'Complete!',
      result_title: 'Your Soul Resonates with',
      affinity: 'Spiritual Affinity',
      retake: 'Retake Quiz',
      share: 'Share Result',
    },
    home: {
      discover: 'Discover Today',
      did_you_know: 'Did You Know?',
      daily_wisdom: 'Daily Wisdom',
      compare: 'Compare Religions',
      explore_religions: 'Explore Religions',
    },
    explore: {
      title: 'Explore',
      sacred_sites: 'Sacred Sites',
      all_religions: 'All Religions',
      compare: 'Compare',
    },
    daily: {
      title: 'Daily Question',
      ai_reflection: 'AI Reflection',
      perspectives: 'Perspectives',
      ask_ai: 'Ask AI',
      generating: 'Generating reflection...',
      wisdom_gallery: 'Crumbs of Wisdom',
      wisdom_subtitle: 'Fragments of light from the traditions',
      past_reflections: 'Past Reflections',
      past_subtitle: 'Your sacred journal',
      sacred_magazine: 'Sacred Magazine',
      question_of_day: "Today's Question",
      meditate_prompt: 'Take a moment to reflect in silence...',
      reflection_prompt: 'Ask the AI for a personal reflection on this spiritual question',
      no_reflections: 'Your reflections will appear here',
      touch_to_expand: 'Touch to expand',
    },
    profile: {
      title: 'Personal Sanctuary',
      matches: 'Your Matches',
      bookmarks: 'Sacred Bookmarks',
      no_quiz: 'Complete the quiz to discover your affinities',
      no_bookmarks: 'No bookmarks yet',
      take_quiz: 'Take the Quiz',
    },
    religion: {
      origins: 'Origins',
      beliefs: 'Core Beliefs',
      practice: 'Practice',
      sacred_places: 'Sacred Places',
      celebrations: 'Celebrations',
      wisdom: 'Wisdom',
      love: 'Love',
      death: 'Death',
      happiness: 'Happiness',
    },
    comparison: {
      title: 'Comparison',
      select: 'Select two religions to compare',
      compare: 'Compare',
    },
  },
};
