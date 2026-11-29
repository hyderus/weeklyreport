"use client";

import React from "react";
import { 
  Users, 
  Building2, 
  Wallet, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  ArrowUpRight, 
  ArrowDownRight,
  PiggyBank,
  BadgePercent
} from "lucide-react";
import { ConsolidatedReportResult, OfficerSummaryData } from "@/lib/report-engine";
import { formatReportMoney, toBanglaDigits } from "@/lib/date-utils";

interface MultiOfficerConsolidatedProps {
  consolidatedData: ConsolidatedReportResult;
  selectedOfficerId: string;
  onSelectOfficer: (officerId: string) => void;
}

export const MultiOfficerConsolidatedView: React.FC<MultiOfficerConsolidatedProps> = ({
  consolidatedData,
  selectedOfficerId,
  onSelectOfficer,
}) => {
  const { officers, grandTotal, reconciliation } = consolidatedData;

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>মাঠ কর্মকর্তা</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-800 tracking-tight">
              {toBanglaDigits(grandTotal.totalOfficers)}
            </span>
            <span className="text-xs text-slate-500">জন</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            মোট {toBanglaDigits(grandTotal.samityCount)} টি সমিতি
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>সক্রিয় ঋণী সংখ্যা</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-emerald-700 tracking-tight">
              {toBanglaDigits(grandTotal.activeBorrowers)}
            </span>
            <span className="text-xs text-slate-500">জন</span>
          </div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1">
            + {toBanglaDigits(grandTotal.newBorrowersThisWeek)} জন নতুন ঋণী
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>এ সপ্তাহে ঋণ বিতরণ</span>
            <ArrowUpRight className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xs text-slate-400">৳</span>
            <span className="text-xl font-bold text-indigo-700 tracking-tight">
              {formatReportMoney(grandTotal.disbursedThisWeek)}
            </span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            ধার্য্য: ৳{formatReportMoney(grandTotal.serviceChargeAssessed)}
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>চলতি সপ্তাহের পাওনা</span>
            <Wallet className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xs text-slate-400">৳</span>
            <span className="text-xl font-bold text-amber-700 tracking-tight">
              {formatReportMoney(grandTotal.totalDue)}
            </span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            আসল: ৳{formatReportMoney(grandTotal.duePrincipal)} | সুদ: ৳{formatReportMoney(grandTotal.dueInterest)}
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>চলতি সপ্তাহের মোট আদায়</span>
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xs text-slate-400">৳</span>
            <span className="text-xl font-bold text-teal-700 tracking-tight">
              {formatReportMoney(grandTotal.totalRecovered)}
            </span>
          </div>
          <div className="text-[11px] font-semibold text-teal-600 mt-1 flex items-center gap-1">
            <BadgePercent className="w-3 h-3" />
            আদায় হার {toBanglaDigits(grandTotal.recoveryRatePercent)}%
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>সপ্তাহ শেষে বকেয়া</span>
            <AlertCircle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xs text-slate-400">৳</span>
            <span className="text-xl font-bold text-rose-700 tracking-tight">
              {formatReportMoney(grandTotal.overdueAmount)}
            </span>
          </div>
          <div className="text-[11px] text-rose-500 mt-1">
            খেলাপী: {toBanglaDigits(grandTotal.overdueDefaultersCount)} জন
          </div>
        </div>
      </div>

      {/* Multi-Officer Comparative Summary Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-800">
              কর্মকর্তাভিত্তিক তুলনামূলক সমন্বিত পারফরম্যান্স বিবরণী
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              সকল মাঠ কর্মকর্তার সাপ্তাহিক ঋণ আদায়, বিতরণ, বকেয়া এবং আদায় হারের সার্বিক চিত্র
            </p>
          </div>
          <div className="text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs">
            শাখার সার্বিক আদায় হার:{" "}
            <span className={grandTotal.recoveryRatePercent >= 99 ? "text-emerald-600 font-bold" : "text-amber-600 font-bold"}>
              {toBanglaDigits(grandTotal.recoveryRatePercent)}%
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/80 text-slate-700 border-b border-slate-200 font-bold">
                <th className="py-2.5 px-3 text-center border-r border-slate-200 w-10">ক্রমিক</th>
                <th className="py-2.5 px-3 border-r border-slate-200">কর্মকর্তার নাম ও কোড</th>
                <th className="py-2.5 px-2 text-center border-r border-slate-200">সমিতি</th>
                <th className="py-2.5 px-2 text-center border-r border-slate-200">ঋণী (সক্রিয়)</th>
                <th className="py-2.5 px-3 text-right border-r border-slate-200">চলতি বিতরণ (৳)</th>
                <th className="py-2.5 px-3 text-right border-r border-slate-200">মোট পাওনা (৳)</th>
                <th className="py-2.5 px-3 text-right border-r border-slate-200">মোট আদায় (৳)</th>
                <th className="py-2.5 px-2 text-center border-r border-slate-200">আদায় হার</th>
                <th className="py-2.5 px-3 text-right border-r border-slate-200">সপ্তাহ শেষে বকেয়া</th>
                <th className="py-2.5 px-3 text-right border-r border-slate-200">সঞ্চয় আদায়/ফেরত</th>
                <th className="py-2.5 px-3 text-right border-r border-slate-200">ঋণ স্থিতি (৳)</th>
                <th className="py-2.5 px-3 text-right border-r border-slate-200">নিট ক্যাশ ইনফ্লো</th>
                <th className="py-2.5 px-2 text-center">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {officers.length === 0 ? (
                <tr>
                  <td colSpan={13} className="py-8 text-center text-slate-500">
                    <p className="font-semibold text-sm text-slate-700">কোনো কর্মকর্তার তথ্য নেই (খালি শিট)</p>
                    <p className="text-xs text-slate-400 mt-1">
                      অনুগ্রহ করে &apos;কর্মকর্তা ও ডাটা এন্ট্রি এডিটর&apos; ট্যাব থেকে নতুন কর্মকর্তা বা সমিতির তথ্য যোগ করুন।
                    </p>
                  </td>
                </tr>
              ) : (
                officers.map((officer, idx) => {
                const isSelected = selectedOfficerId === officer.officerId;
                const rate = officer.recoveryRatePercent;
                const badgeColor = 
                  rate >= 99 ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                  rate >= 95 ? "bg-amber-50 text-amber-700 border-amber-200" :
                  "bg-rose-50 text-rose-700 border-rose-200";

                return (
                  <tr 
                    key={officer.officerId}
                    className={`hover:bg-blue-50/50 transition-colors ${isSelected ? "bg-blue-50/70 font-medium" : ""}`}
                  >
                    <td className="py-2.5 px-3 text-center border-r border-slate-200 text-slate-500">
                      {toBanglaDigits(idx + 1)}
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-200 font-semibold text-slate-900">
                      <div>{officer.officerName}</div>
                      <div className="text-[10px] text-slate-500 font-normal">{officer.officerCode || "FO"} • {officer.branchName}</div>
                    </td>
                    <td className="py-2.5 px-2 text-center border-r border-slate-200">
                      {toBanglaDigits(officer.samityCount)}
                    </td>
                    <td className="py-2.5 px-2 text-center border-r border-slate-200">
                      <span className="font-semibold">{toBanglaDigits(officer.activeBorrowers)}</span>
                      <span className="text-[10px] text-slate-400"> / {toBanglaDigits(officer.cumulativeBorrowers)}</span>
                    </td>
                    <td className="py-2.5 px-3 text-right border-r border-slate-200 font-semibold text-indigo-700">
                      {formatReportMoney(officer.disbursedThisWeek)}
                    </td>
                    <td className="py-2.5 px-3 text-right border-r border-slate-200 font-semibold text-amber-800">
                      {formatReportMoney(officer.totalDue)}
                    </td>
                    <td className="py-2.5 px-3 text-right border-r border-slate-200 font-bold text-teal-700">
                      {formatReportMoney(officer.totalRecovered)}
                    </td>
                    <td className="py-2.5 px-2 text-center border-r border-slate-200">
                      <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold border ${badgeColor}`}>
                        {toBanglaDigits(rate)}%
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right border-r border-slate-200 text-rose-600 font-medium">
                      {officer.overdueAmount > 0 ? (
                        <div>
                          <div>৳{formatReportMoney(officer.overdueAmount)}</div>
                          <div className="text-[10px] text-rose-400">({toBanglaDigits(officer.overdueDefaultersCount)} জন)</div>
                        </div>
                      ) : (
                        <span className="text-slate-400">০</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right border-r border-slate-200 text-slate-700">
                      <div className="text-emerald-700 font-medium">+৳{formatReportMoney(officer.savingsCollection)}</div>
                      {officer.savingsRefund > 0 && (
                        <div className="text-[10px] text-rose-500">-৳{formatReportMoney(officer.savingsRefund)}</div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right border-r border-slate-200 font-semibold text-slate-800">
                      ৳{formatReportMoney(officer.totalEndingOutstanding)}
                    </td>
                    <td className="py-2.5 px-3 text-right border-r border-slate-200 font-bold text-slate-900">
                      ৳{formatReportMoney(officer.netCashFlow)}
                    </td>
                    <td className="py-2.5 px-2 text-center">
                      <button
                        onClick={() => onSelectOfficer(officer.officerId)}
                        className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all ${
                          isSelected
                            ? "bg-blue-600 text-white shadow-xs"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {isSelected ? "বাছাইকৃত" : "বিস্তারিত"}
                      </button>
                    </td>
                  </tr>
                );
              }))}
            </tbody>
            {/* Grand Total Row */}
            <tfoot>
              <tr className="bg-slate-800 text-white font-bold border-t-2 border-slate-900 text-xs">
                <td colSpan={2} className="py-3 px-3 text-center border-r border-slate-700">
                  সর্বমোট (শাখা সমন্বিত)
                </td>
                <td className="py-3 px-2 text-center border-r border-slate-700">
                  {toBanglaDigits(grandTotal.samityCount)}
                </td>
                <td className="py-3 px-2 text-center border-r border-slate-700">
                  {toBanglaDigits(grandTotal.activeBorrowers)}
                </td>
                <td className="py-3 px-3 text-right border-r border-slate-700 text-indigo-200">
                  {formatReportMoney(grandTotal.disbursedThisWeek)}
                </td>
                <td className="py-3 px-3 text-right border-r border-slate-700 text-amber-200">
                  {formatReportMoney(grandTotal.totalDue)}
                </td>
                <td className="py-3 px-3 text-right border-r border-slate-700 text-emerald-300 font-extrabold">
                  {formatReportMoney(grandTotal.totalRecovered)}
                </td>
                <td className="py-3 px-2 text-center border-r border-slate-700 text-emerald-300">
                  {toBanglaDigits(grandTotal.recoveryRatePercent)}%
                </td>
                <td className="py-3 px-3 text-right border-r border-slate-700 text-rose-300">
                  {formatReportMoney(grandTotal.overdueAmount)}
                </td>
                <td className="py-3 px-3 text-right border-r border-slate-700 text-teal-200">
                  +৳{formatReportMoney(grandTotal.savingsCollection)}
                </td>
                <td className="py-3 px-3 text-right border-r border-slate-700">
                  ৳{formatReportMoney(grandTotal.totalEndingOutstanding)}
                </td>
                <td className="py-3 px-3 text-right border-r border-slate-700 text-amber-300 font-extrabold">
                  ৳{formatReportMoney(grandTotal.netCashFlow)}
                </td>
                <td className="py-3 px-2 text-center">
                  <button
                    onClick={() => onSelectOfficer("ALL")}
                    className="text-[11px] text-blue-200 underline hover:text-white"
                  >
                    সকল
                  </button>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Cash Flow Reconciliation Box */}
      <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 text-white rounded-xl p-5 shadow-md">
        <h4 className="text-sm font-bold text-blue-200 mb-3 flex items-center gap-2">
          <Wallet className="w-4 h-4 text-amber-400" />
          সাপ্তাহিক নগদ অর্থ স্থিতি ও প্রবাহ সমন্বয় (Cash & Bank Reconciliation)
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-xs">
          <div className="bg-white/10 p-2.5 rounded-lg border border-white/10">
            <div className="text-white/60 text-[11px]">প্রারম্ভিক ক্যাশ স্থিতি</div>
            <div className="text-base font-bold text-white mt-1">
              ৳{formatReportMoney(reconciliation.openingCash)}
            </div>
          </div>
          <div className="bg-emerald-500/20 p-2.5 rounded-lg border border-emerald-500/30">
            <div className="text-emerald-300 text-[11px]">+ মোট ঋণ আদায়</div>
            <div className="text-base font-bold text-emerald-200 mt-1">
              ৳{formatReportMoney(reconciliation.totalLoanRecovery)}
            </div>
          </div>
          <div className="bg-teal-500/20 p-2.5 rounded-lg border border-teal-500/30">
            <div className="text-teal-300 text-[11px]">+ সঞ্চয় আমানত গ্রহণ</div>
            <div className="text-base font-bold text-teal-200 mt-1">
              ৳{formatReportMoney(reconciliation.totalSavingsDeposit)}
            </div>
          </div>
          <div className="bg-indigo-500/20 p-2.5 rounded-lg border border-indigo-500/30">
            <div className="text-indigo-300 text-[11px]">= সর্বমোট নগদ জমা</div>
            <div className="text-base font-bold text-indigo-100 mt-1">
              ৳{formatReportMoney(reconciliation.totalInflow)}
            </div>
          </div>
          <div className="bg-rose-500/20 p-2.5 rounded-lg border border-rose-500/30">
            <div className="text-rose-300 text-[11px]">- চলতি ঋণ বিতরণ</div>
            <div className="text-base font-bold text-rose-200 mt-1">
              ৳{formatReportMoney(reconciliation.totalDisbursed)}
            </div>
          </div>
          <div className="bg-rose-500/20 p-2.5 rounded-lg border border-rose-500/30">
            <div className="text-rose-300 text-[11px]">- সঞ্চয় ফেরত প্রদান</div>
            <div className="text-base font-bold text-rose-200 mt-1">
              ৳{formatReportMoney(reconciliation.totalSavingsRefund)}
            </div>
          </div>
          <div className="bg-amber-500/30 p-2.5 rounded-lg border border-amber-400/50">
            <div className="text-amber-300 text-[11px]">= সমাপনী ক্যাশ স্থিতি</div>
            <div className="text-base font-extrabold text-amber-200 mt-1">
              ৳{formatReportMoney(reconciliation.closingCash)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
