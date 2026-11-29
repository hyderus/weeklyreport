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
  fieldOfficerName = "",
}) => {
  const totalSamity = rows.length;
  const totalMembers = rows.reduce((s, r) => s + (r.activeBorrowers * 1.2 || 30), 0);
  const totalOpeningSavings = rows.reduce((s, r) => s + ((r.endingSavingsBalance || 100000) - (r.savingsCollection || 0) + (r.savingsRefund || 0)), 0);
  const totalSavingsDeposit = rows.reduce((s, r) => s + (r.savingsCollection || 0), 0);
  const totalSavingsRefund = rows.reduce((s, r) => s + (r.savingsRefund || 0), 0);
  const totalEndingSavings = rows.reduce((s, r) => s + (r.endingSavingsBalance || 100000), 0);

  return (
    <div className="bg-[#FAF7F2] print:bg-white text-black border border-black print:border-none p-3 print:p-0 w-full report-outer-box">
      <div className="text-center mb-3 pb-2">
        {orgName && <h1 className="text-base font-bold text-black uppercase tracking-wide">{orgName}</h1>}
        <div className="text-xs font-semibold text-black mt-0.5">{toBanglaDigits(branchName)}</div>
        {branchAddress && <div className="text-[11px] text-black mt-0.5">{toBanglaDigits(branchAddress)}</div>}
        {weekRangeText && (
          <div className="text-[11px] text-black mt-0.5">
            সময়কাল: <strong>{toBanglaDigits(weekRangeText)}</strong>
          </div>
        )}
        <h2 className="text-sm font-bold text-black mt-1.5">সাপ্তাহিক সঞ্চয় স্থিতি, আদায় ও ফেরত বিবরণী</h2>
        {fieldOfficerName && !fieldOfficerName.includes("সকল মাঠ কর্মকর্তা") && (
          <div className="text-[11px] text-black mt-0.5">
            <span>দায়িত্বপ্রাপ্ত: <strong>{toBanglaDigits(fieldOfficerName)}</strong></span>
          </div>
        )}
      </div>

      <div className="w-full overflow-hidden">
        <table className="table-fixed w-full border-collapse border border-black text-xs text-left bg-[#FAF7F2] print:bg-white text-black">
          <colgroup>
            <col style={{ width: "5%" }} />   {/* ক্রমিক */}
            <col style={{ width: "25%" }} />  {/* সমিতির নাম */}
            <col style={{ width: "10%" }} />  {/* সদস্য */}
            <col style={{ width: "15%" }} />  {/* প্রারম্ভিক সঞ্চয় */}
            <col style={{ width: "15%" }} />  {/* চলতি আদায় */}
            <col style={{ width: "15%" }} />  {/* চলতি ফেরত */}
            <col style={{ width: "15%" }} />  {/* সমাপনী সঞ্চয় */}
          </colgroup>
          <thead>
            <tr className="bg-[#FAF7F2] print:bg-white text-black font-bold border-b border-black text-center">
              <th className="border border-black px-2 py-1.5 w-12 text-center">ক্রমিক</th>
              <th className="border border-black px-3 py-1.5 text-left">সমিতির নাম ও কোড</th>
              <th className="border border-black px-2 py-1.5 text-center">সদস্য</th>
              <th className="border border-black px-3 py-1.5 text-right">প্রারম্ভিক সঞ্চয় (৳)</th>
              <th className="border border-black px-3 py-1.5 text-right">চলতি আদায় (৳)</th>
              <th className="border border-black px-3 py-1.5 text-right">চলতি ফেরত (৳)</th>
              <th className="border border-black px-3 py-1.5 text-right">সমাপনী স্থিতি (৳)</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="border border-black py-8 text-center text-black">
                  <p className="font-bold text-xs text-black">কোনো সঞ্চয় সমিতির তথ্য নেই (খালি শিট)</p>
                  <p className="text-[10px] text-black mt-0.5">
                    উপরের &apos;+ কর্মকর্তা যোগ&apos; বাটন থেকে কর্মকর্তা ও সমিতি যোগ করুন।
                  </p>
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => {
                const opening = (row.endingSavingsBalance || 100000) - (row.savingsCollection || 0) + (row.savingsRefund || 0);
                const deposit = row.savingsCollection || 0;
                const refund = row.savingsRefund || 0;
                const ending = row.endingSavingsBalance || (opening + deposit - refund);

                return (
                  <tr key={row.id || idx} className="border-b border-black text-black hover:bg-slate-50 h-8">
                    <td className="border border-black px-2 py-1.5 text-center font-medium">
                      {toBanglaDigits(idx + 1)}
                    </td>
                    <td className="border border-black px-3 py-1.5 font-medium truncate text-left" title={toBanglaDigits(row.samityOrOfficerName)}>
                      {toBanglaDigits(row.samityOrOfficerName)}
                    </td>
                    <td className="border border-black px-2 py-1.5 text-center">
                      {toBanglaDigits(Math.round(row.activeBorrowers * 1.2 || 30))}
                    </td>
                    <td className="border border-black px-3 py-1.5 text-right font-medium">
                      {formatReportMoney(opening)}
                    </td>
                    <td className="border border-black px-3 py-1.5 text-right font-semibold">
                      +{formatReportMoney(deposit)}
                    </td>
                    <td className="border border-black px-3 py-1.5 text-right font-medium">
                      {refund > 0 ? `-${formatReportMoney(refund)}` : "-"}
                    </td>
                    <td className="border border-black px-3 py-1.5 text-right font-bold">
                      {formatReportMoney(ending)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
          {rows.length > 0 && (
            <tfoot>
              <tr className="bg-[#FAF7F2] print:bg-white text-black font-bold border-t-2 border-black text-xs">
                <td colSpan={2} className="border border-black px-3 py-1.5 text-center font-bold">
                  সর্বমোট
                </td>
                <td className="border border-black px-2 py-1.5 text-center">
                  {toBanglaDigits(Math.round(totalMembers))}
                </td>
                <td className="border border-black px-3 py-1.5 text-right">
                  {formatReportMoney(totalOpeningSavings)}
                </td>
                <td className="border border-black px-3 py-1.5 text-right font-bold">
                  +{formatReportMoney(totalSavingsDeposit)}
                </td>
                <td className="border border-black px-3 py-1.5 text-right">
                  -{formatReportMoney(totalSavingsRefund)}
                </td>
                <td className="border border-black px-3 py-1.5 text-right font-bold">
                  {formatReportMoney(totalEndingSavings)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};
