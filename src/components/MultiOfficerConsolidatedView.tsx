"use client";

import React from "react";
import { 
  Users, 
  Wallet, 
  AlertCircle, 
  CheckCircle2, 
  ArrowUpRight, 
  BadgePercent,
  UserPlus,
  Edit3
} from "lucide-react";
import { ConsolidatedReportResult } from "@/lib/report-engine";
import { formatReportMoney, toBanglaDigits } from "@/lib/date-utils";

interface MultiOfficerConsolidatedProps {
  consolidatedData: ConsolidatedReportResult;
  selectedOfficerId: string;
  onSelectOfficer: (officerId: string) => void;
  onOpenAddOfficer: () => void;
  onManageOfficer: (officerId: string) => void;
}

export const MultiOfficerConsolidatedView: React.FC<MultiOfficerConsolidatedProps> = ({
  consolidatedData,
  selectedOfficerId,
  onSelectOfficer,
  onOpenAddOfficer,
  onManageOfficer,
}) => {
  const { officers, grandTotal } = consolidatedData;

  return (
    <div className="space-y-4 bg-[#FAF7F2] text-black">
      {/* Top KPI Cards (Black text, white bg, thin clean borders) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
        <div className="bg-white p-3 rounded-lg border border-black flex flex-col justify-between">
          <div className="text-black text-xs font-semibold">মাঠ কর্মকর্তা</div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-xl font-bold text-black">
              {toBanglaDigits(grandTotal.totalOfficers)}
            </span>
            <span className="text-xs text-black">জন</span>
          </div>
          <div className="text-[10px] text-black mt-0.5">
            মোট {toBanglaDigits(grandTotal.samityCount)} টি সমিতি
          </div>
        </div>

        <div className="bg-white p-3 rounded-lg border border-black flex flex-col justify-between">
          <div className="text-black text-xs font-semibold">সক্রিয় ঋণী সংখ্যা</div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-xl font-bold text-black">
              {toBanglaDigits(grandTotal.activeBorrowers)}
            </span>
            <span className="text-xs text-black">জন</span>
          </div>
          <div className="text-[10px] text-black mt-0.5">
            + {toBanglaDigits(grandTotal.newBorrowersThisWeek)} জন নতুন ঋণী
          </div>
        </div>

        <div className="bg-white p-3 rounded-lg border border-black flex flex-col justify-between">
          <div className="text-black text-xs font-semibold">এ সপ্তাহে ঋণ বিতরণ</div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-xs text-black">৳</span>
            <span className="text-lg font-bold text-black">
              {formatReportMoney(grandTotal.disbursedThisWeek)}
            </span>
          </div>
          <div className="text-[10px] text-black mt-0.5">
            ধার্য্য: ৳{formatReportMoney(grandTotal.serviceChargeAssessed)}
          </div>
        </div>

        <div className="bg-white p-3 rounded-lg border border-black flex flex-col justify-between">
          <div className="text-black text-xs font-semibold">চলতি সপ্তাহের পাওনা</div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-xs text-black">৳</span>
            <span className="text-lg font-bold text-black">
              {formatReportMoney(grandTotal.totalDue)}
            </span>
          </div>
          <div className="text-[10px] text-black mt-0.5">
            আসল: ৳{formatReportMoney(grandTotal.duePrincipal)} | সুদ: ৳{formatReportMoney(grandTotal.dueInterest)}
          </div>
        </div>

        <div className="bg-white p-3 rounded-lg border border-black flex flex-col justify-between">
          <div className="text-black text-xs font-semibold">চলতি সপ্তাহের মোট আদায়</div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-xs text-black">৳</span>
            <span className="text-lg font-bold text-black">
              {formatReportMoney(grandTotal.totalRecovered)}
            </span>
          </div>
          <div className="text-[10px] font-bold text-black mt-0.5">
            আদায় হার {toBanglaDigits(grandTotal.recoveryRatePercent)}%
          </div>
        </div>

        <div className="bg-white p-3 rounded-lg border border-black flex flex-col justify-between">
          <div className="text-black text-xs font-semibold">সপ্তাহ শেষে বকেয়া</div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-xs text-black">৳</span>
            <span className="text-lg font-bold text-black">
              {formatReportMoney(grandTotal.overdueAmount)}
            </span>
          </div>
          <div className="text-[10px] text-black mt-0.5">
            খেলাপী: {toBanglaDigits(grandTotal.overdueDefaultersCount)} জন
          </div>
        </div>
      </div>

      {/* Multi-Officer Comparative Summary Table (Clean Black & White, Table-Fixed, No Sideways Scroll) */}
      <div className="bg-white border border-black overflow-hidden">
        <div className="px-3 py-2 bg-white border-b border-black flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-black">
              কর্মকর্তাভিত্তিক তুলনামূলক সমন্বিত পারফরম্যান্স বিবরণী
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-xs font-bold text-black border border-black px-2 py-1 bg-white">
              শাখার আদায় হার: {toBanglaDigits(grandTotal.recoveryRatePercent)}%
            </div>
            <button
              onClick={onOpenAddOfficer}
              className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-100 text-black border border-black rounded text-xs font-bold transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>মাঠ কর্মকর্তা যোগ</span>
            </button>
          </div>
        </div>

        <div className="w-full overflow-hidden">
          <table className="table-fixed w-full text-xs text-left border-collapse text-black bg-white">
            <colgroup>
              <col style={{ width: "4%" }} />   {/* ক্র: */}
              <col style={{ width: "16%" }} />  {/* নাম ও কোড */}
              <col style={{ width: "5%" }} />   {/* সমিতি */}
              <col style={{ width: "7%" }} />   {/* ঋণী */}
              <col style={{ width: "10%" }} />  {/* বিতরণ */}
              <col style={{ width: "10%" }} />  {/* পাওনা */}
              <col style={{ width: "10%" }} />  {/* আদায় */}
              <col style={{ width: "6%" }} />   {/* হার */}
              <col style={{ width: "8%" }} />   {/* বকেয়া */}
              <col style={{ width: "8%" }} />   {/* সঞ্চয় */}
              <col style={{ width: "9%" }} />   {/* স্থিতি */}
              <col style={{ width: "7%" }} />   {/* অ্যাকশন */}
            </colgroup>
            <thead>
              <tr className="bg-white text-black border-b border-black font-bold text-center text-[10px] sm:text-xs">
                <th className="py-1.5 px-1 border-r border-black">ক্র:</th>
                <th className="py-1.5 px-2 border-r border-black text-left">কর্মকর্তার নাম ও কোড</th>
                <th className="py-1.5 px-1 border-r border-black">সমিতি</th>
                <th className="py-1.5 px-1 border-r border-black">ঋণী</th>
                <th className="py-1.5 px-2 text-right border-r border-black">চলতি বিতরণ (৳)</th>
                <th className="py-1.5 px-2 text-right border-r border-black">মোট পাওনা (৳)</th>
                <th className="py-1.5 px-2 text-right border-r border-black">মোট আদায় (৳)</th>
                <th className="py-1.5 px-1 border-r border-black">আদায় হার</th>
                <th className="py-1.5 px-2 text-right border-r border-black">বকেয়া (৳)</th>
                <th className="py-1.5 px-2 text-right border-r border-black">সঞ্চয় আদায়</th>
                <th className="py-1.5 px-2 text-right border-r border-black">ঋণ স্থিতি (৳)</th>
                <th className="py-1.5 px-1 text-center">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black">
              {officers.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-8 text-center text-black">
                    <p className="font-bold text-xs text-black">কোনো কর্মকর্তার তথ্য নেই (খালি শিট)</p>
                    <p className="text-[10px] text-black mt-0.5 mb-2">
                      নতুন মাঠ কর্মকর্তা ও তাদের সমিতি যোগ করতে নিচের বাটনে ক্লিক করুন।
                    </p>
                    <button
                      onClick={onOpenAddOfficer}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-white hover:bg-slate-100 text-black border border-black rounded text-xs font-bold transition-colors"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      মাঠ কর্মকর্তা যোগ করুন
                    </button>
                  </td>
                </tr>
              ) : (
                officers.map((officer, idx) => {
                  const isSelected = selectedOfficerId === officer.officerId;

                  return (
                    <tr 
                      key={officer.officerId}
                      className={`hover:bg-slate-50 transition-colors border-b border-black text-[10px] sm:text-xs ${
                        isSelected ? "bg-slate-100 font-bold" : ""
                      }`}
                    >
                      <td className="py-1.5 px-1 text-center border-r border-black font-medium">
                        {toBanglaDigits(idx + 1)}
                      </td>
                      <td className="py-1.5 px-2 border-r border-black font-semibold truncate text-left" title={officer.officerName}>
                        <div>{toBanglaDigits(officer.officerName)}</div>
                        <div className="text-[9px] text-black font-normal">{officer.officerCode || "FO"}</div>
                      </td>
                      <td className="py-1.5 px-1 text-center border-r border-black">
                        {toBanglaDigits(officer.samityCount)}
                      </td>
                      <td className="py-1.5 px-1 text-center border-r border-black">
                        <span className="font-semibold">{toBanglaDigits(officer.activeBorrowers)}</span>
                      </td>
                      <td className="py-1.5 px-2 text-right border-r border-black font-semibold">
                        {formatReportMoney(officer.disbursedThisWeek)}
                      </td>
                      <td className="py-1.5 px-2 text-right border-r border-black font-semibold">
                        {formatReportMoney(officer.totalDue)}
                      </td>
                      <td className="py-1.5 px-2 text-right border-r border-black font-bold">
                        {formatReportMoney(officer.totalRecovered)}
                      </td>
                      <td className="py-1.5 px-1 text-center border-r border-black font-bold">
                        {toBanglaDigits(officer.recoveryRatePercent)}%
                      </td>
                      <td className="py-1.5 px-2 text-right border-r border-black font-medium">
                        {officer.overdueAmount > 0 ? formatReportMoney(officer.overdueAmount) : "০"}
                      </td>
                      <td className="py-1.5 px-2 text-right border-r border-black font-medium">
                        {formatReportMoney(officer.savingsCollection)}
                      </td>
                      <td className="py-1.5 px-2 text-right border-r border-black font-semibold">
                        {formatReportMoney(officer.totalEndingOutstanding)}
                      </td>
                      <td className="py-1.5 px-1 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => onManageOfficer(officer.officerId)}
                            className="px-1.5 py-0.5 rounded text-[10px] font-bold border border-black bg-white hover:bg-slate-100 text-black transition-colors"
                            title="সমিতি ও কিস্তির তথ্য সম্পাদনা"
                          >
                            এন্ট্রি
                          </button>
                          <button
                            onClick={() => onSelectOfficer(officer.officerId)}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border border-black transition-colors ${
                              isSelected
                                ? "bg-black text-white"
                                : "bg-white text-black hover:bg-slate-100"
                            }`}
                          >
                            {isSelected ? "বাছাইকৃত" : "২৭-কলাম"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            {/* Grand Total Row */}
            {officers.length > 0 && (
              <tfoot>
                <tr className="bg-white text-black font-bold border-t-2 border-black text-xs">
                  <td colSpan={2} className="py-2 px-2 text-center border-r border-black font-bold">
                    সর্বমোট
                  </td>
                  <td className="py-2 px-1 text-center border-r border-black">
                    {toBanglaDigits(grandTotal.samityCount)}
                  </td>
                  <td className="py-2 px-1 text-center border-r border-black">
                    {toBanglaDigits(grandTotal.activeBorrowers)}
                  </td>
                  <td className="py-2 px-2 text-right border-r border-black font-bold">
                    {formatReportMoney(grandTotal.disbursedThisWeek)}
                  </td>
                  <td className="py-2 px-2 text-right border-r border-black font-bold">
                    {formatReportMoney(grandTotal.totalDue)}
                  </td>
                  <td className="py-2 px-2 text-right border-r border-black font-extrabold">
                    {formatReportMoney(grandTotal.totalRecovered)}
                  </td>
                  <td className="py-2 px-1 text-center border-r border-black font-bold">
                    {toBanglaDigits(grandTotal.recoveryRatePercent)}%
                  </td>
                  <td className="py-2 px-2 text-right border-r border-black font-bold">
                    {formatReportMoney(grandTotal.overdueAmount)}
                  </td>
                  <td className="py-2 px-2 text-right border-r border-black font-bold">
                    {formatReportMoney(grandTotal.savingsCollection)}
                  </td>
                  <td className="py-2 px-2 text-right border-r border-black font-bold">
                    {formatReportMoney(grandTotal.totalEndingOutstanding)}
                  </td>
                  <td className="py-2 px-1 text-center font-bold">
                    <button
                      onClick={() => onSelectOfficer("ALL")}
                      className="text-[10px] underline font-bold"
                    >
                      সকল
                    </button>
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
};
