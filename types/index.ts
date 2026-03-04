export type Language = 'it' | 'en';

export type ReligionId =
  | 'christianity'
  | 'islam'
  | 'hinduism'
  | 'buddhism'
  | 'judaism'
  | 'sikhism'
  | 'taoism'
  | 'shintoism'
  | 'zoroastrianism'
  | 'animism';

export type QuizAnswer = {
  questionId: number;
  optionIndex: number;
};

export type ReligionAffinity = {
  religionId: ReligionId;
  percentage: number;
};

export type Bookmark = {
  id: string;
  type: 'quote' | 'fact';
  text: string;
  religionId?: ReligionId;
  timestamp: number;
};
