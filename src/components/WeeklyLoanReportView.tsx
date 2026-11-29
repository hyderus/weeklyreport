"use client";

import React, { useState, useEffect } from "react";
import { WeeklyLoanReportRowData } from "@/lib/report-engine";
import { formatReportMoney, toBanglaDigits, toEnglishDigits } from "@/lib/date-utils";
import { Plus, Trash2 } from "lucide-react";

interface WeeklyLoanReportViewProps {
  rows: WeeklyLoanReportRowData[];
  orgName?: string;
  branchName?: string;
  branchAddress?: string;
  reportTitle?: string;
  weekRangeText?: string;
  fieldOfficerName?: string;
  managerName?: string;
  onUpdateRowField?: (rowId: string, field: keyof WeeklyLoanReportRowData, val: any) => void;
  onAddRow?: () => void;
  onDeleteRow?: (rowId: string) => void;
}

// Inline Editable Number Cell Component
const EditableNumberCell: React.FC<{
  value: number;
  onChange?: (val: number) => void;
  className?: string;
  align?: "center" | "right";
  isBold?: boolean;
}> = ({ value, onChange, className = "", align = "right", isBold = false }) => {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(value > 0 ? toBanglaDigits(value) : "");

  useEffect(() => {
    if (!editing) {
      setText(value > 0 ? toBanglaDigits(value) : "");
    }
  }, [value, editing]);

  const handleFocus = () => {
    setText(value > 0 ? toBanglaDigits(value) : "");
    setEditing(true);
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
    if (e.key === "Enter") {
      (e.target as HTMLInputElement).blur();
    }
  };

  const displayBangla = value > 0 ? (align === "center" ? toBanglaDigits(value) : formatReportMoney(value)) : "-";

  return (
    <td className={`border border-black px-0.5 py-1.5 text-${align} ${isBold ? "font-bold" : ""} ${className}`}>
      {onChange ? (
        <>
          <input
            type="text"
            value={editing ? text : (value > 0 ? (align === "center" ? toBanglaDigits(value) : formatReportMoney(value)) : "")}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="-"
            className={`w-full text-${align} bg-transparent border-0 outline-none p-0 text-black placeholder:text-black/30 hover:bg-black/5 focus:bg-white focus:ring-1 focus:ring-black rounded-none print:hidden`}
          />
          <span className="hidden print:inline">{displayBangla}</span>
        </>
      ) : (
        <span>{displayBangla}</span>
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

  const handleFocus = () => {
    setText(toBanglaDigits(value));
    setEditing(true);
  };

  const handleBlur = () => {
    setEditing(false);
    const converted = toBanglaDigits(text);
    if (onChange && converted !== value) {
      onChange(converted);
    }
  };

  const displayVal = toBanglaDigits(value);

  return (
    <td className={`border border-black px-1 py-1.5 font-medium text-left ${className}`} title={displayVal}>
      {onChange ? (
        <>
          <input
            type="text"
            value={editing ? text : displayVal}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={(e) => setText(toBanglaDigits(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            className="w-full text-left bg-transparent border-0 outline-none p-0 text-black hover:bg-black/5 focus:bg-white focus:ring-1 focus:ring-black rounded-none print:hidden truncate"
          />
          <span className="hidden print:inline">{displayVal}</span>
        </>
      ) : (
        <span className="truncate">{displayVal}</span>
      )}
    </td>
  );
};

export const WeeklyLoanReportView: React.FC<WeeklyLoanReportViewProps> = ({
  rows,
  orgName,
  branchName = "পাথরাইল শাখা",
  branchAddress,
  reportTitle = "সাপ্তাহিক ঋণ আদায় ও বিতরণ বিবরণী",
  weekRangeText = "",
  fieldOfficerName = "",
  managerName = "শাখা ব্যবস্থাপক",
  onUpdateRowField,
  onAddRow,
  onDeleteRow,
}) => {
  // Aggregate calculations
  const totalSamityCount = rows.reduce((s, r) => s + (r.samityCount || 1), 0);
  const totalCumulativeBorrowers = rows.reduce((s, r) => s + (r.cumulativeBorrowers || 0), 0);
  const totalActiveBorrowers = rows.reduce((s, r) => s + (r.activeBorrowers || 0), 0);
  const totalThisWeekNewBorrowers = rows.reduce((s, r) => s + (r.thisWeekNewBorrowers || 0), 0);
  const totalThisWeekDefaulters = rows.reduce((s, r) => s + (r.thisWeekDefaulters || 0), 0);

  const totalPastDisbursedPrincipal = rows.reduce((s, r) => s + (r.pastDisbursedPrincipal || 0), 0);
  const totalDisbursedThisWeek = rows.reduce((s, r) => s + (r.disbursedThisWeek || 0), 0);
  const totalServiceChargeAssessed = rows.reduce((s, r) => s + (r.serviceChargeAssessed || 0), 0);

  const totalOpeningPrincipal = rows.reduce((s, r) => s + (r.openingPrincipal || 0), 0);
  const totalOpeningInterest = rows.reduce((s, r) => s + (r.openingInterest || 0), 0);
  const totalOpeningCombined = totalOpeningPrincipal + totalOpeningInterest;

  const totalDuePrincipal = rows.reduce((s, r) => s + (r.duePrincipal || 0), 0);
  const totalDueInterest = rows.reduce((s, r) => s + (r.dueInterest || 0), 0);
  const totalDueCombined = totalDuePrincipal + totalDueInterest;

  const totalRecoveredAdvance = rows.reduce((s, r) => s + (r.recoveredAdvance || 0), 0);
  const totalRecoveredArrear = rows.reduce((s, r) => s + (r.recoveredArrear || 0), 0);
  const totalRecoveredTotal = rows.reduce((s, r) => s + (r.recoveredTotal || 0), 0);

  const totalEndingPrincipal = rows.reduce((s, r) => s + (r.endingPrincipal || 0), 0);
  const totalEndingInterest = rows.reduce((s, r) => s + (r.endingInterest || 0), 0);
  const totalEndingCombined = totalEndingPrincipal + totalEndingInterest;

  const totalEndingOverdueCount = rows.reduce((s, r) => s + (r.endingOverdueCount || 0), 0);
  const totalEndingOverdueAmount = rows.reduce((s, r) => s + (r.endingOverdueAmount || 0), 0);

  const totalClosedThisWeekCount = rows.reduce((s, r) => s + (r.closedThisWeekCount || 0), 0);
  const totalClosedThisWeekAmount = rows.reduce((s, r) => s + (r.closedThisWeekAmount || 0), 0);
  const totalClosedCumulativeCount = rows.reduce((s, r) => s + (r.closedCumulativeCount || 0), 0);
  const totalClosedCumulativeAmount = rows.reduce((s, r) => s + (r.closedCumulativeAmount || 0), 0);

  return (
    <div className="bg-[#FAF7F2] print:bg-white text-black border border-black print:border-none p-3 print:p-0 w-full report-outer-box">
      {/* Header */}
      <div className="text-center mb-2 pb-2">
        {orgName && <h1 className="text-base font-bold text-black uppercase tracking-wide">{orgName}</h1>}
        <div className="text-xs font-semibold text-black mt-0.5">{toBanglaDigits(branchName)}</div>
        {branchAddress && <div className="text-[11px] text-black mt-0.5">{toBanglaDigits(branchAddress)}</div>}
        {weekRangeText && (
          <div className="text-[11px] text-black mt-0.5">
            সময়কাল: <strong>{toBanglaDigits(weekRangeText)}</strong>
          </div>
        )}
        <h2 className="text-sm font-bold text-black mt-1.5">{toBanglaDigits(reportTitle)}</h2>
        {fieldOfficerName && !fieldOfficerName.includes("সকল মাঠ কর্মকর্তা") && (
          <div className="text-[11px] text-black mt-0.5">
            <span>দায়িত্বপ্রাপ্ত: <strong>{toBanglaDigits(fieldOfficerName)}</strong></span>
          </div>
        )}
      </div>

      {/* 22-Column Official Table */}
      <div className="w-full overflow-hidden">
        <table className="table-fixed w-full border-collapse border border-black text-[9.5px] leading-tight text-black bg-[#FAF7F2] print:bg-white">
          <colgroup>
            <col style={{ width: "3.0%" }} />  {/* ক্রমিক */}
            <col style={{ width: "11.0%" }} /> {/* সমিতির নাম */}
            <col style={{ width: "3.0%" }} />  {/* সমিতি */}
            <col style={{ width: "3.5%" }} />  {/* এ পর্যন্ত */}
            <col style={{ width: "3.5%" }} />  {/* বর্তমান */}
            <col style={{ width: "3.0%" }} />  {/* এ সপ্তাহে */}
            <col style={{ width: "3.0%" }} />  {/* খেলাপী */}
            <col style={{ width: "5.5%" }} />  {/* গত সপ্তাহ */}
            <col style={{ width: "5.5%" }} />  {/* এ সপ্তাহে */}
            <col style={{ width: "5.0%" }} />  {/* সার্ভিস চার্জ */}
            <col style={{ width: "6.5%" }} />  {/* প্রারম্ভিক স্থিতি */}
            <col style={{ width: "6.0%" }} />  {/* চলতি পাওনা */}
            <col style={{ width: "4.0%" }} />  {/* অগ্রীম */}
            <col style={{ width: "4.0%" }} />  {/* বকেয়া */}
            <col style={{ width: "6.0%" }} />  {/* মোট আদায় */}
            <col style={{ width: "6.5%" }} />  {/* সপ্তাহ শেষে স্থিতি */}
            <col style={{ width: "3.0%" }} />  {/* বকেয়া ঋণী */}
            <col style={{ width: "4.0%" }} />  {/* বকেয়া টাকা */}
            <col style={{ width: "3.0%" }} />  {/* পূর্ণ চলতি সংখ্যা */}
            <col style={{ width: "4.0%" }} />  {/* পূর্ণ চলতি টাকা */}
            <col style={{ width: "3.0%" }} />  {/* পূর্ণ মোট সংখ্যা */}
            <col style={{ width: "4.5%" }} />  {/* পূর্ণ মোট টাকা */}
          </colgroup>
          <thead>
            {/* Header Row 1: Groups */}
            <tr className="bg-[#FAF7F2] print:bg-white text-black font-bold border-b border-black text-center">
              <th rowSpan={2} className="border border-black px-0.5 py-1.5">ক্রমিক</th>
              <th rowSpan={2} className="border border-black px-1 py-1.5">সমিতির নাম</th>
              <th rowSpan={2} className="border border-black px-0.5 py-1.5">সমিতি</th>
              <th colSpan={4} className="border border-black px-0.5 py-1">ঋণ গ্রহীতার সংখ্যা</th>
              <th colSpan={2} className="border border-black px-0.5 py-1">ঋণ বিতরণ</th>
              <th rowSpan={2} className="border border-black px-0.5 py-1.5">সার্ভিস চার্জ</th>
              <th rowSpan={2} className="border border-black px-0.5 py-1.5">প্রারম্ভিক স্থিতি</th>
              <th rowSpan={2} className="border border-black px-0.5 py-1.5">চলতি পাওনা</th>
              <th colSpan={3} className="border border-black px-0.5 py-1">চলতি আদায়</th>
              <th rowSpan={2} className="border border-black px-0.5 py-1.5">সপ্তাহ শেষে স্থিতি</th>
              <th colSpan={2} className="border border-black px-0.5 py-1">বকেয়া</th>
              <th colSpan={2} className="border border-black px-0.5 py-1">পূর্ণ পরিশোধ (চলতি)</th>
              <th colSpan={2} className="border border-black px-0.5 py-1">পূর্ণ পরিশোধ (এ পর্যন্ত)</th>
            </tr>
            {/* Header Row 2: Sub-columns */}
            <tr className="bg-[#FAF7F2] print:bg-white text-black font-semibold border-b border-black text-center">
              <th className="border border-black px-0.5 py-1">এ পর্যন্ত</th>
              <th className="border border-black px-0.5 py-1">বর্তমান</th>
              <th className="border border-black px-0.5 py-1">এ সপ্তাহে</th>
              <th className="border border-black px-0.5 py-1">খেলাপী</th>
              <th className="border border-black px-0.5 py-1">গত সপ্তাহ</th>
              <th className="border border-black px-0.5 py-1">এ সপ্তাহে</th>
              <th className="border border-black px-0.5 py-1">অগ্রীম</th>
              <th className="border border-black px-0.5 py-1">বকেয়া</th>
              <th className="border border-black px-0.5 py-1">মোট আদায়</th>
              <th className="border border-black px-0.5 py-1">ঋণী</th>
              <th className="border border-black px-0.5 py-1">টাকা</th>
              <th className="border border-black px-0.5 py-1">সংখ্যা</th>
              <th className="border border-black px-0.5 py-1">টাকা</th>
              <th className="border border-black px-0.5 py-1">সংখ্যা</th>
              <th className="border border-black px-0.5 py-1">টাকা</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={22} className="border border-black py-8 text-center text-black">
                  <p className="font-bold text-xs text-black">কোনো ঋণ সমিতির তথ্য নেই (খালি শিট)</p>
                  <p className="text-[10px] text-black mt-0.5">
                    নিচের &apos;+ নতুন সমিতি / সারি যোগ করুন&apos; বাটনে ক্লিক করে হিসাব শুরু করুন।
                  </p>
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => {
                const openCombined = (row.openingPrincipal || 0) + (row.openingInterest || 0);
                const dueCombined = (row.duePrincipal || 0) + (row.dueInterest || 0);
                const endCombined = (row.endingPrincipal || 0) + (row.endingInterest || 0);

                return (
                  <tr key={row.id || idx} className="border-b border-black text-black hover:bg-black/5 group h-7">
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

                    {/* সমিতির নাম */}
                    <EditableTextCell
                      value={row.samityOrOfficerName}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "samityOrOfficerName", v) : undefined}
                      title={row.samityOrOfficerName}
                    />

                    {/* সমিতি সংখ্যা */}
                    <EditableNumberCell
                      value={row.samityCount || 1}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "samityCount", v) : undefined}
                    />

                    {/* ঋণ গ্রহীতার সংখ্যা - এ পর্যন্ত */}
                    <EditableNumberCell
                      value={row.cumulativeBorrowers || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "cumulativeBorrowers", v) : undefined}
                    />

                    {/* ঋণ গ্রহীতার সংখ্যা - বর্তমান */}
                    <EditableNumberCell
                      value={row.activeBorrowers || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "activeBorrowers", v) : undefined}
                    />

                    {/* ঋণ গ্রহীতার সংখ্যা - এ সপ্তাহে */}
                    <EditableNumberCell
                      value={row.thisWeekNewBorrowers || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "thisWeekNewBorrowers", v) : undefined}
                    />

                    {/* ঋণ গ্রহীতার সংখ্যা - খেলাপী */}
                    <EditableNumberCell
                      value={row.thisWeekDefaulters || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "thisWeekDefaulters", v) : undefined}
                    />

                    {/* ঋণ বিতরণ - গত সপ্তাহ */}
                    <EditableNumberCell
                      value={row.pastDisbursedPrincipal || 0}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "pastDisbursedPrincipal", v) : undefined}
                    />

                    {/* ঋণ বিতরণ - এ সপ্তাহে */}
                    <EditableNumberCell
                      value={row.disbursedThisWeek || 0}
                      isBold
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "disbursedThisWeek", v) : undefined}
                    />

                    {/* সার্ভিস চার্জ */}
                    <EditableNumberCell
                      value={row.serviceChargeAssessed || 0}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "serviceChargeAssessed", v) : undefined}
                    />

                    {/* প্রারম্ভিক স্থিতি (Clean Single Number, No Subline) */}
                    <EditableNumberCell
                      value={openCombined}
                      isBold
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "openingPrincipal", v) : undefined}
                    />

                    {/* চলতি পাওনা (Clean Single Number, No Subline) */}
                    <EditableNumberCell
                      value={dueCombined}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "duePrincipal", v) : undefined}
                    />

                    {/* চলতি আদায় - অগ্রীম */}
                    <EditableNumberCell
                      value={row.recoveredAdvance || 0}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "recoveredAdvance", v) : undefined}
                    />

                    {/* চলতি আদায় - বকেয়া */}
                    <EditableNumberCell
                      value={row.recoveredArrear || 0}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "recoveredArrear", v) : undefined}
                    />

                    {/* চলতি আদায় - মোট আদায় */}
                    <EditableNumberCell
                      value={row.recoveredTotal || 0}
                      isBold
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "recoveredTotal", v) : undefined}
                    />

                    {/* সপ্তাহ শেষে স্থিতি (Auto-Calculated Single Number, No Subline) */}
                    <td className="border border-black px-0.5 py-1.5 text-right font-semibold">
                      {formatReportMoney(endCombined)}
                    </td>

                    {/* বকেয়া ঋণী (Auto-Calculated) */}
                    <td className="border border-black px-0.5 py-1.5 text-center">
                      {row.endingOverdueCount > 0 ? toBanglaDigits(row.endingOverdueCount) : "-"}
                    </td>

                    {/* বকেয়া টাকা (Auto-Calculated) */}
                    <td className="border border-black px-0.5 py-1.5 text-right">
                      {row.endingOverdueAmount > 0 ? formatReportMoney(row.endingOverdueAmount) : "-"}
                    </td>

                    {/* পূর্ণ পরিশোধ (চলতি) - সংখ্যা */}
                    <EditableNumberCell
                      value={row.closedThisWeekCount || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "closedThisWeekCount", v) : undefined}
                    />

                    {/* পূর্ণ পরিশোধ (চলতি) - টাকা */}
                    <EditableNumberCell
                      value={row.closedThisWeekAmount || 0}
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "closedThisWeekAmount", v) : undefined}
                    />

                    {/* পূর্ণ পরিশোধ (এ পর্যন্ত) - সংখ্যা */}
                    <EditableNumberCell
                      value={row.closedCumulativeCount || 0}
                      align="center"
                      onChange={onUpdateRowField ? (v) => onUpdateRowField(row.id, "closedCumulativeCount", v) : undefined}
                    />

                    {/* পূর্ণ পরিশোধ (এ পর্যন্ত) - টাকা */}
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
            <tr className="bg-[#FAF7F2] print:bg-white text-black font-bold border-t-2 border-black h-8">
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
              <td className="border border-black px-0.5 py-1.5 text-right">
                {formatReportMoney(totalPastDisbursedPrincipal)}
              </td>
              <td className="border border-black px-0.5 py-1.5 text-right font-bold">
                {formatReportMoney(totalDisbursedThisWeek)}
              </td>
              <td className="border border-black px-0.5 py-1.5 text-right">
                {formatReportMoney(totalServiceChargeAssessed)}
              </td>
              {/* Grand Merged প্রারম্ভিক স্থিতি (Clean Single Number) */}
              <td className="border border-black px-0.5 py-1.5 text-right font-bold">
                {formatReportMoney(totalOpeningCombined)}
              </td>
              {/* Grand Merged চলতি পাওনা (Clean Single Number) */}
              <td className="border border-black px-0.5 py-1.5 text-right font-bold">
                {formatReportMoney(totalDueCombined)}
              </td>
              <td className="border border-black px-0.5 py-1.5 text-right">
                {formatReportMoney(totalRecoveredAdvance)}
              </td>
              <td className="border border-black px-0.5 py-1.5 text-right">
                {formatReportMoney(totalRecoveredArrear)}
              </td>
              <td className="border border-black px-0.5 py-1.5 text-right font-extrabold">
                {formatReportMoney(totalRecoveredTotal)}
              </td>
              {/* Grand Merged সপ্তাহ শেষে স্থিতি (Clean Single Number) */}
              <td className="border border-black px-0.5 py-1.5 text-right font-bold">
                {formatReportMoney(totalEndingCombined)}
              </td>
              <td className="border border-black px-0.5 py-1.5 text-center">
                {toBanglaDigits(totalEndingOverdueCount)}
              </td>
              <td className="border border-black px-0.5 py-1.5 text-right">
                {formatReportMoney(totalEndingOverdueAmount)}
              </td>
              <td className="border border-black px-0.5 py-1.5 text-center">
                {toBanglaDigits(totalClosedThisWeekCount)}
              </td>
              <td className="border border-black px-0.5 py-1.5 text-right">
                {formatReportMoney(totalClosedThisWeekAmount)}
              </td>
              <td className="border border-black px-0.5 py-1.5 text-center">
                {toBanglaDigits(totalClosedCumulativeCount)}
              </td>
              <td className="border border-black px-0.5 py-1.5 text-right">
                {formatReportMoney(totalClosedCumulativeAmount)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Screen Controls: Add Row & Quick Tips */}
      {onAddRow && (
        <div className="no-print mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-black/20 pt-2 text-xs">
          <button
            onClick={onAddRow}
            className="flex items-center gap-1.5 px-3 py-1 bg-black text-white font-bold hover:bg-slate-800 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ নতুন সমিতি / সারি যোগ করুন</span>
          </button>
          <div className="text-[11px] text-black">
            💡 <em>যেকোনো ঘরে ক্লিক করে সংখ্যা লিখুন (স্বয়ংক্রিয় হিসাব সম্পন্ন হবে)</em>
          </div>
        </div>
      )}

      {/* Signature Section */}
      <div className="mt-6 pt-4 grid grid-cols-3 gap-4 text-center text-xs text-black">
        <div>
          <div className="border-t border-black w-36 mx-auto pt-1 font-bold">
            প্রতিবেদন প্রস্তুতকারী
          </div>
        </div>
        <div>
          <div className="border-t border-black w-36 mx-auto pt-1 font-bold">
            হিসাব রক্ষকের স্বাক্ষর
          </div>
        </div>
        <div>
          <div className="border-t border-black w-36 mx-auto pt-1 font-bold">
            শাখা ব্যবস্থাপকের স্বাক্ষর
          </div>
        </div>
      </div>
    </div>
  );
};
