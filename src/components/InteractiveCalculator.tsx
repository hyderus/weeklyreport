"use client";

import React, { useState } from "react";
import { Calculator, Plus, Trash2, RefreshCw, CheckCircle2 } from "lucide-react";
import { calculateWeeklyLoanSchedule, LoanCalculationResult } from "@/lib/loan-calculator";
import { toBanglaDigits, formatReportMoney } from "@/lib/date-utils";

export const InteractiveCalculator: React.FC = () => {
  const [loanAmount, setLoanAmount] = useState<number>(50000);
  const [interestRate, setInterestRate] = useState<number>(12.7);
  const [durationWeeks, setDurationWeeks] = useState<number>(46);
  const [customWeekly, setCustomWeekly] = useState<number | undefined>(undefined);

  const calcResult: LoanCalculationResult = calculateWeeklyLoanSchedule({
    loanAmount,
    interestRate,
    durationWeeks,
    weeklyPayment: customWeekly,
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
      <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
        <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
          <Calculator className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-800">
            মাইক্রোফিন্যান্স ঋণ কিস্তি ও শিডিউল ক্যালকুলেটর (MRA Standard)
          </h3>
          <p className="text-xs text-slate-500">
            ঋণের পরিমাণ, সুদের হার এবং মেয়াদের ভিত্তিতে সাপ্তাহিক কিস্তি এবং আসল-সুদের স্বয়ংক্রিয় বিভাজন
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            ঋণের মূল পরিমাণ (টাকা)
          </label>
          <input
            type="number"
            value={loanAmount}
            onChange={(e) => setLoanAmount(Number(e.target.value) || 0)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="উদাহরণ: 50000"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            সার্ভিস চার্জ / সুদের হার (%)
          </label>
          <input
            type="number"
            step="0.1"
            value={interestRate}
            onChange={(e) => setInterestRate(Number(e.target.value) || 0)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="12.7"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            মেয়াদ (সপ্তাহ)
          </label>
          <input
            type="number"
            value={durationWeeks}
            onChange={(e) => setDurationWeeks(Number(e.target.value) || 46)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="46"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            কাস্টম সাপ্তাহিক কিস্তি (ঐচ্ছিক)
          </label>
          <input
            type="number"
            value={customWeekly || ""}
            onChange={(e) => setCustomWeekly(e.target.value ? Number(e.target.value) : undefined)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder={`স্বয়ংক্রিয়: ${calcResult.weeklyPayment}`}
          />
        </div>
      </div>

      {/* Results Overview */}
      {calcResult.isValid ? (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-center">
            <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
              <span className="text-[11px] text-slate-500">মূল ঋণ (আসল)</span>
              <p className="text-sm font-bold text-slate-800 mt-1">৳{formatReportMoney(calcResult.principal)}</p>
            </div>
            <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
              <span className="text-[11px] text-slate-500">মোট সার্ভিস চার্জ</span>
              <p className="text-sm font-bold text-indigo-700 mt-1">৳{formatReportMoney(calcResult.interest)}</p>
            </div>
            <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
              <span className="text-[11px] text-slate-500">সর্বমোট প্রদেয়</span>
              <p className="text-sm font-bold text-amber-800 mt-1">৳{formatReportMoney(calcResult.totalRepayment)}</p>
            </div>
            <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
              <span className="text-[11px] text-slate-500">নিয়মিত সাপ্তাহিক কিস্তি</span>
              <p className="text-sm font-bold text-teal-700 mt-1">৳{formatReportMoney(calcResult.weeklyPayment)} /সপ্তাহ</p>
            </div>
            <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
              <span className="text-[11px] text-slate-500">শেষ সপ্তাহের সমন্বয় কিস্তি</span>
              <p className="text-sm font-bold text-blue-700 mt-1">৳{formatReportMoney(calcResult.finalPayment)}</p>
            </div>
            <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
              <span className="text-[11px] text-slate-500">কল্যাণ তহবিল ও ফি</span>
              <p className="text-sm font-bold text-slate-600 mt-1">৳{formatReportMoney(calcResult.welfareFund + calcResult.processingFee)}</p>
            </div>
          </div>

          {/* Sample First 6 Weeks Schedule Preview */}
          <div className="mt-4 pt-4 border-t border-slate-200">
            <h4 className="text-xs font-bold text-slate-700 mb-2">
              সাপ্তাহিক কিস্তি বিভাজন নমুনা (প্রথম ৫ সপ্তাহ ও শেষ সপ্তাহ):
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-center border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-200 text-slate-800 font-bold">
                    <th className="border border-slate-300 py-1.5 px-2">কিস্তি নং</th>
                    <th className="border border-slate-300 py-1.5 px-3">প্রদেয় তারিখ</th>
                    <th className="border border-slate-300 py-1.5 px-3">আসল অংশ (৳)</th>
                    <th className="border border-slate-300 py-1.5 px-3">সুদ অংশ (৳)</th>
                    <th className="border border-slate-300 py-1.5 px-3 font-bold">মোট কিস্তি (৳)</th>
                    <th className="border border-slate-300 py-1.5 px-3">অবশিষ্ট স্থিতি (৳)</th>
                  </tr>
                </thead>
                <tbody>
                  {calcResult.schedule.slice(0, 5).map((item) => (
                    <tr key={item.installmentNo} className="hover:bg-white bg-slate-50/50">
                      <td className="border border-slate-300 py-1 px-2 font-medium">{toBanglaDigits(item.installmentNo)}</td>
                      <td className="border border-slate-300 py-1 px-3 text-slate-600">
                        সপ্তাহ {toBanglaDigits(item.installmentNo)}
                      </td>
                      <td className="border border-slate-300 py-1 px-3 text-emerald-700 font-semibold">{formatReportMoney(item.principalExpected)}</td>
                      <td className="border border-slate-300 py-1 px-3 text-amber-700">{formatReportMoney(item.interestExpected)}</td>
                      <td className="border border-slate-300 py-1 px-3 font-bold text-slate-900">{formatReportMoney(item.totalExpected)}</td>
                      <td className="border border-slate-300 py-1 px-3 text-slate-700">{formatReportMoney(item.remainingTotal)}</td>
                    </tr>
                  ))}
                  {/* Last week preview */}
                  {calcResult.schedule.length > 5 && (
                    <tr className="bg-blue-50/70 font-semibold">
                      <td className="border border-slate-300 py-1 px-2 text-blue-900">
                        {toBanglaDigits(calcResult.schedule[calcResult.schedule.length - 1].installmentNo)} (চূড়ান্ত)
                      </td>
                      <td className="border border-slate-300 py-1 px-3 text-blue-800">শেষ সপ্তাহ</td>
                      <td className="border border-slate-300 py-1 px-3 text-emerald-800">
                        {formatReportMoney(calcResult.schedule[calcResult.schedule.length - 1].principalExpected)}
                      </td>
                      <td className="border border-slate-300 py-1 px-3 text-amber-800">
                        {formatReportMoney(calcResult.schedule[calcResult.schedule.length - 1].interestExpected)}
                      </td>
                      <td className="border border-slate-300 py-1 px-3 font-extrabold text-blue-950">
                        {formatReportMoney(calcResult.schedule[calcResult.schedule.length - 1].totalExpected)}
                      </td>
                      <td className="border border-slate-300 py-1 px-3 text-emerald-700 font-bold">০ (পরিশোধ)</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-sm">
          {calcResult.errorMessage}
        </div>
      )}
    </div>
  );
};
