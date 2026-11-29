// Date utilities and Bangla formatting for Weekly Reports

export const BANGLA_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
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

export function normalizeBanglaText(str: string): string {
  if (!str) return "";
  return str
    .replace(/\u09af\u09bc/g, "\u09df") // য + ় -> য় (Canonical Precomposed Ya)
    .replace(/\u09a1\u09bc/g, "\u09dc") // ড + ় -> ড়
    .replace(/\u09a2\u09bc/g, "\u09dd"); // ঢ + ় -> ঢ়
}

export function toBanglaDigits(input: string | number | null | undefined): string {
  if (input === null || input === undefined) return "";
  const str = input.toString();
  return normalizeBanglaText(str.replace(/[0-9]/g, (digit) => BANGLA_DIGITS[digit] || digit));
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

export interface WeekOption {
  weekNum: number;
  label: string;
  startDate: Date;
  endDate: Date;
  startDay: number;
  endDay: number;
  dateRangeBangla: string;
}

export function getMonthWeeks(yearNum: number, monthIdx: number): WeekOption[] {
  // In Bangladesh NGO/MFI operations, reporting weeks run from Sunday to Thursday (রবিবার হতে বৃহস্পতিবার).
  // Friday and Saturday are weekly holidays.
  const daysInMonth = new Date(yearNum, monthIdx + 1, 0).getDate();
  const sundays: number[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    if (new Date(yearNum, monthIdx, d).getDay() === 0) {
      sundays.push(d);
    }
  }

  const weekStartDays = sundays.length > 0 ? sundays : [1, 8, 15, 22];

  return weekStartDays.map((sunDay, idx) => {
    const weekNum = idx + 1;
    const startDate = new Date(yearNum, monthIdx, sunDay);
    // Sunday + 4 days = Thursday
    const endDate = new Date(yearNum, monthIdx, sunDay + 4, 23, 59, 59, 999);

    const sDay = startDate.getDate();
    const sMonth = startDate.getMonth() + 1;
    const sYear = startDate.getFullYear();

    const eDay = endDate.getDate();
    const eMonth = endDate.getMonth() + 1;
    const eYear = endDate.getFullYear();

    const sDayStr = sDay.toString().padStart(2, "0");
    const sMonthStr = sMonth.toString().padStart(2, "0");
    const sYearStr = sYear.toString();

    const eDayStr = eDay.toString().padStart(2, "0");
    const eMonthStr = eMonth.toString().padStart(2, "0");
    const eYearStr = eYear.toString();

    const dateRangeBangla = `${toBanglaDigits(sDayStr)}/${toBanglaDigits(sMonthStr)}/${toBanglaDigits(sYearStr)} হতে ${toBanglaDigits(eDayStr)}/${toBanglaDigits(eMonthStr)}/${toBanglaDigits(eYearStr)}`;

    const weekPrefix =
      weekNum === 1
        ? "১ম সপ্তাহ"
        : weekNum === 2
        ? "২য় সপ্তাহ"
        : weekNum === 3
        ? "৩য় সপ্তাহ"
        : weekNum === 4
        ? "৪র্থ সপ্তাহ"
        : `${toBanglaDigits(weekNum)}ম সপ্তাহ`;

    const label = `${weekPrefix} (${toBanglaDigits(sDayStr)} - ${toBanglaDigits(eDayStr)})`;

    return {
      weekNum,
      label,
      startDate,
      endDate,
      startDay: sDay,
      endDay: eDay,
      dateRangeBangla,
    };
  });
}

export function getAutomaticWeekRange(yearNum: number, monthIdx: number, weekNum: number) {
  const weeks = getMonthWeeks(yearNum, monthIdx);
  if (weeks[weekNum - 1]) {
    const w = weeks[weekNum - 1];
    return {
      startDate: w.startDate,
      endDate: w.endDate,
      startDay: w.startDay,
      endDay: w.endDay,
      daysInMonth: new Date(yearNum, monthIdx + 1, 0).getDate(),
      dateRangeBangla: w.dateRangeBangla,
    };
  }

  const daysInMonth = new Date(yearNum, monthIdx + 1, 0).getDate();
  const sunDay = Math.min((weekNum - 1) * 7 + 1, daysInMonth);
  const startDate = new Date(yearNum, monthIdx, sunDay);
  const endDate = new Date(yearNum, monthIdx, sunDay + 4, 23, 59, 59, 999);

  const sDayStr = startDate.getDate().toString().padStart(2, "0");
  const sMonthStr = (startDate.getMonth() + 1).toString().padStart(2, "0");
  const sYearStr = startDate.getFullYear().toString();

  const eDayStr = endDate.getDate().toString().padStart(2, "0");
  const eMonthStr = (endDate.getMonth() + 1).toString().padStart(2, "0");
  const eYearStr = endDate.getFullYear().toString();

  return {
    startDate,
    endDate,
    startDay: startDate.getDate(),
    endDay: endDate.getDate(),
    daysInMonth,
    dateRangeBangla: `${toBanglaDigits(sDayStr)}/${toBanglaDigits(sMonthStr)}/${toBanglaDigits(sYearStr)} হতে ${toBanglaDigits(eDayStr)}/${toBanglaDigits(eMonthStr)}/${toBanglaDigits(eYearStr)}`,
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
