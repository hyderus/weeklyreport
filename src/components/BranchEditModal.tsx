"use client";

import React, { useState } from "react";
import { Building2, MapPin, X, Check, User } from "lucide-react";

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
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-sm">শাখা ও সংস্থার তথ্য সম্পাদনা</h3>
              <p className="text-[11px] text-slate-400">রিপোর্টের শিরোনাম ও হেডারে প্রদর্শিত হবে</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              প্রতিষ্ঠানের নাম (Organization Name)
            </label>
            <input
              type="text"
              value={formData.orgName}
              onChange={(e) => setFormData({ ...formData, orgName: e.target.value })}
              placeholder="উদাহরণ: আশা / ব্যুরো বাংলাদেশ / গ্রামীণ"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              শাখার নাম (Branch Name) *
            </label>
            <input
              type="text"
              value={formData.branchName}
              onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
              placeholder="উদাহরণ: মিরপুর শাখা (০১)"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              শাখার ঠিকানা (Branch Address) *
            </label>
            <textarea
              rows={2}
              value={formData.branchAddress}
              onChange={(e) => setFormData({ ...formData, branchAddress: e.target.value })}
              placeholder="উদাহরণ: প্লট-১২, রোড-৩, ব্লক-বি, মিরপুর-১০, ঢাকা-১২১৬"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-medium text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1 border-t border-slate-100">
            <div>
              <label className="block font-semibold text-slate-600 mb-1">
                শাখা ব্যবস্থাপকের নাম
              </label>
              <input
                type="text"
                value={formData.managerName || ""}
                onChange={(e) => setFormData({ ...formData, managerName: e.target.value })}
                placeholder="ম্যানেজারের নাম"
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">
                হিসাবরক্ষকের নাম
              </label>
              <input
                type="text"
                value={formData.accountantName || ""}
                onChange={(e) => setFormData({ ...formData, accountantName: e.target.value })}
                placeholder="হিসাবরক্ষকের নাম"
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs"
              />
            </div>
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
              সংরক্ষণ করুন
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
