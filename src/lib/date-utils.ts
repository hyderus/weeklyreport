// Date utilities and Bangla formatting for Weekly Reports

export const BANGLA_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

export const BANGLA_DIGITS: { [key: string]: string } = {
  "0": "০",
  "1": "১",
  "2": "২",
  "3": "৩",
  "4": "৪",
  "5": "৫",
  "6": "৬",
  "7": "৭",
  "8": "৮",
  "9": "৯",
};

export const ENGLISH_DIGITS: { [key: string]: string } = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

export function toBanglaDigits(input: string | number | null | undefined): string {
  if (input === null || input === undefined) return "";
  const str = input.toString();
  return str.replace(/[0-9]/g, (digit) => BANGLA_DIGITS[digit] || digit);
}

export function toEnglishDigits(input: string | number | null | undefined): string {
  if (input === null || input === undefined) return "";
  const str = input.toString();
  return str.replace(/[০-৯]/g, (digit) => ENGLISH_DIGITS[digit] || digit);
}

export function formatReportMoney(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) return "০";
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat("en-IN").format(rounded);
  return toBanglaDigits(formatted);
}

export function getAutomaticWeekRange(yearNum: number, monthIdx: number, weekNum: number) {
  const daysInMonth = new Date(yearNum, monthIdx + 1, 0).getDate();
  let startDay = 1;
  let endDay = 7;

  if (weekNum === 1) {
    startDay = 1;
    endDay = Math.min(7, daysInMonth);
  } else if (weekNum === 2) {
    startDay = 8;
    endDay = Math.min(14, daysInMonth);
  } else if (weekNum === 3) {
    startDay = 15;
    endDay = Math.min(21, daysInMonth);
  } else if (weekNum === 4) {
    startDay = 22;
    endDay = Math.min(28, daysInMonth);
  } else if (weekNum === 5) {
    startDay = 29;
    endDay = daysInMonth;
  }

  const startDate = new Date(yearNum, monthIdx, startDay);
  const endDate = new Date(yearNum, monthIdx, endDay, 23, 59, 59, 999);

  return {
    startDate,
    endDate,
    startDay,
    endDay,
    daysInMonth,
    dateRangeBangla: `${toBanglaDigits(startDay)}/${toBanglaDigits(monthIdx + 1)}/${toBanglaDigits(yearNum)} হতে ${toBanglaDigits(endDay)}/${toBanglaDigits(monthIdx + 1)}/${toBanglaDigits(yearNum)}`,
  };
}

export function getCurrentMonthAndYear() {
  const now = new Date();
  return {
    year: now.getFullYear(),
    monthIndex: now.getMonth(),
    monthName: BANGLA_MONTHS[now.getMonth()],
  };
}

export function getAutoFitCellClass(content: string | number | null | undefined, baseClass = "text-center"): string {
  if (!content) return baseClass;
  const str = content.toString();
  if (str.length > 18) {
    return `${baseClass} text-[9px] tracking-tighter leading-tight`;
  }
  if (str.length > 12) {
    return `${baseClass} text-[10px] tracking-tight leading-tight`;
  }
  if (str.length > 8) {
    return `${baseClass} text-xs tracking-tight`;
  }
  return baseClass;
}
