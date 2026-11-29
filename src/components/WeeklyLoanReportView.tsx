"use client";

import React, { useState, useEffect } from "react";
import { WeeklyLoanReportRowData } from "@/lib/report-engine";
import { formatReportMoney, toBanglaDigits, toEnglishDigits, BANGLA_MONTHS } from "@/lib/date-utils";
import { handleGridCellKeyDown } from "@/lib/grid-navigation";
import { Trash2 } from "lucide-react";

// Dynamic font-size & spacing helper for monetary values to prevent any cell clipping
export const renderFitMoney = (amount: number, isBold: boolean = false, className: string = "") => {
  if (!amount || amount === 0) return <span className="text-[8.5px]">-</span>;
  const str = formatReportMoney(amount);
  const len = str.length;
  const fontFitClass = len >= 12
    ? "text-[6.5px] tracking-tighter"
    : len >= 10
    ? "text-[7.5px] tracking-tighter"
    : len >= 8
    ? "text-[8px] tracking-tight"
    : "text-[8.5px]";
  return (
    <span className={`whitespace-nowrap inline-block max-w-full ${isBold ? "font-bold" : ""} ${fontFitClass} ${className}`}>
      {str}
    </span>
  );
};

// Inline Editable Number Cell Component
const EditableNumberCell: React.FC<{
  value: number;
  onChange?: (val: number) => void;
  align?: "left" | "center" | "right";
  isBold?: boolean;
  className?: string;
}> = ({ value, onChange, align = "right", isBold = false, className = "" }) => {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(value > 0 ? toBanglaDigits(value) : "");

  useEffect(() => {
    if (!editing) {
      setText(value > 0 ? toBanglaDigits(value) : "");
    }
  }, [value, editing]);

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setText(value > 0 ? toBanglaDigits(value) : "");
    setEditing(true);
    e.target.select();
  };

  const handleBlur = () => {
    setEditing(false);
    if (!onChange) return;
    const clean = toEnglishDigits(text).replace(/[^0-9]/g, "");
    const num = clean ? parseInt(clean, 10) : 0;
    if (num !== value) {
      onChange(num);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setText(toBanglaDigits(e.target.value));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setText(value > 0 ? toBanglaDigits(value) : "");
      setEditing(false);
      e.currentTarget.blur();
      return;
    }
    handleGridCellKeyDown(e, false);
  };

  const displayBangla = value > 0 ? (align === "center" ? toBanglaDigits(value) : formatReportMoney(value)) : "-";
  const displayLen = displayBangla.length;
  const fontFitClass = displayLen >= 12
    ? "text-[6.5px] tracking-tighter"
    : displayLen >= 10
    ? "text-[7.5px] tracking-tighter"
    : displayLen >= 8
    ? "text-[8px] tracking-tight"
    : "text-[8.5px]";

  return (
    <td className={`border border-black px-0.5 py-1 text-${align} ${isBold ? "font-bold" : ""} ${className} overflow-hidden`}>
      {onChange ? (
        <div className={`w-full flex items-center ${align === "center" ? "justify-center" : align === "left" ? "justify-start" : "justify-end"} overflow-hidden`}>
          <input
            type="text"
            value={editing ? text : (value > 0 ? (align === "center" ? toBanglaDigits(value) : formatReportMoney(value)) : "")}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="-"
            className={`w-full text-${align} bg-transparent border-0 outline-none p-0 pr-0.5 text-black placeholder:text-black/30 hover:bg-black/5 focus:bg-white focus:ring-1 focus:ring-black rounded-none print:hidden ${fontFitClass}`}
          />
          <span className={`hidden print:inline whitespace-nowrap ${fontFitClass}`}>{displayBangla}</span>
        </div>
      ) : (
        <span className={`whitespace-nowrap inline-block max-w-full ${fontFitClass}`}>{displayBangla}</span>
      )}
    </td>
  );
};

// Inline Editable Text Cell Component
const EditableTextCell: React.FC<{
  value: string;
  onChange?: (val: string) => void;
  className?: string;
  title?: string;
}> = ({ value, onChange, className = "", title = "" }) => {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(toBanglaDigits(value));

  useEffect(() => {
    if (!editing) {
      setText(toBanglaDigits(value));
    }
  }, [value, editing]);

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setText(toBanglaDigits(value));
    setEditing(true);
    e.target.select();
  };

  const handleBlur = () => {
    setEditing(false);
    const converted = toBanglaDigits(text);
    if (onChange && converted !== value) {
      onChange(converted);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setText(toBanglaDigits(value));
      setEditing(false);
      e.currentTarget.blur();
      return;
    }
    handleGridCellKeyDown(e, true);
  };

  const displayVal = toBanglaDigits(value);
  const len = displayVal.length;
  const fontFitClass = len >= 20
    ? "text-[7.5px] tracking-tighter"
    : len >= 14
    ? "text-[8px] tracking-tight"
    : "text-[8.5px]";

  return (
    <td className={`border border-black px-1 py-1 font-medium text-left ${className} overflow-hidden`} title={displayVal}>
      {onChange ? (
        <div className="w-full overflow-hidden flex items-center">
          <input
            type="text"
            value={editing ? text : displayVal}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={(e) => setText(toBanglaDigits(e.target.value))}
            onKeyDown={handleKeyDown}
            className={`w-full text-left bg-transparent border-0 outline-none p-0 text-black hover:bg-black/5 focus:bg-white focus:ring-1 focus:ring-black rounded-none print:hidden truncate ${fontFitClass}`}
          />
          <span className={`hidden print:inline truncate ${fontFitClass}`}>{displayVal}</span>
        </div>
      ) : (
        <span className={`truncate block ${fontFitClass}`}>{displayVal}</span>
      )}
    </td>
  );
};

interface WeeklyLoanReportViewProps {
  rows: WeeklyLoanReportRowData[];
  orgName?: string;
  branchName?: string;
  branchAddress?: string;
  reportTitle?: string;
  weekRangeText?: string;
  fieldOfficerName?: string;
  managerName?: string;
  projectName?: string;
  monthName?: string;
  weekNumberText?: string;
  onUpdateHeaderField?: (field: string, val: string) => void;
  onUpdateRowField?: (rowId: string, field: keyof WeeklyLoanReportRowData, val: any) => void;
  onAddRow?: () => void;
  onDeleteRow?: (rowId: string) => void;
}

export const WeeklyLoanReportView: React.FC<WeeklyLoanReportViewProps> = ({
  rows,
  orgName = "সমাজ শোভা সংস্থা",
  branchName = "পাথরাইল শাখা",
  branchAddress = "পাথরাইল, দেলদুয়ার, টাঙ্গাইল।",
  reportTitle = "সাপ্তাহিক ঋণ প্রতিবেদন",
  weekRangeText = "",
  fieldOfficerName = "",
  managerName = "ব্যবস্থাপক",
  projectName = "ঋণ হিসাব",
  monthName = "নভেম্বর",
  weekNumberText = "৪র্থ সপ্তাহ",
  onUpdateHeaderField,
  onUpdateRowField,
  onAddRow,
  onDeleteRow,
}) => {
  // Local header edit states
  const [localProjectName, setLocalProjectName] = useState(projectName);
  const [localMonthName, setLocalMonthName] = useState(monthName);
  const [localDateRange, setLocalDateRange] = useState(weekRangeText || "২২/১১/২০২৬ হতে ২৮/১১/২০২৬");
  const [localWeekNumber, setLocalWeekNumber] = useState(weekNumberText);

  useEffect(() => {
    if (projectName) setLocalProjectName(projectName);
  }, [projectName]);

  useEffect(() => {
    if (monthName) setLocalMonthName(monthName);
  }, [monthName]);

  useEffect(() => {
    if (weekRangeText) setLocalDateRange(toBanglaDigits(weekRangeText));
  }, [weekRangeText]);

  useEffect(() => {
    if (weekNumberText) setLocalWeekNumber(weekNumberText);
  }, [weekNumberText]);
  // Aggregate calculations for all 27 columns
  const totalSamityCount = rows.reduce((s, r) => s + (r.samityCount || 1), 0);
  const totalCumulativeBorrowers = rows.reduce((s, r) => s + (r.cumulativeBorrowers || 0), 0);
  const totalActiveBorrowers = rows.reduce((s, r) => s + (r.activeBorrowers || 0), 0);
  const totalThisWeekNewBorrowers = rows.reduce((s, r) => s + (r.thisWeekNewBorrowers || 0), 0);
  const totalThisWeekDefaulters = rows.reduce((s, r) => s + (r.thisWeekDefaulters || 0), 0);

  const totalPastDisbursed = rows.reduce((s, r) => s + (r.pastDisbursedPrincipal || 0), 0);
  const totalStartOverdueCount = rows.reduce((s, r) => s + (r.startOverdueCount || 0), 0);
  const totalStartOverdueAmount = rows.reduce((s, r) => s + (r.startOverdueAmount || 0), 0);

  const totalOpeningPrincipal = rows.reduce((s, r) => s + (r.openingPrincipal || 0), 0);
  const totalOpeningInterest = rows.reduce((s, r) => s + (r.openingInterest || 0), 0);

  const totalDuePrincipal = rows.reduce((s, r) => s + (r.duePrincipal || 0), 0);
  const totalDueInterest = rows.reduce((s, r) => s + (r.dueInterest || 0), 0);

  const totalRecoveredAdvance = rows.reduce((s, r) => s + (r.recoveredAdvance || 0), 0);
  const totalRecoveredArrear = rows.reduce((s, r) => s + (r.recoveredArrear || 0), 0);
  const totalRecoveredTotal = rows.reduce((s, r) => s + (r.recoveredTotal || 0), 0);

  const totalDisbursedThisWeek = rows.reduce((s, r) => s + (r.disbursedThisWeek || 0), 0);
  const totalServiceCharge = rows.reduce((s, r) => s + (r.serviceChargeAssessed || 0), 0);

  // সপ্তাহ শেষে স্থিতি = (প্রারম্ভিক স্থিতি - এ সপ্তাহে পাওনা) + এ সপ্তাহে বিতরণ + সার্ভিস চার্জ ধার্য্য
  const calcRowEndingPrincipal = (r: WeeklyLoanReportRowData) => {
    const open = (r.openingPrincipal || 0) + (r.openingInterest || 0);
    const due = (r.duePrincipal || 0) + (r.dueInterest || 0);
    const dis = r.disbursedThisWeek || 0;
    const sc = r.serviceChargeAssessed || 0;
    return Math.max(0, (open - due) + dis + sc);
  };

  const totalEndingPrincipal = rows.reduce((s, r) => {
    const end = r.endingPrincipal !== undefined && r.endingPrincipal > 0 
      ? r.endingPrincipal 
      : calcRowEndingPrincipal(r);
    return s + end;
  }, 0);
  const totalEndingInterest = rows.reduce((s, r) => s + (r.endingInterest || 0), 0);

  const totalEndingOverdueCount = rows.reduce((s, r) => s + (r.endingOverdueCount || 0), 0);
  const totalEndingOverdueAmount = rows.reduce((s, r) => s + (r.endingOverdueAmount || 0), 0);

  const totalClosedThisWeekCount = rows.reduce((s, r) => s + (r.closedThisWeekCount || 0), 0);
  const totalClosedThisWeekAmount = rows.reduce((s, r) => s + (r.closedThisWeekAmount || 0), 0);
  const totalClosedCumulativeCount = rows.reduce((s, r) => s + (r.closedCumulativeCount || 0), 0);
  const totalClosedCumulativeAmount = rows.reduce((s, r) => s + (r.closedCumulativeAmount || 0), 0);

  return (
    <div className="bg-[#FAF7F2] print:bg-white text-black border border-black print:border-none p-3 print:p-0 w-full report-outer-box">
      {/* 1:1 Matching Header with Original Form */}
      <div className="relative mb-2 pb-1 text-center">
        {/* Top Left: প্রকল্পের নাম (Selectable & Writable) */}
        <div className="absolute left-0 top-0 text-[11px] font-bold text-black flex items-center gap-1 z-10 hidden sm:flex print:flex">
          <span className="whitespace-nowrap">প্রকল্পের নাম :</span>
          <input
            list="loan-project-options"
            value={localProjectName}
            onChange={(e) => {
              setLocalProjectName(e.target.value);
              onUpdateHeaderField?.("projectName", e.target.value);
            }}
            placeholder="ঋণ হিসাব"
            className="bg-transparent border-b border-black/40 focus:border-black outline-none px-1 py-0.5 text-[11px] font-bold text-black w-44 hover:bg-black/5 focus:bg-white print:hidden transition-colors"
          />
          <datalist id="loan-project-options">
            <option value="ঋণ হিসাব" />
            <option value="জাগরণ (সাধারণ ঋণ)" />
            <option value="অগ্রসর (ক্ষুদ্র উদ্যোগ ঋণ)" />
            <option value="বুনিয়াদ (দরিদ্র ঋণ)" />
            <option value="সূফলা (কৃষি ঋণ)" />
            <option value="আবাসন ঋণ" />
            <option value="সহায়ক ঋণ" />
            <option value="সকল ঋণ প্রকল্প" />
          </datalist>
          <span className="hidden print:inline font-bold text-[11px] ml-1">
            {localProjectName || "...................................."}
          </span>
        </div>

        {/* Top Right: মাসের নাম, তারিখ, সাপ্তাহিক নং (Selectable & Writable) */}
        <div className="absolute right-0 top-0 text-[10px] text-right text-black leading-tight z-10 hidden sm:block print:block">
          {/* মাসের নাম */}
          <div className="flex items-center justify-end gap-1 mb-0.5">
            <span className="whitespace-nowrap font-semibold">মাসের নাম :</span>
            <input
              list="loan-month-options"
              value={localMonthName}
              onChange={(e) => {
                setLocalMonthName(e.target.value);
                onUpdateHeaderField?.("monthName", e.target.value);
              }}
              placeholder="মাস লিখুন বা বাছুন"
              className="bg-transparent border-b border-black/40 focus:border-black outline-none px-1 py-0 text-[10px] text-right font-medium text-black w-28 hover:bg-black/5 focus:bg-white print:hidden transition-colors"
            />
            <datalist id="loan-month-options">
              {BANGLA_MONTHS.map((m) => (
                <option key={m} value={m} />
              ))}
              <option value="কার্তিক" />
              <option value="অগ্রহায়ণ" />
              <option value="পৌষ" />
              <option value="মাঘ" />
              <option value="ফাল্গুন" />
              <option value="চৈত্র" />
              <option value="বৈশাখ" />
              <option value="জ্যৈষ্ঠ" />
              <option value="আষাঢ়" />
              <option value="শ্রাবণ" />
              <option value="ভাদ্র" />
              <option value="আশ্বিন" />
            </datalist>
            <span className="hidden print:inline font-medium ml-1">
              {localMonthName || "...................."}
            </span>
          </div>

          {/* তারিখ */}
          <div className="flex items-center justify-end gap-1 mb-0.5">
            <span className="whitespace-nowrap font-semibold">তারিখ :</span>
            <input
              type="text"
              value={localDateRange}
              onChange={(e) => {
                const bVal = toBanglaDigits(e.target.value);
                setLocalDateRange(bVal);
                onUpdateHeaderField?.("dateRange", bVal);
              }}
              placeholder="তারিখ লিখুন"
              className="bg-transparent border-b border-black/40 focus:border-black outline-none px-1 py-0 text-[10px] text-right font-medium text-black w-36 hover:bg-black/5 focus:bg-white print:hidden transition-colors"
            />
            <span className="hidden print:inline font-medium ml-1">
              {toBanglaDigits(localDateRange) || "............ হইতে ............"}
            </span>
          </div>

          {/* সাপ্তাহিক নং */}
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap font-semibold">সাপ্তাহিক নং :</span>
            <input
              list="loan-week-options"
              value={localWeekNumber}
              onChange={(e) => {
                setLocalWeekNumber(e.target.value);
                onUpdateHeaderField?.("weekNumber", e.target.value);
              }}
              placeholder="সপ্তাহ লিখুন বা বাছুন"
              className="bg-transparent border-b border-black/40 focus:border-black outline-none px-1 py-0 text-[10px] text-right font-medium text-black w-24 hover:bg-black/5 focus:bg-white print:hidden transition-colors"
            />
            <datalist id="loan-week-options">
              <option value="১ম সপ্তাহ" />
              <option value="২য় সপ্তাহ" />
              <option value="৩য় সপ্তাহ" />
              <option value="৪র্থ সপ্তাহ" />
              <option value="৫ম সপ্তাহ" />
            </datalist>
            <span className="hidden print:inline font-medium ml-1">
              {localWeekNumber || "...................."}
            </span>
          </div>
        </div>

        {/* Center: সংস্থা, শাখা ও ঠিকানা */}
        <h1 className="text-base font-bold text-black uppercase tracking-wide">{orgName}</h1>
        <div className="text-xs font-semibold text-black mt-0.5">{toBanglaDigits(branchAddress)}</div>
        <div className="text-xs font-semibold text-black mt-0.5">{toBanglaDigits(branchName)}</div>
        <h2 className="text-sm font-bold text-black mt-1 uppercase tracking-wide">{toBanglaDigits(reportTitle)}</h2>
      </div>

      {/* 24-Column Official Table Matching 1:1 with Merged Principle/Interest */}
      <div className="w-full overflow-x-auto print:overflow-visible">
        <table className="table-fixed w-full min-w-[1100px] print:min-w-0 border-collapse border border-black text-[8.5px] leading-tight text-black bg-[#FAF7F2] print:bg-white">
          <colgroup>
            <col style={{ width: "2.2%" }} />  {/* ১. ক্রমিক নং */}
            <col style={{ width: "9.5%" }} />  {/* ২. সমিতির/কর্মীর নাম ও নম্বর */}
            <col style={{ width: "2.2%" }} />  {/* ৩. সমিতি সংখ্যা */}
            <col style={{ width: "3.0%" }} />  {/* ৪. এ পর্যন্ত ঋণ গ্রহীতা */}
            <col style={{ width: "3.0%" }} />  {/* ৫. বর্তমান ঋণী সংখ্যা */}
            <col style={{ width: "2.6%" }} />  {/* ৬. এ সপ্তাহে - ঋণ গ্রহীতা */}
            <col style={{ width: "2.6%" }} />  {/* ৭. এ সপ্তাহে - মোট খেলাপী সংখ্যা */}
            <col style={{ width: "5.5%" }} />  {/* ৮. গত সপ্তাহ পর্যন্ত বিতরণ */}
            <col style={{ width: "2.6%" }} />  {/* ৯. সপ্তাহের শুরুতে বকেয়া - ঋণী সংখ্যা */}
            <col style={{ width: "5.4%" }} />  {/* ১০. সপ্তাহের শুরুতে বকেয়া - টাকার পরিমাণ */}
            <col style={{ width: "6.2%" }} />  {/* ১১. প্রারম্ভিক স্থিতি */}
            <col style={{ width: "5.5%" }} />  {/* ১২. এ সপ্তাহে পাওনা */}
            <col style={{ width: "3.2%" }} />  {/* ১৩. এ সপ্তাহে আদায় - অগ্রীম */}
            <col style={{ width: "4.5%" }} />  {/* ১৪. এ সপ্তাহে আদায় - বকেয়া আদায় */}
            <col style={{ width: "5.6%" }} />  {/* ১৫. এ সপ্তাহে আদায় - মোট আদায় */}
            <col style={{ width: "5.5%" }} />  {/* ১৬. এ সপ্তাহে বিতরণ */}
            <col style={{ width: "4.0%" }} />  {/* ১৭. সার্ভিস চার্জ ধার্য্য */}
            <col style={{ width: "6.2%" }} />  {/* ১৮. সপ্তাহ শেষে স্থিতি */}
            <col style={{ width: "2.6%" }} />  {/* ১৯. সপ্তাহ শেষে বকেয়া - মোট ঋণী */}
            <col style={{ width: "5.4%" }} />  {/* ২০. সপ্তাহ শেষে বকেয়া - টাকার পরিমাণ */}
            <col style={{ width: "2.2%" }} />  {/* ২১. পূর্ণ পরিশোধ - এ সপ্তাহে মোট */}
            <col style={{ width: "5.5%" }} />  {/* ২২. পূর্ণ পরিশোধ - এ সপ্তাহে টাকা */}
            <col style={{ width: "2.2%" }} />  {/* ২৩. পূর্ণ পরিশোধ - এ পর্যন্ত মোট */}
            <col style={{ width: "5.5%" }} />  {/* ২৪. পূর্ণ পরিশোধ - এ পর্যন্ত টাকা */}
          </colgroup>
          <thead>
            {/* Header Row 1 */}
            <tr className="bg-[#FAF7F2] print:bg-white text-black font-bold border-b border-black text-center">
              <th rowSpan={3} className="border border-black px-0.5 py-1">ক্রমিক নং</th>
              <th rowSpan={3} className="border border-black px-1 py-1">সমিতির/কর্মীর নাম ও নম্বর</th>
              <th rowSpan={3} className="border border-black px-0.5 py-1">সমিতি সংখ্যা</th>
              <th rowSpan={3} className="border border-black px-0.5 py-1">এ পর্যন্ত ঋণ গ্রহীতা</th>
              <th rowSpan={3} className="border border-black px-0.5 py-1">বর্তমান ঋণী সংখ্যা</th>
              <th colSpan={2} className="border border-black px-0.5 py-0.5">এ সপ্তাহে</th>
              <th rowSpan={3} className="border border-black px-0.5 py-1">গত সপ্তাহ পর্যন্ত বিতরণ</th>
              <th colSpan={2} className="border border-black px-0.5 py-0.5">সপ্তাহের শুরুতে বকেয়া</th>
              <th rowSpan={3} className="border border-black px-0.5 py-1">প্রারম্ভিক স্থিতি</th>
              <th rowSpan={3} className="border border-black px-0.5 py-1">এ সপ্তাহে পাওনা</th>
              <th colSpan={3} className="border border-black px-0.5 py-0.5">এ সপ্তাহে আদায়</th>
              <th rowSpan={3} className="border border-black px-0.5 py-1">এ সপ্তাহে বিতরণ</th>
              <th rowSpan={3} className="border border-black px-0.5 py-1">সার্ভিস চার্জ ধার্য্য</th>
              <th rowSpan={3} className="border border-black px-0.5 py-1">সপ্তাহ শেষে স্থিতি</th>
              <th colSpan={2} className="border border-black px-0.5 py-0.5">সপ্তাহ শেষে বকেয়া</th>
              <th colSpan={4} className="border border-black px-0.5 py-0.5">পূর্ণ পরিশোধ</th>
            </tr>
            {/* Header Row 2 */}
            <tr className="bg-[#FAF7F2] print:bg-white text-black font-semibold border-b border-black text-center">
              <th rowSpan={2} className="border border-black px-0.5 py-0.5">ঋণ গ্রহীতা</th>
              <th rowSpan={2} className="border border-black px-0.5 py-0.5">মোট খেলাপী সংখ্যা</th>
              
              <th rowSpan={2} className="border border-black px-0.5 py-0.5">ঋণী সংখ্যা</th>
              <th rowSpan={2} className="border border-black px-0.5 py-0.5">টাকার পরিমাণ</th>

              <th rowSpan={2} className="border border-black px-0.5 py-0.5">অগ্রীম</th>
              <th rowSpan={2} className="border border-black px-0.5 py-0.5">বকেয়া আদায়</th>
              <th rowSpan={2} className="border border-black px-0.5 py-0.5">মোট আদায়</th>

              <th rowSpan={2} className="border border-black px-0.5 py-0.5">মোট ঋণী</th>
              <th rowSpan={2} className="border border-black px-0.5 py-0.5">টাকার পরিমাণ</th>

              <th colSpan={2} className="border border-black px-0.5 py-0.5">এ সপ্তাহে</th>
              <th colSpan={2} className="border border-black px-0.5 py-0.5">এ পর্যন্ত</th>
            </tr>
            {/* Header Row 3 (Only for পূর্ণ পরিশোধ sub-columns) */}
            <tr className="bg-[#FAF7F2] print:bg-white text-black font-semibold border-b border-black text-center">
              <th className="border border-black px-0.5 py-0.5">মোট</th>
              <th className="border border-black px-0.5 py-0.5">টাকা</th>
              <th className="border border-black px-0.5 py-0.5">মোট</th>
              <th className="border border-black px-0.5 py-0.5">টাকা</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={24} className="border border-black py-8 text-center text-black">
                  <p className="font-bold text-xs text-black">কোনো ঋণ সমিতির তথ্য নেই (খালি শিট)</p>
                  <p className="text-[10px] text-black mt-0.5">
                    নিচের &apos;+ নতুন সমিতি / সারি যোগ করুন&apos; বাটনে ক্লিক করে হিসাব শুরু করুন।
                  </p>
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => {
                return (
                  <tr key={row.id || idx} className="border-b border-black text-black hover:bg-black/5 group h-7">
                    {/* ১. ক্রমিক নং */}
                    <td className="border border-black px-0.5 py-1.5 text-center font-medium relative">
                      {toBanglaDigits(idx + 1)}
                      {onDeleteRow && (
                        <button
                          onClick={() => onDeleteRow(row.id)}
                          title="এই সারি মুছে ফেলুন"
                          className="no-print hidden group-hover:inline-block absolute right-0.5 top-0.5 text-red-600 hover:text-red-800 p-0.5"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </td>

                    {/* ২. সমিতির/কর্মীর নাম ও নম্বর */}
                    <EditableTextCell
                      value={row.samityOrOfficerName}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "samityOrOfficerName", v) : undefined}
                      title={row.samityOrOfficerName}
                    />

                    {/* ৩. সমিতি সংখ্যা */}
                    <EditableNumberCell
                      value={row.samityCount || 1}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "samityCount", v) : undefined}
                    />

                    {/* ৪. এ পর্যন্ত ঋণ গ্রহীতা */}
                    <EditableNumberCell
                      value={row.cumulativeBorrowers || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "cumulativeBorrowers", v) : undefined}
                    />

                    {/* ৫. বর্তমান ঋণী সংখ্যা */}
                    <EditableNumberCell
                      value={row.activeBorrowers || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "activeBorrowers", v) : undefined}
                    />

                    {/* ৬. এ সপ্তাহে - ঋণ গ্রহীতা */}
                    <EditableNumberCell
                      value={row.thisWeekNewBorrowers || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "thisWeekNewBorrowers", v) : undefined}
                    />

                    {/* ৭. এ সপ্তাহে - মোট খেলাপী সংখ্যা */}
                    <EditableNumberCell
                      value={row.thisWeekDefaulters || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "thisWeekDefaulters", v) : undefined}
                    />

                    {/* ৮. গত সপ্তাহ পর্যন্ত বিতরণ */}
                    <EditableNumberCell
                      value={row.pastDisbursedPrincipal || 0}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "pastDisbursedPrincipal", v) : undefined}
                    />

                    {/* ৯. সপ্তাহের শুরুতে বকেয়া - ঋণী সংখ্যা */}
                    <EditableNumberCell
                      value={row.startOverdueCount || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "startOverdueCount", v) : undefined}
                    />

                    {/* ১০. সপ্তাহের শুরুতে বকেয়া - টাকার পরিমাণ */}
                    <EditableNumberCell
                      value={row.startOverdueAmount || 0}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "startOverdueAmount", v) : undefined}
                    />

                    {/* ১১. প্রারম্ভিক স্থিতি */}
                    <EditableNumberCell
                      value={row.openingPrincipal || 0}
                      isBold
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "openingPrincipal", v) : undefined}
                    />

                    {/* ১২. এ সপ্তাহে পাওনা */}
                    <EditableNumberCell
                      value={row.duePrincipal || 0}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "duePrincipal", v) : undefined}
                    />

                    {/* ১৫. এ সপ্তাহে আদায় - অগ্রীম */}
                    <EditableNumberCell
                      value={row.recoveredAdvance || 0}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "recoveredAdvance", v) : undefined}
                    />

                    {/* ১৬. এ সপ্তাহে আদায় - বকেয়া আদায় */}
                    <EditableNumberCell
                      value={row.recoveredArrear || 0}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "recoveredArrear", v) : undefined}
                    />

                    {/* ১৭. এ সপ্তাহে আদায় - মোট আদায় */}
                    <EditableNumberCell
                      value={row.recoveredTotal || 0}
                      isBold
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "recoveredTotal", v) : undefined}
                    />

                    {/* ১৮. এ সপ্তাহে বিতরণ */}
                    <EditableNumberCell
                      value={row.disbursedThisWeek || 0}
                      isBold
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "disbursedThisWeek", v) : undefined}
                    />

                    {/* ১৯. সার্ভিস চার্জ ধার্য্য */}
                    <EditableNumberCell
                      value={row.serviceChargeAssessed || 0}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "serviceChargeAssessed", v) : undefined}
                    />

                    {/* ১৮. সপ্তাহ শেষে স্থিতি - ফর্মুলা: (প্রারম্ভিক স্থিতি - এ সপ্তাহে পাওনা) + এ সপ্তাহে বিতরণ + সার্ভিস চার্জ ধার্য্য */}
                    <EditableNumberCell
                      value={row.endingPrincipal !== undefined && row.endingPrincipal > 0 ? row.endingPrincipal : calcRowEndingPrincipal(row)}
                      isBold
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "endingPrincipal", v) : undefined}
                    />

                    {/* ২২. সপ্তাহ শেষে বকেয়া - মোট ঋণী */}
                    <td className="border border-black px-0.5 py-1.5 text-center">
                      {row.endingOverdueCount > 0 ? toBanglaDigits(row.endingOverdueCount) : "-"}
                    </td>

                    {/* ২৩. সপ্তাহ শেষে বকেয়া - টাকার পরিমাণ */}
                    <td className="border border-black px-0.5 py-1 text-right font-medium overflow-hidden">
                      {renderFitMoney(row.endingOverdueAmount)}
                    </td>

                    {/* ২৪. পূর্ণ পরিশোধ - এ সপ্তাহে মোট */}
                    <EditableNumberCell
                      value={row.closedThisWeekCount || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "closedThisWeekCount", v) : undefined}
                    />

                    {/* ২৫. পূর্ণ পরিশোধ - এ সপ্তাহে টাকা */}
                    <EditableNumberCell
                      value={row.closedThisWeekAmount || 0}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "closedThisWeekAmount", v) : undefined}
                    />

                    {/* ২৬. পূর্ণ পরিশোধ - এ পর্যন্ত মোট */}
                    <EditableNumberCell
                      value={row.closedCumulativeCount || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "closedCumulativeCount", v) : undefined}
                    />

                    {/* ২৭. পূর্ণ পরিশোধ - এ পর্যন্ত টাকা */}
                    <EditableNumberCell
                      value={row.closedCumulativeAmount || 0}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "closedCumulativeAmount", v) : undefined}
                    />
                  </tr>
                );
              })
            )}
          </tbody>
          <tfoot>
            <tr className="bg-[#FAF7F2] print:bg-white text-black font-bold border-t-2 border-black h-8 text-[8.5px]">
              <td colSpan={2} className="border border-black px-1 py-1.5 text-center font-bold">
                সর্বমোট
              </td>
              <td className="border border-black px-0.5 py-1.5 text-center">
                {toBanglaDigits(totalSamityCount)}
              </td>
              <td className="border border-black px-0.5 py-1.5 text-center">
                {toBanglaDigits(totalCumulativeBorrowers)}
              </td>
              <td className="border border-black px-0.5 py-1.5 text-center font-bold">
                {toBanglaDigits(totalActiveBorrowers)}
              </td>
              <td className="border border-black px-0.5 py-1.5 text-center">
                {toBanglaDigits(totalThisWeekNewBorrowers)}
              </td>
              <td className="border border-black px-0.5 py-1.5 text-center">
                {toBanglaDigits(totalThisWeekDefaulters)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right overflow-hidden">
                {renderFitMoney(totalPastDisbursed)}
              </td>
              <td className="border border-black px-0.5 py-1 text-center">
                {totalStartOverdueCount > 0 ? toBanglaDigits(totalStartOverdueCount) : "-"}
              </td>
              <td className="border border-black px-0.5 py-1 text-right overflow-hidden">
                {renderFitMoney(totalStartOverdueAmount)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right font-bold overflow-hidden">
                {renderFitMoney(totalOpeningPrincipal, true)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right font-bold overflow-hidden">
                {renderFitMoney(totalDuePrincipal, true)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right overflow-hidden">
                {renderFitMoney(totalRecoveredAdvance)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right overflow-hidden">
                {renderFitMoney(totalRecoveredArrear)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right font-extrabold overflow-hidden">
                {renderFitMoney(totalRecoveredTotal, true)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right font-bold overflow-hidden">
                {renderFitMoney(totalDisbursedThisWeek, true)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right overflow-hidden">
                {renderFitMoney(totalServiceCharge)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right font-bold overflow-hidden">
                {renderFitMoney(totalEndingPrincipal, true)}
              </td>
              <td className="border border-black px-0.5 py-1 text-center">
                {totalEndingOverdueCount > 0 ? toBanglaDigits(totalEndingOverdueCount) : "-"}
              </td>
              <td className="border border-black px-0.5 py-1 text-right overflow-hidden">
                {renderFitMoney(totalEndingOverdueAmount)}
              </td>
              <td className="border border-black px-0.5 py-1 text-center">
                {totalClosedThisWeekCount > 0 ? toBanglaDigits(totalClosedThisWeekCount) : "-"}
              </td>
              <td className="border border-black px-0.5 py-1 text-right overflow-hidden">
                {renderFitMoney(totalClosedThisWeekAmount)}
              </td>
              <td className="border border-black px-0.5 py-1 text-center">
                {totalClosedCumulativeCount > 0 ? toBanglaDigits(totalClosedCumulativeCount) : "-"}
              </td>
              <td className="border border-black px-0.5 py-1 text-right overflow-hidden">
                {renderFitMoney(totalClosedCumulativeAmount)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Row Adder Button */}
      {onAddRow && (
        <div className="no-print mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-black/20 pt-2 text-xs">
          <button
            onClick={onAddRow}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-black text-white hover:bg-neutral-800 rounded font-medium transition-all"
          >
            <span>+ নতুন সমিতি / সারি যোগ করুন</span>
          </button>
        </div>
      )}

      {/* 1:1 Signatures Matching Original Image */}
      <div className="mt-8 pt-4 flex justify-between items-center text-xs text-black px-4">
        <div className="border-t border-black pt-1 w-44 text-center font-bold">
          প্রতিবেদন প্রস্তুতকারী
        </div>
        <div className="border-t border-black pt-1 w-44 text-center font-bold">
          {toBanglaDigits(managerName)}
        </div>
      </div>
    </div>
  );
};
