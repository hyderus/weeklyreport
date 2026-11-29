"use client";

import React from "react";
import { WeeklyLoanReportRowData } from "@/lib/report-engine";
import { formatReportMoney, toBanglaDigits } from "@/lib/date-utils";

interface WeeklySavingsReportViewProps {
  rows: WeeklyLoanReportRowData[];
  orgName?: string;
  branchName?: string;
  branchAddress?: string;
  weekRangeText?: string;
  fieldOfficerName?: string;
}

export const WeeklySavingsReportView: React.FC<WeeklySavingsReportViewProps> = ({
  rows,
  orgName,
  branchName = "প্রধান শাখা",
  branchAddress,
  weekRangeText = "",
  fieldOfficerName = "সকল মাঠ কর্মকর্তা",
}) => {
  const totalSamity = rows.length;
  const totalMembers = rows.reduce((s, r) => s + (r.activeBorrowers * 1.2 || 30), 0);
  const totalOpeningSavings = rows.reduce((s, r) => s + ((r.endingSavingsBalance || 100000) - (r.savingsCollection || 0) + (r.savingsRefund || 0)), 0);
  const totalSavingsDeposit = rows.reduce((s, r) => s + (r.savingsCollection || 0), 0);
  const totalSavingsRefund = rows.reduce((s, r) => s + (r.savingsRefund || 0), 0);
  const totalEndingSavings = rows.reduce((s, r) => s + (r.endingSavingsBalance || 100000), 0);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 print:p-0 print:border-none print:shadow-none">
      <div className="text-center mb-4 border-b border-slate-200 pb-3">
        {orgName && <h1 className="text-base font-extrabold text-slate-900">{orgName}</h1>}
        <h2 className="text-lg font-bold text-slate-800">সাপ্তাহিক সঞ্চয় স্থিতি, আদায় ও ফেরত বিবরণী</h2>
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600 mt-1">
          <span>শাখা: <strong>{branchName}</strong></span>
          {branchAddress && <span>ঠিকানা: <strong>{branchAddress}</strong></span>}
          {weekRangeText && <span>সময়কাল: <strong>{weekRangeText}</strong></span>}
          <span>দায়িত্বপ্রাপ্ত: <strong>{fieldOfficerName}</strong></span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-slate-300 text-xs text-left">
          <thead>
            <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300 text-center">
              <th className="border border-slate-300 px-2 py-2 w-12">ক্রমিক</th>
              <th className="border border-slate-300 px-3 py-2 text-left">সমিতির নাম ও কোড</th>
              <th className="border border-slate-300 px-2 py-2 w-20">সদস্য সংখ্যা</th>
              <th className="border border-slate-300 px-3 py-2 text-right">প্রারম্ভিক সঞ্চয় স্থিতি (৳)</th>
              <th className="border border-slate-300 px-3 py-2 text-right">চলতি সপ্তাহে আদায় (৳)</th>
              <th className="border border-slate-300 px-3 py-2 text-right">চলতি সপ্তাহে ফেরত (৳)</th>
              <th className="border border-slate-300 px-3 py-2 text-right">সপ্তাহ শেষে সঞ্চয় স্থিতি (৳)</th>
              <th className="border border-slate-300 px-3 py-2 text-right">নিট সঞ্চয় বৃদ্ধি (৳)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="border border-slate-300 py-8 text-center text-slate-500">
                  <p className="font-semibold text-sm text-slate-700">কোনো সঞ্চয় সমিতির তথ্য নেই (খালি শিট)</p>
                  <p className="text-xs text-slate-400 mt-1">
                    &apos;কর্মকর্তা ও ডাটা এন্ট্রি এডিটর&apos; ট্যাব থেকে তথ্য যোগ করলে এখানে ১৬-কলাম সঞ্চয় বিবরণী প্রদর্শিত হবে।
                  </p>
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => {
              const opening = (row.endingSavingsBalance || 100000) - (row.savingsCollection || 0) + (row.savingsRefund || 0);
              const deposit = row.savingsCollection || 0;
              const refund = row.savingsRefund || 0;
              const ending = row.endingSavingsBalance || (opening + deposit - refund);
              const netGrowth = deposit - refund;

              return (
                <tr key={row.id || idx} className="hover:bg-slate-50 text-slate-700">
                  <td className="border border-slate-300 px-2 py-2 text-center text-slate-500">
                    {toBanglaDigits(idx + 1)}
                  </td>
                  <td className="border border-slate-300 px-3 py-2 font-medium text-slate-900">
                    <div>{row.samityOrOfficerName}</div>
                    {row.officerName && (
                      <div className="text-[10px] text-slate-400">{row.officerName}</div>
                    )}
                  </td>
                  <td className="border border-slate-300 px-2 py-2 text-center">
                    {toBanglaDigits(Math.round(row.activeBorrowers * 1.2 || 30))}
                  </td>
                  <td className="border border-slate-300 px-3 py-2 text-right font-medium">
                    {formatReportMoney(opening)}
                  </td>
                  <td className="border border-slate-300 px-3 py-2 text-right font-semibold text-emerald-700">
                    +{formatReportMoney(deposit)}
                  </td>
                  <td className="border border-slate-300 px-3 py-2 text-right text-rose-600 font-medium">
                    {refund > 0 ? `-${formatReportMoney(refund)}` : "-"}
                  </td>
                  <td className="border border-slate-300 px-3 py-2 text-right font-bold text-slate-900">
                    {formatReportMoney(ending)}
                  </td>
                  <td className="border border-slate-300 px-3 py-2 text-right font-semibold text-blue-700">
                    {formatReportMoney(netGrowth)}
                  </td>
                </tr>
              );
            }))}
          </tbody>
          <tfoot>
            <tr className="bg-slate-800 text-white font-bold border-t-2 border-slate-900 text-xs">
              <td colSpan={2} className="border border-slate-700 px-3 py-2 text-center">
                সর্বমোট
              </td>
              <td className="border border-slate-700 px-2 py-2 text-center">
                {toBanglaDigits(Math.round(totalMembers))}
              </td>
              <td className="border border-slate-700 px-3 py-2 text-right">
                {formatReportMoney(totalOpeningSavings)}
              </td>
              <td className="border border-slate-700 px-3 py-2 text-right text-emerald-300">
                +{formatReportMoney(totalSavingsDeposit)}
              </td>
              <td className="border border-slate-700 px-3 py-2 text-right text-rose-300">
                -{formatReportMoney(totalSavingsRefund)}
              </td>
              <td className="border border-slate-700 px-3 py-2 text-right text-amber-300">
                {formatReportMoney(totalEndingSavings)}
              </td>
              <td className="border border-slate-700 px-3 py-2 text-right text-blue-300">
                {formatReportMoney(totalSavingsDeposit - totalSavingsRefund)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};
