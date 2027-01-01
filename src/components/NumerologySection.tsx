import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NumerologyResult, Language } from '../types';
import { BookOpen, Sparkles, Star, TrendingUp, RefreshCw, ShieldCheck, Calendar, ArrowRightLeft } from 'lucide-react';
import {
  convertADToBS,
  convertBSToAD,
  formatADDate,
  formatBSDate,
  getDaysInBSMonth,
  getWeekdayInfo,
  NEPALI_MONTHS_EN,
  NEPALI_MONTHS_NE,
} from '../utils/nepaliCalendar';

interface NumerologySectionProps {
  lang: Language;
}

const toNepaliDigits = (val: string | number): string => {
  const map: Record<string, string> = {
    '0': '०', '1': '१', '2': '२', '3': '३', '4': '४',
    '5': '५', '6': '६', '7': '७', '8': '८', '9': '९',
  };
  return String(val).replace(/[0-9]/g, (d) => map[d] || d);
};

interface MulankProfile {
  luckyNumbers: number[];
  unluckyNumbers: number[];
  luckyColorsNe: string[];
  luckyColorsEn: string[];
  luckyDaysNe: string[];
  luckyDaysEn: string[];
}

const MULANK_PROFILES: Record<number, MulankProfile> = {
  1: {
    luckyNumbers: [1, 2, 3, 9],
    unluckyNumbers: [8],
    luckyColorsNe: ['सुनौलो', 'केसरी', 'सुन्तला'],
    luckyColorsEn: ['Gold', 'Saffron', 'Orange'],
    luckyDaysNe: ['आइतबार', 'बिहीबार', 'सोमबार'],
    luckyDaysEn: ['Sunday', 'Thursday', 'Monday'],
  },
  2: {
    luckyNumbers: [2, 1, 3, 5],
    unluckyNumbers: [8, 4],
    luckyColorsNe: ['सेतो', 'क्रिम', 'हल्का हरियो'],
    luckyColorsEn: ['White', 'Cream', 'Light Green'],
    luckyDaysNe: ['सोमबार', 'बिहीबार', 'शुक्रबार'],
    luckyDaysEn: ['Monday', 'Thursday', 'Friday'],
  },
  3: {
    luckyNumbers: [3, 1, 2, 9],
    unluckyNumbers: [6],
    luckyColorsNe: ['पहेँलो', 'सुनौलो', 'केसरी'],
    luckyColorsEn: ['Yellow', 'Gold', 'Saffron'],
    luckyDaysNe: ['बिहीबार', 'मंगलबार', 'आइतबार'],
    luckyDaysEn: ['Thursday', 'Tuesday', 'Sunday'],
  },
  4: {
    luckyNumbers: [4, 1, 5, 6],
    unluckyNumbers: [8, 9],
    luckyColorsNe: ['निलो', 'खैरो', 'खरानी'],
    luckyColorsEn: ['Blue', 'Brown', 'Grey'],
    luckyDaysNe: ['शनिबार', 'बुधबार', 'शुक्रबार'],
    luckyDaysEn: ['Saturday', 'Wednesday', 'Friday'],
  },
  5: {
    luckyNumbers: [5, 1, 4, 6],
    unluckyNumbers: [2],
    luckyColorsNe: ['हरियो', 'हल्का खैरो', 'सेतो'],
    luckyColorsEn: ['Green', 'Light Brown', 'White'],
    luckyDaysNe: ['बुधबार', 'शुक्रबार', 'शनिबार'],
    luckyDaysEn: ['Wednesday', 'Friday', 'Saturday'],
  },
  6: {
    luckyNumbers: [6, 4, 5, 8],
    unluckyNumbers: [3],
    luckyColorsNe: ['सेतो', 'गुलाबी', 'हल्का निलो'],
    luckyColorsEn: ['White', 'Pink', 'Light Blue'],
    luckyDaysNe: ['शुक्रबार', 'बुधबार', 'शनिबार'],
    luckyDaysEn: ['Friday', 'Wednesday', 'Saturday'],
  },
  7: {
    luckyNumbers: [7, 1, 2, 6],
    unluckyNumbers: [8, 9],
    luckyColorsNe: ['हल्का हरियो', 'सेतो', 'पहेँलो'],
    luckyColorsEn: ['Light Green', 'White', 'Yellow'],
    luckyDaysNe: ['सोमबार', 'आइतबार', 'बिहीबार'],
    luckyDaysEn: ['Monday', 'Sunday', 'Thursday'],
  },
  8: {
    luckyNumbers: [8, 4, 5, 6],
    unluckyNumbers: [1, 2, 9],
    luckyColorsNe: ['गाढा निलो', 'कालो', 'बैजनी'],
    luckyColorsEn: ['Dark Blue', 'Black', 'Violet'],
    luckyDaysNe: ['शनिबार', 'शुक्रबार', 'बुधबार'],
    luckyDaysEn: ['Saturday', 'Friday', 'Wednesday'],
  },
  9: {
    luckyNumbers: [9, 1, 2, 3],
    unluckyNumbers: [5],
    luckyColorsNe: ['रातो', 'सिन्दूरी', 'गुलाबी'],
    luckyColorsEn: ['Red', 'Crimson', 'Pink'],
    luckyDaysNe: ['मंगलबार', 'बिहीबार', 'आइतबार'],
    luckyDaysEn: ['Tuesday', 'Thursday', 'Sunday'],
  },
};

const PERSONAL_YEAR_FORECAST_NE: Record<number, string> = {
  1: 'नयाँ सुरुवात, आत्मविश्वास, नेतृत्व र नयाँ योजना/व्यवसाय थालनीका लागि अत्यन्तै शुभ वर्ष रहनेछ।',
  2: 'सहकार्य, सम्बन्ध सुदृढीकरण, धैर्य र सिर्जनशील काममा प्रगति मिल्ने सन्तुलित वर्ष रहनेछ।',
  3: 'शिक्षा, ज्ञान, वाणी, सम्मान, कला र सामाजिक विस्तारमा विशेष सफलता मिल्ने वर्ष रहनेछ।',
  4: 'अनुशासन, परिश्रम, स्थिरता र दीर्घकालीन आधार निर्माण गर्नुपर्ने कर्मप्रधान वर्ष रहनेछ।',
  5: 'परिवर्तन, यात्रा, व्यापार विस्तार, सञ्चार र नयाँ अवसर प्राप्त हुने गतिशील वर्ष रहनेछ।',
  6: 'परिवार, दाम्पत्य, गृह–सुख, कला–सौन्दर्य र आर्थिक सन्तुलनमा सुखद वृद्धि हुने वर्ष रहनेछ।',
  7: 'अध्यात्म, अनुसन्धान, आत्म–चिन्तन, ध्यान र भित्री ज्ञानको विकास हुने गहिरो वर्ष रहनेछ।',
  8: 'कर्मको फल, आर्थिक उन्नति, पद–प्रतिष्ठा र न्यायपूर्वक निर्णयबाट ठूलो उपलब्धि मिल्ने वर्ष रहनेछ।',
  9: 'पुराना कामको सफल समापन, परोपकार, साहस र नयाँ अध्यायको तयारीका लागि फलदायी वर्ष रहनेछ।',
};

const PERSONAL_YEAR_FORECAST_EN: Record<number, string> = {
  1: 'A year of fresh beginnings, leadership, initiative, and launching ambitious new plans.',
  2: 'A balanced year favoring partnerships, patience, intuition, and steady relationship growth.',
  3: 'An expressive year highlighting learning, communication, creativity, and social recognition.',
  4: 'A grounding year focused on discipline, hard work, structure, and long-term stability.',
  5: 'A dynamic year bringing positive change, travel, trade growth, and exciting new opportunities.',
  6: 'A harmonious year centered on family, love, domestic comfort, and financial steadiness.',
  7: 'A reflective year ideal for research, spirituality, introspection, and deeper wisdom.',
  8: 'A rewarding year for career achievements, authority, financial progress, and karmic results.',
  9: 'A year of culmination, closure of old cycles, generosity, and preparing for a new chapter.',
};

const getPlanetLabel = (num: number, isNe: boolean): string => {
  const ne: Record<number, string> = {
    1: 'सूर्य', 2: 'चन्द्रमा', 3: 'बृहस्पति', 4: 'राहु', 5: 'बुध',
    6: 'शुक्र', 7: 'केतु', 8: 'शनि', 9: 'मंगल',
  };
  const en: Record<number, string> = {
    1: 'Sun', 2: 'Moon', 3: 'Jupiter', 4: 'Rahu', 5: 'Mercury',
    6: 'Venus', 7: 'Ketu', 8: 'Saturn', 9: 'Mars',
  };
  return (isNe ? ne[num] : en[num]) || (isNe ? 'सूर्य' : 'Sun');
};

// Chaldean & Pythagorean calculation helper
const computeClientNumerology = (fullName: string, birthDate: string, language: Language): NumerologyResult => {
  const isNe = language === 'ne';

  // Extract day, month, year
  const parts = birthDate.split('-');
  const year = parseInt(parts[0] || '1998', 10);
  const month = parseInt(parts[1] || '7', 10);
  const day = parseInt(parts[2] || '21', 10);

  const reduceDigits = (num: number): number => {
    let sum = num;
    while (sum > 9) {
      sum = sum.toString().split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
    }
    return sum || 1;
  };

  const mulank = reduceDigits(day);
  const fullDateSum = day.toString().split('').reduce((a, b) => a + parseInt(b, 10), 0) +
                      month.toString().split('').reduce((a, b) => a + parseInt(b, 10), 0) +
                      year.toString().split('').reduce((a, b) => a + parseInt(b, 10), 0);
  const bhagyank = reduceDigits(fullDateSum);

  const charValues: Record<string, number> = {
    A: 1, I: 1, J: 1, Q: 1, Y: 1,
    B: 2, K: 2, R: 2,
    C: 3, G: 3, L: 3, S: 3,
    D: 4, M: 4, T: 4,
    E: 5, H: 5, N: 5, X: 5,
    U: 6, V: 6, W: 6,
    O: 7, Z: 7,
    F: 8, P: 8
  };

  let nameSum = 0;
  const cleanName = (fullName || 'Shambhu').toUpperCase().replace(/[^A-Z]/g, '');
  for (let i = 0; i < cleanName.length; i++) {
    const ch = cleanName[i];
    nameSum += charValues[ch] || 1;
  }
  const namank = reduceDigits(nameSum || mulank);

  const traitsNe: Record<number, { trait: string; career: string }> = {
    1: { trait: 'सूर्यको प्रभाव: नेतृत्व क्षमता, आत्मबल, दृढ संकल्प र उच्च महत्वाकांक्षा।', career: 'प्रशासन, राजनीति, व्यवस्थापन, सरकारी सेवा' },
    2: { trait: 'चन्द्रमाको प्रभाव: कोमल हृदय, उच्च कल्पनाशक्ति, कलाप्रियता र शान्तिप्रिय स्वभाव।', career: 'कला, साहित्य, परामर्श, जनसम्पर्क' },
    3: { trait: 'बृहस्पतिको प्रभाव: ज्ञान, बुद्धि, दूरदर्शिता, अध्यात्म र उत्कृष्ट अभिव्यक्ति क्षमता।', career: 'शिक्षा, कानुन, ज्योतिष, धर्म, अनुसन्धान' },
    4: { trait: 'राहुको प्रभाव: तार्किक क्षमता, योजना निर्माण, प्राविधिक दक्षता र साहसी निर्णय।', career: 'सूचना प्रविधि, इन्जिनियरिङ, राजनीति, व्यापार' },
    5: { trait: 'बुधको प्रभाव: तिखो बुद्धि, व्यापारिक चातुर्य, आकर्षक संवाद र अनुकूलन क्षमता।', career: 'बैंकिङ, व्यापार, सञ्चार, पत्रकारिता, मार्केटिङ' },
    6: { trait: 'शुक्रको प्रभाव: सौन्दर्यबोध, विलासिता, आकर्षक व्यक्तित्व र पारिवारिक समर्पण।', career: 'फेसन, संगीत, हस्पिटालिटी, सौन्दर्य, डिजाइन' },
    7: { trait: 'केतुको प्रभाव: गम्भीर चिन्तन, रहस्यमय ज्ञान, आध्यात्मिक झुकाव र अनुसन्धान।', career: 'दार्शनिक, अनुसन्धान, ज्योतिष, योग तथा अध्यात्म' },
    8: { trait: 'शनिको प्रभाव: कडा परिश्रम, धैर्य, न्यायप्रियता, दूरगामी सोच र संगठनात्मक शक्ति।', career: 'उद्योग, कानुन, निर्माण, प्रशासन, कृषि' },
    9: { trait: 'मंगलको प्रभाव: अदम्य साहस, ऊर्जा, परोपकार, गतिशीलता र दृढ इच्छाशक्ति।', career: 'सेना, प्रहरी, चिकित्सा, खेलकुद, प्रविधि' }
  };

  const traitsEn: Record<number, { trait: string; career: string }> = {
    1: { trait: 'Ruled by Sun: Strong leadership, confidence, visionary willpower.', career: 'Administration, Management, Politics, Leadership' },
    2: { trait: 'Ruled by Moon: Compassionate, intuitive, artistic, and peace-loving.', career: 'Arts, Counseling, Psychology, Public Relations' },
    3: { trait: 'Ruled by Jupiter: Wisdom, intellect, spiritual depth, and eloquence.', career: 'Education, Law, Astrology, Philosophy, Research' },
    4: { trait: 'Ruled by Rahu: Analytical logic, strategic planning, technical mastery.', career: 'IT, Engineering, Strategy, Business Development' },
    5: { trait: 'Ruled by Mercury: Sharp commerce acumen, communication, adaptability.', career: 'Banking, Trade, Media, Journalism, Marketing' },
    6: { trait: 'Ruled by Venus: Grace, charm, harmony, luxury, and artistic creativity.', career: 'Design, Hospitality, Entertainment, Fine Arts' },
    7: { trait: 'Ruled by Ketu: Deep philosophical introspection, research, and spirituality.', career: 'Philosophy, Research, Yoga, Esoteric Studies' },
    8: { trait: 'Ruled by Saturn: Hard work, perseverance, justice, long-term resilience.', career: 'Industry, Law, Civil Construction, Executive Ops' },
    9: { trait: 'Ruled by Mars: Dynamic bravery, humanitarian spirit, boundless energy.', career: 'Defense, Medicine, Athletics, Technology' }
  };

  const selectedTraits = isNe ? traitsNe : traitsEn;
  const currentYear = new Date().getFullYear();
  const universalYearNum = reduceDigits(currentYear);
  const personalYearNum = reduceDigits(reduceDigits(day) + reduceDigits(month) + universalYearNum);
  const profile = MULANK_PROFILES[mulank] || MULANK_PROFILES[1];
  const currentYearNe = toNepaliDigits(currentYear);

  return {
    mulank,
    bhagyank,
    namank,
    mulankMeaning: selectedTraits[mulank]?.trait || (isNe ? 'सन्तुलित र सिर्जनशील' : 'Balanced & Creative'),
    bhagyankMeaning: selectedTraits[bhagyank]?.trait || (isNe ? 'प्रगतिशील र साहसी' : 'Progressive & Brave'),
    namankMeaning: selectedTraits[namank]?.trait || (isNe ? 'लोकप्रिय र प्रभावशाली' : 'Influential & Popular'),
    luckyNumbers: profile.luckyNumbers,
    unluckyNumbers: profile.unluckyNumbers,
    luckyColors: isNe ? profile.luckyColorsNe : profile.luckyColorsEn,
    luckyDays: isNe ? profile.luckyDaysNe : profile.luckyDaysEn,
    favorableCareers: [selectedTraits[mulank]?.career, selectedTraits[bhagyank]?.career].filter(Boolean),
    yearPrediction: isNe
      ? `वर्ष ${currentYearNe} (विश्व वर्ष अंक ${toNepaliDigits(universalYearNum)} · ${getPlanetLabel(universalYearNum, true)}) र तपाईँको व्यक्तिगत वर्ष अंक ${toNepaliDigits(personalYearNum)} (${getPlanetLabel(personalYearNum, true)}) अनुसार — ${PERSONAL_YEAR_FORECAST_NE[personalYearNum]} (मूलांक ${toNepaliDigits(mulank)} र भाग्यांक ${toNepaliDigits(bhagyank)} को संयुक्त प्रभावसहित)`
      : `For ${currentYear} (Universal Year ${universalYearNum} · ${getPlanetLabel(universalYearNum, false)}), your Personal Year Number is ${personalYearNum} (${getPlanetLabel(personalYearNum, false)}) — ${PERSONAL_YEAR_FORECAST_EN[personalYearNum]} (combined with Mulank ${mulank} and Bhagyank ${bhagyank}).`
  };
};

const DEFAULT_AD_DATE = '1998-07-21';

export const NumerologySection: React.FC<NumerologySectionProps> = ({ lang }) => {
  const initialBS = useMemo(() => convertADToBS(1998, 7, 21), []);

  const [fullName, setFullName] = useState('');
  const [dateMode, setDateMode] = useState<'BS' | 'AD'>('BS');
  const [birthDate, setBirthDate] = useState(DEFAULT_AD_DATE);
  const [bsYear, setBsYear] = useState<number>(initialBS.year);
  const [bsMonth, setBsMonth] = useState<number>(initialBS.month);
  const [bsDay, setBsDay] = useState<number>(initialBS.day);
  const [result, setResult] = useState<NumerologyResult | null>(() =>
    computeClientNumerology('', DEFAULT_AD_DATE, lang)
  );
  const [isLoading, setIsLoading] = useState(false);

  const currentDisplayYear = new Date().getFullYear();

  useEffect(() => {
    setResult(computeClientNumerology(fullName, latestDateRef.current || birthDate, lang));
  }, [lang]);

  const bsYearOptions = useMemo(() => {
    const years: number[] = [];
    for (let y = 2090; y >= 1975; y--) years.push(y);
    return years;
  }, []);

  const daysInBSMonth = useMemo(() => getDaysInBSMonth(bsYear, bsMonth), [bsYear, bsMonth]);
  const bsDayOptions = useMemo(
    () => Array.from({ length: daysInBSMonth }, (_, idx) => idx + 1),
    [daysInBSMonth]
  );

  const adParts = birthDate.split('-').map(Number);
  const currentADObj = {
    year: adParts[0] || 1998,
    month: adParts[1] || 7,
    day: adParts[2] || 21,
  };
  const currentBSObj = { year: bsYear, month: bsMonth, day: bsDay };
  const weekday = getWeekdayInfo(currentADObj.year, currentADObj.month, currentADObj.day);

  const latestDateRef = useRef<string>(DEFAULT_AD_DATE);

  const handleBSDateChange = (newYear: number, newMonth: number, newDay: number) => {
    const maxDays = getDaysInBSMonth(newYear, newMonth);
    const validDay = Math.min(newDay, maxDays);
    setBsYear(newYear);
    setBsMonth(newMonth);
    setBsDay(validDay);

    const adRes = convertBSToAD(newYear, newMonth, validDay);
    const adStr = formatADDate(adRes);
    latestDateRef.current = adStr;
    setBirthDate(adStr);
    setResult(computeClientNumerology(fullName, adStr, lang));
  };

  const handleADDateChange = (adStr: string) => {
    latestDateRef.current = adStr;
    setBirthDate(adStr);
    if (!adStr) return;
    const parts = adStr.split('-').map(Number);
    if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
      const bsRes = convertADToBS(parts[0], parts[1], parts[2]);
      setBsYear(bsRes.year);
      setBsMonth(bsRes.month);
      setBsDay(bsRes.day);
      setResult(computeClientNumerology(fullName, adStr, lang));
    }
  };

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!birthDate) return;

    setIsLoading(true);
    const requestedDate = birthDate;
    const requestedName = fullName;
    latestDateRef.current = requestedDate;
    // Calculate instantly locally
    const clientRes = computeClientNumerology(requestedName, requestedDate, lang);
    setResult(clientRes);

    try {
      const res = await fetch('/api/numerology', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: requestedName, birthDate: requestedDate, language: lang })
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.mulank && requestedDate === latestDateRef.current) {
          setResult(data);
        }
      }
    } catch (err) {
      console.warn('Numerology server notice (fallback active):', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-900/60 via-amber-800/40 to-amber-900/60 p-5 rounded-2xl border border-amber-700/60 shadow-lg text-center">
        <div className="inline-flex items-center gap-2 bg-amber-900/80 text-amber-300 border border-amber-600/60 text-xs px-3 py-1 rounded-full font-bold mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{lang === 'ne' ? 'निःशुल्क वैदिक अंक ज्योतिष (Free Numerology)' : 'Free Vedic Numerology Calculator'}</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold font-serif text-amber-200 flex items-center justify-center gap-2">
          <BookOpen className="w-6 h-6 text-amber-400" />
          <span>{lang === 'ne' ? 'वैदिक अंक ज्योतिष (Vedic Numerology Calculator)' : 'Vedic Numerology Calculator'}</span>
        </h2>
        <p className="text-xs sm:text-sm text-amber-300/90 mt-1 max-w-2xl mx-auto">
          {lang === 'ne'
            ? 'तपाईँको जन्ममिति र नाम अनुसार मूलांक, भाग्यांक र नामांक निकालेर भाग्यशाली अंक, रङ र भविष्यफल जान्नुहोस्।'
            : 'Calculate your Mulank (Birth Number), Bhagyank (Life Path), and Namank (Name Number) for insights.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Column */}
        <div className="lg:col-span-5 bg-amber-950/60 p-5 rounded-2xl border border-amber-800/60 shadow-xl space-y-4">
          <form onSubmit={handleCalculate} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-amber-300 mb-1">
                {lang === 'ne' ? 'पुरा नाम (अंग्रेजी वा नेपाली):' : 'Full Name:'}
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="उदा: Shambhu Prasad Lamsal"
                className="w-full bg-amber-900/40 border border-amber-700/60 rounded-xl px-3 py-2 text-amber-100 focus:outline-none focus:border-amber-500"
              />
              <span className="text-[10px] text-amber-400/80 mt-1 block">
                * नामको नामांक (Namank) गणनाका लागि आवश्यक
              </span>
            </div>

            <div className="bg-amber-900/30 border border-amber-700/60 rounded-2xl p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-800/60 pb-2.5">
                <label className="font-semibold text-amber-200 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  <span>{lang === 'ne' ? 'जन्ममिति (BS / AD):' : 'Date of Birth (BS / AD):'}</span>
                </label>

                <div className="inline-flex rounded-xl bg-amber-950/90 p-0.5 border border-amber-700">
                  <button
                    type="button"
                    onClick={() => setDateMode('BS')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      dateMode === 'BS'
                        ? 'bg-amber-500 text-amber-950 shadow'
                        : 'text-amber-300 hover:text-amber-100'
                    }`}
                  >
                    🇳🇵 वि.सं. (BS)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDateMode('AD')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      dateMode === 'AD'
                        ? 'bg-amber-500 text-amber-950 shadow'
                        : 'text-amber-300 hover:text-amber-100'
                    }`}
                  >
                    📆 ई.सं. (AD)
                  </button>
                </div>
              </div>

              {dateMode === 'BS' ? (
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] font-semibold text-amber-300 block mb-1">
                      {lang === 'ne' ? 'वर्ष (BS)' : 'Year (BS)'}
                    </label>
                    <select
                      aria-label={lang === 'ne' ? 'जन्म वर्ष (BS)' : 'Birth Year (BS)'}
                      value={bsYear}
                      onChange={(e) => handleBSDateChange(Number(e.target.value), bsMonth, bsDay)}
                      className="w-full bg-amber-950 border border-amber-600/80 rounded-xl px-2 py-2 text-xs text-amber-100 focus:outline-none focus:border-amber-400 font-semibold"
                    >
                      {bsYearOptions.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-semibold text-amber-300 block mb-1">
                      {lang === 'ne' ? 'महिना (BS)' : 'Month (BS)'}
                    </label>
                    <select
                      aria-label={lang === 'ne' ? 'जन्म महिना (BS)' : 'Birth Month (BS)'}
                      value={bsMonth}
                      onChange={(e) => handleBSDateChange(bsYear, Number(e.target.value), bsDay)}
                      className="w-full bg-amber-950 border border-amber-600/80 rounded-xl px-2 py-2 text-xs text-amber-100 focus:outline-none focus:border-amber-400 font-semibold"
                    >
                      {NEPALI_MONTHS_NE.map((mName, idx) => (
                        <option key={idx + 1} value={idx + 1}>
                          {idx + 1}. {lang === 'ne' ? mName : NEPALI_MONTHS_EN[idx]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-semibold text-amber-300 block mb-1">
                      {lang === 'ne' ? 'गते (BS)' : 'Day (BS)'}
                    </label>
                    <select
                      aria-label={lang === 'ne' ? 'जन्म गते (BS)' : 'Birth Day (BS)'}
                      value={bsDay}
                      onChange={(e) => handleBSDateChange(bsYear, bsMonth, Number(e.target.value))}
                      className="w-full bg-amber-950 border border-amber-600/80 rounded-xl px-2 py-2 text-xs text-amber-100 focus:outline-none focus:border-amber-400 font-semibold"
                    >
                      {bsDayOptions.map((d) => (
                        <option key={d} value={d}>
                          {lang === 'ne' ? `${d} गते` : d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-[10px] font-semibold text-amber-300 block mb-1">
                    {lang === 'ne' ? 'ईस्वी संवत् (AD) जन्ममिति:' : 'Gregorian (AD) Birth Date:'}
                  </label>
                  <input
                    type="date"
                    required
                    min="1918-04-13"
                    max="2034-04-13"
                    value={birthDate}
                    onChange={(e) => handleADDateChange(e.target.value)}
                    className="w-full bg-amber-950 border border-amber-600/80 rounded-xl px-3 py-2 text-xs text-amber-100 focus:outline-none focus:border-amber-400 font-semibold"
                  />
                </div>
              )}

              {/* Live Converted BS <-> AD Date Preview */}
              <div className="bg-amber-950/90 border border-amber-600/40 rounded-xl px-3 py-2 flex items-start gap-2 text-[11px] text-amber-200">
                <ArrowRightLeft className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-semibold text-amber-200">{formatBSDate(currentBSObj)}</span>
                  <span className="text-amber-400 font-bold">⇄</span>
                  <span className="font-mono font-semibold text-white">{birthDate} AD</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-800/70 text-amber-100 font-medium">
                    {lang === 'ne' ? weekday.varaNe : weekday.varaEn}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-amber-950 font-bold py-2.5 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98]"
            >
              {isLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>{lang === 'ne' ? 'अंक विश्लेषण गर्नुहोस्' : 'Calculate Numbers'}</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-7">
          {result ? (
            <div className="bg-amber-950/70 p-5 rounded-2xl border border-amber-700/70 shadow-2xl space-y-5 animate-in fade-in duration-300">
              {/* Three Core Numbers Display */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-gradient-to-br from-amber-900/60 to-amber-950/80 p-3 rounded-2xl border border-amber-600/50 shadow">
                  <span className="text-[10px] text-amber-400 font-semibold block">{lang === 'ne' ? 'मूलांक (Mulank)' : 'Mulank (Birth No.)'}</span>
                  <span className="text-3xl font-extrabold text-amber-200 font-serif my-1 block">{result.mulank}</span>
                  <span className="text-[10px] text-amber-300/80 block">{lang === 'ne' ? 'जन्म तिथि अंक' : 'Birth Day Number'}</span>
                </div>

                <div className="bg-gradient-to-br from-amber-900/60 to-amber-950/80 p-3 rounded-2xl border border-amber-600/50 shadow">
                  <span className="text-[10px] text-amber-400 font-semibold block">{lang === 'ne' ? 'भाग्यांक (Bhagyank)' : 'Bhagyank (Life Path)'}</span>
                  <span className="text-3xl font-extrabold text-amber-200 font-serif my-1 block">{result.bhagyank}</span>
                  <span className="text-[10px] text-amber-300/80 block">{lang === 'ne' ? 'सम्पूर्ण जन्ममिति' : 'Full Birth Date Sum'}</span>
                </div>

                <div className="bg-gradient-to-br from-amber-900/60 to-amber-950/80 p-3 rounded-2xl border border-amber-600/50 shadow">
                  <span className="text-[10px] text-amber-400 font-semibold block">{lang === 'ne' ? 'नामांक (Namank)' : 'Namank (Expression)'}</span>
                  <span className="text-3xl font-extrabold text-amber-200 font-serif my-1 block">{result.namank}</span>
                  <span className="text-[10px] text-amber-300/80 block">{lang === 'ne' ? 'नामको अंक' : 'Name Value Sum'}</span>
                </div>
              </div>

              {/* Character & Ruling Planet Traits */}
              <div className="bg-amber-900/30 p-4 rounded-xl border border-amber-800/60 space-y-2 text-xs">
                <h4 className="font-bold text-amber-200 font-serif text-sm flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-amber-400" />
                  <span>{lang === 'ne' ? 'व्यक्तित्व एवं ग्रह स्वामी विश्लेषण:' : 'Personality & Planetary Analysis:'}</span>
                </h4>
                <p className="text-amber-100 leading-relaxed">
                  <strong className="text-amber-300">{lang === 'ne' ? `मूलांक ${result.mulank}:` : `Mulank ${result.mulank}:`}</strong> {result.mulankMeaning}
                </p>
                <p className="text-amber-100 leading-relaxed">
                  <strong className="text-amber-300">{lang === 'ne' ? `भाग्यांक ${result.bhagyank}:` : `Bhagyank ${result.bhagyank}:`}</strong> {result.bhagyankMeaning}
                </p>
              </div>

              {/* Lucky Elements */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="bg-amber-900/40 p-2.5 rounded-xl border border-amber-800/50">
                  <span className="text-[10px] text-amber-400 block font-semibold">{lang === 'ne' ? 'शुभ अंक:' : 'Lucky Nos:'}</span>
                  <span className="font-bold text-amber-100">{result.luckyNumbers.join(', ')}</span>
                </div>
                <div className="bg-amber-900/40 p-2.5 rounded-xl border border-amber-800/50">
                  <span className="text-[10px] text-amber-400 block font-semibold">{lang === 'ne' ? 'शुभ रङ:' : 'Lucky Colors:'}</span>
                  <span className="font-bold text-amber-100">{result.luckyColors.join(', ')}</span>
                </div>
                <div className="bg-amber-900/40 p-2.5 rounded-xl border border-amber-800/50 col-span-2 sm:col-span-1">
                  <span className="text-[10px] text-amber-400 block font-semibold">{lang === 'ne' ? 'शुभ वार:' : 'Lucky Days:'}</span>
                  <span className="font-bold text-amber-100">{result.luckyDays.join(', ')}</span>
                </div>
              </div>

              {/* Yearly Forecast */}
              <div className="bg-gradient-to-r from-amber-900/50 to-amber-950/60 p-4 rounded-xl border border-amber-700/60 text-xs space-y-1">
                <h4 className="font-bold text-amber-300 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-amber-400" />
                  <span>
                    {lang === 'ne'
                      ? `वार्षिक पूर्वानुमान (${toNepaliDigits(currentDisplayYear)}):`
                      : `Yearly Forecast (${currentDisplayYear}):`}
                  </span>
                </h4>
                <p className="text-amber-100/90 leading-relaxed">{result.yearPrediction}</p>
              </div>

              <div className="bg-amber-950/40 p-2.5 rounded-xl border border-amber-800/40 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-300/80">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>वैदिक चाल्डियन एवं पाइथागोरस अंक विज्ञान</span>
                </span>
                <span className="font-mono text-amber-300 text-right">
                  {formatBSDate(currentBSObj)} • {birthDate} AD
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-amber-950/40 border border-dashed border-amber-800/60 rounded-2xl p-10 text-center text-amber-300/80 space-y-3">
              <BookOpen className="w-12 h-12 mx-auto text-amber-500/60 animate-pulse" />
              <h4 className="text-base font-bold font-serif text-amber-200">
                {lang === 'ne' ? 'अंक ज्योतिष नतिजा यहाँ देखिनेछ' : 'Numerology Results Will Appear Here'}
              </h4>
              <p className="text-xs max-w-sm mx-auto text-amber-400/80">
                {lang === 'ne'
                  ? 'नाम र जन्ममिति भरेर विश्लेषण बटन थिच्नुहोस्।'
                  : 'Enter your name and date of birth to analyze.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

