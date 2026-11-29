"use client";

import React, { useState } from "react";
import { UserPlus, X, Check } from "lucide-react";
import { OfficerDataset } from "@/lib/sample-data";
import { toBanglaDigits } from "@/lib/date-utils";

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
    const cleanOfficerName = toBanglaDigits(officerName.trim());
    const code = officerCode.trim() || `FO-${existingCount + 101}`;
    const samityTitle = initialSamityName.trim() ? toBanglaDigits(initialSamityName.trim()) : `${cleanOfficerName} - সমিতি ১`;

    const newOfficer: OfficerDataset = {
      officerId: id,
      officerName: cleanOfficerName,
      officerCode: code,
      branchName: toBanglaDigits(branchName) || "প্রধান শাখা",
      phone: phone.trim() || "০১৭xxxxxxxx",
      rows: [
        {
          id: `s-${Date.now()}-1`,
          samityOrOfficerName: samityTitle,
          samityCode: `${code}-01`,
          officerId: id,
          officerName: cleanOfficerName,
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
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white text-black border border-black max-w-md w-full overflow-hidden shadow-2xl">
        <div className="px-4 py-3 bg-white text-black border-b border-black flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-black" />
            <h3 className="font-bold text-sm text-black">নতুন মাঠ কর্মকর্তা যোগ করুন</h3>
          </div>
          <button
            onClick={onClose}
            className="text-black hover:bg-slate-100 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3 text-xs bg-white text-black">
          <div>
            <label className="block font-bold text-black mb-1">
              মাঠ কর্মকর্তার পুরো নাম *
            </label>
            <input
              type="text"
              value={officerName}
              onChange={(e) => setOfficerName(e.target.value)}
              placeholder="যেমন: মোঃ রফিকুল ইসলাম"
              className="w-full px-2.5 py-1.5 border border-black text-xs font-bold text-black bg-white focus:outline-none"
              required
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-black mb-1">
                কর্মকর্তার কোড / আইডি *
              </label>
              <input
                type="text"
                value={officerCode}
                onChange={(e) => setOfficerCode(e.target.value)}
                placeholder="যেমন: FO-101"
                className="w-full px-2.5 py-1.5 border border-black text-xs font-bold text-black bg-white focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-black mb-1">
                মোবাইল নম্বর
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="০১৭xxxxxxxx"
                className="w-full px-2.5 py-1.5 border border-black text-xs text-black bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-black mb-1">
              প্রথম সমিতির নাম (ঐচ্ছিক)
            </label>
            <input
              type="text"
              value={initialSamityName}
              onChange={(e) => setInitialSamityName(e.target.value)}
              placeholder="যেমন: শাপলা মহিলা সমিতি"
              className="w-full px-2.5 py-1.5 border border-black text-xs text-black bg-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-black">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 border border-black text-black bg-white hover:bg-slate-100 font-bold"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-black text-white hover:bg-slate-800 font-bold flex items-center gap-1.5"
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
