"use client";

import React, { useState } from "react";
import { UserPlus, X, Check, Users } from "lucide-react";
import { OfficerDataset } from "@/lib/sample-data";

interface AddOfficerModalProps {
  isOpen: boolean;
  onClose: () => void;
  branchName: string;
  onAddOfficer: (officer: OfficerDataset) => void;
  existingCount: number;
}

export const AddOfficerModal: React.FC<AddOfficerModalProps> = ({
  isOpen,
  onClose,
  branchName,
  onAddOfficer,
  existingCount,
}) => {
  const [officerName, setOfficerName] = useState("");
  const [officerCode, setOfficerCode] = useState(`FO-${existingCount + 101}`);
  const [phone, setPhone] = useState("");
  const [initialSamityName, setInitialSamityName] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!officerName.trim()) return;

    const id = `fo-${Date.now()}`;
    const code = officerCode.trim() || `FO-${existingCount + 101}`;
    const samityTitle = initialSamityName.trim() || `${officerName.trim()} - সমিতি ১`;

    const newOfficer: OfficerDataset = {
      officerId: id,
      officerName: officerName.trim(),
      officerCode: code,
      branchName: branchName || "প্রধান শাখা",
      phone: phone.trim() || "০১৭xxxxxxxx",
      rows: [
        {
          id: `s-${Date.now()}-1`,
          samityOrOfficerName: samityTitle,
          samityCode: `${code}-01`,
          officerId: id,
          officerName: officerName.trim(),
          samityCount: 1,
          cumulativeBorrowers: 25,
          activeBorrowers: 20,
          thisWeekNewBorrowers: 0,
          thisWeekDefaulters: 0,
          pastDisbursedPrincipal: 500000,
          startOverdueCount: 0,
          startOverdueAmount: 0,
          openingPrincipal: 300000,
          openingInterest: 38100,
          duePrincipal: 15000,
          dueInterest: 1905,
          recoveredAdvance: 0,
          recoveredArrear: 0,
          recoveredTotal: 16905,
          disbursedThisWeek: 0,
          serviceChargeAssessed: 0,
          endingPrincipal: 285000,
          endingInterest: 36195,
          endingOverdueCount: 0,
          endingOverdueAmount: 0,
          closedThisWeekCount: 0,
          closedThisWeekAmount: 0,
          closedCumulativeCount: 2,
          closedCumulativeAmount: 45000,
          savingsCollection: 4000,
          savingsRefund: 0,
          endingSavingsBalance: 80000,
        },
      ],
    };

    onAddOfficer(newOfficer);
    setOfficerName("");
    setOfficerCode(`FO-${existingCount + 102}`);
    setPhone("");
    setInitialSamityName("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-5 py-4 bg-blue-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/20 rounded-lg">
              <UserPlus className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-sm">নতুন মাঠ কর্মকর্তা যোগ করুন</h3>
              <p className="text-[11px] text-blue-100">শাখা: {branchName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-blue-200 hover:text-white p-1 rounded-lg hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              মাঠ কর্মকর্তার পুরো নাম *
            </label>
            <input
              type="text"
              value={officerName}
              onChange={(e) => setOfficerName(e.target.value)}
              placeholder="যেমন: মোঃ রফিকুল ইসলাম"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                কর্মকর্তার কোড / আইডি *
              </label>
              <input
                type="text"
                value={officerCode}
                onChange={(e) => setOfficerCode(e.target.value)}
                placeholder="যেমন: FO-101"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                মোবাইল নম্বর
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="০১৭xxxxxxxx"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              প্রথম সমিতির নাম (ঐচ্ছিক)
            </label>
            <input
              type="text"
              value={initialSamityName}
              onChange={(e) => setInitialSamityName(e.target.value)}
              placeholder="যেমন: শাপলা মহিলা সমিতি"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
            />
            <p className="text-[10px] text-slate-400 mt-1">খালি রাখলে স্বয়ংক্রিয় সমিতি ১ তৈরি হবে।</p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 font-semibold transition-colors"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-xs flex items-center gap-1.5 transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              কর্মকর্তা যুক্ত করুন
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
