"use client";

import React, { useState } from "react";
import { Building2, X, Check } from "lucide-react";

export interface BranchInfo {
  orgName: string;
  branchName: string;
  branchAddress: string;
  managerName?: string;
  accountantName?: string;
}

interface BranchEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  branchInfo: BranchInfo;
  onSave: (info: BranchInfo) => void;
}

export const BranchEditModal: React.FC<BranchEditModalProps> = ({
  isOpen,
  onClose,
  branchInfo,
  onSave,
}) => {
  const [formData, setFormData] = useState<BranchInfo>(branchInfo);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white text-black border border-black max-w-lg w-full overflow-hidden shadow-2xl">
        <div className="px-4 py-3 bg-white text-black border-b border-black flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-black" />
            <h3 className="font-bold text-sm text-black">শাখা ও সংস্থার তথ্য সম্পাদনা</h3>
          </div>
          <button
            onClick={onClose}
            className="text-black hover:bg-slate-100 p-1 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3 text-xs bg-white text-black">
          <div>
            <label className="block font-bold text-black mb-1">
              প্রতিষ্ঠানের নাম (Organization Name)
            </label>
            <input
              type="text"
              value={formData.orgName}
              onChange={(e) => setFormData({ ...formData, orgName: e.target.value })}
              placeholder="যেমন: আশা / ব্যুরো বাংলাদেশ / গ্রামীণ / নিজস্ব সংস্থা"
              className="w-full px-2.5 py-1.5 border border-black text-xs text-black bg-white focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-black mb-1">
              শাখার নাম (Branch Name) *
            </label>
            <input
              type="text"
              value={formData.branchName}
              onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
              placeholder="যেমন: মিরপুর শাখা (০১)"
              className="w-full px-2.5 py-1.5 border border-black text-xs font-bold text-black bg-white focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-black mb-1">
              শাখার ঠিকানা (Branch Address) *
            </label>
            <textarea
              rows={2}
              value={formData.branchAddress}
              onChange={(e) => setFormData({ ...formData, branchAddress: e.target.value })}
              placeholder="যেমন: প্লট-১২, রোড-৩, ব্লক-বি, মিরপুর-১০, ঢাকা-১২১৬"
              className="w-full px-2.5 py-1.5 border border-black text-xs text-black bg-white focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1 border-t border-black">
            <div>
              <label className="block font-bold text-black mb-1">
                শাখা ব্যবস্থাপকের নাম
              </label>
              <input
                type="text"
                value={formData.managerName || ""}
                onChange={(e) => setFormData({ ...formData, managerName: e.target.value })}
                placeholder="ম্যানেজারের নাম"
                className="w-full px-2 py-1.5 border border-black text-xs text-black bg-white"
              />
            </div>
            <div>
              <label className="block font-bold text-black mb-1">
                হিসাবরক্ষকের নাম
              </label>
              <input
                type="text"
                value={formData.accountantName || ""}
                onChange={(e) => setFormData({ ...formData, accountantName: e.target.value })}
                placeholder="হিসাবরক্ষকের নাম"
                className="w-full px-2 py-1.5 border border-black text-xs text-black bg-white"
              />
            </div>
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
              সংরক্ষণ করুন
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
