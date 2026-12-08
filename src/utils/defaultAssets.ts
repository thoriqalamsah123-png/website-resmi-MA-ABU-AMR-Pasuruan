import principalPortraitImg from '../assets/images/principal_portrait_1790649175074.jpg';
import studentsAcademicImg from '../assets/images/students_academic_1790649188610.jpg';
import tahfidzActivityImg from '../assets/images/tahfidz_activity_1790649200557.jpg';

const UPLOADED_LOGO_PATH = '/assets/aistudio/LOGO_MA-removebg_86f46c1c.png';
const UPLOADED_HERO_BUILDING_PATH = '/assets/aistudio/WhatsApp_Image_2026-12-05_at_08.04.25_628aacc0.jpeg';

export const DEFAULT_ASSETS = {
  logo: UPLOADED_LOGO_PATH,
  hero: UPLOADED_HERO_BUILDING_PATH,
  principal: principalPortraitImg,
  students: studentsAcademicImg,
  tahfidz: tahfidzActivityImg,
} as const;

const LEGACY_ASSET_MAP: Record<string, string> = {
  'hero_school_building_1790649159939.jpg': UPLOADED_HERO_BUILDING_PATH,
  'principal_portrait_1790649175074.jpg': principalPortraitImg,
  'students_academic_1790649188610.jpg': studentsAcademicImg,
  'tahfidz_activity_1790649200557.jpg': tahfidzActivityImg,
};

/**
 * Mengonversi path string lama (`/src/assets/images/...`) yang tersimpan di localStorage,
 * IndexedDB, atau Firestore ke URL aset yang valid pada build produksi (Vercel).
 */
export function resolveAssetUrl(url?: string, fallback: string = DEFAULT_ASSETS.hero): string {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;

  if (trimmed.includes('hero_school_building_1790649159939')) {
    return UPLOADED_HERO_BUILDING_PATH;
  }

  for (const [filename, bundledUrl] of Object.entries(LEGACY_ASSET_MAP)) {
    if (trimmed === filename || trimmed.endsWith(`/${filename}`) || trimmed.includes(`/src/assets/images/${filename}`)) {
      return bundledUrl;
    }
  }

  // Tolak sisa path mentah /src/assets yang tidak ada di dist
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('src/assets/')) {
    return fallback;
  }

  return trimmed;
}

export function getDisplaySchoolName(settings: { schoolName?: string; shortName?: string }): string {
  const official = (settings.schoolName || '').trim();
  const short = (settings.shortName || '').trim();

  if (short) {
    const isFactoryShort = short.toLowerCase() === 'ma az zahrah';
    const officialChangedFromDefault = official.length > 0 && !official.toLowerCase().includes('az zahrah');
    if (isFactoryShort && officialChangedFromDefault) {
      return official;
    }
    return short;
  }

  return official || 'MA AZ ZAHRAH';
}

export function getDisplayLocation(settings: { city?: string; province?: string }): string {
  const city = (settings.city || 'Kota Pasuruan').trim();
  const province = (settings.province || 'Jawa Timur').trim();
  return province ? `${city} · ${province}` : city;
}

const MONTH_SHORT_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

const MONTH_NAME_LOOKUP: Record<string, number> = {
  januari: 0, jan: 0,
  februari: 1, feb: 1, pebruari: 1,
  maret: 2, mar: 2,
  april: 3, apr: 3,
  mei: 4, may: 4,
  juni: 5, jun: 5,
  juli: 6, jul: 6,
  agustus: 7, agu: 7, agust: 7, aug: 7,
  september: 8, sep: 8, sept: 8,
  oktober: 9, okt: 9, oct: 9,
  november: 10, nov: 10, nopember: 10, nop: 10,
  desember: 11, des: 11, dec: 11,
};

export interface AgendaDateParts {
  day: string;
  monthShort: string;
  monthYear: string;
}

export function formatAgendaDateParts(dateStr?: string): AgendaDateParts {
  if (!dateStr || typeof dateStr !== 'string') {
    return { day: '--', monthShort: 'Agenda', monthYear: 'Madrasah' };
  }

  const trimmed = dateStr.trim();

  // Format ISO YYYY-MM-DD (atau YYYY/MM/DD)
  const isoMatch = trimmed.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (isoMatch) {
    const year = isoMatch[1];
    const monthIndex = Math.max(0, Math.min(11, parseInt(isoMatch[2], 10) - 1));
    const day = isoMatch[3].padStart(2, '0');
    const monthShort = MONTH_SHORT_ID[monthIndex];
    return {
      day,
      monthShort,
      monthYear: `${monthShort} ${year}`,
    };
  }

  // Format teks bahasa Indonesia: "15 Oktober 2026" atau "5 - 7 Oktober 2026"
  const dayMatch = trimmed.match(/(\d{1,2})/);
  const yearMatch = trimmed.match(/\b(20\d{2}|19\d{2})\b/);
  const lower = trimmed.toLowerCase();

  let detectedMonth = '';
  for (const [key, idx] of Object.entries(MONTH_NAME_LOOKUP)) {
    if (new RegExp(`\\b${key}\\b`, 'i').test(lower)) {
      detectedMonth = MONTH_SHORT_ID[idx];
      break;
    }
  }

  const day = dayMatch ? dayMatch[1].padStart(2, '0') : '01';
  const year = yearMatch ? yearMatch[1] : String(new Date().getFullYear());
  const monthShort = detectedMonth || 'Info';

  return {
    day,
    monthShort,
    monthYear: detectedMonth ? `${detectedMonth} ${year}` : year,
  };
}
