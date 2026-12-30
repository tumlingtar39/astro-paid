// Accurate Astronomical Vedic Panchanga Utility for Nepal
// Supports dynamic date selection, AD to BS conversion, and precise 5 Limbs of Panchanga calculation.

import { Language, RashifalItem } from '../types';
import { ALL_RASHI_FORECASTS } from '../data/rashiForecasts';
import {
  calculateFullKundali,
  calculateJulianDay,
  calculateLahiriAyanamsa,
  calculatePlanetaryPositions,
  getSamvatsaraAtBirth,
  RASHI_NAMES,
} from './kundaliEngine';
import { convertADToBS, convertBSToAD, getDaysInBSMonth, NEPALI_MONTHS_EN, NEPALI_MONTHS_NE } from './nepaliCalendar';
import { NEPAL_77_DISTRICTS, WORLD_COUNTRIES, CityPreset } from './cityPresets';

export const NEPAL_STD_TZ_HOURS = 5.75; // UTC+05:45 (Nepal Standard Time)

export interface NstTimeConversion {
  formattedNe: string;
  formattedEn: string;
  dayShift: -1 | 0 | 1;
  dayShiftNe: string;
  dayShiftEn: string;
  targetDateIso: string;
}

export interface NstSyncDetail {
  localTzHours: number;
  localUtcLabel: string;
  nstUtcLabel: string;
  diffMinutesFromNst: number;
  diffLabelNe: string;
  diffLabelEn: string;
  isAbroad: boolean;
  sunriseNst: string;
  sunsetNst: string;
  abhijitNst: string;
  rahuKaalNst: string;
  tithiEndNst: string;
  nakshatraEndNst: string;
  nepalSunriseTithi: string;
  sunriseTithiMatchesNepal: boolean;
  ritualSyncNoteNe: string;
  ritualSyncNoteEn: string;
}

export interface ShubhaSaitDetail {
  shubhaBela: string;
  amritBela: string;
  labhaBela: string;
  vivahaSait: string;
  bratabandhaSait: string;
  grihaPraveshSait: string;
  pasniVyaparSait: string;
}

export interface PlanetaryTransitItem {
  id: string;
  nameNe: string;
  nameEn: string;
  symbol: string;
  rashiNe: string;
  rashiEn: string;
  rashiIndex: number;
  degreeStr: string;
  nakshatraNe: string;
  nakshatraPad: number;
  isRetrograde: boolean;
  isHighlight?: boolean;
}

export interface PanchangDetail {
  adDate: string; // e.g., "2026-08-07"
  englishDate: string; // e.g., "August 7, 2026"
  bsDateStr: string; // e.g., "२०८३ श्रावण २२ गते"
  bsYear: number;
  bsMonthName: string;
  bsDay: number;
  dayNameNe: string;
  dayNameEn: string;
  varaNe: string;
  vikramSamvat: string;
  nepalSamvat: string;
  shakaSamvat: string;
  samvatsara: string; // e.g. "रौद्र संवत्सर"
  solarMasa: string;
  chandraMasa: string;
  locationNameNe: string;
  locationDesc: string;
  paksha: string; // Shukla Paksha or Krishna Paksha
  ayana: string; // Uttarayana or Dakshinayana
  ritu: string; // Vasant, Grishma, Varsha, Sharad, Hemant, Shishir

  tithi: string;
  tithiNumber: number;
  tithiEndApprox: string;
  tithiEndsToday?: boolean;
  isExactMoment?: boolean;

  nakshatra: string;
  nakshatraPad: number;
  nakshatraEndApprox: string;

  yoga: string;
  karana: string;

  sunrise: string;
  sunset: string;
  moonrise: string;
  moonset: string;

  sunSign: string;
  moonSign: string;
  guruSign: string;
  mangalSign: string;
  budhaSign: string;
  shukraSign: string;
  shaniSign: string;
  rahuSign: string;
  ketuSign: string;
  planetaryTransits: PlanetaryTransitItem[];

  abhijitMuhurat: string;
  rahuKaal: string;
  yamaganda: string;
  gulikaiKaal: string;

  dishaShool: string;
  dishaShoolRemedy: string;

  shubhaSait: ShubhaSaitDetail;
  specialEvents: string[];
  nstSync: NstSyncDetail;
}

// Days of week
const DAYS_NE = ['आइतबार', 'सोमबार', 'मंगलबार', 'बुधबार', 'बिहीबार', 'शुक्रबार', 'शनिबार'];
const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Nepali Months
const BS_MONTHS_NE = [
  'बैशाख', 'जेठ', 'असार', 'श्रावण', 'भदौ', 'आश्विन', 
  'कार्तिक', 'मंसिर', 'पुष', 'माघ', 'फागुन', 'चैत'
];

// Devanagari digits helper
export function toDevanagariDigits(num: number | string): string {
  const devDigits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return String(num).replace(/\d/g, (d) => devDigits[parseInt(d, 10)]);
}

// Convert AD Date to BS Date using exact Nepali Calendar lookup table
export function convertADtoBS(date: Date): { year: number; month: number; day: number; monthName: string; formatted: string } {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const bs = convertADToBS(y, m, d);
  const monthName = NEPALI_MONTHS_NE[(bs.month || 1) - 1] || BS_MONTHS_NE[(bs.month || 1) - 1] || 'बैशाख';
  const formatted = `${toDevanagariDigits(bs.year)} ${monthName} ${toDevanagariDigits(bs.day)} गते`;
  return {
    year: bs.year,
    month: bs.month,
    day: bs.day,
    monthName,
    formatted,
  };
}

export function getSamvatsaraName(bsYear: number): string {
  const s = getSamvatsaraAtBirth(bsYear);
  return `${s.ne} (${s.en})`;
}

export interface LocationConfig {
  key: string;
  nameNe: string;
  nameEn: string;
  districtNe: string;
  districtEn: string;
  provinceNe: string;
  provinceEn: string;
  countryNe: string;
  countryEn: string;
  tz: number;
  isInternational: boolean;
  category: 'nepal' | 'india' | 'gulf' | 'world';
  minOffset: number;
  lat: number;
  lon: number;
  desc: string;
}

export function formatUtcOffsetLabel(tzHours: number): string {
  const sign = tzHours >= 0 ? '+' : '-';
  const absMins = Math.round(Math.abs(tzHours) * 60);
  const hh = String(Math.floor(absMins / 60)).padStart(2, '0');
  const mm = String(absMins % 60).padStart(2, '0');
  return `UTC${sign}${hh}:${mm}`;
}

export function formatTimeDiffFromNst(localTzHours: number): {
  diffMinutes: number;
  labelNe: string;
  labelEn: string;
} {
  const diffMinutes = Math.round((localTzHours - NEPAL_STD_TZ_HOURS) * 60);
  if (diffMinutes === 0) {
    return {
      diffMinutes: 0,
      labelNe: 'नेपाल मानक समय (NST +०५:४५) सँग पूर्ण समक्रमित',
      labelEn: 'Aligned directly with Nepal Standard Time (NST UTC+05:45)',
    };
  }
  const absM = Math.abs(diffMinutes);
  const hrs = Math.floor(absM / 60);
  const mins = absM % 60;
  const isAhead = diffMinutes > 0;

  const partsNe: string[] = [];
  if (hrs > 0) partsNe.push(`${toDevanagariDigits(hrs)} घण्टा`);
  if (mins > 0) partsNe.push(`${toDevanagariDigits(mins)} मिनेट`);
  const spanNe = partsNe.join(' ');

  const partsEn: string[] = [];
  if (hrs > 0) partsEn.push(`${hrs} hr${hrs > 1 ? 's' : ''}`);
  if (mins > 0) partsEn.push(`${mins} min${mins > 1 ? 's' : ''}`);
  const spanEn = partsEn.join(' ');

  return {
    diffMinutes,
    labelNe: isAhead
      ? `नेपाल समय भन्दा ${spanNe} छिटो (+${toDevanagariDigits(String(hrs).padStart(2, '0'))}:${toDevanagariDigits(String(mins).padStart(2, '0'))})`
      : `नेपाल समय भन्दा ${spanNe} ढिलो (-${toDevanagariDigits(String(hrs).padStart(2, '0'))}:${toDevanagariDigits(String(mins).padStart(2, '0'))})`,
    labelEn: isAhead ? `${spanEn} ahead of Nepal (NST)` : `${spanEn} behind Nepal (NST)`,
  };
}

function parseClockTimeToMinutes(timeStr: string): number | null {
  const devMap: Record<string, string> = {
    '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
    '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
  };
  const ascii = String(timeStr || '').replace(/[०-९]/g, (c) => devMap[c] || c);
  const match = ascii.match(/(\d{1,2}):(\d{2})(?:\s*(AM|PM|पूर्वाह्न|अपराह्न|रात्रि|बिहानी))?/i);
  if (!match) return null;
  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const mer = (match[3] || '').toUpperCase();
  if ((mer === 'PM' || mer === 'अपराह्न' || mer === 'रात्रि') && h < 12) h += 12;
  if ((mer === 'AM' || mer === 'पूर्वाह्न' || mer === 'बिहानी') && h === 12) h = 0;
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

function formatMinutesClock(totalMins: number, devanagari: boolean): string {
  const adjusted = ((Math.round(totalMins) % 1440) + 1440) % 1440;
  const h = Math.floor(adjusted / 60);
  const m = adjusted % 60;
  const period = h >= 12 ? 'PM' : 'AM';
  const displayH = h % 12 || 12;
  const hh = String(displayH).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  return devanagari ? `${toDevanagariDigits(hh)}:${toDevanagariDigits(mm)} ${period}` : `${hh}:${mm} ${period}`;
}

export function convertTimeBetweenZones(
  timeStrOrMinutes: string | number,
  fromTzHours: number,
  toTzHours: number,
  baseDate: Date = new Date()
): NstTimeConversion {
  const isoBase = `${baseDate.getFullYear()}-${String(baseDate.getMonth() + 1).padStart(2, '0')}-${String(baseDate.getDate()).padStart(2, '0')}`;
  const mins = typeof timeStrOrMinutes === 'number'
    ? timeStrOrMinutes
    : parseClockTimeToMinutes(timeStrOrMinutes);

  if (mins === null || Number.isNaN(mins)) {
    const raw = String(timeStrOrMinutes || '');
    return {
      formattedNe: raw,
      formattedEn: raw,
      dayShift: 0,
      dayShiftNe: '',
      dayShiftEn: '',
      targetDateIso: isoBase,
    };
  }

  const deltaMins = Math.round((toTzHours - fromTzHours) * 60);
  const rawTotal = Math.round(mins + deltaMins);
  const dayShiftRaw = Math.floor(rawTotal / 1440);
  const dayShift: -1 | 0 | 1 = dayShiftRaw < 0 ? -1 : dayShiftRaw > 0 ? 1 : 0;

  const shiftedDate = new Date(baseDate);
  shiftedDate.setDate(shiftedDate.getDate() + dayShiftRaw);
  const targetDateIso = `${shiftedDate.getFullYear()}-${String(shiftedDate.getMonth() + 1).padStart(2, '0')}-${String(shiftedDate.getDate()).padStart(2, '0')}`;

  const dayShiftNe = dayShift === -1 ? ' (अघिल्लो दिन)' : dayShift === 1 ? ' (अर्को दिन)' : '';
  const dayShiftEn = dayShift === -1 ? ' (Prev Day)' : dayShift === 1 ? ' (Next Day)' : '';

  return {
    formattedNe: `${formatMinutesClock(rawTotal, true)}${dayShiftNe}`,
    formattedEn: `${formatMinutesClock(rawTotal, false)}${dayShiftEn}`,
    dayShift,
    dayShiftNe,
    dayShiftEn,
    targetDateIso,
  };
}

export function convertTimeRangeBetweenZones(
  rangeStr: string,
  fromTzHours: number,
  toTzHours: number,
  baseDate: Date = new Date()
): string {
  const cleaned = String(rangeStr || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
  const parts = cleaned.split(/\s*-\s*/);
  if (parts.length !== 2) {
    return convertTimeBetweenZones(cleaned, fromTzHours, toTzHours, baseDate).formattedNe;
  }
  const start = convertTimeBetweenZones(parts[0], fromTzHours, toTzHours, baseDate);
  const end = convertTimeBetweenZones(parts[1], fromTzHours, toTzHours, baseDate);
  if (start.dayShift !== 0 && start.dayShift === end.dayShift) {
    const startNoTag = start.formattedNe.replace(start.dayShiftNe, '');
    return `${startNoTag} - ${end.formattedNe}`;
  }
  return `${start.formattedNe} - ${end.formattedNe}`;
}

function buildDistrictLocationConfig(d: CityPreset): LocationConfig {
  const key = d.districtEn || d.nameEn;
  const minOffset = Math.round((85.3240 - d.lon) * 4);
  const provinceNe = d.provinceNe || 'नेपाल';
  let desc = provinceNe;
  if (key === 'Kathmandu') {
    desc = 'नेपाल केन्द्रीय मानक समय';
  } else if (minOffset < 0) {
    desc = `${provinceNe} (सूर्योदय ${toDevanagariDigits(Math.abs(minOffset))} मिनेट अघि)`;
  } else if (minOffset > 0) {
    desc = `${provinceNe} (सूर्योदय ${toDevanagariDigits(minOffset)} मिनेट पछि)`;
  }

  return {
    key,
    nameNe: d.nameNe,
    nameEn: d.nameEn,
    districtNe: d.districtNe || d.nameNe,
    districtEn: d.districtEn || d.nameEn,
    provinceNe,
    provinceEn: d.provinceEn || 'Nepal',
    countryNe: d.countryNe || 'नेपाल',
    countryEn: d.countryEn || 'Nepal',
    tz: d.tz,
    isInternational: false,
    category: 'nepal',
    minOffset,
    lat: d.lat,
    lon: d.lon,
    desc,
  };
}

function buildInternationalLocationConfig(d: CityPreset): LocationConfig {
  const tzLabel = formatUtcOffsetLabel(d.tz);
  const diff = formatTimeDiffFromNst(d.tz);
  const cat: LocationConfig['category'] =
    d.category === 'india' ? 'india' : d.category === 'gulf' ? 'gulf' : 'world';
  return {
    key: d.nameEn,
    nameNe: d.nameNe,
    nameEn: d.nameEn,
    districtNe: d.countryNe,
    districtEn: d.countryEn,
    provinceNe: d.countryNe,
    provinceEn: d.countryEn,
    countryNe: d.countryNe,
    countryEn: d.countryEn,
    tz: d.tz,
    isInternational: true,
    category: cat,
    minOffset: Math.round((NEPAL_STD_TZ_HOURS - d.tz) * 60),
    lat: d.lat,
    lon: d.lon,
    desc: `${tzLabel} • ${diff.labelNe}`,
  };
}

// All 77 Districts of Nepal for Panchanga calculation
export const PANCHANG_77_DISTRICTS: LocationConfig[] = NEPAL_77_DISTRICTS.map(buildDistrictLocationConfig);

// International Cities & Countries (India, Gulf, Europe, North America, East Asia, Australia)
export const PANCHANG_INTERNATIONAL_LOCATIONS: LocationConfig[] = WORLD_COUNTRIES.map(buildInternationalLocationConfig);

export const PANCHANG_INTERNATIONAL_GROUPS: {
  groupKey: string;
  groupNe: string;
  groupEn: string;
  locations: LocationConfig[];
}[] = [
  {
    groupKey: 'gulf',
    groupNe: 'खाडी तथा मध्यपूर्व (Gulf & Middle East)',
    groupEn: 'Gulf & Middle East',
    locations: PANCHANG_INTERNATIONAL_LOCATIONS.filter((l) => l.category === 'gulf'),
  },
  {
    groupKey: 'india',
    groupNe: 'भारतका प्रमुख शहरहरू (India)',
    groupEn: 'India',
    locations: PANCHANG_INTERNATIONAL_LOCATIONS.filter((l) => l.category === 'india'),
  },
  {
    groupKey: 'world',
    groupNe: 'विदेश / अन्तर्राष्ट्रिय शहरहरू (USA, UK, Europe, Australia, Asia)',
    groupEn: 'International (USA, UK, Europe, Australia, Asia)',
    locations: PANCHANG_INTERNATIONAL_LOCATIONS.filter((l) => l.category === 'world'),
  },
];

export const PANCHANG_ALL_LOCATIONS: LocationConfig[] = [
  ...PANCHANG_77_DISTRICTS,
  ...PANCHANG_INTERNATIONAL_LOCATIONS,
];

export const PANCHANG_PROVINCE_GROUPS: {
  provinceNe: string;
  provinceEn: string;
  districts: LocationConfig[];
}[] = Array.from(
  PANCHANG_77_DISTRICTS.reduce((map, dist) => {
    const existing = map.get(dist.provinceNe);
    if (existing) {
      existing.districts.push(dist);
    } else {
      map.set(dist.provinceNe, {
        provinceNe: dist.provinceNe,
        provinceEn: dist.provinceEn,
        districts: [dist],
      });
    }
    return map;
  }, new Map<string, { provinceNe: string; provinceEn: string; districts: LocationConfig[] }>()).values()
);

const DISTRICT_CONFIG_BY_KEY: { [key: string]: LocationConfig } = PANCHANG_77_DISTRICTS.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as { [key: string]: LocationConfig }
);

const INTL_CONFIG_BY_KEY: { [key: string]: LocationConfig } = PANCHANG_INTERNATIONAL_LOCATIONS.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as { [key: string]: LocationConfig }
);

// Location configurations: All 77 districts + International + backwards-compatible city keys
export const LOCATION_CONFIGS: { [key: string]: LocationConfig } = {
  ...DISTRICT_CONFIG_BY_KEY,
  ...INTL_CONFIG_BY_KEY,
  Pokhara: { ...DISTRICT_CONFIG_BY_KEY.Kaski, key: 'Pokhara', nameNe: 'पोखरा (कास्की)', nameEn: 'Pokhara (Kaski)' },
  Biratnagar: { ...DISTRICT_CONFIG_BY_KEY.Morang, key: 'Biratnagar', nameNe: 'विराटनगर (मोरङ)', nameEn: 'Biratnagar (Morang)' },
  Janakpur: { ...DISTRICT_CONFIG_BY_KEY.Dhanusha, key: 'Janakpur', nameNe: 'जनकपुर (धनुषा)', nameEn: 'Janakpur (Dhanusha)' },
  Butwal: { ...DISTRICT_CONFIG_BY_KEY.Rupandehi, key: 'Butwal', nameNe: 'बुटवल (रूपन्देही)', nameEn: 'Butwal (Rupandehi)' },
  Dhangadhi: { ...DISTRICT_CONFIG_BY_KEY.Kailali, key: 'Dhangadhi', nameNe: 'धनगढी (कैलाली)', nameEn: 'Dhangadhi (Kailali)' },
};

export function resolvePanchangLocation(
  locationName: string = 'Kathmandu',
  customTzOffsetHours?: number
): LocationConfig {
  const applyTzOverride = (loc: LocationConfig): LocationConfig => {
    if (
      typeof customTzOffsetHours === 'number' &&
      !Number.isNaN(customTzOffsetHours) &&
      customTzOffsetHours >= -12 &&
      customTzOffsetHours <= 14 &&
      Math.abs(customTzOffsetHours - loc.tz) > 0.001
    ) {
      const tzLabel = formatUtcOffsetLabel(customTzOffsetHours);
      const diff = formatTimeDiffFromNst(customTzOffsetHours);
      return {
        ...loc,
        tz: customTzOffsetHours,
        isInternational: Math.abs(customTzOffsetHours - NEPAL_STD_TZ_HOURS) > 0.01 || loc.isInternational,
        desc: `${tzLabel} • ${diff.labelNe}`,
      };
    }
    return loc;
  };

  const trimmed = (locationName || '').trim();
  if (trimmed && LOCATION_CONFIGS[trimmed]) {
    return applyTzOverride(LOCATION_CONFIGS[trimmed]);
  }

  const lower = trimmed.toLowerCase();
  if (lower) {
    const aliasMatch = Object.values(LOCATION_CONFIGS).find(
      (loc) =>
        loc.key.toLowerCase() === lower ||
        loc.districtEn.toLowerCase() === lower ||
        loc.districtNe === trimmed ||
        loc.nameEn.toLowerCase() === lower ||
        loc.nameNe === trimmed
    );
    if (aliasMatch) return applyTzOverride(aliasMatch);

    const partialMatch = PANCHANG_ALL_LOCATIONS.find(
      (loc) =>
        loc.districtEn.toLowerCase().includes(lower) ||
        loc.nameEn.toLowerCase().includes(lower) ||
        loc.countryEn.toLowerCase().includes(lower) ||
        loc.districtNe.includes(trimmed) ||
        loc.nameNe.includes(trimmed) ||
        loc.countryNe.includes(trimmed)
    );
    if (partialMatch) return applyTzOverride(partialMatch);
  }

  return applyTzOverride(LOCATION_CONFIGS.Kathmandu);
}

const IANA_CITY_HINTS: Array<{ pattern: RegExp; query: string }> = [
  { pattern: /Asia\/Kathmandu|Asia\/Katmandu/i, query: 'Kathmandu' },
  { pattern: /Asia\/Kolkata|Asia\/Calcutta/i, query: 'New Delhi' },
  { pattern: /Asia\/Dubai/i, query: 'Dubai' },
  { pattern: /Asia\/Qatar/i, query: 'Doha' },
  { pattern: /Asia\/Riyadh/i, query: 'Riyadh' },
  { pattern: /Asia\/Kuwait/i, query: 'Kuwait' },
  { pattern: /Asia\/Bahrain/i, query: 'Manama' },
  { pattern: /Asia\/Muscat/i, query: 'Muscat' },
  { pattern: /Asia\/Tokyo/i, query: 'Tokyo' },
  { pattern: /Asia\/Seoul/i, query: 'Seoul' },
  { pattern: /Asia\/Singapore/i, query: 'Singapore' },
  { pattern: /Asia\/Kuala_Lumpur/i, query: 'Kuala Lumpur' },
  { pattern: /Asia\/Bangkok/i, query: 'Bangkok' },
  { pattern: /Asia\/Hong_Kong/i, query: 'Hong Kong' },
  { pattern: /Australia\/Sydney/i, query: 'Sydney' },
  { pattern: /Australia\/Melbourne/i, query: 'Melbourne' },
  { pattern: /Australia\/Brisbane/i, query: 'Brisbane' },
  { pattern: /Australia\/Perth/i, query: 'Perth' },
  { pattern: /Australia\/Adelaide/i, query: 'Adelaide' },
  { pattern: /Pacific\/Auckland/i, query: 'Auckland' },
  { pattern: /Europe\/London/i, query: 'London' },
  { pattern: /Europe\/Paris/i, query: 'Paris' },
  { pattern: /Europe\/Berlin/i, query: 'Berlin' },
  { pattern: /America\/New_York/i, query: 'New York' },
  { pattern: /America\/Chicago/i, query: 'Chicago' },
  { pattern: /America\/Denver/i, query: 'Denver' },
  { pattern: /America\/Los_Angeles/i, query: 'Los Angeles' },
  { pattern: /America\/Toronto/i, query: 'Toronto' },
  { pattern: /America\/Vancouver/i, query: 'Vancouver' },
];

export function detectBrowserTimezoneSync(referenceDate: Date = new Date()): {
  locationKey: string;
  tzHours: number;
  ianaTimeZone: string;
  matchedLocation: LocationConfig;
} {
  let tzHours = NEPAL_STD_TZ_HOURS;
  let ianaTimeZone = 'Asia/Kathmandu';

  try {
    tzHours = -(referenceDate.getTimezoneOffset() / 60);
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (resolved) ianaTimeZone = resolved;
  } catch {
    tzHours = NEPAL_STD_TZ_HOURS;
  }

  for (const hint of IANA_CITY_HINTS) {
    if (hint.pattern.test(ianaTimeZone)) {
      const matched = resolvePanchangLocation(hint.query, tzHours);
      return {
        locationKey: matched.key,
        tzHours,
        ianaTimeZone,
        matchedLocation: matched,
      };
    }
  }

  // Fallback: pick location with closest UTC offset
  if (Math.abs(tzHours - NEPAL_STD_TZ_HOURS) < 0.05) {
    const ktm = resolvePanchangLocation('Kathmandu', tzHours);
    return { locationKey: ktm.key, tzHours, ianaTimeZone, matchedLocation: ktm };
  }

  let bestLoc = PANCHANG_INTERNATIONAL_LOCATIONS[0];
  let bestDiff = Infinity;
  for (const loc of PANCHANG_ALL_LOCATIONS) {
    const diff = Math.abs(loc.tz - tzHours);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestLoc = loc;
    }
  }
  const matched = resolvePanchangLocation(bestLoc.key, tzHours);
  return {
    locationKey: matched.key,
    tzHours,
    ianaTimeZone,
    matchedLocation: matched,
  };
}

// Astronomical Panchanga Calculation powered by kundaliEngine (astronomy-engine)
export function getAstronomicalPanchang(
  targetDate: Date,
  locationName: string = 'Kathmandu',
  customTzOffsetHours?: number,
  exactMoment: boolean = false
): PanchangDetail {
  const locConfig = resolvePanchangLocation(locationName, customTzOffsetHours);
  const effectiveTz = locConfig.tz;

  const rawDate = new Date(targetDate);
  const wallDate = exactMoment
    ? new Date(rawDate.getTime() + effectiveTz * 3600 * 1000)
    : rawDate;

  if (!exactMoment) {
    wallDate.setHours(12, 0, 0, 0);
  }

  const yyyy = exactMoment ? wallDate.getUTCFullYear() : wallDate.getFullYear();
  const mmNum = (exactMoment ? wallDate.getUTCMonth() : wallDate.getMonth()) + 1;
  const ddNum = exactMoment ? wallDate.getUTCDate() : wallDate.getDate();
  const mm = String(mmNum).padStart(2, '0');
  const dd = String(ddNum).padStart(2, '0');
  const adDateIso = `${yyyy}-${mm}-${dd}`;
  const birthTimeStr = exactMoment
    ? `${String(wallDate.getUTCHours()).padStart(2, '0')}:${String(wallDate.getUTCMinutes()).padStart(2, '0')}`
    : '06:30';

  const dayIndex = exactMoment ? wallDate.getUTCDay() : wallDate.getDay(); // 0 = Sun, 6 = Sat
  const dayNameNe = DAYS_NE[dayIndex];
  const dayNameEn = DAYS_EN[dayIndex];

  const bsRaw = convertADToBS(yyyy, mmNum, ddNum);
  const bsMonthName = NEPALI_MONTHS_NE[(bsRaw.month || 1) - 1] || BS_MONTHS_NE[(bsRaw.month || 1) - 1] || 'बैशाख';
  const bs = {
    year: bsRaw.year,
    month: bsRaw.month,
    day: bsRaw.day,
    monthName: bsMonthName,
    formatted: `${toDevanagariDigits(bsRaw.year)} ${bsMonthName} ${toDevanagariDigits(bsRaw.day)} गते`,
  };
  const date = new Date(yyyy, mmNum - 1, ddNum, 12, 0, 0);

  // Full astronomical Panchanga & Planetary positions (either live exactMoment OR 06:30 sunrise morning)
  const kundali = calculateFullKundali({
    name: 'दैनिक पञ्चाङ्ग',
    gender: 'other',
    birthDate: adDateIso,
    birthTime: birthTimeStr,
    birthPlace: locConfig.nameNe,
    latitude: locConfig.lat,
    longitude: locConfig.lon,
    timezone: effectiveTz,
    houseSystem: 'whole_sign',
    nodeType: 'true',
  });

  const kp = kundali.panchanga;
  const samvatsara = kp.samvatsaraNe
    ? `${kp.samvatsaraNe} (${getSamvatsaraAtBirth(kp.vikramYear || bs.year).en})`
    : getSamvatsaraName(bs.year);
  const varaNe = kp.varaNe || dayNameNe;

  // Map 9 Grahas (Sun, Moon, Guru, Mars, Mercury, Venus, Saturn, Rahu, Ketu)
  const planetOrder: { id: string; symbol: string; isHighlight?: boolean }[] = [
    { id: 'sun', symbol: '☀️', isHighlight: true },
    { id: 'moon', symbol: '🌕', isHighlight: true },
    { id: 'jupiter', symbol: '🪐', isHighlight: true },
    { id: 'mars', symbol: '🔴' },
    { id: 'mercury', symbol: '🟢' },
    { id: 'venus', symbol: '⚪' },
    { id: 'saturn', symbol: '⚫' },
    { id: 'rahu', symbol: '☊' },
    { id: 'ketu', symbol: '☋' },
  ];

  const planetaryTransits: PlanetaryTransitItem[] = planetOrder
    .map((spec) => {
      const pos = kundali.planetPositions.find((p) => p.id === spec.id);
      if (!pos) return null;
      const rInfo = RASHI_NAMES[pos.rashiIndex] || RASHI_NAMES[0];
      return {
        id: pos.id,
        nameNe: pos.nameNe,
        nameEn: pos.nameEn,
        symbol: spec.symbol,
        rashiNe: pos.rashiNe,
        rashiEn: rInfo.en,
        rashiIndex: pos.rashiIndex,
        degreeStr: pos.degreeStr,
        nakshatraNe: pos.nakshatraNe,
        nakshatraPad: pos.pad || 1,
        isRetrograde: Boolean(pos.isRetrograde),
        isHighlight: spec.isHighlight,
      } as PlanetaryTransitItem;
    })
    .filter(Boolean) as PlanetaryTransitItem[];

  const getSignLabel = (planetId: string): string => {
    const tr = planetaryTransits.find((t) => t.id === planetId);
    if (!tr) return 'मेष (Aries)';
    return `${tr.rashiNe} (${tr.rashiEn})${tr.isRetrograde ? ' · वक्री' : ''}`;
  };

  const sunSign = getSignLabel('sun');
  const moonSign = getSignLabel('moon');
  const guruSign = getSignLabel('jupiter');
  const mangalSign = getSignLabel('mars');
  const budhaSign = getSignLabel('mercury');
  const shukraSign = getSignLabel('venus');
  const shaniSign = getSignLabel('saturn');
  const rahuSign = getSignLabel('rahu');
  const ketuSign = getSignLabel('ketu');

  const paksha = kp.pakshaNe
    ? `${kp.pakshaNe} (${kp.pakshaNe.includes('कृष्ण') ? 'Krishna Paksha' : 'Shukla Paksha'})`
    : 'शुक्ल पक्ष (Shukla Paksha)';

  const tithiIndex = Math.max(0, (kp.tithiIndex || 1) - 1);
  const tithiName = kp.tithiNe || 'प्रतिपदा';
  const activeEndsToday =
    typeof kp.activeTithiEndsToday === 'boolean' ? kp.activeTithiEndsToday : undefined;
  const rawActiveEnd = kp.activeTithiTransitionTime || kp.tithiTransitionTime || 'राति/पर';
  const formattedTithiEnd = exactMoment
    ? activeEndsToday
      ? rawActiveEnd
      : rawActiveEnd !== '—' && rawActiveEnd !== 'राति/पर'
        ? `भोलि ${rawActiveEnd}`
        : 'राति/पर'
    : kp.tithiTransitionTime || 'राति/पर';
  const nakshatraName = kp.nakshatraNe || 'अश्विनी';
  const nakshatraPad = kp.nakshatraPad || 1;
  const formattedNakEnd = kp.nakshatraTransitionTime || 'राति/पर';
  const yogaName = kp.yogaNe || 'विष्कुम्भ';
  const karanaName = kp.karanaNe || 'बव';

  // Sunrise & Sunset from kundaliEngine (exact Astronomy SearchRiseSet)
  const sunriseStr = kp.sunrise || '०६:०० AM';
  const sunsetStr = kp.sunset || '०६:१५ PM';

  // Compute approximate sunrise minutes for muhurat windows
  const parseDevTimeToMin = (str: string, fallback: number): number => {
    const devMap: Record<string, string> = {
      '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
      '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
    };
    const ascii = str.replace(/[०-९]/g, (c) => devMap[c] || c);
    const m = ascii.match(/(\d{1,2}):(\d{2})/);
    if (!m) return fallback;
    let h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    if (ascii.includes('PM') && h < 12) h += 12;
    if (ascii.includes('AM') && h === 12) h = 0;
    return h * 60 + min;
  };

  const sunriseMin = parseDevTimeToMin(sunriseStr, 360);
  const sunsetMin = parseDevTimeToMin(sunsetStr, 1095);

  const formatTime = (mins: number) => {
    const adjusted = ((Math.round(mins) % 1440) + 1440) % 1440;
    const h = Math.floor(adjusted / 60);
    const m = adjusted % 60;
    const period = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 || 12;
    return `${toDevanagariDigits(displayH)}:${toDevanagariDigits(m < 10 ? '0' + m : m)} ${period}`;
  };

  const moonriseStr = formatTime((sunriseMin + (tithiIndex * 48) + 60) % 1440);
  const moonsetStr = formatTime((sunriseMin + (tithiIndex * 48) + 780) % 1440);

  // Rahu Kaal timing by weekday
  const rahuOctants = [8, 2, 7, 5, 6, 4, 3]; // Sun to Sat
  const octant = rahuOctants[dayIndex];
  const dayLength = Math.max(600, sunsetMin - sunriseMin);
  const octantLen = dayLength / 8;
  const rahuStartMins = Math.floor(sunriseMin + (octant - 1) * octantLen);
  const rahuEndMins = Math.floor(sunriseMin + octant * octantLen);
  const rahuKaalStr = `${formatTime(rahuStartMins)} - ${formatTime(rahuEndMins)} (अशुभ समय)`;

  // Abhijit Muhurat
  const midday = sunriseMin + dayLength / 2;
  const abhijitStart = Math.floor(midday - 24);
  const abhijitEnd = Math.floor(midday + 24);
  const abhijitStr = `${formatTime(abhijitStart)} - ${formatTime(abhijitEnd)} (अति शुभ मुहूर्त)`;

  // Yamaganda
  const yamaOctants = [5, 4, 3, 2, 1, 7, 6];
  const yamaOct = yamaOctants[dayIndex];
  const yamaStart = Math.floor(sunriseMin + (yamaOct - 1) * octantLen);
  const yamaEnd = Math.floor(sunriseMin + yamaOct * octantLen);
  const yamagandaStr = `${formatTime(yamaStart)} - ${formatTime(yamaEnd)}`;

  // Choghadiya / Shubha Bela windows
  const shubhaBela = `${formatTime(sunriseMin + 90)} - ${formatTime(sunriseMin + 180)}`;
  const amritBela = `${formatTime(sunriseMin + 270)} - ${formatTime(sunriseMin + 360)}`;
  const labhaBela = `${formatTime(sunriseMin + 450)} - ${formatTime(sunriseMin + 540)}`;

  const isAuspiciousTithi = [1, 2, 4, 6, 9, 10, 12].includes(tithiIndex % 15);
  const isAuspiciousDay = [0, 1, 3, 4, 5].includes(dayIndex);

  const vivahaSait = (isAuspiciousTithi && isAuspiciousDay)
    ? `आज लगन तथा विवाह समारोहका लागि शुभ साईत उत्तम छ। (अभिजित्: ${formatTime(abhijitStart)} - ${formatTime(abhijitEnd)})`
    : `आज विवाहका लागि नक्षत्र/तारा मिलाएर गुरु-पुरोहितको परामर्श बमोजिम कार्य गर्नुहोला।`;

  const bratabandhaSait = (isAuspiciousDay)
    ? `आज चूडाकर्म, व्रतबन्ध तथा मन्त्र दीक्षाका लागि शुभ समय छ (अमृत बेला: ${amritBela})।`
    : `आज व्रतबन्धको लागि सामान्य समय, गुरु पूजा र शान्ति पाठ गर्नु शुभ रहनेछ।`;

  const grihaPraveshSait = (tithiIndex % 15 !== 3 && tithiIndex % 15 !== 8 && dayIndex !== 2)
    ? `नयाँ घर प्रवेश, वास्तु पूजा तथा जग पूजाको लागि आज शुभ साईत छ।`
    : `गृहप्रवेशका लागि शान्ति कर्म गरी अभिजित् मुहूर्त प्रयोग गर्नुहोला।`;

  const pasniVyaparSait = `पास्नी (अन्नप्राशन), व्यापार शुभारम्भ, नयाँ गाडी खरिद तथा यात्राका लागि लाभ बेला (${labhaBela}) शुभ छ।`;

  const dishaShools = ['पश्चिम (West)', 'पूर्व (East)', 'उत्तर (North)', 'उत्तर (North)', 'दक्षिण (South)', 'पश्चिम (West)', 'पूर्व (East)'];
  const remedies = [
    'दलिया वा दही खाएर यात्रा सुरु गर्नुहोला।',
    'दूध पिएर वा ऐना हेरेर प्रस्थान गर्नुहोला।',
    'गुड वा धनियाँ खाएर यात्रा गर्नुहोला।',
    'तिल वा मकै खाएर प्रस्थान गर्नुहोला।',
    'तोरी वा जिरा खाएर प्रस्थान गर्नुहोला।',
    'जौ वा दही-घिउ सेवन गरी प्रस्थान गर्नुहोला।',
    'अदुवा वा तेल सेवन गरी प्रस्थान गर्नुहोला।'
  ];
  const dishaShool = dishaShools[dayIndex];
  const dishaShoolRemedy = remedies[dayIndex];

  const ayana = kp.ayanaNe
    ? `${kp.ayanaNe} (${kp.ayanaNe === 'उत्तरायण' ? 'Uttarayana' : 'Dakshinayana'})`
    : 'उत्तरायण (Uttarayana)';
  const ritu = kp.rituNe || 'वसन्त';

  const specialEvents: string[] = [];
  if (tithiIndex === 10 || tithiIndex === 25) {
    specialEvents.push('आज एकादशी व्रत महात्म्य - श्री हरि विष्णु उपासना');
  } else if (tithiIndex === 14) {
    specialEvents.push('आज श्री सत्यनारायण व्रत तथा पूर्णिमा विशेष पूजा');
  } else if (tithiIndex === 29) {
    specialEvents.push('आज औंसी / अमावास्या - पितृ तर्पण तथा दान पुण्य');
  } else if (tithiIndex === 3 || tithiIndex === 18) {
    specialEvents.push('आज सङ्कष्टी श्री गणेश चतुर्थी व्रत');
  } else if (dayIndex === 1) {
    specialEvents.push('आज सोमबारी व्रत - भगवान् शिवजीको विशेष जल तथा बेलपत्र अर्पण');
  } else if (dayIndex === 5) {
    specialEvents.push('आज शुक्रबारी व्रत - श्री महालक्ष्मी आराधना');
  } else if (dayIndex === 2) {
    specialEvents.push('आज भौमव्रत - श्री हनुमान जी र मङ्गल ग्रह मन्त्र जप');
  } else if (dayIndex === 4) {
    specialEvents.push('आज गुरुवारी व्रत - श्री गुरु बृहस्पति र भगवान् विष्णु पूजन');
  } else {
    specialEvents.push(`${nakshatraName} नक्षत्र योग - नित्य शुभ कर्म र देव पूजनका लागि उत्तम`);
  }

  specialEvents.push(`गुरु गोचर: ${guruSign} | सूर्य गोचर: ${sunSign}`);
  specialEvents.push(`${yogaName} योग र ${karanaName} करण`);

  const monthNamesEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const englishDateStr = `${monthNamesEn[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;

  const isAbroad = locConfig.isInternational || Math.abs(effectiveTz - NEPAL_STD_TZ_HOURS) > 0.01;
  let nepalSunriseTithi = tithiName;
  if (isAbroad) {
    const ktmRef = LOCATION_CONFIGS.Kathmandu;
    const nepalKundali = calculateFullKundali({
      name: 'नेपाल मानक तुलना',
      gender: 'other',
      birthDate: adDateIso,
      birthTime: '06:30',
      birthPlace: ktmRef.nameNe,
      latitude: ktmRef.lat,
      longitude: ktmRef.lon,
      timezone: NEPAL_STD_TZ_HOURS,
      houseSystem: 'whole_sign',
      nodeType: 'true',
    });
    nepalSunriseTithi = nepalKundali.panchanga.tithiNe || tithiName;
  }

  const sunriseTithiMatchesNepal = nepalSunriseTithi === tithiName;
  const diffInfo = formatTimeDiffFromNst(effectiveTz);

  const ritualSyncNoteNe = !isAbroad
    ? 'तपाईँ नेपाल मानक समय (NST +०५:४५) अनुसार स्थानीय सूर्योदय र मुहूर्त हेर्दै हुनुहुन्छ।'
    : sunriseTithiMatchesNepal
      ? `विदेश (${locConfig.nameNe}) र नेपाल दुवै स्थानमा आज सूर्योदय तिथि "${tithiName}" समान छ। पूजा तथा व्रत स्थानीय सूर्योदय र तलको रूपान्तरित मुहूर्त अनुसार गर्नुहोस्।`
      : `ध्यान दिनुहोस्: समय क्षेत्र अन्तर (${diffInfo.labelNe}) का कारण स्थानीय सूर्योदयमा "${tithiName}" र नेपाल सूर्योदयमा "${nepalSunriseTithi}" रहेको छ। स्थानीय उदयव्यापिनी तिथि र तलको NST↔स्थानीय समय तालिका मिलाएर व्रत/पूजा संकल्प गर्नुहोस्।`;

  const ritualSyncNoteEn = !isAbroad
    ? 'Calculated directly in Nepal Standard Time (NST UTC+05:45).'
    : sunriseTithiMatchesNepal
      ? `Sunrise Tithi matches Nepal (${tithiName}). Perform daily rituals according to your local sunrise and the synced timings below.`
      : `Timezone Offset Notice (${diffInfo.labelEn}): Local sunrise Tithi is ${tithiName}, whereas Kathmandu sunrise Tithi is ${nepalSunriseTithi}. Use your local sunrise Tithi and the NST-to-Local converter for Vrata/Puja sankalpa.`;

  const nstSync: NstSyncDetail = {
    localTzHours: effectiveTz,
    localUtcLabel: formatUtcOffsetLabel(effectiveTz),
    nstUtcLabel: formatUtcOffsetLabel(NEPAL_STD_TZ_HOURS),
    diffMinutesFromNst: diffInfo.diffMinutes,
    diffLabelNe: diffInfo.labelNe,
    diffLabelEn: diffInfo.labelEn,
    isAbroad,
    sunriseNst: convertTimeBetweenZones(sunriseStr, effectiveTz, NEPAL_STD_TZ_HOURS, date).formattedNe,
    sunsetNst: convertTimeBetweenZones(sunsetStr, effectiveTz, NEPAL_STD_TZ_HOURS, date).formattedNe,
    abhijitNst: convertTimeRangeBetweenZones(abhijitStr, effectiveTz, NEPAL_STD_TZ_HOURS, date),
    rahuKaalNst: convertTimeRangeBetweenZones(rahuKaalStr, effectiveTz, NEPAL_STD_TZ_HOURS, date),
    tithiEndNst: convertTimeBetweenZones(formattedTithiEnd, effectiveTz, NEPAL_STD_TZ_HOURS, date).formattedNe,
    nakshatraEndNst: convertTimeBetweenZones(formattedNakEnd, effectiveTz, NEPAL_STD_TZ_HOURS, date).formattedNe,
    nepalSunriseTithi,
    sunriseTithiMatchesNepal,
    ritualSyncNoteNe,
    ritualSyncNoteEn,
  };

  return {
    adDate: adDateIso,
    englishDate: englishDateStr,
    bsDateStr: bs.formatted,
    bsYear: bs.year,
    bsMonthName: bs.monthName,
    bsDay: bs.day,
    dayNameNe,
    dayNameEn,
    varaNe,
    vikramSamvat: `${toDevanagariDigits(kp.vikramYear || bs.year)} (Vikram Samvat)`,
    nepalSamvat: `${toDevanagariDigits(bs.month >= 8 ? bs.year - 936 : bs.year - 937)} (Nepal Samvat)`,
    shakaSamvat: `${toDevanagariDigits(kp.shakaYear || bs.year - 135)} (Shaka Samvat)`,
    samvatsara,
    solarMasa: kp.solarMasaNe || bs.monthName,
    chandraMasa: kp.chandraMasaNe || bs.monthName,
    locationNameNe: locConfig.nameNe,
    locationDesc: locConfig.desc,
    paksha,
    ayana,
    ritu,

    tithi: `${tithiName}${kp.tithiGhatiPal ? ` (${kp.tithiGhatiPal})` : ''}`,
    tithiNumber: tithiIndex + 1,
    tithiEndApprox: formattedTithiEnd,
    tithiEndsToday: activeEndsToday,
    isExactMoment: exactMoment,

    nakshatra: nakshatraName,
    nakshatraPad,
    nakshatraEndApprox: formattedNakEnd,

    yoga: yogaName,
    karana: karanaName,

    sunrise: sunriseStr,
    sunset: sunsetStr,
    moonrise: moonriseStr,
    moonset: moonsetStr,

    sunSign,
    moonSign,
    guruSign,
    mangalSign,
    budhaSign,
    shukraSign,
    shaniSign,
    rahuSign,
    ketuSign,
    planetaryTransits,

    abhijitMuhurat: abhijitStr,
    rahuKaal: rahuKaalStr,
    yamaganda: yamagandaStr,
    gulikaiKaal: `${formatTime(sunriseMin + 120)} - ${formatTime(sunriseMin + 210)}`,

    dishaShool,
    dishaShoolRemedy,

    shubhaSait: {
      shubhaBela,
      amritBela,
      labhaBela,
      vivahaSait,
      bratabandhaSait,
      grihaPraveshSait,
      pasniVyaparSait
    },
    specialEvents,
    nstSync,
  };
}

// 12 Zodiac Signs definition
const RASHI_SPECS = [
  { rashi: 'मेष', englishName: 'Aries', symbol: '♈', element: 'Fire', lord: 'मङ्गल' },
  { rashi: 'वृष', englishName: 'Taurus', symbol: '♉', element: 'Earth', lord: 'शुक्र' },
  { rashi: 'मिथुन', englishName: 'Gemini', symbol: '♊', element: 'Air', lord: 'बुध' },
  { rashi: 'कर्कट', englishName: 'Cancer', symbol: '♋', element: 'Water', lord: 'चन्द्र' },
  { rashi: 'सिंह', englishName: 'Leo', symbol: '♌', element: 'Fire', lord: 'सूर्य' },
  { rashi: 'कन्या', englishName: 'Virgo', symbol: '♍', element: 'Earth', lord: 'बुध' },
  { rashi: 'तुला', englishName: 'Libra', symbol: '♎', element: 'Air', lord: 'शुक्र' },
  { rashi: 'वृश्चिक', englishName: 'Scorpio', symbol: '♏', element: 'Water', lord: 'मङ्गल' },
  { rashi: 'धनु', englishName: 'Sagittarius', symbol: '♐', element: 'Fire', lord: 'गुरु' },
  { rashi: 'मकर', englishName: 'Capricorn', symbol: '♑', element: 'Earth', lord: 'शनि' },
  { rashi: 'कुम्भ', englishName: 'Aquarius', symbol: '♒', element: 'Air', lord: 'शनि' },
  { rashi: 'मीन', englishName: 'Pisces', symbol: '♓', element: 'Water', lord: 'गुरु' },
];

const COLORS_POOL = [
  'रातो (Red)', 'गुलाबी (Pink)', 'हरियो (Green)', 'सेतो (White)', 'सुनौलो (Gold)',
  'पहेँलो (Yellow)', 'निलो (Blue)', 'केसरी (Saffron)', 'आसमानी (Sky Blue)', 'गाढा रातो (Maroon)',
  'बैजनी (Purple)', 'चाँदी (Silver)'
];

const REMEDIES_POOL = [
  'हनुमान चालिसाको पाठ गरी रातो फल अर्पण गर्नुहोस्।',
  'महालक्ष्मीको मन्त्र जप तथा सेतो फूल अर्पण गर्नुहोस्।',
  'तुलसीको बोटमा जल चढाउनुहोस् र ॐ बुं बुधाय नमः जप गर्नुहोस्।',
  'भगवान शिवलाई दूध र जल अर्पण गरी ॐ नमः शिवाय जप गर्नुहोस्।',
  'सूर्य देवलाई तामाको लोटाबाट जल अर्घ्य दिनुहोस्।',
  'गणेशजीलाई दूबो अर्पण गरी विघ्नहर्ताको ध्यान गर्नुहोस्।',
  'देवी दुर्गाको मन्दिरमा दीप प्रज्वलन गर्नुहोस्।',
  'पीपलको बोटमा जल चढाउनुहोस् र असहायलाई भोजन दान गर्नुहोस्।',
  'विष्णु सहस्रनाम वा गुरु मन्त्रको पाठ गर्नुहोस्।',
  'शनिदेवको मन्दिरमा तिलको तेलको दीप बाल्नुहोस्।',
  'गरीब तथा अपाङ्ग व्यक्तिलाई सहयोग वा वस्त्र दान गर्नुहोस्।',
  'केराको बोटमा जल चढाउनुहोस् र गुरुजनको आशीर्वाद लिनुहोस्।'
];

const WEEKDAY_SHORT_NE = ['आइत', 'सोम', 'मङ्गल', 'बुध', 'बिही', 'शुक्र', 'शनि'];
const WEEKDAY_SHORT_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DIRECTIONS_NE = ['पूर्व', 'आग्नेय', 'दक्षिण', 'नैऋत्य', 'पश्चिम', 'वायव्य', 'उत्तर', 'ईशान'];
const DIRECTIONS_EN = ['East', 'South-East', 'South', 'South-West', 'West', 'North-West', 'North', 'North-East'];
const COLORS_POOL_EN = [
  'Red', 'Pink', 'Green', 'White', 'Gold',
  'Yellow', 'Blue', 'Saffron', 'Sky Blue', 'Maroon',
  'Purple', 'Silver'
];
const REMEDIES_POOL_EN = [
  'Recite Hanuman Chalisa and offer red fruit.',
  'Chant Lakshmi mantra and offer white flowers.',
  'Water the Tulsi plant and chant Om Bum Budhaya Namah.',
  'Offer milk and water to Shiva Lingam while chanting Om Namah Shivaya.',
  'Offer water arghya to the rising Sun in a copper vessel.',
  'Offer Durva grass to Lord Ganesha for obstacle removal.',
  'Light a ghee lamp at a Durga temple.',
  'Water a Peepal tree and feed the needy.',
  'Read Vishnu Sahasranama or chant the Guru mantra.',
  'Light a sesame oil lamp before Lord Shani.',
  'Donate clothes or food to those in need.',
  'Water a banana plant and seek elders’ blessings.'
];

const CHANDRA_GOCHAR_NE: Record<number, {
  gen: string; car: string; lov: string; hea: string; fin: string; rating: number; tone: 'good' | 'neutral' | 'caution';
}> = {
  1: { gen: 'जन्म राशिमै चन्द्रमा रहँदा मन प्रसन्न, आत्मविश्वास बलियो र व्यक्तिगत आकर्षण उच्च रहनेछ।', car: 'नयाँ थालनी र नेतृत्वदायी जिम्मेवारीमा सफलता मिल्नेछ।', lov: 'सम्बन्धमा मधुरता र परिवारसँग रमाइलो समय बित्नेछ।', hea: 'शारीरिक ऊर्जा र मानसिक स्फूर्ति राम्रो रहनेछ।', fin: 'खानपान वा व्यक्तिगत वस्तुमा खर्च भए पनि सन्तुलन कायम रहनेछ।', rating: 4, tone: 'good' },
  2: { gen: 'द्वितीय भावमा चन्द्रमा हुँदा वाणीमा प्रभावकारिता बढ्नेछ, तर अनावश्यक विवाद र खर्चबाट जोगिनुहोला।', car: 'संवाद, परामर्श र लेखा सम्बन्धी काममा धैर्यपूर्वक अघि बढ्दा लाभ हुनेछ।', lov: 'परिवारसँग खुल्ला संवाद राख्नाले गलतफहमी हट्नेछ।', hea: 'आँखा र घाँटीको ख्याल राख्नुहोला; सात्विक भोजन लाभदायक हुनेछ।', fin: 'बचत जोगाउनुहोला; ठुलो लेनदेन आज टार्नु उचित हुनेछ।', rating: 3, tone: 'neutral' },
  3: { gen: 'तृतीय भावको चन्द्रमाले साहस, पराक्रम र छोटो यात्राको शुभ योग बनाउनेछ। दाजुभाइ तथा सहकर्मीको साथ मिल्नेछ।', car: 'नयाँ सम्झौता, मार्केटिङ र सञ्चार सम्बन्धी काम छिट्टै अघि बढ्नेछन्।', lov: 'मित्र र प्रियजनबाट हौसला तथा सहयोग प्राप्त हुनेछ।', hea: 'शारीरिक स्फूर्ति उच्च रहनेछ; बिहानको हिँडाइ फलदायी हुनेछ।', fin: 'परिश्रमको प्रत्यक्ष आर्थिक प्रतिफल र नयाँ आय अवसर देखिनेछ।', rating: 5, tone: 'good' },
  4: { gen: 'चतुर्थ भावको चन्द्रमाले मन अलि चञ्चल वा भावुक बनाउन सक्छ। घरायसी विषयमा शान्ति र धैर्य राख्नुहोला।', car: 'कार्यस्थलमा हतारमा निर्णय नलिनुहोला; नियमित काममा ध्यान केन्द्रित गर्नुहोस्।', lov: 'आमा वा घरपरिवारको स्वास्थ्य र सल्लाहमा ध्यान दिनुहोला।', hea: 'छाती वा निद्रा सम्बन्धी सामान्य कमजोरीबाट बच्न विश्राम आवश्यक छ।', fin: 'वाहन वा घरायसी मर्मतमा अचानक खर्च हुन सक्छ।', rating: 2, tone: 'caution' },
  5: { gen: 'पञ्चम भावको चन्द्रमाले बुद्धि, सिर्जनशीलता र अध्ययनमा नयाँ उत्साह ल्याउनेछ।', car: 'शिक्षा, प्रविधि, कला र योजना निर्माणमा राम्रा विचार आउनेछन्।', lov: 'सन्तान तथा प्रेम सम्बन्धमा सकारात्मक संवाद र समझदारी बढ्नेछ।', hea: 'मनमा आनन्द रहनेछ; हल्का पेट सम्बन्धी खानपान सावधानी अपनाउनुहोला।', fin: 'मध्यम लाभको दिन छ; सोचविचार गरेर मात्र लगानी गर्नुहोला।', rating: 4, tone: 'neutral' },
  6: { gen: 'छैटौं भावमा चन्द्रमा गोचर हुँदा प्रतिस्पर्धामा विजय, रोगशत्रुमाथि नियन्त्रण र रोकिएका काम पूरा हुनेछन्।', car: 'प्रशासनिक, कानुनी र प्राविधिक काममा विशेष प्रगति हुनेछ।', lov: 'अर्काको साना गल्तीलाई बेवास्ता गर्दा सम्बन्ध सुमधुर रहनेछ।', hea: 'पुराना स्वास्थ्य समस्यामा सुधार र शरीरमा नयाँ बल अनुभव हुनेछ।', fin: 'रोकिएको रकम असुली वा ऋण व्यवस्थापनमा सफलता मिल्नेछ।', rating: 5, tone: 'good' },
  7: { gen: 'सप्तम भावको चन्द्रमाले साझेदारी, यात्रा र सामाजिक भेटघाटमा विशेष अनुकूलता ल्याउनेछ।', car: 'व्यापारिक साझेदारी, ग्राहक सेवा र कूटनीतिक भेटघाट फलदायी हुनेछन्।', lov: 'दाम्पत्य र प्रेम जीवनमा आत्मीयता, सम्मान र खुसी छाउनेछ।', hea: 'स्वास्थ्य सामान्य र मन उत्साहित रहनेछ।', fin: 'साझेदारी कारोबार वा दैनिक व्यापारबाट राम्रो आमदानी हुनेछ।', rating: 4, tone: 'good' },
  8: { gen: 'अष्टम भावमा चन्द्रमा (अष्टम चन्द्र) रहँदा आज सावधानी, संयम र धीरजपूर्वक काम गर्नु सर्वाधिक उचित हुनेछ।', car: 'ठूला जोखिम, बहस र नयाँ सम्झौता आजको साटो भोलिका लागि सार्नुहोला।', lov: 'वाणीमा विनम्रता राख्नुहोला; घरपरिवारमा शान्त वातावरण बनाउनुहोला।', hea: 'थकान, चोटपटक वा तनावबाट जोगिनुहोला; यात्रामा सतर्क रहनुहोला।', fin: 'अनावश्यक खर्च वा आर्थिक जोखिमबाट पूर्ण रूपमा बच्नुहोला।', rating: 2, tone: 'caution' },
  9: { gen: 'नवम भावको चन्द्रमाले भाग्यवृद्धि, धार्मिक आस्था र उच्च अध्ययनतर्फ मन आकर्षित गर्नेछ।', car: 'वरिष्ठजन र गुरुजनको मार्गदर्शनबाट महत्त्वपूर्ण काम बन्नेछन्।', lov: 'धार्मिक यात्रा वा पारिवारिक भेटघाटले सम्बन्ध अझ बलियो बन्नेछ।', hea: 'मानसिक शान्ति र शारीरिक सन्तुलन उत्तम रहनेछ।', fin: 'दीर्घकालीन योजना र वैदेशिक कारोबारबाट शुभ संकेत मिल्नेछ।', rating: 4, tone: 'neutral' },
  10: { gen: 'दशम भावको चन्द्रमाले कर्मक्षेत्रमा मान-सम्मान, कार्यसिद्धि र नयाँ अवसर दिलाउनेछ।', car: 'जागिर, व्यवसाय र सरकारी काममा उच्च अधिकारीको विश्वास जितिनेछ।', lov: 'कामको व्यस्तताबीच परिवारका लागि पनि समय छुट्याउनुहोला।', hea: 'जोश र कार्यक्षमता उच्च रहनेछ।', fin: 'पेशागत उन्नतिसँगै आर्थिक स्रोतमा स्थायित्व आउनेछ।', rating: 5, tone: 'good' },
  11: { gen: 'लाभस्थान (एकादश भाव) को चन्द्रमा आज सर्वाधिक शुभ छ। इच्छित काम सफल हुने र आयवृद्धि हुने दिन छ।', car: 'नयाँ योजना, समूहगत काम र व्यापारिक विस्तारमा उत्कृष्ट परिणाम मिल्नेछ।', lov: 'मित्रजन, दाजुभाइ र प्रियजनसँग खुसी साटासाट गर्ने अवसर मिल्नेछ।', hea: 'आरोग्य र मनोबल निकै राम्रो रहनेछ।', fin: 'धनलाभ, बक्यौता असुली वा अतिरिक्त आयको बलियो योग छ।', rating: 5, tone: 'good' },
  12: { gen: 'व्ययस्थान (द्वादश भाव) को चन्द्रमाले आज खर्च, व्यस्तता वा निद्रामा कमी ल्याउन सक्छ। धैर्य राख्नुहोला।', car: 'विदेशी/अनलाइन काम ठिक रहे पनि स्थानीय काममा सावधानी अपनाउनुहोला।', lov: 'असमझदारी टार्न आज सानोतिनो विषयमा बहस नगर्नुहोस्।', hea: 'आँखा र खुट्टाको विश्राममा ध्यान दिनुहोला; पर्याप्त पानी पिउनुहोस्।', fin: 'योजनाबिना खर्च बढ्ने योग भएकाले बजेटमा कडाइ गर्नुहोला।', rating: 2, tone: 'caution' }
};

const CHANDRA_GOCHAR_EN: Record<number, {
  gen: string; car: string; lov: string; hea: string; fin: string; rating: number; tone: 'good' | 'neutral' | 'caution';
}> = {
  1: { gen: 'Moon transits your sign, boosting confidence, emotional clarity, and personal charm today.', car: 'A strong day to initiate new tasks and step into leadership roles.', lov: 'Warmth, mutual affection, and pleasant family time prevail.', hea: 'Good physical stamina and cheerful mental energy.', fin: 'Personal spending stays manageable with steady inflow.', rating: 4, tone: 'good' },
  2: { gen: 'Second-house Moon highlights speech and family finances; stay tactful and avoid impulse spending.', car: 'Patient communication helps accounting, advisory, and desk work.', lov: 'Calm, honest conversations dissolve minor family misunderstandings.', hea: 'Care for throat and eyes; prefer warm, simple meals.', fin: 'Protect savings and postpone large financial commitments.', rating: 3, tone: 'neutral' },
  3: { gen: 'Third-house Moon energizes courage, networking, and productive short trips.', car: 'Fast progress in marketing, contracts, media, and teamwork.', lov: 'Encouragement and cooperation from siblings and close friends.', hea: 'High vitality; a brisk morning walk boosts mood.', fin: 'Direct rewards from active effort and fresh income leads.', rating: 5, tone: 'good' },
  4: { gen: 'Fourth-house Moon may stir restlessness or domestic concerns. Move calmly and patiently.', car: 'Avoid rushed career choices; stick to steady routine work.', lov: 'Check in on elders and maintain peaceful home vibes.', hea: 'Prioritize proper sleep and avoid undue stress.', fin: 'Unexpected household or vehicle maintenance costs possible.', rating: 2, tone: 'caution' },
  5: { gen: 'Fifth-house Moon sharpens creativity, learning, and intuitive decision-making.', car: 'Fresh ideas shine in education, technology, arts, and planning.', lov: 'Supportive moments with children or romantic partners.', hea: 'Cheerful outlook; keep meals light for good digestion.', fin: 'Moderate gains; evaluate risks carefully before investing.', rating: 4, tone: 'neutral' },
  6: { gen: 'Sixth-house Moon grants victory over obstacles, smooth execution, and strong competitive edge.', car: 'Breakthroughs in legal, administrative, and technical duties.', lov: 'Letting go of minor irritations preserves harmony.', hea: 'Noticeable recovery and improved bodily resilience.', fin: 'Good day for debt management and recovering pending dues.', rating: 5, tone: 'good' },
  7: { gen: 'Seventh-house Moon favors partnerships, public interactions, and short journeys.', car: 'Productive meetings, client negotiations, and joint ventures.', lov: 'Deep harmony, mutual respect, and romance in close bonds.', hea: 'Balanced health and upbeat spirits throughout the day.', fin: 'Steady returns from daily trade and collaborative deals.', rating: 4, tone: 'good' },
  8: { gen: 'Eighth-house Moon (Ashtama Chandra) calls for patience, caution, and low-risk choices today.', car: 'Defer major launches, disputes, or big agreements for another day.', lov: 'Keep tone gentle to preserve calm at home.', hea: 'Rest well, guard against fatigue, and travel carefully.', fin: 'Avoid speculative bets and unplanned expenses.', rating: 2, tone: 'caution' },
  9: { gen: 'Ninth-house Moon opens fortune, higher learning, and spiritual serenity.', car: 'Guidance from mentors or seniors unlocks key tasks.', lov: 'Spiritual outings or family discussions strengthen trust.', hea: 'Stable wellness and calm mental focus.', fin: 'Positive signs for long-term plans and overseas contacts.', rating: 4, tone: 'neutral' },
  10: { gen: 'Tenth-house Moon elevates career recognition, authority, and accomplishment.', car: 'Trust from superiors and solid momentum in professional goals.', lov: 'Balance busy work hours with quality time for loved ones.', hea: 'Strong drive and productive energy levels.', fin: 'Career stability reinforces consistent financial security.', rating: 5, tone: 'good' },
  11: { gen: 'Eleventh-house Moon is the peak transit of the cycle—expect gains, fulfillment, and cheer.', car: 'Excellent results in teamwork, new proposals, and business expansion.', lov: 'Joyful moments shared with friends and loved ones.', hea: 'Optimal vitality and high optimism.', fin: 'Strong probability of bonuses, recovery, or extra profit.', rating: 5, tone: 'good' },
  12: { gen: 'Twelfth-house Moon raises expenses and fatigue. Pace yourself and keep plans simple.', car: 'Foreign or remote tasks fare well; double-check local details.', lov: 'Steer clear of petty arguments to protect peace of mind.', hea: 'Rest your eyes and feet; maintain steady hydration.', fin: 'Watch unbudgeted spending carefully today.', rating: 2, tone: 'caution' }
};

function getPlanetaryRashiIndices(date: Date): Record<string, number> {
  const utcDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 6, 0, 0));
  const jd = calculateJulianDay(utcDate);
  const ayanamsa = calculateLahiriAyanamsa(jd);
  const planets = calculatePlanetaryPositions(utcDate, ayanamsa, 0, 'true');
  const map: Record<string, number> = {};
  planets.forEach((p) => {
    map[p.id] = p.rashiIndex;
  });
  return map;
}

const houseFromRashi = (rashiIdx: number, planetRashiIdx: number): number =>
  ((planetRashiIdx - rashiIdx + 12) % 12) + 1;

const isGoodMoonHouse = (h: number) => [1, 3, 6, 7, 10, 11].includes(h);
const isCautionMoonHouse = (h: number) => [4, 8, 12].includes(h);

const BS_MONTH_THEMES_NE = [
  'नयाँ ऊर्जा र संकल्प', 'धन संचय र स्थिरता', 'सञ्चार र पराक्रम', 'पारिवारिक र भावुक सन्तुलन',
  'नेतृत्व र आत्मबल', 'कार्यदक्षता र व्यवस्थापन', 'साझेदारी र संतुलन', 'गूढ अध्ययन र परिवर्तन',
  'भाग्य र उच्च लक्ष्य', 'कर्म र प्रतिष्ठा', 'आय र सामाजिक विस्तार', 'सेवा र आत्मचिन्तन'
];
const BS_MONTH_THEMES_EN = [
  'fresh starts and resolve', 'financial steadiness', 'communication and effort', 'domestic balance',
  'leadership and courage', 'discipline and precision', 'partnerships and diplomacy', 'research and renewal',
  'fortune and higher goals', 'career and reputation', 'gains and networking', 'reflection and service'
];

export function getLiveDailyRashifal(
  targetDate: Date,
  period: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'daily',
  lang: Language = 'ne'
): RashifalItem[] {
  const safeDate = Number.isNaN(targetDate.getTime()) ? new Date() : targetDate;
  const panchang = getAstronomicalPanchang(safeDate);
  const bsNow = convertADToBS(safeDate.getFullYear(), safeDate.getMonth() + 1, safeDate.getDate());
  const isEn = lang === 'en';
  const toNep = (v: number | string) =>
    String(v).replace(/\d/g, (d) => ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'][Number(d)]);

  const bsMonthNe = NEPALI_MONTHS_NE[bsNow.month - 1] || panchang.bsMonthName;
  const bsMonthEn = NEPALI_MONTHS_EN[bsNow.month - 1] || '';

  // Precompute planetary transits OUTSIDE the 12-Rashi loop for high speed
  const todayPlanets = getPlanetaryRashiIndices(safeDate);

  // Weekly 7-day Sunday -> Saturday Moon transits
  const weekStart = new Date(safeDate.getFullYear(), safeDate.getMonth(), safeDate.getDate() - safeDate.getDay());
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + i);
    return {
      date: d,
      bs: convertADToBS(d.getFullYear(), d.getMonth() + 1, d.getDate()),
      planets: getPlanetaryRashiIndices(d),
      shortNe: WEEKDAY_SHORT_NE[i],
      shortEn: WEEKDAY_SHORT_EN[i],
    };
  });
  const weekEnd = weekDays[6];
  const weekMidPlanets = weekDays[3].planets;
  const weekRangeNe = `${NEPALI_MONTHS_NE[weekDays[0].bs.month - 1]} ${toNep(weekDays[0].bs.day)} – ${NEPALI_MONTHS_NE[weekEnd.bs.month - 1]} ${toNep(weekEnd.bs.day)}, ${toNep(weekEnd.bs.year)}`;
  const weekRangeEn = `${weekDays[0].date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${weekEnd.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

  // Monthly mid-month & two-half transits for the actual selected BS month
  const daysInBsMonth = getDaysInBSMonth(bsNow.year, bsNow.month);
  const mStartAD = convertBSToAD(bsNow.year, bsNow.month, 1);
  const mMidAD = convertBSToAD(bsNow.year, bsNow.month, Math.min(15, daysInBsMonth));
  const mEndAD = convertBSToAD(bsNow.year, bsNow.month, daysInBsMonth);
  const mStartPlanets = getPlanetaryRashiIndices(new Date(mStartAD.year, mStartAD.month - 1, mStartAD.day));
  const mMidPlanets = getPlanetaryRashiIndices(new Date(mMidAD.year, mMidAD.month - 1, mMidAD.day));
  const mEndPlanets = getPlanetaryRashiIndices(new Date(mEndAD.year, mEndAD.month - 1, mEndAD.day));

  // Yearly 3-trimester transits for the ACTUAL selected BS year (वैशाख, भदौ, पुस)
  const yT1AD = convertBSToAD(bsNow.year, 1, 15);
  const yT2AD = convertBSToAD(bsNow.year, 5, 15);
  const yT3AD = convertBSToAD(bsNow.year, 9, 15);
  const yT1Planets = getPlanetaryRashiIndices(new Date(yT1AD.year, yT1AD.month - 1, yT1AD.day));
  const yT2Planets = getPlanetaryRashiIndices(new Date(yT2AD.year, yT2AD.month - 1, yT2AD.day));
  const yT3Planets = getPlanetaryRashiIndices(new Date(yT3AD.year, yT3AD.month - 1, yT3AD.day));

  const daySeed = safeDate.getFullYear() * 10000 + (safeDate.getMonth() + 1) * 100 + safeDate.getDate();
  const weekSeed = weekDays[0].bs.year * 1000 + weekDays[0].bs.month * 37 + weekDays[0].bs.day;
  const monthSeed = bsNow.year * 100 + bsNow.month;
  const yearSeed = bsNow.year;

  return RASHI_SPECS.map((spec, idx) => {
    const dedicatedForecast = ALL_RASHI_FORECASTS.find(
      (f) => f.rashi === spec.rashi || f.englishName.toLowerCase() === spec.englishName.toLowerCase()
    );

    const signNe = (rIdx: number) => RASHI_NAMES[((rIdx % 12) + 12) % 12]?.ne || '';
    const signEn = (rIdx: number) => RASHI_NAMES[((rIdx % 12) + 12) % 12]?.en || '';

    // ---------------------------------------------------------
    // 1. DAILY (दैनिक राशिफल — आजको वास्तविक चन्द्र गोचर आधारित)
    // ---------------------------------------------------------
    if (period === 'daily') {
      const moonRashi = todayPlanets.moon ?? 0;
      const sunRashi = todayPlanets.sun ?? 0;
      const moonHouse = houseFromRashi(idx, moonRashi);
      const sunHouse = houseFromRashi(idx, sunRashi);
      const g = isEn ? CHANDRA_GOCHAR_EN[moonHouse] : CHANDRA_GOCHAR_NE[moonHouse];
      const seed = daySeed + idx * 17 + moonHouse * 13;
      const colorIdx = seed % COLORS_POOL.length;
      const dirIdx = (seed + moonHouse) % DIRECTIONS_NE.length;
      const luckyNumber = (seed % 9) + 1;
      const luckyColor = isEn ? COLORS_POOL_EN[colorIdx] : COLORS_POOL[colorIdx];
      const luckyDirection = isEn ? DIRECTIONS_EN[dirIdx] : DIRECTIONS_NE[dirIdx];
      const remedyIdx = (safeDate.getDay() + idx + moonHouse) % REMEDIES_POOL.length;
      const dateHeaderNe = `${panchang.bsDateStr} (${panchang.dayNameNe})`;
      const dateHeaderEn = `${panchang.englishDate} (${panchang.dayNameEn})`;

      const chandraBalNe = isGoodMoonHouse(moonHouse)
        ? `उत्तम (भाव ${toNep(moonHouse)})`
        : isCautionMoonHouse(moonHouse)
        ? `सचेत (भाव ${toNep(moonHouse)})`
        : `मध्यम (भाव ${toNep(moonHouse)})`;
      const chandraBalEn = isGoodMoonHouse(moonHouse)
        ? `Strong (H${moonHouse})`
        : isCautionMoonHouse(moonHouse)
        ? `Cautious (H${moonHouse})`
        : `Balanced (H${moonHouse})`;

      const morningTone: 'good' | 'neutral' | 'caution' = g.tone === 'caution' ? 'caution' : 'good';
      const afternoonTone: 'good' | 'neutral' | 'caution' = g.tone;
      const eveningTone: 'good' | 'neutral' | 'caution' = g.tone === 'good' ? 'good' : 'neutral';

      return {
        rashi: spec.rashi,
        englishName: spec.englishName,
        symbol: spec.symbol,
        period: 'daily',
        prediction: isEn
          ? `${dateHeaderEn}: Moon in ${signEn(moonRashi)} (${moonHouse}${moonHouse === 1 ? 'st' : moonHouse === 2 ? 'nd' : moonHouse === 3 ? 'rd' : 'th'} house) for ${spec.englishName}. ${g.gen}`
          : `आज ${dateHeaderNe} मा चन्द्रमा ${signNe(moonRashi)} (${toNep(moonHouse)} औं भाव) मा छन्। ${g.gen}`,
        career: g.car,
        love: g.lov,
        health: g.hea,
        finance: g.fin,
        luckyNumber,
        luckyColor,
        luckyDirection,
        rating: g.rating,
        remedy: isEn
          ? `${REMEDIES_POOL_EN[remedyIdx]} (Moon H${moonHouse} • ${panchang.dayNameEn})`
          : `${REMEDIES_POOL[remedyIdx]} (चन्द्र भाव ${toNep(moonHouse)} • ${panchang.dayNameNe})`,
        periodLabel: isEn ? `Daily • ${dateHeaderEn}` : `दैनिक • ${dateHeaderNe}`,
        transitSummary: isEn
          ? `Moon in ${signEn(moonRashi)} (H${moonHouse}) • Sun in ${signEn(sunRashi)} (H${sunHouse}) • ${panchang.tithi}`
          : `चन्द्रमा: ${signNe(moonRashi)} (${toNep(moonHouse)} भाव) • सूर्य: ${signNe(sunRashi)} (${toNep(sunHouse)} भाव) • ${panchang.tithi}`,
        focusLabel: isEn ? 'Moon Strength' : 'आजको चन्द्र बल',
        focusHighlight: isEn ? chandraBalEn : chandraBalNe,
        cautionNote: isEn
          ? `Avoid starting major tasks during Rahu Kaal (${panchang.rahuKaal}).`
          : `राहु काल (${panchang.rahuKaal}) मा महत्त्वपूर्ण नयाँ कार्य थालनी नगर्नुहोला।`,
        timeline: isEn
          ? [
              { label: 'Morning', detail: `Nakshatra ${panchang.nakshatra} supports focused planning and routine start.`, tone: morningTone },
              { label: 'Afternoon', detail: g.car, tone: afternoonTone },
              { label: 'Evening', detail: g.lov, tone: eveningTone },
            ]
          : [
              { label: 'बिहान (Morning)', detail: `${panchang.nakshatra} नक्षत्रको प्रभावले योजना र पूजापाठका लागि समय अनुकूल छ।`, tone: morningTone },
              { label: 'दिउँसो (Afternoon)', detail: g.car, tone: afternoonTone },
              { label: 'साँझ (Evening)', detail: g.lov, tone: eveningTone },
            ],
      };
    }

    // ---------------------------------------------------------
    // 2. WEEKLY (साप्ताहिक राशिफल — आइत–शनि ७ दिनको चन्द्र र सूर्य/मङ्गल/बुध/शुक्र गोचर)
    // ---------------------------------------------------------
    if (period === 'weekly') {
      const peakDaysNe: string[] = [];
      const peakDaysEn: string[] = [];
      const cautionDaysNe: string[] = [];
      const cautionDaysEn: string[] = [];

      weekDays.forEach((wd) => {
        const mh = houseFromRashi(idx, wd.planets.moon ?? 0);
        if (isGoodMoonHouse(mh)) {
          peakDaysNe.push(wd.shortNe);
          peakDaysEn.push(wd.shortEn);
        } else if (isCautionMoonHouse(mh)) {
          cautionDaysNe.push(wd.shortNe);
          cautionDaysEn.push(wd.shortEn);
        }
      });

      const sunH = houseFromRashi(idx, weekMidPlanets.sun ?? 0);
      const marsH = houseFromRashi(idx, weekMidPlanets.mars ?? 0);
      const mercH = houseFromRashi(idx, weekMidPlanets.mercury ?? 0);
      const venusH = houseFromRashi(idx, weekMidPlanets.venus ?? 0);

      const startMoonSign = weekDays[0].planets.moon ?? 0;
      const midMoonSign = weekDays[3].planets.moon ?? 0;
      const endMoonSign = weekDays[6].planets.moon ?? 0;

      const w = dedicatedForecast?.weekly;
      const basePred = w ? (isEn ? w.predictionEn : w.predictionNe) : '';
      const seed = weekSeed + idx * 29 + sunH * 11 + marsH * 7;
      const luckyNumber = (seed % 9) + 1;
      const luckyColor = isEn ? COLORS_POOL_EN[(seed + 3) % COLORS_POOL_EN.length] : COLORS_POOL[(seed + 3) % COLORS_POOL.length];
      const luckyDirection = isEn ? DIRECTIONS_EN[(seed + 2) % DIRECTIONS_EN.length] : DIRECTIONS_NE[(seed + 2) % DIRECTIONS_NE.length];
      const rating = Math.max(2, Math.min(5, 2 + Math.round((peakDaysNe.length / 4) * 3)));

      const earlyTone: 'good' | 'neutral' | 'caution' = isGoodMoonHouse(houseFromRashi(idx, startMoonSign)) ? 'good' : isCautionMoonHouse(houseFromRashi(idx, startMoonSign)) ? 'caution' : 'neutral';
      const midTone: 'good' | 'neutral' | 'caution' = isGoodMoonHouse(houseFromRashi(idx, midMoonSign)) ? 'good' : isCautionMoonHouse(houseFromRashi(idx, midMoonSign)) ? 'caution' : 'neutral';
      const endTone: 'good' | 'neutral' | 'caution' = isGoodMoonHouse(houseFromRashi(idx, endMoonSign)) ? 'good' : isCautionMoonHouse(houseFromRashi(idx, endMoonSign)) ? 'caution' : 'neutral';

      return {
        rashi: spec.rashi,
        englishName: spec.englishName,
        symbol: spec.symbol,
        period: 'weekly',
        prediction: isEn
          ? `Week of ${weekRangeEn}: For ${spec.englishName}, Sun transits H${sunH}, Mars H${marsH}, and Venus H${venusH}. Best days are ${peakDaysEn.slice(0, 3).join(', ') || 'mid-week'}. ${basePred}`
          : `साप्ताहिक अवधि (${weekRangeNe}) मा सूर्य ${toNep(sunH)} भाव, मङ्गल ${toNep(marsH)} भाव र शुक्र ${toNep(venusH)} भावमा छन्। शुभ दिन: ${peakDaysNe.slice(0, 3).join(', ') || 'बुध/बिही'}। ${basePred}`,
        career: w
          ? (isEn ? `${w.careerEn} Focus key meetings around ${peakDaysEn[0] || 'Wednesday'}.` : `${w.careerNe} महत्त्वपूर्ण बैठक र निर्णय ${peakDaysNe[0] || 'बुध'}बारतिर पार्नु उत्तम हुन्छ।`)
          : (isEn ? `Steady career traction led by Mars in H${marsH}.` : `मङ्गलको ${toNep(marsH)} भाव गोचरले कार्यक्षेत्रमा सक्रियता बढाउनेछ।`),
        love: w
          ? (isEn ? `${w.loveEn} Venus in H${venusH} colors relationships this week.` : `${w.loveNe} (शुक्र गोचर: ${toNep(venusH)} भाव)`)
          : (isEn ? `Venus in H${venusH} shapes harmony this week.` : `शुक्रको ${toNep(venusH)} भाव गोचरले सम्बन्धमा सन्तुलन ल्याउनेछ।`),
        health: w ? (isEn ? w.healthEn : w.healthNe) : (isEn ? 'Pace your energy across mid-week transitions.' : 'साताको मध्यतिर विश्राम र खानपानमा सन्तुलन राख्नुहोला।'),
        finance: w
          ? (isEn ? `${w.financeEn} (Mercury H${mercH})` : `${w.financeNe} (बुध गोचर: ${toNep(mercH)} भाव)`)
          : (isEn ? `Mercury in H${mercH} guides trade and spending.` : `बुधको ${toNep(mercH)} भाव स्थिति अनुसार कारोबार गर्नुहोला।`),
        luckyNumber,
        luckyColor,
        luckyDirection,
        rating,
        remedy: w
          ? (isEn ? `Weekly Remedy: ${w.remedyEn}` : `साप्ताहिक उपाय: ${w.remedyNe}`)
          : (isEn ? REMEDIES_POOL_EN[(idx + 4) % REMEDIES_POOL_EN.length] : REMEDIES_POOL[(idx + 4) % REMEDIES_POOL.length]),
        periodLabel: isEn ? `Weekly • ${weekRangeEn}` : `साप्ताहिक • ${weekRangeNe}`,
        transitSummary: isEn
          ? `Sun H${sunH} • Mars H${marsH} • Mercury H${mercH} • Venus H${venusH}`
          : `सूर्य: ${toNep(sunH)} भाव • मङ्गल: ${toNep(marsH)} • बुध: ${toNep(mercH)} • शुक्र: ${toNep(venusH)}`,
        focusLabel: isEn ? 'Peak Days' : 'शुभ दिनहरू',
        focusHighlight: isEn
          ? (peakDaysEn.join(', ') || 'Neutral week')
          : (peakDaysNe.join(', ') || 'सामान्य साता'),
        cautionNote: isEn
          ? `Caution days this week: ${cautionDaysEn.join(', ') || 'None major'} — avoid high-risk moves then.`
          : `यस साता सचेत रहने दिन: ${cautionDaysNe.join(', ') || 'विशेष छैन'} — ठूला जोखिम र विवाद टार्नुहोला।`,
        timeline: isEn
          ? [
              { label: 'Early Week (Sun–Tue)', detail: `Moon begins in ${signEn(startMoonSign)} (H${houseFromRashi(idx, startMoonSign)}). Set priorities and clear pending tasks.`, tone: earlyTone },
              { label: 'Mid Week (Wed–Thu)', detail: `Moon shifts to ${signEn(midMoonSign)} (H${houseFromRashi(idx, midMoonSign)}). Peak focus on career and discussions.`, tone: midTone },
              { label: 'Weekend (Fri–Sat)', detail: `Moon reaches ${signEn(endMoonSign)} (H${houseFromRashi(idx, endMoonSign)}). Balance family time and rest.`, tone: endTone },
            ]
          : [
              { label: 'साताको सुरु (आइत–मङ्गल)', detail: `चन्द्रमा ${signNe(startMoonSign)} (${toNep(houseFromRashi(idx, startMoonSign))} भाव) बाट सुरु हुन्छ; रोकिएका काम र प्राथमिकता तय गर्नुहोस्।`, tone: earlyTone },
              { label: 'साताको मध्य (बुध–बिही)', detail: `चन्द्रमा ${signNe(midMoonSign)} (${toNep(houseFromRashi(idx, midMoonSign))} भाव) मा पुग्छ; भेटघाट र कार्ययोजनामा ध्यान दिनुहोला।`, tone: midTone },
              { label: 'साताको अन्त्य (शुक्र–शनि)', detail: `चन्द्रमा ${signNe(endMoonSign)} (${toNep(houseFromRashi(idx, endMoonSign))} भाव) मा रहन्छ; परिवार, विश्राम र खर्च सन्तुलनमा राख्नुहोस्।`, tone: endTone },
            ],
      };
    }

    // ---------------------------------------------------------
    // 3. MONTHLY (मासिक राशिफल — वि.सं. महिनाको सूर्य/मङ्गल/बुध/शुक्र गोचर र दुवै पक्ष)
    // ---------------------------------------------------------
    if (period === 'monthly') {
      const sunStartH = houseFromRashi(idx, mStartPlanets.sun ?? 0);
      const sunMidH = houseFromRashi(idx, mMidPlanets.sun ?? 0);
      const sunEndH = houseFromRashi(idx, mEndPlanets.sun ?? 0);
      const marsMidH = houseFromRashi(idx, mMidPlanets.mars ?? 0);
      const mercMidH = houseFromRashi(idx, mMidPlanets.mercury ?? 0);
      const venusMidH = houseFromRashi(idx, mMidPlanets.venus ?? 0);
      const jupMidH = houseFromRashi(idx, mMidPlanets.jupiter ?? 0);

      const m = dedicatedForecast?.monthly;
      const monthThemeNe = BS_MONTH_THEMES_NE[(bsNow.month - 1) % 12];
      const monthThemeEn = BS_MONTH_THEMES_EN[(bsNow.month - 1) % 12];
      const favorablePakshaNe = [1, 3, 6, 10, 11].includes(sunMidH) ? 'दुवै पक्ष (शुक्ल विशेष)' : [2, 5, 9].includes(sunMidH) ? 'शुक्ल पक्ष (प्रथम अर्ध)' : 'कृष्ण पक्ष (अन्तिम अर्ध)';
      const favorablePakshaEn = [1, 3, 6, 10, 11].includes(sunMidH) ? 'Both halves (Shukla peak)' : [2, 5, 9].includes(sunMidH) ? 'Shukla Paksha (1st half)' : 'Krishna Paksha (2nd half)';

      const seed = monthSeed * 13 + idx * 41 + sunMidH * 5 + jupMidH * 3;
      const luckyNumber = (seed % 9) + 1;
      const luckyColor = isEn ? COLORS_POOL_EN[(seed + 5) % COLORS_POOL_EN.length] : COLORS_POOL[(seed + 5) % COLORS_POOL.length];
      const luckyDirection = isEn ? DIRECTIONS_EN[(seed + 4) % DIRECTIONS_EN.length] : DIRECTIONS_NE[(seed + 4) % DIRECTIONS_NE.length];
      const goodCount = [sunMidH, marsMidH, mercMidH, venusMidH, jupMidH].filter((h) => [1, 3, 5, 6, 9, 10, 11].includes(h)).length;
      const rating = Math.max(2, Math.min(5, goodCount + 1 > 5 ? 5 : goodCount + 1));

      return {
        rashi: spec.rashi,
        englishName: spec.englishName,
        symbol: spec.symbol,
        period: 'monthly',
        prediction: isEn
          ? `${bsMonthEn} ${bsNow.year} BS focuses on ${monthThemeEn}. Sun moves across H${sunStartH}–H${sunEndH} while Jupiter influences H${jupMidH}. ${m ? m.predictionEn : ''}`
          : `${bsMonthNe} ${toNep(bsNow.year)} मा तपाईँको मुख्य विषय «${monthThemeNe}» रहनेछ। सूर्य ${toNep(sunStartH)}–${toNep(sunEndH)} भावमा र गुरु ${toNep(jupMidH)} भावमा रहन्छन्। ${m ? m.predictionNe : ''}`,
        career: m
          ? (isEn ? `${m.careerEn} (Sun H${sunMidH}, Mars H${marsMidH} this month.)` : `${m.careerNe} (सूर्य ${toNep(sunMidH)} र मङ्गल ${toNep(marsMidH)} भावको प्रभाव।)`)
          : (isEn ? `Sun in H${sunMidH} directs monthly career momentum.` : `सूर्यको ${toNep(sunMidH)} भाव गोचरले मासिक कार्यक्षेत्र दिशा तय गर्छ।`),
        love: m
          ? (isEn ? `${m.loveEn} (Venus H${venusMidH}.)` : `${m.loveNe} (शुक्र ${toNep(venusMidH)} भाव।)`)
          : (isEn ? `Venus in H${venusMidH} guides domestic harmony.` : `शुक्रको ${toNep(venusMidH)} भाव गोचरले पारिवारिक सुख दिन्छ।`),
        health: m ? (isEn ? m.healthEn : m.healthNe) : (isEn ? 'Follow seasonal diet and sleep discipline.' : 'ऋतु अनुकूल खानपान र नियमित निद्रा राख्नुहोला।'),
        finance: m
          ? (isEn ? `${m.financeEn} (Mercury H${mercMidH}.)` : `${m.financeNe} (बुध ${toNep(mercMidH)} भाव।)`)
          : (isEn ? `Mercury in H${mercMidH} shapes cash flow this month.` : `बुधको ${toNep(mercMidH)} भाव गोचर अनुसार आर्थिक योजना बनाउनुहोला।`),
        luckyNumber,
        luckyColor,
        luckyDirection,
        rating,
        remedy: m
          ? (isEn ? `Monthly Remedy (${bsMonthEn}): ${m.remedyEn}` : `${bsMonthNe} महिनाको विशेष उपाय: ${m.remedyNe}`)
          : (isEn ? REMEDIES_POOL_EN[(bsNow.month + idx) % REMEDIES_POOL_EN.length] : REMEDIES_POOL[(bsNow.month + idx) % REMEDIES_POOL.length]),
        periodLabel: isEn ? `Monthly • ${bsMonthEn} ${bsNow.year} BS` : `मासिक • ${bsMonthNe} ${toNep(bsNow.year)} वि.सं.`,
        transitSummary: isEn
          ? `Sun ${signEn(mMidPlanets.sun ?? 0)} (H${sunMidH}) • Mars H${marsMidH} • Venus H${venusMidH} • Jupiter H${jupMidH}`
          : `सूर्य: ${signNe(mMidPlanets.sun ?? 0)} (${toNep(sunMidH)} भाव) • मङ्गल: ${toNep(marsMidH)} • शुक्र: ${toNep(venusMidH)} • गुरु: ${toNep(jupMidH)}`,
        focusLabel: isEn ? 'Favorable Half' : 'अनुकूल पक्ष',
        focusHighlight: isEn ? favorablePakshaEn : favorablePakshaNe,
        cautionNote: isEn
          ? `Monitor expenses and commitments around month transition (${bsMonthEn} 25–${daysInBsMonth}).`
          : `${bsMonthNe} को अन्तिम साता (${toNep(25)}–${toNep(daysInBsMonth)} गतेतिर) खर्च, कागजात र सम्झौतामा विशेष सतर्कता राख्नुहोला।`,
        timeline: isEn
          ? [
              { label: `First Half (1–15 ${bsMonthEn})`, detail: `Sun in ${signEn(mStartPlanets.sun ?? 0)} (H${sunStartH}) sets monthly direction; initiate structured goals.`, tone: [1, 3, 6, 10, 11].includes(sunStartH) ? 'good' : 'neutral' },
              { label: `Second Half (16–${daysInBsMonth} ${bsMonthEn})`, detail: `Sun shifts toward ${signEn(mEndPlanets.sun ?? 0)} (H${sunEndH}); review finances, relationships, and close pending work.`, tone: [1, 3, 6, 10, 11].includes(sunEndH) ? 'good' : 'caution' },
            ]
          : [
              { label: `प्रथम पक्ष (${bsMonthNe} १–१५ गते)`, detail: `सूर्य ${signNe(mStartPlanets.sun ?? 0)} (${toNep(sunStartH)} भाव) मा हुँदा महिनाको मुख्य योजना र नयाँ सुरुवात अघि बढाउनुहोस्।`, tone: [1, 3, 6, 10, 11].includes(sunStartH) ? 'good' : 'neutral' },
              { label: `द्वितीय पक्ष (${bsMonthNe} १६–${toNep(daysInBsMonth)} गते)`, detail: `सूर्य ${signNe(mEndPlanets.sun ?? 0)} (${toNep(sunEndH)} भाव) तर्फ सर्दा आयव्यय समीक्षा, सम्बन्ध र रोकिएका काम पूरा गर्नुहोस्।`, tone: [1, 3, 6, 10, 11].includes(sunEndH) ? 'good' : 'caution' },
            ],
      };
    }

    // ---------------------------------------------------------
    // 4. YEARLY (वार्षिक राशिफल — चयन गरिएको वि.सं. वर्षको गुरु, शनि, राहु-केतु र चौमासिक गोचर)
    // ---------------------------------------------------------
    const jup1H = houseFromRashi(idx, yT1Planets.jupiter ?? 0);
    const jup2H = houseFromRashi(idx, yT2Planets.jupiter ?? 0);
    const jup3H = houseFromRashi(idx, yT3Planets.jupiter ?? 0);
    const satH = houseFromRashi(idx, yT2Planets.saturn ?? 0);
    const rahuH = houseFromRashi(idx, yT2Planets.rahu ?? 0);
    const ketuH = houseFromRashi(idx, yT2Planets.ketu ?? 0);

    let shaniPhaseNe = 'साढेसाती / अढैया मुक्त';
    let shaniPhaseEn = 'Free from Sade Sati / Dhaiya';
    if (satH === 12) { shaniPhaseNe = 'साढेसाती: प्रथम चरण (आद्य)'; shaniPhaseEn = 'Sade Sati: 1st Phase (Rising)'; }
    else if (satH === 1) { shaniPhaseNe = 'साढेसाती: मध्य चरण (शिखर)'; shaniPhaseEn = 'Sade Sati: 2nd Phase (Peak)'; }
    else if (satH === 2) { shaniPhaseNe = 'साढेसाती: अन्तिम चरण (अस्त)'; shaniPhaseEn = 'Sade Sati: 3rd Phase (Setting)'; }
    else if (satH === 4 || satH === 8) { shaniPhaseNe = `शनि अढैया (${toNep(satH)} भाव)`; shaniPhaseEn = `Shani Dhaiya (H${satH})`; }

    const y = dedicatedForecast?.yearly;
    const replaceYearTokens = (text: string) =>
      text.replace(/२०८३/g, toNep(bsNow.year)).replace(/2083/g, String(bsNow.year));

    const seed = yearSeed * 19 + idx * 53 + jup2H * 7 + satH * 3;
    const luckyNumber = (seed % 9) + 1;
    const luckyColor = isEn ? COLORS_POOL_EN[(seed + 7) % COLORS_POOL_EN.length] : COLORS_POOL[(seed + 7) % COLORS_POOL.length];
    const luckyDirection = isEn ? DIRECTIONS_EN[(seed + 6) % DIRECTIONS_EN.length] : DIRECTIONS_NE[(seed + 6) % DIRECTIONS_NE.length];
    const jupGood = [2, 5, 7, 9, 11].includes(jup2H);
    const satTough = [12, 1, 2, 4, 8].includes(satH);
    const rating = Math.max(2, Math.min(5, (jupGood ? 4 : 3) + (satTough ? -1 : 1)));

    const jupTone = (h: number): 'good' | 'neutral' | 'caution' =>
      [2, 5, 7, 9, 11].includes(h) ? 'good' : [6, 8, 12].includes(h) ? 'caution' : 'neutral';

    return {
      rashi: spec.rashi,
      englishName: spec.englishName,
      symbol: spec.symbol,
      period: 'yearly',
      prediction: isEn
        ? `In ${bsNow.year} BS, Jupiter transits H${jup1H}–H${jup3H}, Saturn occupies H${satH} (${shaniPhaseEn}), and Rahu-Ketu span H${rahuH}/H${ketuH}. ${y ? replaceYearTokens(y.predictionEn) : ''}`
        : `वि.सं. ${toNep(bsNow.year)} मा बृहस्पति ${toNep(jup1H)}–${toNep(jup3H)} भावमा, शनि ${toNep(satH)} भावमा (${shaniPhaseNe}) र राहु-केतु ${toNep(rahuH)}/${toNep(ketuH)} भावमा रहनेछन्। ${y ? replaceYearTokens(y.predictionNe) : ''}`,
      career: y
        ? (isEn ? replaceYearTokens(y.careerEn) : replaceYearTokens(y.careerNe))
        : (isEn ? `Jupiter in H${jup2H} and Saturn in H${satH} guide major career milestones.` : `गुरु (${toNep(jup2H)} भाव) र शनि (${toNep(satH)} भाव) ले पेशागत उचाइ तय गर्छन्।`),
      love: y
        ? (isEn ? replaceYearTokens(y.loveEn) : replaceYearTokens(y.loveNe))
        : (isEn ? `Jupiter H${jup2H} supports marriage and family stability.` : `गुरुको ${toNep(jup2H)} भाव दृष्टिले पारिवारिक सुख र माङ्गलिक कार्यमा साथ दिन्छ।`),
      health: y
        ? (isEn ? `${replaceYearTokens(y.healthEn)} ${satTough ? 'Prioritize steady rest under Saturn pressure.' : ''}`.trim() : `${replaceYearTokens(y.healthNe)} ${satTough ? 'शनिको प्रभावले थकान, जोर्नी र तनावमा सचेत रहनुहोला।' : ''}`.trim())
        : (isEn ? 'Maintain disciplined seasonal routines all year.' : 'वर्षभरि सन्तुलित दिनचर्या र योग-प्राणायाम अपनाउनुहोला।'),
      finance: y
        ? (isEn ? replaceYearTokens(y.financeEn) : replaceYearTokens(y.financeNe))
        : (isEn ? `Wealth grows steadily with disciplined planning under Saturn H${satH}.` : `शनि ${toNep(satH)} भावमा हुँदा अनुशासित बचत र दीर्घकालीन लगानी लाभदायक हुन्छ।`),
      luckyNumber,
      luckyColor,
      luckyDirection,
      rating,
      remedy: y
        ? (isEn ? `Annual Remedy (${bsNow.year} BS): ${replaceYearTokens(y.remedyEn)}${satTough ? ' Perform Saturday Shani lamp offering.' : ''}` : `वि.सं. ${toNep(bsNow.year)} को वार्षिक उपाय: ${replaceYearTokens(y.remedyNe)}${satTough ? ' साथै प्रत्येक शनिबार तिलको तेलको दीप बाल्नु शुभ हुन्छ।' : ''}`)
        : (isEn ? REMEDIES_POOL_EN[(bsNow.year + idx) % REMEDIES_POOL_EN.length] : REMEDIES_POOL[(bsNow.year + idx) % REMEDIES_POOL.length]),
      periodLabel: isEn ? `Yearly • ${bsNow.year} BS (${yT1AD.year}–${yT1AD.year + 1})` : `वार्षिक • वि.सं. ${toNep(bsNow.year)} साल`,
      transitSummary: isEn
        ? `Jupiter ${signEn(yT2Planets.jupiter ?? 0)} (H${jup2H}) • Saturn ${signEn(yT2Planets.saturn ?? 0)} (H${satH}) • Rahu H${rahuH} / Ketu H${ketuH}`
        : `बृहस्पति: ${signNe(yT2Planets.jupiter ?? 0)} (${toNep(jup2H)} भाव) • शनि: ${signNe(yT2Planets.saturn ?? 0)} (${toNep(satH)} भाव) • राहु/केतु: ${toNep(rahuH)}/${toNep(ketuH)}`,
      focusLabel: isEn ? 'Saturn Status' : 'साढेसाती / अढैया',
      focusHighlight: isEn ? shaniPhaseEn : shaniPhaseNe,
      cautionNote: isEn
        ? (satTough ? `Because of ${shaniPhaseEn}, avoid shortcuts, disputes, and uncalculated debt in ${bsNow.year} BS.` : `Watch Rahu-Ketu axis (H${rahuH}/H${ketuH}) for impulsive decisions in ${bsNow.year} BS.`)
        : (satTough ? `${shaniPhaseNe} को प्रभाव रहने हुँदा वि.सं. ${toNep(bsNow.year)} मा हतार, विवाद र अनुचित ऋणबाट बच्नुहोला।` : `राहु-केतु (${toNep(rahuH)}/${toNep(ketuH)} भाव) को प्रभावले आकस्मिक निर्णयमा संयम अपनाउनुहोला।`),
      timeline: isEn
        ? [
            { label: 'Trimester 1 (Baisakh–Shrawan)', detail: `Jupiter in ${signEn(yT1Planets.jupiter ?? 0)} (H${jup1H}) initiates the year’s primary theme.`, tone: jupTone(jup1H) },
            { label: 'Trimester 2 (Bhadra–Mangsir)', detail: `Jupiter in ${signEn(yT2Planets.jupiter ?? 0)} (H${jup2H}) & Saturn in ${signEn(yT2Planets.saturn ?? 0)} (H${satH}) drive key decisions.`, tone: jupTone(jup2H) },
            { label: 'Trimester 3 (Poush–Chaitra)', detail: `Jupiter in ${signEn(yT3Planets.jupiter ?? 0)} (H${jup3H}) consolidates outcomes and next-year planning.`, tone: jupTone(jup3H) },
          ]
        : [
            { label: 'प्रथम चौमासिक (वैशाख–साउन)', detail: `बृहस्पति ${signNe(yT1Planets.jupiter ?? 0)} (${toNep(jup1H)} भाव) मा हुँदा वर्षको मुख्य दिशा र आधार तयार हुन्छ।`, tone: jupTone(jup1H) },
            { label: 'दोस्रो चौमासिक (भदौ–मंसिर)', detail: `बृहस्पति ${signNe(yT2Planets.jupiter ?? 0)} (${toNep(jup2H)} भाव) र शनि ${signNe(yT2Planets.saturn ?? 0)} (${toNep(satH)} भाव) को प्रभावले ठूला परिणाम देखिन्छन्।`, tone: jupTone(jup2H) },
            { label: 'तेस्रो चौमासिक (पुस–चैत)', detail: `बृहस्पति ${signNe(yT3Planets.jupiter ?? 0)} (${toNep(jup3H)} भाव) मा पुग्दा उपलब्धि संकलन र आगामी वर्षको तयारी फलदायी हुन्छ।`, tone: jupTone(jup3H) },
          ],
    };
  });
}

