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
  fieldOfficerName = "সকল মাঠ কর্মকর্তা",
  managerName = "শাখা ব্যবস্থাপক",
}) => {
  // Aggregate row calculations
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

  const totalDuePrincipal = rows.reduce((s, r) => s + (r.duePrincipal || 0), 0);
  const totalDueInterest = rows.reduce((s, r) => s + (r.dueInterest || 0), 0);

  const totalRecoveredAdvance = rows.reduce((s, r) => s + (r.recoveredAdvance || 0), 0);
  const totalRecoveredArrear = rows.reduce((s, r) => s + (r.recoveredArrear || 0), 0);
  const totalRecoveredTotal = rows.reduce((s, r) => s + (r.recoveredTotal || 0), 0);

  const totalEndingPrincipal = rows.reduce((s, r) => s + (r.endingPrincipal || 0), 0);
  const totalEndingInterest = rows.reduce((s, r) => s + (r.endingInterest || 0), 0);

  const totalEndingOverdueCount = rows.reduce((s, r) => s + (r.endingOverdueCount || 0), 0);
  const totalEndingOverdueAmount = rows.reduce((s, r) => s + (r.endingOverdueAmount || 0), 0);

  const totalClosedThisWeekCount = rows.reduce((s, r) => s + (r.closedThisWeekCount || 0), 0);
  const totalClosedThisWeekAmount = rows.reduce((s, r) => s + (r.closedThisWeekAmount || 0), 0);
  const totalClosedCumulativeCount = rows.reduce((s, r) => s + (r.closedCumulativeCount || 0), 0);
  const totalClosedCumulativeAmount = rows.reduce((s, r) => s + (r.closedCumulativeAmount || 0), 0);

  return (
    <div className="bg-white text-black border border-black p-3 w-full">
      {/* Header */}
      <div className="text-center mb-2 border-b border-black pb-2">
        {orgName && <h1 className="text-base font-bold text-black uppercase tracking-wide">{orgName}</h1>}
        <h2 className="text-sm font-bold text-black">{reportTitle}</h2>
        <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-black mt-1">
          <span>শাখা: <strong>{branchName}</strong></span>
          {branchAddress && <span>ঠিকানা: <strong>{branchAddress}</strong></span>}
          {weekRangeText && <span>সময়কাল: <strong>{weekRangeText}</strong></span>}
          <span>দায়িত্বপ্রাপ্ত: <strong>{fieldOfficerName}</strong></span>
        </div>
      </div>

      {/* 25-Column Clean Official Table without Doubling and with Table-Fixed Layout (No Sideways Scroll) */}
      <div className="w-full overflow-hidden">
        <table className="table-fixed w-full border-collapse border border-black text-[9.5px] leading-tight text-black bg-white">
          <colgroup>
            <col style={{ width: "2.5%" }} />  {/* ১ ক্রমিক */}
            <col style={{ width: "9.5%" }} />  {/* ২ সমিতি */}
            <col style={{ width: "2.5%" }} />  {/* ৩ সং */}
            <col style={{ width: "3.5%" }} />  {/* ৪ এ পর্যন্ত */}
            <col style={{ width: "3.5%" }} />  {/* ৫ বর্তমান */}
            <col style={{ width: "3.0%" }} />  {/* ৬ এ সপ্তাহে */}
            <col style={{ width: "3.0%" }} />  {/* ৭ খেলাপী */}
            <col style={{ width: "5.0%" }} />  {/* ৮ গত সপ্তাহ */}
            <col style={{ width: "5.0%" }} />  {/* ৯ এ সপ্তাহে */}
            <col style={{ width: "4.5%" }} />  {/* ১০ সা: চার্জ */}
            <col style={{ width: "5.0%" }} />  {/* ১১ প্রারম্ভিক আসল */}
            <col style={{ width: "4.2%" }} />  {/* ১২ প্রারম্ভিক সুদ */}
            <col style={{ width: "4.2%" }} />  {/* ১৩ চলতি আসল */}
            <col style={{ width: "3.8%" }} />  {/* ১৪ চলতি সুদ */}
            <col style={{ width: "3.5%" }} />  {/* ১৫ অগ্রীম */}
            <col style={{ width: "3.5%" }} />  {/* ১৬ বকেয়া */}
            <col style={{ width: "5.0%" }} />  {/* ১৭ মোট আদায় */}
            <col style={{ width: "5.0%" }} />  {/* ১৮ স্থিতি আসল */}
            <col style={{ width: "4.2%" }} />  {/* ১৯ স্থিতি সুদ */}
            <col style={{ width: "2.7%" }} />  {/* ২০ বকেয়া ঋণী */}
            <col style={{ width: "3.8%" }} />  {/* ২১ বকেয়া টাকা */}
            <col style={{ width: "2.7%" }} />  {/* ২২ পূর্ণ চলতি সংখ্যা */}
            <col style={{ width: "3.8%" }} />  {/* ২৩ পূর্ণ চলতি টাকা */}
            <col style={{ width: "2.7%" }} />  {/* ২৪ পূর্ণ মোট সংখ্যা */}
            <col style={{ width: "4.2%" }} />  {/* ২৫ পূর্ণ মোট টাকা */}
          </colgroup>
          <thead>
            {/* Header Row 1: Groups */}
            <tr className="bg-white text-black font-bold border-b border-black text-center">
              <th rowSpan={2} className="border border-black px-0.5 py-1">১<br/>ক্রমিক</th>
              <th rowSpan={2} className="border border-black px-1 py-1">২<br/>সমিতির নাম</th>
              <th rowSpan={2} className="border border-black px-0.5 py-1">৩<br/>সমিতি</th>
              <th colSpan={4} className="border border-black px-0.5 py-0.5">ঋণ গ্রহীতার সংখ্যা</th>
              <th colSpan={2} className="border border-black px-0.5 py-0.5">ঋণ বিতরণ</th>
              <th rowSpan={2} className="border border-black px-0.5 py-1">১০<br/>সার্ভিস চার্জ</th>
              <th colSpan={2} className="border border-black px-0.5 py-0.5">প্রারম্ভিক স্থিতি</th>
              <th colSpan={2} className="border border-black px-0.5 py-0.5">চলতি পাওনা</th>
              <th colSpan={3} className="border border-black px-0.5 py-0.5">চলতি আদায়</th>
              <th colSpan={2} className="border border-black px-0.5 py-0.5">সপ্তাহ শেষে স্থিতি</th>
              <th colSpan={2} className="border border-black px-0.5 py-0.5">বকেয়া</th>
              <th colSpan={2} className="border border-black px-0.5 py-0.5">পূর্ণ পরিশোধ (চলতি)</th>
              <th colSpan={2} className="border border-black px-0.5 py-0.5">পূর্ণ পরিশোধ (এ পর্যন্ত)</th>
            </tr>
            {/* Header Row 2: Sub-columns (No third row - Doubling completely removed) */}
            <tr className="bg-white text-black font-semibold border-b border-black text-center">
              <th className="border border-black px-0.5 py-0.5">৪<br/>এ পর্যন্ত</th>
              <th className="border border-black px-0.5 py-0.5">৫<br/>বর্তমান</th>
              <th className="border border-black px-0.5 py-0.5">৬<br/>এ সপ্তাহে</th>
              <th className="border border-black px-0.5 py-0.5">৭<br/>খেলাপী</th>
              <th className="border border-black px-0.5 py-0.5">৮<br/>গত সপ্তাহ</th>
              <th className="border border-black px-0.5 py-0.5">৯<br/>এ সপ্তাহে</th>
              <th className="border border-black px-0.5 py-0.5">১১<br/>আসল</th>
              <th className="border border-black px-0.5 py-0.5">১২<br/>সুদ</th>
              <th className="border border-black px-0.5 py-0.5">১৩<br/>আসল</th>
              <th className="border border-black px-0.5 py-0.5">১৪<br/>সুদ</th>
              <th className="border border-black px-0.5 py-0.5">১৫<br/>অগ্রীম</th>
              <th className="border border-black px-0.5 py-0.5">১৬<br/>বকেয়া</th>
              <th className="border border-black px-0.5 py-0.5">১৭<br/>মোট আদায়</th>
              <th className="border border-black px-0.5 py-0.5">১৮<br/>আসল</th>
              <th className="border border-black px-0.5 py-0.5">১৯<br/>সুদ</th>
              <th className="border border-black px-0.5 py-0.5">২০<br/>ঋণী</th>
              <th className="border border-black px-0.5 py-0.5">২১<br/>টাকা</th>
              <th className="border border-black px-0.5 py-0.5">২২<br/>সংখ্যা</th>
              <th className="border border-black px-0.5 py-0.5">২৩<br/>টাকা</th>
              <th className="border border-black px-0.5 py-0.5">২৪<br/>সংখ্যা</th>
              <th className="border border-black px-0.5 py-0.5">২৫<br/>টাকা</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={25} className="border border-black py-8 text-center text-black">
                  <p className="font-bold text-xs text-black">কোনো ঋণ সমিতির তথ্য নেই (খালি শিট)</p>
                  <p className="text-[10px] text-black mt-0.5">
                    উপরের &apos;+ কর্মকর্তা যোগ&apos; বাটন থেকে কর্মকর্তা ও সমিতি যোগ করুন।
                  </p>
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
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
                  <td className="border border-black px-0.5 py-0.5 text-right">
                    {formatReportMoney(row.openingPrincipal)}
                  </td>
                  <td className="border border-black px-0.5 py-0.5 text-right">
                    {formatReportMoney(row.openingInterest)}
                  </td>
                  <td className="border border-black px-0.5 py-0.5 text-right font-medium">
                    {formatReportMoney(row.duePrincipal)}
                  </td>
                  <td className="border border-black px-0.5 py-0.5 text-right">
                    {formatReportMoney(row.dueInterest)}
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
                  <td className="border border-black px-0.5 py-0.5 text-right font-medium">
                    {formatReportMoney(row.endingPrincipal)}
                  </td>
                  <td className="border border-black px-0.5 py-0.5 text-right">
                    {formatReportMoney(row.endingInterest)}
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
              ))
            )}
          </tbody>
          <tfoot>
            <tr className="bg-white text-black font-bold border-t-2 border-black">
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
              <td className="border border-black px-0.5 py-1 text-right">
                {formatReportMoney(totalOpeningPrincipal)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right">
                {formatReportMoney(totalOpeningInterest)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right">
                {formatReportMoney(totalDuePrincipal)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right">
                {formatReportMoney(totalDueInterest)}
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
              <td className="border border-black px-0.5 py-1 text-right">
                {formatReportMoney(totalEndingPrincipal)}
              </td>
              <td className="border border-black px-0.5 py-1 text-right">
                {formatReportMoney(totalEndingInterest)}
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
      <div className="mt-6 pt-4 border-t border-black grid grid-cols-3 gap-4 text-center text-xs text-black">
        <div>
          <div className="border-t border-black w-36 mx-auto pt-1 font-bold">
            মাঠ কর্মকর্তার স্বাক্ষর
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
