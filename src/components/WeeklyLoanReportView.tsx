"use client";

import React from "react";
import { WeeklyLoanReportRowData } from "@/lib/report-engine";
import { formatReportMoney, toBanglaDigits } from "@/lib/date-utils";

interface WeeklyLoanReportViewProps {
  rows: WeeklyLoanReportRowData[];
  orgName?: string;
  branchName?: string;
  branchAddress?: string;
  reportTitle?: string;
  weekRangeText?: string;
  fieldOfficerName?: string;
  managerName?: string;
}

export const WeeklyLoanReportView: React.FC<WeeklyLoanReportViewProps> = ({
  rows,
  orgName,
  branchName = "প্রধান শাখা",
  branchAddress,
  reportTitle = "সাপ্তাহিক ঋণ আদায় ও বিতরণ বিবরণী",
  weekRangeText = "",
  fieldOfficerName = "",
  managerName = "শাখা ব্যবস্থাপক",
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
        <div className="text-xs font-semibold text-black mt-0.5">{branchName}</div>
        {branchAddress && <div className="text-[11px] text-black mt-0.5">{branchAddress}</div>}
        {weekRangeText && (
          <div className="text-[11px] text-black mt-0.5">
            সময়কাল: <strong>{weekRangeText}</strong>
          </div>
        )}
        <h2 className="text-sm font-bold text-black mt-1.5">{reportTitle}</h2>
        {fieldOfficerName && !fieldOfficerName.includes("সকল মাঠ কর্মকর্তা") && (
          <div className="text-[11px] text-black mt-0.5">
            <span>দায়িত্বপ্রাপ্ত: <strong>{fieldOfficerName}</strong></span>
          </div>
        )}
      </div>

      {/* 22-Column Official Table (Numbering removed from labels, Principal & Interest merged with sub-breakdown) */}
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
            <col style={{ width: "6.5%" }} />  {/* প্রারম্ভিক স্থিতি (আসল ও সুদ) - MERGED */}
            <col style={{ width: "6.0%" }} />  {/* চলতি পাওনা (আসল ও সুদ) - MERGED */}
            <col style={{ width: "4.0%" }} />  {/* অগ্রীম */}
            <col style={{ width: "4.0%" }} />  {/* বকেয়া */}
            <col style={{ width: "6.0%" }} />  {/* মোট আদায় */}
            <col style={{ width: "6.5%" }} />  {/* সপ্তাহ শেষে স্থিতি (আসল ও সুদ) - MERGED */}
            <col style={{ width: "3.0%" }} />  {/* বকেয়া ঋণী */}
            <col style={{ width: "4.0%" }} />  {/* বকেয়া টাকা */}
            <col style={{ width: "3.0%" }} />  {/* পূর্ণ চলতি সংখ্যা */}
            <col style={{ width: "4.0%" }} />  {/* পূর্ণ চলতি টাকা */}
            <col style={{ width: "3.0%" }} />  {/* পূর্ণ মোট সংখ্যা */}
            <col style={{ width: "4.5%" }} />  {/* পূর্ণ মোট টাকা */}
          </colgroup>
          <thead>
            {/* Header Row 1: Groups (No numbering in descriptions) */}
            <tr className="bg-[#FAF7F2] print:bg-white text-black font-bold border-b border-black text-center">
              <th rowSpan={2} className="border border-black px-0.5 py-1">ক্রমিক</th>
              <th rowSpan={2} className="border border-black px-1 py-1">সমিতির নাম</th>
              <th rowSpan={2} className="border border-black px-0.5 py-1">সমিতি</th>
              <th colSpan={4} className="border border-black px-0.5 py-0.5">ঋণ গ্রহীতার সংখ্যা</th>
              <th colSpan={2} className="border border-black px-0.5 py-0.5">ঋণ বিতরণ</th>
              <th rowSpan={2} className="border border-black px-0.5 py-1">সার্ভিস চার্জ</th>
              <th rowSpan={2} className="border border-black px-0.5 py-1">প্রারম্ভিক স্থিতি</th>
              <th rowSpan={2} className="border border-black px-0.5 py-1">চলতি পাওনা</th>
              <th colSpan={3} className="border border-black px-0.5 py-0.5">চলতি আদায়</th>
              <th rowSpan={2} className="border border-black px-0.5 py-1">সপ্তাহ শেষে স্থিতি</th>
              <th colSpan={2} className="border border-black px-0.5 py-0.5">বকেয়া</th>
              <th colSpan={2} className="border border-black px-0.5 py-0.5">পূর্ণ পরিশোধ (চলতি)</th>
              <th colSpan={2} className="border border-black px-0.5 py-0.5">পূর্ণ পরিশোধ (এ পর্যন্ত)</th>
            </tr>
            {/* Header Row 2: Sub-columns (Numbering removed completely) */}
            <tr className="bg-[#FAF7F2] print:bg-white text-black font-semibold border-b border-black text-center">
              <th className="border border-black px-0.5 py-0.5">এ পর্যন্ত</th>
              <th className="border border-black px-0.5 py-0.5">বর্তমান</th>
              <th className="border border-black px-0.5 py-0.5">এ সপ্তাহে</th>
              <th className="border border-black px-0.5 py-0.5">খেলাপী</th>
              <th className="border border-black px-0.5 py-0.5">গত সপ্তাহ</th>
              <th className="border border-black px-0.5 py-0.5">এ সপ্তাহে</th>
              <th className="border border-black px-0.5 py-0.5">অগ্রীম</th>
              <th className="border border-black px-0.5 py-0.5">বকেয়া</th>
              <th className="border border-black px-0.5 py-0.5">মোট আদায়</th>
              <th className="border border-black px-0.5 py-0.5">ঋণী</th>
              <th className="border border-black px-0.5 py-0.5">টাকা</th>
              <th className="border border-black px-0.5 py-0.5">সংখ্যা</th>
              <th className="border border-black px-0.5 py-0.5">টাকা</th>
              <th className="border border-black px-0.5 py-0.5">সংখ্যা</th>
              <th className="border border-black px-0.5 py-0.5">টাকা</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={22} className="border border-black py-8 text-center text-black">
                  <p className="font-bold text-xs text-black">কোনো ঋণ সমিতির তথ্য নেই (খালি শিট)</p>
                  <p className="text-[10px] text-black mt-0.5">
                    উপরের &apos;+ কর্মকর্তা যোগ&apos; বাটন থেকে কর্মকর্তা ও সমিতি যোগ করুন।
                  </p>
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => {
                const openCombined = (row.openingPrincipal || 0) + (row.openingInterest || 0);
                const dueCombined = (row.duePrincipal || 0) + (row.dueInterest || 0);
                const endCombined = (row.endingPrincipal || 0) + (row.endingInterest || 0);

                return (
                  <tr key={row.id || idx} className="border-b border-black text-black hover:bg-slate-50">
                    <td className="border border-black px-0.5 py-0.5 text-center font-medium">
                      {toBanglaDigits(idx + 1)}
                    </td>
                    <td className="border border-black px-1 py-0.5 font-medium truncate text-left" title={row.samityOrOfficerName}>
                      {row.samityOrOfficerName}
                    </td>
                    <td className="border border-black px-0.5 py-0.5 text-center">
                      {toBanglaDigits(row.samityCount || 1)}
                    </td>
                    <td className="border border-black px-0.5 py-0.5 text-center">
                      {toBanglaDigits(row.cumulativeBorrowers)}
                    </td>
                    <td className="border border-black px-0.5 py-0.5 text-center font-semibold">
                      {toBanglaDigits(row.activeBorrowers)}
                    </td>
                    <td className="border border-black px-0.5 py-0.5 text-center">
                      {row.thisWeekNewBorrowers > 0 ? toBanglaDigits(row.thisWeekNewBorrowers) : "-"}
                    </td>
                    <td className="border border-black px-0.5 py-0.5 text-center">
                      {row.thisWeekDefaulters > 0 ? toBanglaDigits(row.thisWeekDefaulters) : "-"}
                    </td>
                    <td className="border border-black px-0.5 py-0.5 text-right">
                      {formatReportMoney(row.pastDisbursedPrincipal)}
                    </td>
                    <td className="border border-black px-0.5 py-0.5 text-right font-semibold">
                      {row.disbursedThisWeek > 0 ? formatReportMoney(row.disbursedThisWeek) : "-"}
                    </td>
                    <td className="border border-black px-0.5 py-0.5 text-right">
                      {row.serviceChargeAssessed > 0 ? formatReportMoney(row.serviceChargeAssessed) : "-"}
                    </td>
                    {/* Merged প্রারম্ভিক স্থিতি (আসল ও সুদ) */}
                    <td className="border border-black px-0.5 py-0.5 text-right">
                      <div className="font-semibold">{formatReportMoney(openCombined)}</div>
                      <div className="text-[8px] font-normal text-black leading-none">
                        {formatReportMoney(row.openingPrincipal)}/{formatReportMoney(row.openingInterest)}
                      </div>
                    </td>
                    {/* Merged চলতি পাওনা (আসল ও সুদ) */}
                    <td className="border border-black px-0.5 py-0.5 text-right font-medium">
                      <div className="font-semibold">{formatReportMoney(dueCombined)}</div>
                      <div className="text-[8px] font-normal text-black leading-none">
                        {formatReportMoney(row.duePrincipal)}/{formatReportMoney(row.dueInterest)}
                      </div>
                    </td>
                    <td className="border border-black px-0.5 py-0.5 text-right">
                      {row.recoveredAdvance > 0 ? formatReportMoney(row.recoveredAdvance) : "-"}
                    </td>
                    <td className="border border-black px-0.5 py-0.5 text-right">
                      {row.recoveredArrear > 0 ? formatReportMoney(row.recoveredArrear) : "-"}
                    </td>
                    <td className="border border-black px-0.5 py-0.5 text-right font-bold">
                      {formatReportMoney(row.recoveredTotal)}
                    </td>
                    {/* Merged সপ্তাহ শেষে স্থিতি (আসল ও সুদ) */}
                    <td className="border border-black px-0.5 py-0.5 text-right">
                      <div className="font-semibold">{formatReportMoney(endCombined)}</div>
                      <div className="text-[8px] font-normal text-black leading-none">
                        {formatReportMoney(row.endingPrincipal)}/{formatReportMoney(row.endingInterest)}
                      </div>
                    </td>
                    <td className="border border-black px-0.5 py-0.5 text-center">
                      {row.endingOverdueCount > 0 ? toBanglaDigits(row.endingOverdueCount) : "-"}
                    </td>
                    <td className="border border-black px-0.5 py-0.5 text-right">
                      {row.endingOverdueAmount > 0 ? formatReportMoney(row.endingOverdueAmount) : "-"}
                    </td>
                    <td className="border border-black px-0.5 py-0.5 text-center">
                      {row.closedThisWeekCount > 0 ? toBanglaDigits(row.closedThisWeekCount) : "-"}
                    </td>
                    <td className="border border-black px-0.5 py-0.5 text-right">
                      {row.closedThisWeekAmount > 0 ? formatReportMoney(row.closedThisWeekAmount) : "-"}
                    </td>
                    <td className="border border-black px-0.5 py-0.5 text-center">
                      {toBanglaDigits(row.closedCumulativeCount)}
                    </td>
                    <td className="border border-black px-0.5 py-0.5 text-right font-medium">
                      {formatReportMoney(row.closedCumulativeAmount)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
          <tfoot>
            <tr className="bg-[#FAF7F2] print:bg-white text-black font-bold border-t-2 border-black">
              <td colSpan={2} className="border border-black px-1 py-1 text-center font-bold">
                সর্বমোট
              </td>
              <td className="border border-black px-0.5 py-1 text-center">
                {toBanglaDigits(totalSamityCount)}
              </td>
              <td className="border border-black px-0.5 py-1 text-center">
                {toBanglaDigits(totalCumulativeBorrowers)}
              </td>
              <td className="border border-black px-0.5 py-1 text-center font-bold">
                {toBanglaDigits(totalActiveBorrowers)}
              </td>
              <td className="border border-black px-0.5 py-1 text-center">
                {toBanglaDigits(totalThisWeekNewBorrowers)}
              </td>
              <td className="border border-black px-0.5 py-1 text-center">
                {toBanglaDigits(totalThisWeekDefaulters)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right">
                {formatReportMoney(totalPastDisbursedPrincipal)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right font-bold">
                {formatReportMoney(totalDisbursedThisWeek)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right">
                {formatReportMoney(totalServiceChargeAssessed)}
              </td>
              {/* Grand Merged প্রারম্ভিক স্থিতি */}
              <td className="border border-black px-0.5 py-1 text-right">
                <div className="font-bold">{formatReportMoney(totalOpeningCombined)}</div>
                <div className="text-[8px] font-normal text-black leading-none">
                  {formatReportMoney(totalOpeningPrincipal)}/{formatReportMoney(totalOpeningInterest)}
                </div>
              </td>
              {/* Grand Merged চলতি পাওনা */}
              <td className="border border-black px-0.5 py-1 text-right">
                <div className="font-bold">{formatReportMoney(totalDueCombined)}</div>
                <div className="text-[8px] font-normal text-black leading-none">
                  {formatReportMoney(totalDuePrincipal)}/{formatReportMoney(totalDueInterest)}
                </div>
              </td>
              <td className="border border-black px-0.5 py-1 text-right">
                {formatReportMoney(totalRecoveredAdvance)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right">
                {formatReportMoney(totalRecoveredArrear)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right font-extrabold">
                {formatReportMoney(totalRecoveredTotal)}
              </td>
              {/* Grand Merged সপ্তাহ শেষে স্থিতি */}
              <td className="border border-black px-0.5 py-1 text-right">
                <div className="font-bold">{formatReportMoney(totalEndingCombined)}</div>
                <div className="text-[8px] font-normal text-black leading-none">
                  {formatReportMoney(totalEndingPrincipal)}/{formatReportMoney(totalEndingInterest)}
                </div>
              </td>
              <td className="border border-black px-0.5 py-1 text-center">
                {toBanglaDigits(totalEndingOverdueCount)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right">
                {formatReportMoney(totalEndingOverdueAmount)}
              </td>
              <td className="border border-black px-0.5 py-1 text-center">
                {toBanglaDigits(totalClosedThisWeekCount)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right">
                {formatReportMoney(totalClosedThisWeekAmount)}
              </td>
              <td className="border border-black px-0.5 py-1 text-center">
                {toBanglaDigits(totalClosedCumulativeCount)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right">
                {formatReportMoney(totalClosedCumulativeAmount)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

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
