"use client";

import React, { useState } from "react";
import { Plus, Trash2, RefreshCw, Eraser, Layers } from "lucide-react";
import { OfficerDataset } from "@/lib/sample-data";
import { toBanglaDigits } from "@/lib/date-utils";

interface CustomDataEditorProps {
  officersData: OfficerDataset[];
  onUpdateOfficersData: (newData: OfficerDataset[]) => void;
  onPurgeAll: () => void;
  onLoadDemo: () => void;
}

export const CustomDataEditor: React.FC<CustomDataEditorProps> = ({
  officersData,
  onUpdateOfficersData,
  onPurgeAll,
  onLoadDemo,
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
          samityOrOfficerName: `${toBanglaDigits(newOfficerName.trim())} - সমিতি ১`,
          samityCode: `${code}-01`,
          officerId: id,
          officerName: toBanglaDigits(newOfficerName.trim()),
          samityCount: 1,
          cumulativeBorrowers: 20,
          activeBorrowers: 18,
          thisWeekNewBorrowers: 0,
          thisWeekDefaulters: 0,
          pastDisbursedPrincipal: 400000,
          startOverdueCount: 0,
          startOverdueAmount: 0,
          openingPrincipal: 250000,
          openingInterest: 31750,
          duePrincipal: 12500,
          dueInterest: 1588,
          recoveredAdvance: 0,
          recoveredArrear: 0,
          recoveredTotal: 14088,
          disbursedThisWeek: 0,
          serviceChargeAssessed: 0,
          endingPrincipal: 237500,
          endingInterest: 30162,
          endingOverdueCount: 0,
          endingOverdueAmount: 0,
          closedThisWeekCount: 0,
          closedThisWeekAmount: 0,
          closedCumulativeCount: 2,
          closedCumulativeAmount: 50000,
          savingsCollection: 3500,
          savingsRefund: 0,
          endingSavingsBalance: 75000,
        },
      ],
    };

    onUpdateOfficersData([...officersData, newOfficer]);
    setNewOfficerName("");
    setNewOfficerCode("");
  };

  const handleAddSamityToOfficer = (officerIndex: number) => {
    const updated = [...officersData];
    const officer = updated[officerIndex];
    const newSamityNum = officer.rows.length + 1;
    const newSamity = {
      id: `s-${Date.now()}-${newSamityNum}`,
      samityOrOfficerName: `${toBanglaDigits(officer.officerName)} - সমিতি ${toBanglaDigits(newSamityNum)}`,
      samityCode: `${officer.officerCode || "FO"}-0${newSamityNum}`,
      officerId: officer.officerId,
      officerName: officer.officerName,
      samityCount: 1,
      cumulativeBorrowers: 20,
      activeBorrowers: 18,
      thisWeekNewBorrowers: 0,
      thisWeekDefaulters: 0,
      pastDisbursedPrincipal: 300000,
      startOverdueCount: 0,
      startOverdueAmount: 0,
      openingPrincipal: 180000,
      openingInterest: 22860,
      duePrincipal: 9000,
      dueInterest: 1143,
      recoveredAdvance: 0,
      recoveredArrear: 0,
      recoveredTotal: 10143,
      disbursedThisWeek: 0,
      serviceChargeAssessed: 0,
      endingPrincipal: 171000,
      endingInterest: 21717,
      endingOverdueCount: 0,
      endingOverdueAmount: 0,
      closedThisWeekCount: 0,
      closedThisWeekAmount: 0,
      closedCumulativeCount: 1,
      closedCumulativeAmount: 25000,
      savingsCollection: 2500,
      savingsRefund: 0,
      endingSavingsBalance: 50000,
    };

    officer.rows.push(newSamity);
    onUpdateOfficersData(updated);
  };

  const handleDeleteOfficer = (officerId: string) => {
    if (confirm("আপনি কি নিশ্চিত এই কর্মকর্তা এবং তার সমিতি তালিকা মুছে ফেলতে চান?")) {
      onUpdateOfficersData(officersData.filter((o) => o.officerId !== officerId));
    }
  };

  const handleDeleteSamity = (officerIndex: number, rowIndex: number) => {
    const updated = [...officersData];
    if (updated[officerIndex].rows.length <= 1) {
      if (confirm("এটি এই কর্মকর্তার একমাত্র সমিতি। সমিতি মুছে ফেললে কর্মকর্তাও মুছে যাবে। অগ্রসর হবেন?")) {
        onUpdateOfficersData(updated.filter((_, idx) => idx !== officerIndex));
      }
      return;
    }
    updated[officerIndex].rows.splice(rowIndex, 1);
    onUpdateOfficersData(updated);
  };

  const handleUpdateRowAmount = (
    officerIndex: number,
    rowIndex: number,
    field: "disbursedThisWeek" | "recoveredTotal" | "duePrincipal" | "dueInterest" | "savingsCollection" | "samityOrOfficerName",
    val: any
  ) => {
    const updated = [...officersData];
    const targetRow = { ...updated[officerIndex].rows[rowIndex] };

    (targetRow as any)[field] = field === "samityOrOfficerName" ? toBanglaDigits(val) : val;

    if (field !== "samityOrOfficerName") {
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

      if (targetRow.recoveredTotal < totalDue) {
        targetRow.endingOverdueAmount = totalDue - targetRow.recoveredTotal;
        targetRow.endingOverdueCount = 1;
      } else {
        targetRow.endingOverdueAmount = 0;
        targetRow.endingOverdueCount = 0;
      }
    }

    updated[officerIndex].rows[rowIndex] = targetRow;
    onUpdateOfficersData(updated);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
      {/* Header bar with Purge and Demo controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">
            মাঠ কর্মকর্তা ও সমিতি ডাটা এন্ট্রি / সম্পাদনা প্যানেল
          </h3>
          <p className="text-xs text-slate-500">
            এখানে আপনার বাস্তব ফিল্ড অফিসার ও সমিতির তথ্য যোগ করুন অথবা সরাসরি অংক এডিট করুন
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onPurgeAll}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold rounded-lg transition-colors"
          >
            <Eraser className="w-3.5 h-3.5" />
            সমস্ত ডাটা মুছুন (Purge All)
          </button>
          <button
            onClick={onLoadDemo}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            নমুনা ডেমো লোড করুন
          </button>
        </div>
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
              placeholder="কর্মকর্তার নাম *"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <input
              type="text"
              value={newOfficerCode}
              onChange={(e) => setNewOfficerCode(e.target.value)}
              placeholder="কোড (যেমন FO-101)"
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

      {/* Empty State when no officers */}
      {officersData.length === 0 ? (
        <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-xl">
          <Layers className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <h4 className="font-semibold text-sm text-slate-700">কোনো কর্মকর্তার ডাটা নেই (Purged)</h4>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            উপরের ফর্মে কর্মকর্তার নাম ও কোড লিখে &apos;কর্মকর্তা যোগ করুন&apos; বাটনে চাপুন অথবা পরীক্ষার জন্য &apos;নমুনা ডেমো লোড করুন&apos; ক্লিক করুন।
          </p>
        </div>
      ) : (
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
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleAddSamityToOfficer(oIdx)}
                    className="text-blue-600 hover:text-blue-800 text-xs flex items-center gap-1 font-semibold px-2 py-1 rounded bg-blue-50 hover:bg-blue-100 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    সমিতি যোগ করুন
                  </button>
                  <button
                    onClick={() => handleDeleteOfficer(officer.officerId)}
                    className="text-rose-600 hover:text-rose-800 text-xs flex items-center gap-1 font-semibold px-2 py-1 rounded hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    মুছুন
                  </button>
                </div>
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
                      <th className="py-1.5 px-2 text-center w-10">মুছুন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {officer.rows.map((row, rIdx) => (
                      <tr key={row.id}>
                        <td className="py-1.5 px-2 font-medium text-slate-800">
                          <input
                            type="text"
                            value={row.samityOrOfficerName}
                            onChange={(e) =>
                              handleUpdateRowAmount(oIdx, rIdx, "samityOrOfficerName", e.target.value)
                            }
                            className="w-48 px-1.5 py-1 border border-slate-200 rounded text-xs text-slate-800"
                          />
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
                        <td className="py-1.5 px-2 text-center">
                          <button
                            onClick={() => handleDeleteSamity(oIdx, rIdx)}
                            className="text-slate-400 hover:text-rose-600 p-1"
                            title="সমিতি মুছুন"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
