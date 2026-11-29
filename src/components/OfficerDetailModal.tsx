"use client";

import React, { useState } from "react";
import { Plus, Trash2, X, Check, Building, Save } from "lucide-react";
import { OfficerDataset } from "@/lib/sample-data";
import { toBanglaDigits, formatReportMoney } from "@/lib/date-utils";

interface OfficerDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  officer: OfficerDataset | null;
  onUpdateOfficer: (updatedOfficer: OfficerDataset) => void;
  onDeleteOfficer: (officerId: string) => void;
}

export const OfficerDetailModal: React.FC<OfficerDetailModalProps> = ({
  isOpen,
  onClose,
  officer,
  onUpdateOfficer,
  onDeleteOfficer,
}) => {
  if (!isOpen || !officer) return null;

  const [currentOfficer, setCurrentOfficer] = useState<OfficerDataset>({ ...officer });
  const [newSamityName, setNewSamityName] = useState("");

  const handleAddSamity = () => {
    const sName = newSamityName.trim() || `${currentOfficer.officerName} - সমিতি ${toBanglaDigits(currentOfficer.rows.length + 1)}`;
    const newSamityNum = currentOfficer.rows.length + 1;
    const newSamity = {
      id: `s-${Date.now()}-${newSamityNum}`,
      samityOrOfficerName: sName,
      samityCode: `${currentOfficer.officerCode || "FO"}-0${newSamityNum}`,
      officerId: currentOfficer.officerId,
      officerName: currentOfficer.officerName,
      samityCount: 1,
      cumulativeBorrowers: 20,
      activeBorrowers: 18,
      thisWeekNewBorrowers: 0,
      thisWeekDefaulters: 0,
      pastDisbursedPrincipal: 350000,
      startOverdueCount: 0,
      startOverdueAmount: 0,
      openingPrincipal: 200000,
      openingInterest: 25400,
      duePrincipal: 10000,
      dueInterest: 1270,
      recoveredAdvance: 0,
      recoveredArrear: 0,
      recoveredTotal: 11270,
      disbursedThisWeek: 0,
      serviceChargeAssessed: 0,
      endingPrincipal: 190000,
      endingInterest: 24130,
      endingOverdueCount: 0,
      endingOverdueAmount: 0,
      closedThisWeekCount: 0,
      closedThisWeekAmount: 0,
      closedCumulativeCount: 1,
      closedCumulativeAmount: 30000,
      savingsCollection: 2500,
      savingsRefund: 0,
      endingSavingsBalance: 60000,
    };

    const updated = {
      ...currentOfficer,
      rows: [...currentOfficer.rows, newSamity],
    };
    setCurrentOfficer(updated);
    onUpdateOfficer(updated);
    setNewSamityName("");
  };

  const handleDeleteSamity = (rowIndex: number) => {
    if (currentOfficer.rows.length <= 1) {
      alert("কমপক্ষে একটি সমিতি থাকতে হবে। কর্মকর্তা মুছে ফেলতে চাইলে নিচের 'কর্মকর্তা মুছুন' বাটন ব্যবহার করুন।");
      return;
    }
    const updatedRows = currentOfficer.rows.filter((_, idx) => idx !== rowIndex);
    const updated = { ...currentOfficer, rows: updatedRows };
    setCurrentOfficer(updated);
    onUpdateOfficer(updated);
  };

  const handleUpdateRowAmount = (
    rowIndex: number,
    field: "disbursedThisWeek" | "recoveredTotal" | "duePrincipal" | "dueInterest" | "savingsCollection" | "samityOrOfficerName",
    val: any
  ) => {
    const updatedRows = [...currentOfficer.rows];
    const targetRow = { ...updatedRows[rowIndex] };

    (targetRow as any)[field] = val;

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

    updatedRows[rowIndex] = targetRow;
    const updated = { ...currentOfficer, rows: updatedRows };
    setCurrentOfficer(updated);
    onUpdateOfficer(updated);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-4xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-bold text-sm flex items-center gap-2">
              <span>{currentOfficer.officerName}</span>
              <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded text-blue-200">
                {currentOfficer.officerCode}
              </span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              সমিতি সংখ্যা: {toBanglaDigits(currentOfficer.rows.length)} টি • সাপ্তাহিক আদায়-বিতরণ তথ্য
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Quick Add Samity */}
          <div className="flex gap-2">
            <input
              type="text"
              value={newSamityName}
              onChange={(e) => setNewSamityName(e.target.value)}
              placeholder="নতুন সমিতির নাম (যেমন: সুরমা মহিলা সমিতি)"
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-xs"
            />
            <button
              onClick={handleAddSamity}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              সমিতি যোগ করুন
            </button>
          </div>

          {/* Table of Samities */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <th className="py-2.5 px-3">সমিতির নাম</th>
                  <th className="py-2.5 px-2 text-right">এ সপ্তাহে বিতরণ (৳)</th>
                  <th className="py-2.5 px-2 text-right">পাওনা আসল (৳)</th>
                  <th className="py-2.5 px-2 text-right">পাওনা সুদ (৳)</th>
                  <th className="py-2.5 px-2 text-right">মোট আদায় (৳)</th>
                  <th className="py-2.5 px-2 text-right">সঞ্চয় জমা (৳)</th>
                  <th className="py-2.5 px-2 text-center w-12">মুছুন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentOfficer.rows.map((row, rIdx) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={row.samityOrOfficerName}
                        onChange={(e) =>
                          handleUpdateRowAmount(rIdx, "samityOrOfficerName", e.target.value)
                        }
                        className="w-full px-2 py-1 border border-slate-200 rounded text-xs font-semibold text-slate-800"
                      />
                    </td>
                    <td className="py-2 px-2 text-right">
                      <input
                        type="number"
                        value={row.disbursedThisWeek}
                        onChange={(e) =>
                          handleUpdateRowAmount(rIdx, "disbursedThisWeek", Number(e.target.value) || 0)
                        }
                        className="w-24 text-right px-2 py-1 border border-slate-300 rounded text-xs font-semibold text-indigo-700"
                      />
                    </td>
                    <td className="py-2 px-2 text-right">
                      <input
                        type="number"
                        value={row.duePrincipal}
                        onChange={(e) =>
                          handleUpdateRowAmount(rIdx, "duePrincipal", Number(e.target.value) || 0)
                        }
                        className="w-20 text-right px-2 py-1 border border-slate-300 rounded text-xs text-amber-800"
                      />
                    </td>
                    <td className="py-2 px-2 text-right">
                      <input
                        type="number"
                        value={row.dueInterest}
                        onChange={(e) =>
                          handleUpdateRowAmount(rIdx, "dueInterest", Number(e.target.value) || 0)
                        }
                        className="w-20 text-right px-2 py-1 border border-slate-300 rounded text-xs text-amber-700"
                      />
                    </td>
                    <td className="py-2 px-2 text-right">
                      <input
                        type="number"
                        value={row.recoveredTotal}
                        onChange={(e) =>
                          handleUpdateRowAmount(rIdx, "recoveredTotal", Number(e.target.value) || 0)
                        }
                        className="w-24 text-right px-2 py-1 border border-teal-400 bg-teal-50/40 rounded text-xs font-bold text-teal-800"
                      />
                    </td>
                    <td className="py-2 px-2 text-right">
                      <input
                        type="number"
                        value={row.savingsCollection || 0}
                        onChange={(e) =>
                          handleUpdateRowAmount(rIdx, "savingsCollection", Number(e.target.value) || 0)
                        }
                        className="w-20 text-right px-2 py-1 border border-slate-300 rounded text-xs text-emerald-700"
                      />
                    </td>
                    <td className="py-2 px-2 text-center">
                      <button
                        onClick={() => handleDeleteSamity(rIdx)}
                        className="text-slate-400 hover:text-rose-600 p-1"
                        title="সমিতি মুছুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <button
            onClick={() => {
              if (confirm(`আপনি কি নিশ্চিত '${currentOfficer.officerName}' কর্মকর্তাকে সম্পূর্ণ মুছে ফেলতে চান?`)) {
                onDeleteOfficer(currentOfficer.officerId);
                onClose();
              }
            }}
            className="text-rose-600 hover:text-rose-800 text-xs font-semibold flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-rose-50 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            কর্মকর্তা মুছুন
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
          >
            সম্পন্ন
          </button>
        </div>
      </div>
    </div>
  );
};
