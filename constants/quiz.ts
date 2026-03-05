import { ReligionId, QuizAnswer, ReligionAffinity } from '@/types';

export interface QuizOption {
  textIT: string;
  textEN: string;
  scores: Partial<Record<ReligionId, number>>;
}

export interface QuizQuestion {
  id: number;
  textIT: string;
  textEN: string;
  iconEmoji: string;
  backgroundColors: [string, string];
  options: [QuizOption, QuizOption, QuizOption, QuizOption];
}

export const TOTAL_QUESTIONS = 20;

export const quizQuestions: QuizQuestion[] = [
  {
    id: 1,
    textIT: 'Cosa guida le tue decisioni morali?',
    textEN: 'What guides your moral decisions?',
    iconEmoji: '🌟',
    backgroundColors: ['#1a0533', '#0A192F'],
    options: [
      {
        textIT: 'Le Sacre Scritture',
        textEN: 'Holy Scripture',
        scores: { christianity: 3, islam: 3, judaism: 3, sikhism: 2, zoroastrianism: 2 },
      },
      {
        textIT: 'La coscienza personale',
        textEN: 'Personal conscience',
        scores: { buddhism: 3, taoism: 2, animism: 2, hinduism: 1 },
      },
      {
        textIT: "L'armonia universale",
        textEN: 'Universal harmony',
        scores: { taoism: 3, buddhism: 2, hinduism: 2, sikhism: 1, shintoism: 2 },
      },
      {
        textIT: 'La saggezza ancestrale',
        textEN: 'Ancestral wisdom',
        scores: { animism: 3, shintoism: 3, hinduism: 1, taoism: 1 },
      },
    ],
  },
  {
    id: 2,
    textIT: 'Come vedi la sofferenza?',
    textEN: 'How do you view suffering?',
    iconEmoji: '😔',
    backgroundColors: ['#0d1b2a', '#1b263b'],
    options: [
      {
        textIT: 'Una prova divina',
        textEN: 'A divine test',
        scores: { christianity: 3, islam: 3, judaism: 2, zoroastrianism: 2 },
      },
      {
        textIT: 'Il karma in azione',
        textEN: 'Karma in action',
        scores: { hinduism: 3, buddhism: 3, sikhism: 2 },
      },
      {
        textIT: "Un sentiero verso l'illuminazione",
        textEN: 'A path to enlightenment',
        scores: { buddhism: 3, hinduism: 2, taoism: 1, sikhism: 1 },
      },
      {
        textIT: 'Un ciclo naturale',
        textEN: 'A natural cycle',
        scores: { animism: 3, taoism: 2, shintoism: 2, hinduism: 1 },
      },
    ],
  },
  {
    id: 3,
    textIT: 'Cosa avviene dopo la morte?',
    textEN: 'What happens after death?',
    iconEmoji: '✨',
    backgroundColors: ['#0f0c29', '#302b63'],
    options: [
      {
        textIT: 'Paradiso o Inferno',
        textEN: 'Heaven or Hell',
        scores: { christianity: 3, islam: 3, judaism: 2, zoroastrianism: 3 },
      },
      {
        textIT: 'La reincarnazione',
        textEN: 'Reincarnation',
        scores: { hinduism: 3, buddhism: 3, sikhism: 2, animism: 1 },
      },
      {
        textIT: 'Il ritorno alla natura',
        textEN: 'Return to nature',
        scores: { animism: 3, taoism: 2, shintoism: 2 },
      },
      {
        textIT: 'Il Nirvana o pace eterna',
        textEN: 'Nirvana or eternal peace',
        scores: { buddhism: 3, taoism: 2, hinduism: 1 },
      },
    ],
  },
  {
    id: 4,
    textIT: 'Come ti connetti con il divino?',
    textEN: 'How do you connect with the divine?',
    iconEmoji: '🙏',
    backgroundColors: ['#1a1a2e', '#16213e'],
    options: [
      {
        textIT: 'Attraverso la preghiera',
        textEN: 'Through prayer',
        scores: { christianity: 3, islam: 3, judaism: 3, sikhism: 2, zoroastrianism: 2 },
      },
      {
        textIT: 'Attraverso la meditazione',
        textEN: 'Through meditation',
        scores: { buddhism: 3, hinduism: 2, taoism: 2, sikhism: 1 },
      },
      {
        textIT: 'Attraverso i rituali',
        textEN: 'Through rituals',
        scores: { hinduism: 2, shintoism: 3, zoroastrianism: 2, judaism: 2, animism: 2 },
      },
      {
        textIT: 'Attraverso la natura',
        textEN: 'Through nature',
        scores: { animism: 3, shintoism: 3, taoism: 2, hinduism: 1 },
      },
    ],
  },
  {
    id: 5,
    textIT: "Qual è la natura di Dio?",
    textEN: 'What is the nature of God?',
    iconEmoji: '🔮',
    backgroundColors: ['#200122', '#6f0000'],
    options: [
      {
        textIT: 'Un Dio personale e unico',
        textEN: 'One personal God',
        scores: { christianity: 3, islam: 3, judaism: 3, sikhism: 3, zoroastrianism: 3 },
      },
      {
        textIT: 'Molte divinità e forze',
        textEN: 'Many deities and forces',
        scores: { hinduism: 3, shintoism: 3, animism: 2 },
      },
      {
        textIT: 'Una forza universale',
        textEN: 'A universal force',
        scores: { taoism: 3, buddhism: 2, sikhism: 1, hinduism: 1 },
      },
      {
        textIT: 'La natura stessa',
        textEN: 'Nature itself',
        scores: { animism: 3, shintoism: 3, taoism: 2 },
      },
    ],
  },
  {
    id: 6,
    textIT: 'Quanto è importante il culto comunitario?',
    textEN: 'How important is community worship?',
    iconEmoji: '👥',
    backgroundColors: ['#0f2027', '#203a43'],
    options: [
      {
        textIT: 'Essenziale e fondamentale',
        textEN: 'Essential and fundamental',
        scores: { christianity: 3, islam: 3, judaism: 3, sikhism: 3 },
      },
      {
        textIT: 'Una preferenza personale',
        textEN: 'A personal preference',
        scores: { buddhism: 2, taoism: 1, hinduism: 1 },
      },
      {
        textIT: 'Secondario alla pratica interiore',
        textEN: 'Secondary to inner practice',
        scores: { buddhism: 3, taoism: 2, hinduism: 1 },
      },
      {
        textIT: 'Non è richiesto',
        textEN: 'Not required',
        scores: { taoism: 2, buddhism: 1, animism: 1 },
      },
    ],
  },
  {
    id: 7,
    textIT: "Qual è il tuo rapporto con la natura?",
    textEN: 'What is your relationship with nature?',
    iconEmoji: '🌿',
    backgroundColors: ['#134e5e', '#71b280'],
    options: [
      {
        textIT: 'Sono custode del creato',
        textEN: "I am a steward of creation",
        scores: { christianity: 3, judaism: 2, islam: 2, zoroastrianism: 2 },
      },
      {
        textIT: 'Sono parte del tutto',
        textEN: 'I am part of the whole',
        scores: { buddhism: 3, taoism: 3, hinduism: 2, sikhism: 1 },
      },
      {
        textIT: 'La natura è sacra manifestazione',
        textEN: 'Nature is a sacred manifestation',
        scores: { shintoism: 3, animism: 3, hinduism: 2, taoism: 2 },
      },
      {
        textIT: 'La natura è fonte di saggezza',
        textEN: 'Nature is a source of wisdom',
        scores: { animism: 3, taoism: 3, shintoism: 2, buddhism: 1 },
      },
    ],
  },
  {
    id: 8,
    textIT: 'Come vedi le altre religioni?',
    textEN: 'How do you view other religions?',
    iconEmoji: '🌍',
    backgroundColors: ['#1c1c1c', '#3c3c3c'],
    options: [
      {
        textIT: "Esiste un'unica vera via",
        textEN: 'There is only one true path',
        scores: { islam: 3, christianity: 2, judaism: 2, zoroastrianism: 2 },
      },
      {
        textIT: 'Percorsi diversi verso la stessa verità',
        textEN: 'Different paths to the same truth',
        scores: { hinduism: 2, buddhism: 2, sikhism: 2, taoism: 2 },
      },
      {
        textIT: 'Tutte hanno saggezza da offrire',
        textEN: 'All have wisdom to offer',
        scores: { buddhism: 3, hinduism: 2, taoism: 3, animism: 2, sikhism: 2 },
      },
      {
        textIT: 'Un viaggio personale unico',
        textEN: 'A unique personal journey',
        scores: { taoism: 2, buddhism: 2, animism: 2 },
      },
    ],
  },
  {
    id: 9,
    textIT: 'Quale ruolo hanno i testi sacri?',
    textEN: 'What role do sacred texts play?',
    iconEmoji: '📖',
    backgroundColors: ['#0a0a0a', '#1a1a2e'],
    options: [
      {
        textIT: 'La parola letterale di Dio',
        textEN: 'The literal word of God',
        scores: { islam: 3, christianity: 2, judaism: 3 },
      },
      {
        textIT: 'Saggezza ispirata',
        textEN: 'Inspired wisdom',
        scores: { christianity: 2, hinduism: 2, sikhism: 2, buddhism: 2, judaism: 2 },
      },
      {
        textIT: 'Una guida storica e spirituale',
        textEN: 'A historical spiritual guide',
        scores: { hinduism: 1, buddhism: 1, taoism: 1, judaism: 1 },
      },
      {
        textIT: 'Meno importante della pratica',
        textEN: 'Less important than practice',
        scores: { buddhism: 3, taoism: 3, animism: 2, shintoism: 2 },
      },
    ],
  },
  {
    id: 10,
    textIT: "Qual è lo scopo della vita?",
    textEN: 'What is the purpose of life?',
    iconEmoji: '🎯',
    backgroundColors: ['#16213e', '#0f3460'],
    options: [
      {
        textIT: 'Servire Dio',
        textEN: 'Serve God',
        scores: { christianity: 3, islam: 3, judaism: 2, sikhism: 3, zoroastrianism: 2 },
      },
      {
        textIT: 'Raggiungere la liberazione',
        textEN: 'Achieve liberation',
        scores: { hinduism: 3, buddhism: 3, sikhism: 2 },
      },
      {
        textIT: "Trovare armonia",
        textEN: 'Find harmony',
        scores: { taoism: 3, shintoism: 2, buddhism: 2, hinduism: 1 },
      },
      {
        textIT: 'Vivere pienamente nel mondo',
        textEN: 'Live fully in the world',
        scores: { animism: 3, shintoism: 2, judaism: 2, taoism: 1 },
      },
    ],
  },
  {
    id: 11,
    textIT: 'Come vedi il tempo?',
    textEN: 'How do you view time?',
    iconEmoji: '⏳',
    backgroundColors: ['#1a0533', '#2d1b69'],
    options: [
      {
        textIT: 'Lineare, con un inizio e una fine',
        textEN: 'Linear, with a beginning and end',
        scores: { christianity: 3, islam: 3, judaism: 3, zoroastrianism: 2 },
      },
      {
        textIT: 'Ciclico e rinnovabile',
        textEN: 'Cyclical and renewable',
        scores: { hinduism: 3, buddhism: 2, taoism: 2, animism: 2 },
      },
      {
        textIT: 'Il momento eterno',
        textEN: 'The eternal present',
        scores: { buddhism: 3, taoism: 3 },
      },
      {
        textIT: 'Stagionale e naturale',
        textEN: 'Seasonal and natural',
        scores: { animism: 3, shintoism: 3, taoism: 1 },
      },
    ],
  },
  {
    id: 12,
    textIT: 'Qual è la natura del male?',
    textEN: 'What is the nature of evil?',
    iconEmoji: '😈',
    backgroundColors: ['#1a0000', '#3d0000'],
    options: [
      {
        textIT: 'Una forza esterna (Satana/Diavolo)',
        textEN: 'An external force (Satan/Devil)',
        scores: { christianity: 3, islam: 3, judaism: 2, zoroastrianism: 3 },
      },
      {
        textIT: 'Ignoranza e attaccamento',
        textEN: 'Ignorance and attachment',
        scores: { buddhism: 3, hinduism: 2, taoism: 1 },
      },
      {
        textIT: 'Squilibrio e disarmonia',
        textEN: 'Imbalance and disharmony',
        scores: { taoism: 3, shintoism: 2, animism: 2 },
      },
      {
        textIT: 'Assenza di luce',
        textEN: 'Absence of light',
        scores: { zoroastrianism: 3, christianity: 1, judaism: 1, sikhism: 1 },
      },
    ],
  },
  {
    id: 13,
    textIT: "Come vedi l'amore?",
    textEN: 'How do you view love?',
    iconEmoji: '❤️',
    backgroundColors: ['#4a0030', '#6d0050'],
    options: [
      {
        textIT: 'Un comandamento divino',
        textEN: 'A divine commandment',
        scores: { christianity: 3, islam: 2, judaism: 3, sikhism: 2 },
      },
      {
        textIT: 'Un percorso verso la liberazione',
        textEN: 'A path to liberation',
        scores: { hinduism: 3, buddhism: 2, sikhism: 1 },
      },
      {
        textIT: "Un'energia universale",
        textEN: 'A universal energy',
        scores: { taoism: 3, buddhism: 2, sikhism: 2, animism: 2 },
      },
      {
        textIT: 'La connessione con tutto il vivente',
        textEN: 'Connection with all living things',
        scores: { animism: 3, shintoism: 2, buddhism: 2, taoism: 2 },
      },
    ],
  },
  {
    id: 14,
    textIT: 'Cosa rappresenta la preghiera per te?',
    textEN: 'What does prayer mean to you?',
    iconEmoji: '🕯️',
    backgroundColors: ['#0a0a1a', '#1a0a2e'],
    options: [
      {
        textIT: 'Una conversazione diretta con Dio',
        textEN: 'A direct conversation with God',
        scores: { christianity: 3, islam: 3, judaism: 3, sikhism: 2, zoroastrianism: 2 },
      },
      {
        textIT: 'Meditazione e contemplazione',
        textEN: 'Meditation and contemplation',
        scores: { buddhism: 3, hinduism: 2, taoism: 2, sikhism: 1 },
      },
      {
        textIT: 'Una cerimonia rituale',
        textEN: 'A ritual ceremony',
        scores: { hinduism: 2, shintoism: 3, judaism: 2, zoroastrianism: 2, animism: 2 },
      },
      {
        textIT: 'Connessione con gli spiriti',
        textEN: 'Connection with spirits/ancestors',
        scores: { animism: 3, shintoism: 3, taoism: 1 },
      },
    ],
  },
  {
    id: 15,
    textIT: 'Come vedi la scienza?',
    textEN: 'How do you view science?',
    iconEmoji: '🔬',
    backgroundColors: ['#0d1117', '#161b22'],
    options: [
      {
        textIT: "Strumento per capire il creato di Dio",
        textEN: "Tool to understand God's creation",
        scores: { christianity: 2, islam: 2, judaism: 2, zoroastrianism: 2 },
      },
      {
        textIT: 'Una prospettiva tra molte',
        textEN: 'One perspective among many',
        scores: { buddhism: 2, hinduism: 1, taoism: 2, animism: 2, sikhism: 2 },
      },
      {
        textIT: 'Un mistero sacro da esplorare',
        textEN: 'A sacred mystery to explore',
        scores: { animism: 2, taoism: 2, shintoism: 1, hinduism: 2 },
      },
      {
        textIT: 'Limitata nella comprensione dello spirito',
        textEN: 'Limited in understanding spirit',
        scores: { animism: 2, shintoism: 2, buddhism: 1, hinduism: 1 },
      },
    ],
  },
  {
    id: 16,
    textIT: "Cosa è la felicità per te?",
    textEN: 'What is happiness to you?',
    iconEmoji: '😊',
    backgroundColors: ['#1a2a1a', '#2d4a2d'],
    options: [
      {
        textIT: 'La vicinanza a Dio',
        textEN: 'Closeness to God',
        scores: { christianity: 3, islam: 3, judaism: 2, sikhism: 2, zoroastrianism: 2 },
      },
      {
        textIT: 'La pace interiore',
        textEN: 'Inner peace',
        scores: { buddhism: 3, taoism: 3, hinduism: 2, sikhism: 1 },
      },
      {
        textIT: "L'equilibrio e il flusso",
        textEN: 'Balance and flow',
        scores: { taoism: 3, shintoism: 2, buddhism: 2, animism: 1 },
      },
      {
        textIT: 'La benedizione degli antenati',
        textEN: 'Ancestral blessing',
        scores: { animism: 3, shintoism: 3, hinduism: 1 },
      },
    ],
  },
  {
    id: 17,
    textIT: 'Quale ruolo hanno gli antenati?',
    textEN: 'What role do ancestors play?',
    iconEmoji: '👴',
    backgroundColors: ['#1a1a0a', '#2e2e0e'],
    options: [
      {
        textIT: 'Si prega per i defunti',
        textEN: 'We pray for the departed',
        scores: { christianity: 3, islam: 2, judaism: 2, sikhism: 1 },
      },
      {
        textIT: 'Connessioni da vite precedenti',
        textEN: 'Connections from past lives',
        scores: { hinduism: 3, buddhism: 2, animism: 1 },
      },
      {
        textIT: 'Guide nel mondo degli spiriti',
        textEN: 'Guides in the spirit world',
        scores: { animism: 3, shintoism: 3, taoism: 1 },
      },
      {
        textIT: "Una sacra eredità da onorare",
        textEN: 'A sacred lineage to honor',
        scores: { shintoism: 3, animism: 2, judaism: 2, sikhism: 2, taoism: 1 },
      },
    ],
  },
  {
    id: 18,
    textIT: "Qual è la tua visione del sacrificio/offerta?",
    textEN: 'What is your view on sacrifice/offering?',
    iconEmoji: '🎁',
    backgroundColors: ['#1a0a1a', '#2d0a2d'],
    options: [
      {
        textIT: 'Devozione a Dio',
        textEN: 'Devotion to God',
        scores: { christianity: 3, islam: 3, judaism: 2, sikhism: 2, zoroastrianism: 2 },
      },
      {
        textIT: "Dissoluzione dell'ego",
        textEN: 'Ego dissolution',
        scores: { buddhism: 3, hinduism: 2, taoism: 1 },
      },
      {
        textIT: 'Scambio naturale con la terra',
        textEN: 'Natural exchange with the earth',
        scores: { animism: 3, taoism: 2, shintoism: 2 },
      },
      {
        textIT: 'Un rituale sacro per la comunità',
        textEN: 'A sacred community ritual',
        scores: { shintoism: 3, animism: 2, judaism: 2, hinduism: 2, zoroastrianism: 2 },
      },
    ],
  },
  {
    id: 19,
    textIT: "Cos'è uno spazio sacro?",
    textEN: 'What is a sacred space?',
    iconEmoji: '🏛️',
    backgroundColors: ['#0a1a1a', '#0a2e2e'],
    options: [
      {
        textIT: 'Una chiesa/tempio/moschea',
        textEN: 'A church/temple/mosque',
        scores: { christianity: 3, islam: 3, judaism: 3, hinduism: 2, sikhism: 2, zoroastrianism: 2 },
      },
      {
        textIT: 'Qualsiasi luogo con presenza mentale',
        textEN: 'Anywhere with mindful presence',
        scores: { buddhism: 3, taoism: 3, sikhism: 2 },
      },
      {
        textIT: 'Paesaggi naturali',
        textEN: 'Natural landscapes',
        scores: { animism: 3, shintoism: 3, taoism: 2, hinduism: 1 },
      },
      {
        textIT: 'Luoghi di raduno comunitario',
        textEN: 'Community gathering places',
        scores: { sikhism: 3, animism: 2, judaism: 2, shintoism: 2 },
      },
    ],
  },
  {
    id: 20,
    textIT: "Come affronti l'incertezza?",
    textEN: 'How do you face uncertainty?',
    iconEmoji: '🌊',
    backgroundColors: ['#0a0a2e', '#1a1a4e'],
    options: [
      {
        textIT: 'Con la fede nel piano di Dio',
        textEN: "With faith in God's plan",
        scores: { christianity: 3, islam: 3, judaism: 2, sikhism: 2, zoroastrianism: 2 },
      },
      {
        textIT: 'Con fiducia nel karma',
        textEN: 'With trust in karma',
        scores: { hinduism: 3, buddhism: 2, sikhism: 2 },
      },
      {
        textIT: 'Accettando il flusso',
        textEN: 'Accepting the flow',
        scores: { taoism: 3, buddhism: 3, shintoism: 1, animism: 1 },
      },
      {
        textIT: 'Cercando la saggezza ancestrale',
        textEN: 'Seeking ancestral wisdom',
        scores: { animism: 3, shintoism: 3, taoism: 1, hinduism: 1 },
      },
    ],
  },
];

export function calculateAffinities(
  answers: Array<{ questionId: number; optionIndex: number }>
): ReligionAffinity[] {
  const allReligionIds: ReligionId[] = [
    'christianity',
    'islam',
    'hinduism',
    'buddhism',
    'judaism',
    'sikhism',
    'taoism',
    'shintoism',
    'zoroastrianism',
    'animism',
  ];

  const rawScores: Record<ReligionId, number> = {
    christianity: 0,
    islam: 0,
    hinduism: 0,
    buddhism: 0,
    judaism: 0,
    sikhism: 0,
    taoism: 0,
    shintoism: 0,
    zoroastrianism: 0,
    animism: 0,
  };

  for (const answer of answers) {
    const question = quizQuestions.find((q) => q.id === answer.questionId);
    if (!question) continue;
    const option = question.options[answer.optionIndex];
    if (!option) continue;
    for (const [religionId, score] of Object.entries(option.scores)) {
      rawScores[religionId as ReligionId] += score ?? 0;
    }
  }

  const maxScore = Math.max(...Object.values(rawScores));

  if (maxScore === 0) {
    return allReligionIds.map((id) => ({ religionId: id, percentage: 5 }));
  }

  const affinities: ReligionAffinity[] = allReligionIds.map((id) => {
    const raw = rawScores[id];
    const percentage = Math.max(5, Math.round((raw / maxScore) * 100));
    return { religionId: id, percentage };
  });

  affinities.sort((a, b) => b.percentage - a.percentage);
  if (affinities.length > 0) {
    affinities[0].percentage = 100;
  }

  return affinities;
}
