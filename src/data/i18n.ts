export type AppLanguage = 'roman' | 'en' | 'ur' | 'hi' | 'ar';

export const LANGUAGE_OPTIONS: Array<{ id: AppLanguage; label: string; native: string }> = [
  { id: 'roman', label: 'Roman / Hinglish', native: 'Roman' },
  { id: 'en', label: 'English', native: 'English' },
  { id: 'ur', label: 'Urdu', native: 'اردو' },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { id: 'ar', label: 'Arabic', native: 'العربية' },
];

export interface StarMilestone {
  levels: string;
  title: string;
  starsRequired: number;
  badge: string;
  desc: string;
}

export const STAR_ROADMAP_50: StarMilestone[] = [
  { levels: '01–04', title: 'Alif Explorer', starsRequired: 100, badge: '🌱', desc: 'Huruf-e-Tahajji & Nuqta' },
  { levels: '05–10', title: 'Qaidah Learner', starsRequired: 250, badge: '📖', desc: 'Murakkabat & Shapes' },
  { levels: '11–16', title: 'Harakaat Master', starsRequired: 400, badge: '⭐', desc: 'Zabar, Zer, Pesh & Tanween' },
  { levels: '17–21', title: 'Foundation Graduate', starsRequired: 500, badge: '🏆', desc: 'Maddah, Sukoon, Tashdeed + Certificate' },
  { levels: '22–30', title: 'Tajweed Star', starsRequired: 800, badge: '🕌', desc: 'Advanced Tajweed & Makharij' },
  { levels: '31–40', title: 'Qari-in-Training', starsRequired: 1150, badge: '🎙️', desc: 'Fluency & Short Surahs' },
  { levels: '41–50', title: 'Master Qari / Hafiz Path', starsRequired: 1500, badge: '👑', desc: 'Complete Qurani Mastery' },
];

const LANG_KEY = 'qq_app_language_v1';

export function getSavedLanguage(): AppLanguage {
  try {
    const val = localStorage.getItem(LANG_KEY) as AppLanguage | null;
    if (val && ['roman', 'en', 'ur', 'hi', 'ar'].includes(val)) return val;
  } catch {
    // ignore
  }
  return 'roman';
}

export function saveAppLanguage(lang: AppLanguage): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // ignore
  }
}

export const UI_STRINGS: Record<
  AppLanguage,
  {
    subtitle: string;
    play: string;
    level: string;
    arabicAlphabet: string;
    qaidaLearning: string;
    quranLearning: string;
    islamicKnowledge: string;
    miniGames: string;
    challenges: string;
    rewards: string;
    progress: string;
    home: string;
    learn: string;
    rank: string;
    loginRequiredCert: string;
  }
> = {
  roman: {
    subtitle: 'Seekho • Khelo • Yaad Karo',
    play: 'PLAY',
    level: 'Level',
    arabicAlphabet: 'Arabic Alphabet',
    qaidaLearning: 'Qaida Learning',
    quranLearning: 'Quran Learning',
    islamicKnowledge: 'Islamic Knowledge',
    miniGames: 'Mini Games',
    challenges: 'Challenges',
    rewards: 'Rewards',
    progress: 'Progress',
    home: 'Home',
    learn: 'Learn',
    rank: 'Rank',
    loginRequiredCert: 'Certificate download karne ke liye Sidebar se Login karein.',
  },
  en: {
    subtitle: 'Learn • Play • Memorize',
    play: 'PLAY',
    level: 'Level',
    arabicAlphabet: 'Arabic Alphabet',
    qaidaLearning: 'Qaida Learning',
    quranLearning: 'Quran Learning',
    islamicKnowledge: 'Islamic Knowledge',
    miniGames: 'Mini Games',
    challenges: 'Challenges',
    rewards: 'Rewards',
    progress: 'Progress',
    home: 'Home',
    learn: 'Learn',
    rank: 'Rank',
    loginRequiredCert: 'Please Login from Sidebar to download your Certificate.',
  },
  ur: {
    subtitle: 'سیکھیں • کھیلیں • یاد کریں',
    play: 'کھیلیں',
    level: 'لیول',
    arabicAlphabet: 'عربی حروف',
    qaidaLearning: 'قاعدہ سیکھیں',
    quranLearning: 'قرآن سیکھیں',
    islamicKnowledge: 'اسلامی معلومات',
    miniGames: 'منی گیمز',
    challenges: 'چیلنجز',
    rewards: 'انعامات',
    progress: 'پیش رفت',
    home: 'ہوم',
    learn: 'سیکھیں',
    rank: 'درجہ',
    loginRequiredCert: 'سرٹیفکیٹ ڈاؤن لوڈ کرنے کے لیے سائیڈبار سے لاگ ان کریں۔',
  },
  hi: {
    subtitle: 'सीखें • खेलें • याद करें',
    play: 'खेलें',
    level: 'लेवल',
    arabicAlphabet: 'अरबी हुरूफ़',
    qaidaLearning: 'क़ायदा सीखें',
    quranLearning: 'क़ुरआन सीखें',
    islamicKnowledge: 'इस्लामी जानकारी',
    miniGames: 'मिनी गेम्स',
    challenges: 'चैलेंज',
    rewards: 'इनाम',
    progress: 'प्रोग्रेस',
    home: 'होम',
    learn: 'सीखें',
    rank: 'रैंक',
    loginRequiredCert: 'सर्टिफिकेट डाउनलोड करने के लिए साइडबार से लॉगिन करें।',
  },
  ar: {
    subtitle: 'تعلّم • العب • احفظ',
    play: 'العب',
    level: 'المستوى',
    arabicAlphabet: 'الحروف العربية',
    qaidaLearning: 'تعلّم القاعدة',
    quranLearning: 'تعلّم القرآن',
    islamicKnowledge: 'معرفة إسلامية',
    miniGames: 'ألعاب تعليمية',
    challenges: 'التحديات',
    rewards: 'الجوائز',
    progress: 'التقدّم',
    home: 'الرئيسية',
    learn: 'تعلّم',
    rank: 'الترتيب',
    loginRequiredCert: 'يرجى تسجيل الدخول من القائمة لتحميل الشهادة.',
  },
};
