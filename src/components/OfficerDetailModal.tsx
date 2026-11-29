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
    const sName = newSamityName.trim()
      ? toBanglaDigits(newSamityName.trim())
      : `${toBanglaDigits(currentOfficer.officerName)} - সমিতি ${toBanglaDigits(currentOfficer.rows.length + 1)}`;
    const newSamityNum = currentOfficer.rows.length + 1;
    const newSamity = {
      id: `s-${Date.now()}-${newSamityNum}`,
      samityOrOfficerName: sName,
      samityCode: `${currentOfficer.officerCode || "FO"}-0${newSamityNum}`,
      officerId: currentOfficer.officerId,
      officerName: currentOfficer.officerName,
      samityCount: 1,
      cumulativeBorrowers: 0,
      activeBorrowers: 0,
      thisWeekNewBorrowers: 0,
      thisWeekDefaulters: 0,
      pastDisbursedPrincipal: 0,
      startOverdueCount: 0,
      startOverdueAmount: 0,
      openingPrincipal: 0,
      openingInterest: 0,
      duePrincipal: 0,
      dueInterest: 0,
      recoveredAdvance: 0,
      recoveredArrear: 0,
      recoveredTotal: 0,
      disbursedThisWeek: 0,
      serviceChargeAssessed: 0,
      endingPrincipal: 0,
      endingInterest: 0,
      endingOverdueCount: 0,
      endingOverdueAmount: 0,
      closedThisWeekCount: 0,
      closedThisWeekAmount: 0,
      closedCumulativeCount: 0,
      closedCumulativeAmount: 0,
      savingsCollection: 0,
      savingsRefund: 0,
      endingSavingsBalance: 0,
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
      alert("কমপক্ষে একটি সমিতি থাকতে হবে।");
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

    (targetRow as any)[field] = field === "samityOrOfficerName" ? toBanglaDigits(val) : val;

    if (field !== "samityOrOfficerName") {
      const totalDue = (targetRow.duePrincipal || 0) + (targetRow.dueInterest || 0);
      const pRatio = totalDue > 0 ? (targetRow.duePrincipal || 0) / totalDue : 0.88;
      const recP = Math.round((targetRow.recoveredTotal || 0) * pRatio);
      const recI = (targetRow.recoveredTotal || 0) - recP;

      const openBal = (targetRow.openingPrincipal || 0) + (targetRow.openingInterest || 0);
      const disThisWeek = (targetRow.disbursedThisWeek || 0);
      const sCharge = (targetRow.serviceChargeAssessed || 0);
      // সপ্তাহ শেষে স্থিতি = (প্রারম্ভিক স্থিতি - এ সপ্তাহে পাওনা) + এ সপ্তাহে বিতরণ + সার্ভিস চার্জ ধার্য্য
      targetRow.endingPrincipal = Math.max(0, (openBal - totalDue) + disThisWeek + sCharge);
      targetRow.endingInterest = 0;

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
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white text-black border border-black max-w-4xl w-full overflow-hidden flex flex-col max-h-[90vh] shadow-2xl">
        {/* Header */}
        <div className="px-4 py-3 bg-white text-black border-b border-black flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-bold text-sm text-black flex items-center gap-2">
              <span>{currentOfficer.officerName}</span>
              <span className="text-[10px] border border-black px-1.5 py-0.5 font-bold">
                {currentOfficer.officerCode}
              </span>
            </h3>
            <p className="text-[11px] text-black mt-0.5">
              সমিতি: {toBanglaDigits(currentOfficer.rows.length)} টি • সাপ্তাহিক আদায়-বিতরণ ডাটা এন্ট্রি
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-black hover:bg-slate-100 p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1 bg-white text-black">
          {/* Quick Add Samity */}
          <div className="flex gap-2">
            <input
              type="text"
              value={newSamityName}
              onChange={(e) => setNewSamityName(e.target.value)}
              placeholder="নতুন সমিতির নাম লিখুন"
              className="flex-1 px-2.5 py-1.5 border border-black text-xs text-black bg-white"
            />
            <button
              onClick={handleAddSamity}
              className="px-3 py-1.5 bg-black text-white hover:bg-slate-800 text-xs font-bold flex items-center gap-1 shrink-0"
            >
              <Plus className="w-4 h-4" />
              সমিতি যোগ
            </button>
          </div>

          {/* Table of Samities */}
          <div className="border border-black overflow-hidden">
            <table className="w-full text-xs text-left border-collapse text-black bg-white">
              <thead>
                <tr className="bg-white text-black font-bold border-b border-black">
                  <th className="py-1.5 px-2 border-r border-black">সমিতির নাম</th>
                  <th className="py-1.5 px-2 text-right border-r border-black">এ সপ্তাহে বিতরণ (৳)</th>
                  <th className="py-1.5 px-2 text-right border-r border-black">পাওনা আসল (৳)</th>
                  <th className="py-1.5 px-2 text-right border-r border-black">পাওনা সুদ (৳)</th>
                  <th className="py-1.5 px-2 text-right border-r border-black">মোট আদায় (৳)</th>
                  <th className="py-1.5 px-2 text-right border-r border-black">সঞ্চয় জমা (৳)</th>
                  <th className="py-1.5 px-1 text-center w-10">মুছুন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {currentOfficer.rows.map((row, rIdx) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="py-1 px-2 border-r border-black">
                      <input
                        type="text"
                        value={row.samityOrOfficerName}
                        onChange={(e) =>
                          handleUpdateRowAmount(rIdx, "samityOrOfficerName", e.target.value)
                        }
                        className="w-full px-1.5 py-0.5 border border-black text-xs font-bold text-black bg-white"
                      />
                    </td>
                    <td className="py-1 px-2 text-right border-r border-black">
                      <input
                        type="number"
                        value={row.disbursedThisWeek}
                        onChange={(e) =>
                          handleUpdateRowAmount(rIdx, "disbursedThisWeek", Number(e.target.value) || 0)
                        }
                        className="w-20 text-right px-1.5 py-0.5 border border-black text-xs font-bold text-black bg-white"
                      />
                    </td>
                    <td className="py-1 px-2 text-right border-r border-black">
                      <input
                        type="number"
                        value={row.duePrincipal}
                        onChange={(e) =>
                          handleUpdateRowAmount(rIdx, "duePrincipal", Number(e.target.value) || 0)
                        }
                        className="w-18 text-right px-1.5 py-0.5 border border-black text-xs text-black bg-white"
                      />
                    </td>
                    <td className="py-1 px-2 text-right border-r border-black">
                      <input
                        type="number"
                        value={row.dueInterest}
                        onChange={(e) =>
                          handleUpdateRowAmount(rIdx, "dueInterest", Number(e.target.value) || 0)
                        }
                        className="w-18 text-right px-1.5 py-0.5 border border-black text-xs text-black bg-white"
                      />
                    </td>
                    <td className="py-1 px-2 text-right border-r border-black">
                      <input
                        type="number"
                        value={row.recoveredTotal}
                        onChange={(e) =>
                          handleUpdateRowAmount(rIdx, "recoveredTotal", Number(e.target.value) || 0)
                        }
                        className="w-20 text-right px-1.5 py-0.5 border border-black text-xs font-bold text-black bg-white"
                      />
                    </td>
                    <td className="py-1 px-2 text-right border-r border-black">
                      <input
                        type="number"
                        value={row.savingsCollection || 0}
                        onChange={(e) =>
                          handleUpdateRowAmount(rIdx, "savingsCollection", Number(e.target.value) || 0)
                        }
                        className="w-18 text-right px-1.5 py-0.5 border border-black text-xs text-black bg-white"
                      />
                    </td>
                    <td className="py-1 px-1 text-center">
                      <button
                        onClick={() => handleDeleteSamity(rIdx)}
                        className="text-black hover:text-rose-600 p-0.5"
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

        {/* Footer */}
        <div className="px-4 py-2.5 bg-white border-t border-black flex items-center justify-between shrink-0">
          <button
            onClick={() => {
              if (confirm(`আপনি কি নিশ্চিত '${currentOfficer.officerName}' কর্মকর্তাকে মুছে ফেলতে চান?`)) {
                onDeleteOfficer(currentOfficer.officerId);
                onClose();
              }
            }}
            className="text-black hover:underline text-xs font-bold flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            কর্মকর্তা মুছুন
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-black text-white hover:bg-slate-800 text-xs font-bold"
          >
            সম্পন্ন
          </button>
        </div>
      </div>
    </div>
  );
};
