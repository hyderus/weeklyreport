"use client";

import React, { useState, useEffect } from "react";
import { Trash2 } from "lucide-react";
import { WeeklySavingsReportRowData } from "@/lib/report-engine";
import { formatReportMoney, toBanglaDigits, toEnglishDigits, BANGLA_MONTHS } from "@/lib/date-utils";
import { handleGridCellKeyDown } from "@/lib/grid-navigation";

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
  prefix?: string;
  className?: string;
}> = ({ value, onChange, align = "right", isBold = false, prefix = "", className = "" }) => {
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

  const displayBangla = value > 0 
    ? (align === "center" ? toBanglaDigits(value) : `${prefix}${formatReportMoney(value)}`) 
    : "-";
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
            value={editing ? text : (value > 0 ? (align === "center" ? toBanglaDigits(value) : `${prefix}${formatReportMoney(value)}`) : "")}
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

interface WeeklySavingsReportViewProps {
  rows: WeeklySavingsReportRowData[];
  orgName?: string;
  branchName?: string;
  branchAddress?: string;
  reportTitle?: string;
  weekRangeText?: string;
  fieldOfficerName?: string;
  managerName?: string;
  accountantName?: string;
  projectName?: string;
  monthName?: string;
  weekNumberText?: string;
  onUpdateHeaderField?: (field: string, val: string) => void;
  onUpdateRowField?: (rowId: string, field: keyof WeeklySavingsReportRowData, val: any) => void;
  onAddRow?: () => void;
  onDeleteRow?: (rowId: string) => void;
}

export const WeeklySavingsReportView: React.FC<WeeklySavingsReportViewProps> = ({
  rows,
  orgName = "সমাজ শোভা সংস্থা",
  branchName = "পাথরাইল শাখা",
  branchAddress = "পাথরাইল, দেলদুয়ার, টাঙ্গাইল।",
  reportTitle = "সাপ্তাহিক সভার উপস্থিত সঞ্চয় সংক্রান্ত প্রতিবেদন",
  weekRangeText = "",
  fieldOfficerName = "",
  managerName = "ব্যবস্থাপক",
  accountantName = "হিসাব রক্ষক",
  projectName = "জাগরণ (সাধারণ সঞ্চয়)",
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
  const [localDateRange, setLocalDateRange] = useState(weekRangeText || "২২/১১/২০২৬ হতে ২৬/১১/২০২৬");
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

  // Aggregate sums across all 16 columns (dedicated savings data with live Excel formula logic)
  const totalSamity = rows.reduce((s, r) => s + (r.samityCount || 1), 0);
  const totalCumulativeMembers = rows.reduce((s, r) => s + (r.cumulativeMembers || 0), 0);
  const totalNewMembers = rows.reduce((s, r) => s + (r.newMembers || 0), 0);
  const totalLeavingMembers = rows.reduce((s, r) => s + (r.leavingMembers || 0), 0);
  const totalActiveMembers = rows.reduce((s, r) => {
    const calc = r.currentMembers !== undefined && r.currentMembers > 0
      ? r.currentMembers
      : Math.max(0, (r.cumulativeMembers || 0) + (r.newMembers || 0) - (r.leavingMembers || 0));
    return s + calc;
  }, 0);
  const totalAttendees = rows.reduce((s, r) => s + (r.meetingAttendees || 0), 0);
  const totalPartialWithdrawers = rows.reduce((s, r) => s + (r.partialWithdrawers || 0), 0);
  const totalFullWithdrawers = rows.reduce((s, r) => s + (r.fullWithdrawers || 0), 0);
  const totalSavingsDefaulters = rows.reduce((s, r) => s + (r.savingsDefaulters || 0), 0);
  const totalActiveSavers = rows.reduce((s, r) => s + (r.activeSavers || 0), 0);

  const totalOpeningSavings = rows.reduce((s, r) => {
    const dep = r.savingsCollection || 0;
    const ref = r.savingsRefund || 0;
    const end = r.endingSavingsBalance || 0;
    const open = r.openingBalance !== undefined && r.openingBalance > 0 
      ? r.openingBalance 
      : (end > 0 ? Math.max(0, end - dep + ref) : 0);
    return s + open;
  }, 0);
  const totalSavingsDeposit = rows.reduce((s, r) => s + (r.savingsCollection || 0), 0);
  const totalSavingsRefund = rows.reduce((s, r) => s + (r.savingsRefund || 0), 0);
  const totalEndingSavings = rows.reduce((s, r) => {
    const dep = r.savingsCollection || 0;
    const ref = r.savingsRefund || 0;
    const open = r.openingBalance !== undefined && r.openingBalance > 0
      ? r.openingBalance
      : (r.endingSavingsBalance ? Math.max(0, r.endingSavingsBalance - dep + ref) : 0);
    const end = r.endingSavingsBalance !== undefined && r.endingSavingsBalance > 0
      ? r.endingSavingsBalance
      : Math.max(0, open + dep - ref);
    return s + end;
  }, 0);

  return (
    <div className="bg-[#FAF7F2] print:bg-white text-black border border-black print:border-none p-3 print:p-0 w-full report-outer-box">
      {/* 1:1 Matching Header with Original Form */}
      <div className="relative mb-2 pb-1 text-center">
        {/* Top Left: প্রকল্পের নাম (Selectable & Writable) */}
        <div className="absolute left-0 top-0 text-[11px] font-bold text-black flex items-center gap-1 z-10 hidden sm:flex print:flex">
          <span className="whitespace-nowrap">প্রকল্পের নাম :</span>
          <input
            list="savings-project-options"
            value={localProjectName}
            onChange={(e) => {
              setLocalProjectName(e.target.value);
              onUpdateHeaderField?.("projectName", e.target.value);
            }}
            placeholder="প্রকল্প লিখুন বা বাছুন"
            className="bg-transparent border-b border-black/40 focus:border-black outline-none px-1 py-0.5 text-[11px] font-bold text-black w-44 hover:bg-black/5 focus:bg-white print:hidden transition-colors"
          />
          <datalist id="savings-project-options">
            <option value="জাগরণ (সাধারণ সঞ্চয়)" />
            <option value="অগ্রসর (ক্ষুদ্র উদ্যোগ সঞ্চয়)" />
            <option value="বুনিয়াদ (দরিদ্র সঞ্চয়)" />
            <option value="সূফলা (কৃষি সঞ্চয়)" />
            <option value="ঐচ্ছিক সঞ্চয়" />
            <option value="মেয়াদী সঞ্চয়" />
            <option value="সকল সঞ্চয় প্রকল্প" />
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
              list="savings-month-options"
              value={localMonthName}
              onChange={(e) => {
                setLocalMonthName(e.target.value);
                onUpdateHeaderField?.("monthName", e.target.value);
              }}
              placeholder="মাস লিখুন বা বাছুন"
              className="bg-transparent border-b border-black/40 focus:border-black outline-none px-1 py-0 text-[10px] text-right font-medium text-black w-28 hover:bg-black/5 focus:bg-white print:hidden transition-colors"
            />
            <datalist id="savings-month-options">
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
              list="savings-week-options"
              value={localWeekNumber}
              onChange={(e) => {
                setLocalWeekNumber(e.target.value);
                onUpdateHeaderField?.("weekNumber", e.target.value);
              }}
              placeholder="সপ্তাহ লিখুন বা বাছুন"
              className="bg-transparent border-b border-black/40 focus:border-black outline-none px-1 py-0 text-[10px] text-right font-medium text-black w-24 hover:bg-black/5 focus:bg-white print:hidden transition-colors"
            />
            <datalist id="savings-week-options">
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

      {/* 16-Column Official Table Matching 1:1 with Original Form */}
      <div className="w-full overflow-x-auto print:overflow-visible">
        <table className="table-fixed w-full min-w-[1000px] print:min-w-0 border-collapse border border-black text-[8.5px] leading-tight text-black bg-[#FAF7F2] print:bg-white">
          <colgroup>
            <col style={{ width: "3.0%" }} />   {/* ১. নং */}
            <col style={{ width: "13.0%" }} />  {/* ২. সমিতির/কর্মীর নাম ও নম্বর */}
            <col style={{ width: "3.5%" }} />   {/* ৩. সমিতি সংখ্যা */}
            <col style={{ width: "5.0%" }} />   {/* ৪. এ পর্যন্ত সদস্য */}
            <col style={{ width: "5.0%" }} />   {/* ৫. যোগদানকারী (নতুন) */}
            <col style={{ width: "4.5%" }} />   {/* ৬. দল ত্যাগকারী */}
            <col style={{ width: "5.0%" }} />   {/* ৭. বর্তমান সদস্য */}
            <col style={{ width: "6.0%" }} />   {/* ৮. সাপ্তাহিক সভায় উপস্থিত */}
            <col style={{ width: "6.0%" }} />   {/* ৯. আংশিক উত্তোলনকারী */}
            <col style={{ width: "5.5%" }} />   {/* ১০. উত্তোলন কারী */}
            <col style={{ width: "5.0%" }} />   {/* ১১. সঞ্চয় খেলাপী */}
            <col style={{ width: "6.0%" }} />   {/* ১২. এ সপ্তাহে সঞ্চয়কারী */}
            <col style={{ width: "9.5%" }} />   {/* ১৩. প্রারম্ভিক স্থিতি */}
            <col style={{ width: "9.5%" }} />   {/* ১৪. এ সপ্তাহে জমা */}
            <col style={{ width: "9.0%" }} />   {/* ১৫. উত্তোলন */}
            <col style={{ width: "9.5%" }} />   {/* ১৬. সপ্তাহ শেষে স্থিতি */}
          </colgroup>
          <thead>
            <tr className="bg-[#FAF7F2] print:bg-white text-black font-bold border-b border-black text-center h-8">
              <th className="border border-black px-1 py-1">নং</th>
              <th className="border border-black px-1.5 py-1 text-left">সমিতির/কর্মীর নাম ও নম্বর</th>
              <th className="border border-black px-1 py-1">সমিতি সংখ্যা</th>
              <th className="border border-black px-1 py-1">এ পর্যন্ত সদস্য</th>
              <th className="border border-black px-1 py-1">যোগদানকারী (নতুন)</th>
              <th className="border border-black px-1 py-1">দল ত্যাগকারী</th>
              <th className="border border-black px-1 py-1">বর্তমান সদস্য</th>
              <th className="border border-black px-1 py-1">সাপ্তাহিক সভায় উপস্থিত</th>
              <th className="border border-black px-1 py-1">আংশিক উত্তোলনকারী</th>
              <th className="border border-black px-1 py-1">উত্তোলন কারী</th>
              <th className="border border-black px-1 py-1">সঞ্চয় খেলাপী</th>
              <th className="border border-black px-1 py-1">এ সপ্তাহে সঞ্চয়কারী</th>
              <th className="border border-black px-1 py-1">প্রারম্ভিক স্থিতি</th>
              <th className="border border-black px-1 py-1">এ সপ্তাহে জমা</th>
              <th className="border border-black px-1 py-1">উত্তোলন</th>
              <th className="border border-black px-1 py-1">সপ্তাহ শেষে স্থিতি</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={16} className="border border-black py-8 text-center text-black">
                  <p className="font-bold text-xs text-black">কোনো সঞ্চয় সমিতির তথ্য নেই (খালি শিট)</p>
                  {onAddRow && (
                    <button
                      onClick={onAddRow}
                      className="mt-2 no-print inline-flex items-center gap-1.5 px-3 py-1.5 bg-black text-white hover:bg-neutral-800 rounded text-xs font-semibold transition-all"
                    >
                      <span>+ সঞ্চয় সমিতি যোগ করুন</span>
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => {
                const deposit = row.savingsCollection || 0;
                const refund = row.savingsRefund || 0;
                const opening = row.openingBalance !== undefined && row.openingBalance > 0
                  ? row.openingBalance
                  : (row.endingSavingsBalance ? Math.max(0, row.endingSavingsBalance - deposit + refund) : 0);
                const ending = row.endingSavingsBalance !== undefined && row.endingSavingsBalance > 0
                  ? row.endingSavingsBalance
                  : Math.max(0, opening + deposit - refund);

                const cum = row.cumulativeMembers || 0;
                const nMember = row.newMembers || 0;
                const lMember = row.leavingMembers || 0;
                const currentMemberCalc = row.currentMembers !== undefined && row.currentMembers > 0
                  ? row.currentMembers
                  : Math.max(0, cum + nMember - lMember);

                return (
                  <tr key={row.id || idx} className="border-b border-black text-black hover:bg-black/5 h-7">
                    {/* ১. নং */}
                    <td className="border border-black px-1 py-1.5 text-center font-medium relative group">
                      <span>{toBanglaDigits(idx + 1)}</span>
                      {onDeleteRow && (
                        <button
                          onClick={() => onDeleteRow(row.id)}
                          title="এই সঞ্চয় সারি মুছে ফেলুন"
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

                    {/* ৪. এ পর্যন্ত সদস্য */}
                    <EditableNumberCell
                      value={row.cumulativeMembers || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "cumulativeMembers", v) : undefined}
                    />

                    {/* ৫. যোগদানকারী (নতুন) */}
                    <EditableNumberCell
                      value={row.newMembers || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "newMembers", v) : undefined}
                    />

                    {/* ৬. দল ত্যাগকারী */}
                    <EditableNumberCell
                      value={row.leavingMembers || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "leavingMembers", v) : undefined}
                    />

                    {/* ৭. বর্তমান সদস্য (FORMULA: এ পর্যন্ত + নতুন - ত্যাগকারী) */}
                    <EditableNumberCell
                      value={currentMemberCalc}
                      align="center"
                      isBold
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "currentMembers", v) : undefined}
                    />

                    {/* ৮. সাপ্তাহিক সভায় উপস্থিত */}
                    <EditableNumberCell
                      value={row.meetingAttendees || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "meetingAttendees", v) : undefined}
                    />

                    {/* ৯. আংশিক উত্তোলনকারী */}
                    <EditableNumberCell
                      value={row.partialWithdrawers || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "partialWithdrawers", v) : undefined}
                    />

                    {/* ১০. উত্তোলন কারী */}
                    <EditableNumberCell
                      value={row.fullWithdrawers || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "fullWithdrawers", v) : undefined}
                    />

                    {/* ১১. সঞ্চয় খেলাপী */}
                    <EditableNumberCell
                      value={row.savingsDefaulters || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "savingsDefaulters", v) : undefined}
                    />

                    {/* ১২. এ সপ্তাহে সঞ্চয়কারী */}
                    <EditableNumberCell
                      value={row.activeSavers || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "activeSavers", v) : undefined}
                    />

                    {/* ১৩. প্রারম্ভিক স্থিতি */}
                    <EditableNumberCell
                      value={opening}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "openingBalance", v) : undefined}
                    />

                    {/* ১৪. এ সপ্তাহে জমা */}
                    <EditableNumberCell
                      value={deposit}
                      isBold
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "savingsCollection", v) : undefined}
                    />

                    {/* ১৫. উত্তোলন */}
                    <EditableNumberCell
                      value={refund}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "savingsRefund", v) : undefined}
                    />

                    {/* ১৬. সপ্তাহ শেষে স্থিতি */}
                    <EditableNumberCell
                      value={ending}
                      isBold
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "endingSavingsBalance", v) : undefined}
                    />
                  </tr>
                );
              })
            )}
          </tbody>
          {rows.length > 0 && (
            <tfoot>
              <tr className="bg-[#FAF7F2] print:bg-white text-black font-bold border-t-2 border-black text-[9px] h-8">
                <td colSpan={2} className="border border-black px-2 py-1.5 text-center font-bold">
                  সর্বমোট
                </td>
                <td className="border border-black px-1 py-1.5 text-center">
                  {toBanglaDigits(totalSamity)}
                </td>
                <td className="border border-black px-1 py-1.5 text-center">
                  {totalCumulativeMembers > 0 ? toBanglaDigits(totalCumulativeMembers) : "-"}
                </td>
                <td className="border border-black px-1 py-1.5 text-center">
                  {totalNewMembers > 0 ? toBanglaDigits(totalNewMembers) : "-"}
                </td>
                <td className="border border-black px-1 py-1.5 text-center">
                  {totalLeavingMembers > 0 ? toBanglaDigits(totalLeavingMembers) : "-"}
                </td>
                <td className="border border-black px-1 py-1.5 text-center font-bold">
                  {totalActiveMembers > 0 ? toBanglaDigits(totalActiveMembers) : "-"}
                </td>
                <td className="border border-black px-1 py-1.5 text-center">
                  {totalAttendees > 0 ? toBanglaDigits(totalAttendees) : "-"}
                </td>
                <td className="border border-black px-1 py-1.5 text-center">
                  {totalPartialWithdrawers > 0 ? toBanglaDigits(totalPartialWithdrawers) : "-"}
                </td>
                <td className="border border-black px-1 py-1.5 text-center">
                  {totalFullWithdrawers > 0 ? toBanglaDigits(totalFullWithdrawers) : "-"}
                </td>
                <td className="border border-black px-1 py-1.5 text-center">
                  {totalSavingsDefaulters > 0 ? toBanglaDigits(totalSavingsDefaulters) : "-"}
                </td>
                <td className="border border-black px-1 py-1.5 text-center">
                  {totalActiveSavers > 0 ? toBanglaDigits(totalActiveSavers) : "-"}
                </td>
                <td className="border border-black px-1 py-1 text-right font-medium overflow-hidden">
                  {renderFitMoney(totalOpeningSavings)}
                </td>
                <td className="border border-black px-1 py-1 text-right font-bold overflow-hidden">
                  {renderFitMoney(totalSavingsDeposit, true)}
                </td>
                <td className="border border-black px-1 py-1 text-right overflow-hidden">
                  {renderFitMoney(totalSavingsRefund)}
                </td>
                <td className="border border-black px-1 py-1 text-right font-bold overflow-hidden">
                  {renderFitMoney(totalEndingSavings, true)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {/* Row Adder Button */}
      {onAddRow && (
        <div className="no-print mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-black/20 pt-2 text-xs">
          <button
            onClick={onAddRow}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-black text-white hover:bg-neutral-800 rounded font-medium transition-all"
          >
            <span>+ নতুন সঞ্চয় সমিতি / সারি যোগ করুন</span>
          </button>
        </div>
      )}

      {/* 1:1 Signatures Matching Original Image */}
      <div className="mt-8 pt-4 flex justify-between items-center text-xs text-black px-6">
        <div className="border-t border-black pt-1 w-44 text-center font-bold">
          প্রতিবেদন প্রস্তুতকারী
        </div>
        <div className="border-t border-black pt-1 w-44 text-center font-bold">
          {toBanglaDigits(accountantName)}
        </div>
        <div className="border-t border-black pt-1 w-44 text-center font-bold">
          {toBanglaDigits(managerName)}
        </div>
      </div>
    </div>
  );
};
