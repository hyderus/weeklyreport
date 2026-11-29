"use client";

import React from "react";
import { WeeklyLoanReportRowData } from "@/lib/report-engine";
import { formatReportMoney, toBanglaDigits, getAutoFitCellClass } from "@/lib/date-utils";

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
  reportTitle = "সাপ্তাহিক ঋণ আদায় ও বিতরণ বিবরণী (অফিসিয়াল প্রতিবেদন)",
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
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 print:p-0 print:border-none print:shadow-none">
      {/* Header for print / official view */}
      <div className="text-center mb-4 border-b border-slate-200 pb-3">
        {orgName && <h1 className="text-base font-extrabold text-slate-900">{orgName}</h1>}
        <h2 className="text-lg font-bold text-slate-800">{reportTitle}</h2>
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600 mt-1">
          <span>শাখা: <strong>{branchName}</strong></span>
          {branchAddress && <span>ঠিকানা: <strong>{branchAddress}</strong></span>}
          {weekRangeText && <span>সময়কাল: <strong>{weekRangeText}</strong></span>}
          <span>দায়িত্বপ্রাপ্ত: <strong>{fieldOfficerName}</strong></span>
        </div>
      </div>

      {/* 27-Column MRA Official Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-slate-300 text-[11px] leading-tight select-none">
          <thead>
            {/* Header Level 1 */}
            <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300 text-center">
              <th rowSpan={2} className="border border-slate-300 px-1 py-1 w-7">১</th>
              <th rowSpan={2} className="border border-slate-300 px-2 py-1 min-w-[130px]">২</th>
              <th rowSpan={2} className="border border-slate-300 px-1 py-1 w-10">৩</th>
              <th colSpan={4} className="border border-slate-300 px-1 py-1">ঋণ গ্রহীতার সংখ্যা</th>
              <th colSpan={2} className="border border-slate-300 px-1 py-1">ঋণ বিতরণ</th>
              <th rowSpan={2} className="border border-slate-300 px-1 py-1 min-w-[65px]">১০<br/>সার্ভিস চার্জ ধার্য্য</th>
              <th colSpan={2} className="border border-slate-300 px-1 py-1">প্রারম্ভিক স্থিতি</th>
              <th colSpan={2} className="border border-slate-300 px-1 py-1">চলতি পাওনা</th>
              <th colSpan={3} className="border border-slate-300 px-1 py-1">চলতি আদায়</th>
              <th colSpan={2} className="border border-slate-300 px-1 py-1">সপ্তাহ শেষে স্থিতি</th>
              <th colSpan={2} className="border border-slate-300 px-1 py-1">বকেয়া</th>
              <th colSpan={2} className="border border-slate-300 px-1 py-1">পূর্ণ পরিশোধ (চলতি)</th>
              <th colSpan={2} className="border border-slate-300 px-1 py-1">পূর্ণ পরিশোধ (এ পর্যন্ত)</th>
            </tr>
            {/* Header Level 2 */}
            <tr className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-300 text-center">
              {/* ঋণ গ্রহীতা */}
              <th className="border border-slate-300 px-1 py-1 w-9">৪<br/>এ পর্যন্ত</th>
              <th className="border border-slate-300 px-1 py-1 w-9">৫<br/>বর্তমান</th>
              <th className="border border-slate-300 px-1 py-1 w-8">৬<br/>এ সপ্তাহে</th>
              <th className="border border-slate-300 px-1 py-1 w-8">৭<br/>খেলাপী</th>
              {/* ঋণ বিতরণ */}
              <th className="border border-slate-300 px-1 py-1 min-w-[65px]">৮<br/>গত সপ্তাহ</th>
              <th className="border border-slate-300 px-1 py-1 min-w-[65px]">৯<br/>এ সপ্তাহে</th>
              {/* প্রারম্ভিক স্থিতি */}
              <th className="border border-slate-300 px-1 py-1 min-w-[65px]">১১<br/>আসল</th>
              <th className="border border-slate-300 px-1 py-1 min-w-[55px]">১২<br/>সুদ</th>
              {/* চলতি পাওনা */}
              <th className="border border-slate-300 px-1 py-1 min-w-[60px]">১৩<br/>আসল</th>
              <th className="border border-slate-300 px-1 py-1 min-w-[50px]">১৪<br/>সুদ</th>
              {/* চলতি আদায় */}
              <th className="border border-slate-300 px-1 py-1 min-w-[50px]">১৫<br/>অগ্রীম</th>
              <th className="border border-slate-300 px-1 py-1 min-w-[50px]">১৬<br/>বকেয়া</th>
              <th className="border border-slate-300 px-1 py-1 min-w-[65px]">১৭<br/>মোট আদায়</th>
              {/* স্থিতি */}
              <th className="border border-slate-300 px-1 py-1 min-w-[65px]">১৮<br/>আসল</th>
              <th className="border border-slate-300 px-1 py-1 min-w-[55px]">১৯<br/>সুদ</th>
              {/* বকেয়া */}
              <th className="border border-slate-300 px-1 py-1 w-8">২০<br/>ঋণী</th>
              <th className="border border-slate-300 px-1 py-1 min-w-[55px]">২১<br/>টাকা</th>
              {/* পূর্ণ পরিশোধ চলতি */}
              <th className="border border-slate-300 px-1 py-1 w-8">২২<br/>সংখ্যা</th>
              <th className="border border-slate-300 px-1 py-1 min-w-[55px]">২৩<br/>টাকা</th>
              {/* পূর্ণ পরিশোধ এ পর্যন্ত */}
              <th className="border border-slate-300 px-1 py-1 w-8">২৪<br/>সংখ্যা</th>
              <th className="border border-slate-300 px-1 py-1 min-w-[60px]">২৫<br/>টাকা</th>
            </tr>
            {/* Header Titles Row (Bengali descriptions) */}
            <tr className="bg-slate-100/60 text-slate-700 text-[10px] text-center border-b border-slate-300">
              <th className="border border-slate-300 py-0.5">ক্র:</th>
              <th className="border border-slate-300 py-0.5">সমিতির নাম</th>
              <th className="border border-slate-300 py-0.5">সমিতি</th>
              <th className="border border-slate-300 py-0.5">মোট</th>
              <th className="border border-slate-300 py-0.5">চলতি</th>
              <th className="border border-slate-300 py-0.5">নতুন</th>
              <th className="border border-slate-300 py-0.5">খেলাপী</th>
              <th className="border border-slate-300 py-0.5">পূর্ব বিতরণ</th>
              <th className="border border-slate-300 py-0.5">চলতি বিতরণ</th>
              <th className="border border-slate-300 py-0.5">সার্ভিস চার্জ</th>
              <th className="border border-slate-300 py-0.5">আসল</th>
              <th className="border border-slate-300 py-0.5">সুদ</th>
              <th className="border border-slate-300 py-0.5">আসল</th>
              <th className="border border-slate-300 py-0.5">সুদ</th>
              <th className="border border-slate-300 py-0.5">অগ্রীম</th>
              <th className="border border-slate-300 py-0.5">বকেয়া</th>
              <th className="border border-slate-300 py-0.5">মোট</th>
              <th className="border border-slate-300 py-0.5">আসল</th>
              <th className="border border-slate-300 py-0.5">সুদ</th>
              <th className="border border-slate-300 py-0.5">ঋণী</th>
              <th className="border border-slate-300 py-0.5">টাকা</th>
              <th className="border border-slate-300 py-0.5">ঋণী</th>
              <th className="border border-slate-300 py-0.5">টাকা</th>
              <th className="border border-slate-300 py-0.5">ঋণী</th>
              <th className="border border-slate-300 py-0.5">টাকা</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={25} className="border border-slate-300 py-8 text-center text-slate-500">
                  <p className="font-semibold text-sm text-slate-700">কোনো ঋণ সমিতির তথ্য নেই (খালি শিট)</p>
                  <p className="text-xs text-slate-400 mt-1">
                    &apos;কর্মকর্তা ও ডাটা এন্ট্রি এডিটর&apos; ট্যাব থেকে তথ্য যোগ করলে এখানে ২৭-কলাম অফিসিয়াল বিবরণী প্রদর্শিত হবে।
                  </p>
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
              <tr key={row.id || idx} className="hover:bg-slate-50 border-b border-slate-200">
                <td className="border border-slate-300 px-1 py-1 text-center text-slate-500 font-medium">
                  {toBanglaDigits(idx + 1)}
                </td>
                <td className="border border-slate-300 px-2 py-1 font-medium text-slate-900 truncate max-w-[150px]">
                  {row.samityOrOfficerName}
                  {row.officerName && (
                    <span className="block text-[9px] text-slate-400 font-normal">
                      {row.officerName}
                    </span>
                  )}
                </td>
                <td className="border border-slate-300 px-1 py-1 text-center">
                  {toBanglaDigits(row.samityCount || 1)}
                </td>
                <td className="border border-slate-300 px-1 py-1 text-center">
                  {toBanglaDigits(row.cumulativeBorrowers)}
                </td>
                <td className="border border-slate-300 px-1 py-1 text-center font-semibold text-slate-800">
                  {toBanglaDigits(row.activeBorrowers)}
                </td>
                <td className="border border-slate-300 px-1 py-1 text-center text-emerald-600 font-medium">
                  {row.thisWeekNewBorrowers > 0 ? toBanglaDigits(row.thisWeekNewBorrowers) : "-"}
                </td>
                <td className="border border-slate-300 px-1 py-1 text-center text-rose-600 font-medium">
                  {row.thisWeekDefaulters > 0 ? toBanglaDigits(row.thisWeekDefaulters) : "-"}
                </td>
                <td className="border border-slate-300 px-1.5 py-1 text-right text-slate-600">
                  {formatReportMoney(row.pastDisbursedPrincipal)}
                </td>
                <td className="border border-slate-300 px-1.5 py-1 text-right font-semibold text-indigo-700 bg-indigo-50/30">
                  {row.disbursedThisWeek > 0 ? formatReportMoney(row.disbursedThisWeek) : "-"}
                </td>
                <td className="border border-slate-300 px-1.5 py-1 text-right text-slate-600">
                  {row.serviceChargeAssessed > 0 ? formatReportMoney(row.serviceChargeAssessed) : "-"}
                </td>
                <td className="border border-slate-300 px-1.5 py-1 text-right text-slate-700">
                  {formatReportMoney(row.openingPrincipal)}
                </td>
                <td className="border border-slate-300 px-1.5 py-1 text-right text-slate-600">
                  {formatReportMoney(row.openingInterest)}
                </td>
                <td className="border border-slate-300 px-1.5 py-1 text-right text-amber-800">
                  {formatReportMoney(row.duePrincipal)}
                </td>
                <td className="border border-slate-300 px-1.5 py-1 text-right text-amber-700">
                  {formatReportMoney(row.dueInterest)}
                </td>
                <td className="border border-slate-300 px-1.5 py-1 text-right text-slate-600">
                  {row.recoveredAdvance > 0 ? formatReportMoney(row.recoveredAdvance) : "-"}
                </td>
                <td className="border border-slate-300 px-1.5 py-1 text-right text-rose-600 font-medium">
                  {row.recoveredArrear > 0 ? formatReportMoney(row.recoveredArrear) : "-"}
                </td>
                <td className="border border-slate-300 px-1.5 py-1 text-right font-bold text-teal-800 bg-teal-50/30">
                  {formatReportMoney(row.recoveredTotal)}
                </td>
                <td className="border border-slate-300 px-1.5 py-1 text-right font-medium text-slate-800">
                  {formatReportMoney(row.endingPrincipal)}
                </td>
                <td className="border border-slate-300 px-1.5 py-1 text-right text-slate-600">
                  {formatReportMoney(row.endingInterest)}
                </td>
                <td className="border border-slate-300 px-1 py-1 text-center text-rose-600">
                  {row.endingOverdueCount > 0 ? toBanglaDigits(row.endingOverdueCount) : "-"}
                </td>
                <td className="border border-slate-300 px-1.5 py-1 text-right text-rose-600 font-medium">
                  {row.endingOverdueAmount > 0 ? formatReportMoney(row.endingOverdueAmount) : "-"}
                </td>
                <td className="border border-slate-300 px-1 py-1 text-center">
                  {row.closedThisWeekCount > 0 ? toBanglaDigits(row.closedThisWeekCount) : "-"}
                </td>
                <td className="border border-slate-300 px-1.5 py-1 text-right text-slate-600">
                  {row.closedThisWeekAmount > 0 ? formatReportMoney(row.closedThisWeekAmount) : "-"}
                </td>
                <td className="border border-slate-300 px-1 py-1 text-center">
                  {toBanglaDigits(row.closedCumulativeCount)}
                </td>
                <td className="border border-slate-300 px-1.5 py-1 text-right text-slate-700 font-medium">
                  {formatReportMoney(row.closedCumulativeAmount)}
                </td>
              </tr>
            )))}
          </tbody>
          <tfoot>
            <tr className="bg-slate-200/90 text-slate-900 font-bold border-t-2 border-slate-400">
              <td colSpan={2} className="border border-slate-300 px-2 py-1.5 text-center">
                মোট
              </td>
              <td className="border border-slate-300 px-1 py-1.5 text-center">
                {toBanglaDigits(totalSamityCount)}
              </td>
              <td className="border border-slate-300 px-1 py-1.5 text-center">
                {toBanglaDigits(totalCumulativeBorrowers)}
              </td>
              <td className="border border-slate-300 px-1 py-1.5 text-center">
                {toBanglaDigits(totalActiveBorrowers)}
              </td>
              <td className="border border-slate-300 px-1 py-1.5 text-center text-emerald-700">
                {toBanglaDigits(totalThisWeekNewBorrowers)}
              </td>
              <td className="border border-slate-300 px-1 py-1.5 text-center text-rose-700">
                {toBanglaDigits(totalThisWeekDefaulters)}
              </td>
              <td className="border border-slate-300 px-1.5 py-1.5 text-right">
                {formatReportMoney(totalPastDisbursedPrincipal)}
              </td>
              <td className="border border-slate-300 px-1.5 py-1.5 text-right text-indigo-800">
                {formatReportMoney(totalDisbursedThisWeek)}
              </td>
              <td className="border border-slate-300 px-1.5 py-1.5 text-right">
                {formatReportMoney(totalServiceChargeAssessed)}
              </td>
              <td className="border border-slate-300 px-1.5 py-1.5 text-right">
                {formatReportMoney(totalOpeningPrincipal)}
              </td>
              <td className="border border-slate-300 px-1.5 py-1.5 text-right">
                {formatReportMoney(totalOpeningInterest)}
              </td>
              <td className="border border-slate-300 px-1.5 py-1.5 text-right text-amber-900">
                {formatReportMoney(totalDuePrincipal)}
              </td>
              <td className="border border-slate-300 px-1.5 py-1.5 text-right text-amber-800">
                {formatReportMoney(totalDueInterest)}
              </td>
              <td className="border border-slate-300 px-1.5 py-1.5 text-right">
                {formatReportMoney(totalRecoveredAdvance)}
              </td>
              <td className="border border-slate-300 px-1.5 py-1.5 text-right text-rose-700">
                {formatReportMoney(totalRecoveredArrear)}
              </td>
              <td className="border border-slate-300 px-1.5 py-1.5 text-right text-teal-800 font-extrabold">
                {formatReportMoney(totalRecoveredTotal)}
              </td>
              <td className="border border-slate-300 px-1.5 py-1.5 text-right">
                {formatReportMoney(totalEndingPrincipal)}
              </td>
              <td className="border border-slate-300 px-1.5 py-1.5 text-right">
                {formatReportMoney(totalEndingInterest)}
              </td>
              <td className="border border-slate-300 px-1 py-1.5 text-center text-rose-700">
                {toBanglaDigits(totalEndingOverdueCount)}
              </td>
              <td className="border border-slate-300 px-1.5 py-1.5 text-right text-rose-700">
                {formatReportMoney(totalEndingOverdueAmount)}
              </td>
              <td className="border border-slate-300 px-1 py-1.5 text-center">
                {toBanglaDigits(totalClosedThisWeekCount)}
              </td>
              <td className="border border-slate-300 px-1.5 py-1.5 text-right">
                {formatReportMoney(totalClosedThisWeekAmount)}
              </td>
              <td className="border border-slate-300 px-1 py-1.5 text-center">
                {toBanglaDigits(totalClosedCumulativeCount)}
              </td>
              <td className="border border-slate-300 px-1.5 py-1.5 text-right">
                {formatReportMoney(totalClosedCumulativeAmount)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Signature Section */}
      <div className="mt-8 pt-6 border-t border-slate-200 grid grid-cols-3 gap-4 text-center text-xs text-slate-600">
        <div>
          <div className="border-t border-slate-400 w-36 mx-auto pt-1 font-semibold">
            মাঠ কর্মকর্তার স্বাক্ষর
          </div>
        </div>
        <div>
          <div className="border-t border-slate-400 w-36 mx-auto pt-1 font-semibold">
            হিসাব রক্ষকের স্বাক্ষর
          </div>
        </div>
        <div>
          <div className="border-t border-slate-400 w-36 mx-auto pt-1 font-semibold">
            শাখা ব্যবস্থাপকের স্বাক্ষর
          </div>
        </div>
      </div>
    </div>
  );
};
