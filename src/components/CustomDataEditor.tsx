"use client";

import React, { useState } from "react";
import { Plus, Trash2, Edit2, Check, RefreshCw } from "lucide-react";
import { OfficerDataset } from "@/lib/sample-data";
import { toBanglaDigits, formatReportMoney } from "@/lib/date-utils";

interface CustomDataEditorProps {
  officersData: OfficerDataset[];
  onUpdateOfficersData: (newData: OfficerDataset[]) => void;
  onResetToSample: () => void;
}

export const CustomDataEditor: React.FC<CustomDataEditorProps> = ({
  officersData,
  onUpdateOfficersData,
  onResetToSample,
}) => {
  const [newOfficerName, setNewOfficerName] = useState("");
  const [newOfficerCode, setNewOfficerCode] = useState("");
  const [newBranchName, setNewBranchName] = useState("মিরপুর শাখা (০১)");

  const handleAddOfficer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOfficerName.trim()) return;

    const id = `fo-${Date.now()}`;
    const code = newOfficerCode.trim() || `FO-${officersData.length + 101}`;

    const newOfficer: OfficerDataset = {
      officerId: id,
      officerName: newOfficerName.trim(),
      officerCode: code,
      branchName: newBranchName.trim(),
      phone: "০১৭xxxxxxxx",
      rows: [
        {
          id: `s-${Date.now()}-1`,
          samityOrOfficerName: `${newOfficerName.trim()} - সমিতি ১`,
          samityCode: `${code}-01`,
          officerId: id,
          officerName: newOfficerName.trim(),
          samityCount: 1,
          cumulativeBorrowers: 25,
          activeBorrowers: 22,
          thisWeekNewBorrowers: 1,
          thisWeekDefaulters: 0,
          pastDisbursedPrincipal: 600000,
          startOverdueCount: 0,
          startOverdueAmount: 0,
          openingPrincipal: 350000,
          openingInterest: 44450,
          duePrincipal: 17500,
          dueInterest: 2222,
          recoveredAdvance: 500,
          recoveredArrear: 0,
          recoveredTotal: 20222,
          disbursedThisWeek: 40000,
          serviceChargeAssessed: 5080,
          endingPrincipal: 372500,
          endingInterest: 47308,
          endingOverdueCount: 0,
          endingOverdueAmount: 0,
          closedThisWeekCount: 1,
          closedThisWeekAmount: 20000,
          closedCumulativeCount: 3,
          closedCumulativeAmount: 70000,
          savingsCollection: 4500,
          savingsRefund: 500,
          endingSavingsBalance: 95000,
        },
      ],
    };

    onUpdateOfficersData([...officersData, newOfficer]);
    setNewOfficerName("");
    setNewOfficerCode("");
  };

  const handleDeleteOfficer = (officerId: string) => {
    if (officersData.length <= 1) {
      alert("কমপক্ষে একজন কর্মকর্তা থাকতে হবে!");
      return;
    }
    if (confirm("আপনি কি নিশ্চিত এই কর্মকর্তা এবং তার সমিতি তালিকা মুছে ফেলতে চান?")) {
      onUpdateOfficersData(officersData.filter((o) => o.officerId !== officerId));
    }
  };

  const handleUpdateRowAmount = (
    officerIndex: number,
    rowIndex: number,
    field: "disbursedThisWeek" | "recoveredTotal" | "duePrincipal" | "dueInterest" | "savingsCollection",
    val: number
  ) => {
    const updated = [...officersData];
    const targetRow = { ...updated[officerIndex].rows[rowIndex] };

    targetRow[field] = val;

    // Recalculate ending balances
    const totalDue = (targetRow.duePrincipal || 0) + (targetRow.dueInterest || 0);
    const pRatio = totalDue > 0 ? (targetRow.duePrincipal || 0) / totalDue : 0.88;
    const recP = Math.round((targetRow.recoveredTotal || 0) * pRatio);
    const recI = (targetRow.recoveredTotal || 0) - recP;

    targetRow.endingPrincipal = Math.max(
      0,
      (targetRow.openingPrincipal || 0) + (targetRow.disbursedThisWeek || 0) - recP
    );
    targetRow.endingInterest = Math.max(
      0,
      (targetRow.openingInterest || 0) + (targetRow.serviceChargeAssessed || 0) - recI
    );

    // Overdue adjustment
    if (targetRow.recoveredTotal < totalDue) {
      targetRow.endingOverdueAmount = totalDue - targetRow.recoveredTotal;
      targetRow.endingOverdueCount = 1;
    } else {
      targetRow.endingOverdueAmount = 0;
      targetRow.endingOverdueCount = 0;
    }

    updated[officerIndex].rows[rowIndex] = targetRow;
    onUpdateOfficersData(updated);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">
            মাঠ কর্মকর্তা ও সমিতি তথ্য এন্ট্রি / সম্পাদনা প্যানেল
          </h3>
          <p className="text-xs text-slate-500">
            এখানে নতুন কর্মকর্তা যোগ করতে পারেন অথবা বিদ্যমান কর্মকর্তাদের চলতি সপ্তাহের আদায়-বিতরণের অংক সরাসরি পরিবর্তন করতে পারেন
          </p>
        </div>
        <button
          onClick={onResetToSample}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          নমুনা ডাটায় রিসেট করুন
        </button>
      </div>

      {/* Add New Officer Form */}
      <form onSubmit={handleAddOfficer} className="bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div className="text-xs font-bold text-slate-700 mb-2">নতুন মাঠ কর্মকর্তা যুক্ত করুন:</div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <input
              type="text"
              value={newOfficerName}
              onChange={(e) => setNewOfficerName(e.target.value)}
              placeholder="কর্মকর্তার পুরো নাম *"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <input
              type="text"
              value={newOfficerCode}
              onChange={(e) => setNewOfficerCode(e.target.value)}
              placeholder="কোড (যেমন FO-104)"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <input
              type="text"
              value={newBranchName}
              onChange={(e) => setNewBranchName(e.target.value)}
              placeholder="শাখার নাম"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <button
              type="submit"
              className="w-full h-full flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs py-2 px-4 rounded-lg shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              কর্মকর্তা যোগ করুন
            </button>
          </div>
        </div>
      </form>

      {/* Officer Editable Rows */}
      <div className="space-y-4">
        {officersData.map((officer, oIdx) => (
          <div key={officer.officerId} className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <div className="bg-slate-100 px-4 py-2.5 flex items-center justify-between border-b border-slate-200">
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs text-slate-800">
                  {toBanglaDigits(oIdx + 1)}. {officer.officerName}
                </span>
                <span className="text-[10px] bg-white border border-slate-300 px-2 py-0.5 rounded text-slate-600">
                  {officer.officerCode}
                </span>
                <span className="text-[11px] text-slate-500">• {officer.branchName}</span>
              </div>
              <button
                onClick={() => handleDeleteOfficer(officer.officerId)}
                className="text-rose-600 hover:text-rose-800 text-xs flex items-center gap-1 font-semibold p-1 rounded hover:bg-rose-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                মুছুন
              </button>
            </div>

            <div className="overflow-x-auto p-2">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-200 text-[11px]">
                    <th className="py-1.5 px-2">সমিতির নাম</th>
                    <th className="py-1.5 px-2 text-right">এ সপ্তাহে বিতরণ (৳)</th>
                    <th className="py-1.5 px-2 text-right">পাওনা আসল (৳)</th>
                    <th className="py-1.5 px-2 text-right">পাওনা সুদ (৳)</th>
                    <th className="py-1.5 px-2 text-right">মোট আদায় (৳)</th>
                    <th className="py-1.5 px-2 text-right">সঞ্চয় জমা (৳)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {officer.rows.map((row, rIdx) => (
                    <tr key={row.id}>
                      <td className="py-1.5 px-2 font-medium text-slate-800">
                        {row.samityOrOfficerName}
                      </td>
                      <td className="py-1.5 px-2 text-right">
                        <input
                          type="number"
                          value={row.disbursedThisWeek}
                          onChange={(e) =>
                            handleUpdateRowAmount(oIdx, rIdx, "disbursedThisWeek", Number(e.target.value) || 0)
                          }
                          className="w-24 text-right px-1.5 py-1 border border-slate-300 rounded text-xs font-semibold text-indigo-700"
                        />
                      </td>
                      <td className="py-1.5 px-2 text-right">
                        <input
                          type="number"
                          value={row.duePrincipal}
                          onChange={(e) =>
                            handleUpdateRowAmount(oIdx, rIdx, "duePrincipal", Number(e.target.value) || 0)
                          }
                          className="w-20 text-right px-1.5 py-1 border border-slate-300 rounded text-xs text-amber-800"
                        />
                      </td>
                      <td className="py-1.5 px-2 text-right">
                        <input
                          type="number"
                          value={row.dueInterest}
                          onChange={(e) =>
                            handleUpdateRowAmount(oIdx, rIdx, "dueInterest", Number(e.target.value) || 0)
                          }
                          className="w-20 text-right px-1.5 py-1 border border-slate-300 rounded text-xs text-amber-700"
                        />
                      </td>
                      <td className="py-1.5 px-2 text-right">
                        <input
                          type="number"
                          value={row.recoveredTotal}
                          onChange={(e) =>
                            handleUpdateRowAmount(oIdx, rIdx, "recoveredTotal", Number(e.target.value) || 0)
                          }
                          className="w-24 text-right px-1.5 py-1 border border-teal-400 bg-teal-50/40 rounded text-xs font-bold text-teal-800"
                        />
                      </td>
                      <td className="py-1.5 px-2 text-right">
                        <input
                          type="number"
                          value={row.savingsCollection || 0}
                          onChange={(e) =>
                            handleUpdateRowAmount(oIdx, rIdx, "savingsCollection", Number(e.target.value) || 0)
                          }
                          className="w-20 text-right px-1.5 py-1 border border-slate-300 rounded text-xs text-emerald-700"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
