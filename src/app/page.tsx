"use client";

import React, { useState, useMemo, useEffect } from "react";
import { 
  FileSpreadsheet, 
  Layers, 
  TableProperties, 
  PiggyBank, 
  Printer, 
  Trash2,
  Building2,
  MapPin,
  Edit2,
  UserPlus
} from "lucide-react";

import { DEFAULT_OFFICERS_DATA, OfficerDataset } from "@/lib/sample-data";
import { consolidateOfficersWeeklyReport } from "@/lib/report-engine";
import { BANGLA_MONTHS, getAutomaticWeekRange } from "@/lib/date-utils";
import { MultiOfficerConsolidatedView } from "@/components/MultiOfficerConsolidatedView";
import { WeeklyLoanReportView } from "@/components/WeeklyLoanReportView";
import { WeeklySavingsReportView } from "@/components/WeeklySavingsReportView";
import { BranchEditModal, BranchInfo } from "@/components/BranchEditModal";
import { AddOfficerModal } from "@/components/AddOfficerModal";
import { OfficerDetailModal } from "@/components/OfficerDetailModal";

export default function WeeklyReportHomePage() {
  const [officersData, setOfficersData] = useState<OfficerDataset[]>(DEFAULT_OFFICERS_DATA);
  const [selectedOfficerId, setSelectedOfficerId] = useState<string>("ALL");
  const [activeTab, setActiveTab] = useState<"consolidated" | "loan27" | "savings16">("consolidated");

  // Branch and Organization Info State
  const [branchInfo, setBranchInfo] = useState<BranchInfo>({
    orgName: "মাইক্রোফিন্যান্স সংস্থা",
    branchName: "মিরপুর শাখা (০১)",
    branchAddress: "মিরপুর-১০, ঢাকা-১২১৬",
    managerName: "শাখা ব্যবস্থাপক",
    accountantName: "হিসাবরক্ষক",
  });

  // Modal visibility states
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [isAddOfficerModalOpen, setIsAddOfficerModalOpen] = useState(false);
  const [managingOfficerId, setManagingOfficerId] = useState<string | null>(null);

  // Load from localStorage on client mount if available
  useEffect(() => {
    try {
      const savedOfficers = localStorage.getItem("mfi_weekly_officers_data");
      if (savedOfficers) {
        const parsed = JSON.parse(savedOfficers);
        if (Array.isArray(parsed)) {
          setOfficersData(parsed);
        }
      }

      const savedBranch = localStorage.getItem("mfi_weekly_branch_info");
      if (savedBranch) {
        const parsed = JSON.parse(savedBranch);
        if (parsed && parsed.branchName) {
          setBranchInfo(parsed);
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleUpdateOfficersData = (newData: OfficerDataset[]) => {
    setOfficersData(newData);
    try {
      localStorage.setItem("mfi_weekly_officers_data", JSON.stringify(newData));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveBranchInfo = (info: BranchInfo) => {
    setBranchInfo(info);
    try {
      localStorage.setItem("mfi_weekly_branch_info", JSON.stringify(info));
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddOfficer = (newOfficer: OfficerDataset) => {
    const updated = [...officersData, newOfficer];
    handleUpdateOfficersData(updated);
    setSelectedOfficerId(newOfficer.officerId);
  };

  const handleUpdateSingleOfficer = (updatedOfficer: OfficerDataset) => {
    const updated = officersData.map((o) =>
      o.officerId === updatedOfficer.officerId ? updatedOfficer : o
    );
    handleUpdateOfficersData(updated);
  };

  const handleDeleteOfficer = (officerId: string) => {
    const updated = officersData.filter((o) => o.officerId !== officerId);
    handleUpdateOfficersData(updated);
    if (selectedOfficerId === officerId) {
      setSelectedOfficerId("ALL");
    }
  };

  const handlePurgeAllData = () => {
    if (confirm("আপনি কি নিশ্চিত সমস্ত কর্মকর্তার ডাটা মুছে ফেলতে (Purge) চান?")) {
      handleUpdateOfficersData([]);
      setSelectedOfficerId("ALL");
    }
  };

  // Date and Week filters
  const now = new Date();
  const [year, setYear] = useState<number>(now.getFullYear());
  const [monthIndex, setMonthIndex] = useState<number>(now.getMonth());
  const [weekNo, setWeekNo] = useState<number>(4); // Week 4

  // Compute date range
  const weekRange = useMemo(() => {
    return getAutomaticWeekRange(year, monthIndex, weekNo);
  }, [year, monthIndex, weekNo]);

  // Consolidate reports across all officers
  const consolidated = useMemo(() => {
    return consolidateOfficersWeeklyReport(
      officersData.map((o) => ({
        officerId: o.officerId,
        officerName: o.officerName,
        officerCode: o.officerCode,
        branchName: branchInfo.branchName,
        rows: o.rows,
      })),
      0
    );
  }, [officersData, branchInfo.branchName]);

  // Filtered rows for 27-column and 16-column views based on selected officer
  const displayRows = useMemo(() => {
    if (selectedOfficerId === "ALL") {
      return officersData.flatMap((o) => o.rows);
    }
    const found = officersData.find((o) => o.officerId === selectedOfficerId);
    return found ? found.rows : [];
  }, [officersData, selectedOfficerId]);

  const currentOfficerObj = officersData.find((o) => o.officerId === selectedOfficerId);
  const officerBeingManaged = officersData.find((o) => o.officerId === managingOfficerId) || null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="no-print bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-white shadow-xs">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-sm sm:text-base leading-tight">
                MFI Weekly Report Engine
              </h1>
              <div className="flex items-center gap-2 text-[11px] text-slate-300">
                <span className="font-semibold text-white">{branchInfo.branchName}</span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400 truncate max-w-[200px]">{branchInfo.branchAddress}</span>
                <button
                  onClick={() => setIsBranchModalOpen(true)}
                  className="text-blue-400 hover:text-blue-300 underline flex items-center gap-1 font-medium ml-1"
                  title="শাখা ও ঠিকানা সম্পাদনা করুন"
                >
                  <Edit2 className="w-2.5 h-2.5" />
                  সম্পাদনা
                </button>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAddOfficerModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ কর্মকর্তা যোগ</span>
            </button>
            <button
              onClick={() => setIsBranchModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold shadow-xs transition-colors"
            >
              <Building2 className="w-3.5 h-3.5 text-blue-400" />
              <span>শাখার ঠিকানা</span>
            </button>
            {officersData.length > 0 && (
              <button
                onClick={handlePurgeAllData}
                className="flex items-center gap-1.5 px-2.5 py-1.5 bg-rose-600/80 hover:bg-rose-600 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
                title="সমস্ত ডাটা খালি করুন"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>প্রিন্ট</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
        {/* Filter Controls Bar */}
        <div className="no-print bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              {/* Year Select */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 font-medium">বছর:</span>
                <select
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="px-2 py-1 border border-slate-300 rounded-md bg-white font-semibold text-slate-800"
                >
                  <option value={2026}>২০২৬</option>
                  <option value={2025}>২০২৫</option>
                  <option value={2024}>২০২৪</option>
                </select>
              </div>

              {/* Month Select */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 font-medium">মাস:</span>
                <select
                  value={monthIndex}
                  onChange={(e) => setMonthIndex(Number(e.target.value))}
                  className="px-2 py-1 border border-slate-300 rounded-md bg-white font-semibold text-slate-800"
                >
                  {BANGLA_MONTHS.map((m, idx) => (
                    <option key={m} value={idx}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              {/* Week Select */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 font-medium">সপ্তাহ:</span>
                <select
                  value={weekNo}
                  onChange={(e) => setWeekNo(Number(e.target.value))}
                  className="px-2 py-1 border border-slate-300 rounded-md bg-white font-semibold text-blue-700"
                >
                  <option value={1}>১ম সপ্তাহ (১ - ৭ তারিখ)</option>
                  <option value={2}>২য় সপ্তাহ (৮ - ১৪ তারিখ)</option>
                  <option value={3}>৩য় সপ্তাহ (১৫ - ২১ তারিখ)</option>
                  <option value={4}>৪র্থ সপ্তাহ (২২ - ২৮ তারিখ)</option>
                  <option value={5}>৫ম সপ্তাহ (২৯ - শেষ)</option>
                </select>
              </div>

              {/* Officer Multi-Select / Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 font-medium">কর্মকর্তা:</span>
                <select
                  value={selectedOfficerId}
                  onChange={(e) => setSelectedOfficerId(e.target.value)}
                  className="px-2.5 py-1 border border-blue-400 bg-blue-50/50 rounded-md font-bold text-blue-900"
                >
                  <option value="ALL">সকল কর্মকর্তা (শাখা সমন্বিত)</option>
                  {officersData.map((o) => (
                    <option key={o.officerId} value={o.officerId}>
                      {o.officerName} ({o.officerCode})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date Range & Branch Badge */}
            <div className="flex items-center gap-2">
              <div className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                শাখা: <span className="text-slate-900 font-bold">{branchInfo.branchName}</span>
              </div>
              <div className="text-[11px] font-semibold text-slate-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200">
                সময়সীমা: <span className="text-blue-700 font-bold">{weekRange.dateRangeBangla}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Clean 3 Tabs (Removed Calculator and Editor tabs as requested) */}
        <div className="no-print flex flex-wrap border-b border-slate-200 gap-1 text-xs font-semibold">
          <button
            onClick={() => setActiveTab("consolidated")}
            className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition-all ${
              activeTab === "consolidated"
                ? "border-blue-600 text-blue-700 bg-white rounded-t-lg shadow-2xs font-bold"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>সমন্বিত ড্যাশবোর্ড ও তুলনা</span>
          </button>

          <button
            onClick={() => setActiveTab("loan27")}
            className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition-all ${
              activeTab === "loan27"
                ? "border-blue-600 text-blue-700 bg-white rounded-t-lg shadow-2xs font-bold"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60"
            }`}
          >
            <TableProperties className="w-4 h-4" />
            <span>অফিসিয়াল ঋণ বিবরণী (২৭ কলাম)</span>
          </button>

          <button
            onClick={() => setActiveTab("savings16")}
            className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition-all ${
              activeTab === "savings16"
                ? "border-blue-600 text-blue-700 bg-white rounded-t-lg shadow-2xs font-bold"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/60"
            }`}
          >
            <PiggyBank className="w-4 h-4" />
            <span>সাপ্তাহিক সঞ্চয় বিবরণী (১৬ কলাম)</span>
          </button>
        </div>

        {/* Tab Content Rendering */}
        <div>
          {activeTab === "consolidated" && (
            <MultiOfficerConsolidatedView
              consolidatedData={consolidated}
              selectedOfficerId={selectedOfficerId}
              onSelectOfficer={(id) => {
                setSelectedOfficerId(id);
                if (id !== "ALL") {
                  setActiveTab("loan27");
                }
              }}
              onOpenAddOfficer={() => setIsAddOfficerModalOpen(true)}
              onManageOfficer={(id) => setManagingOfficerId(id)}
            />
          )}

          {activeTab === "loan27" && (
            <WeeklyLoanReportView
              rows={displayRows}
              orgName={branchInfo.orgName}
              branchName={branchInfo.branchName}
              branchAddress={branchInfo.branchAddress}
              weekRangeText={weekRange.dateRangeBangla}
              fieldOfficerName={currentOfficerObj ? `${currentOfficerObj.officerName} (${currentOfficerObj.officerCode})` : "সকল মাঠ কর্মকর্তা (একত্রে)"}
              managerName={branchInfo.managerName}
            />
          )}

          {activeTab === "savings16" && (
            <WeeklySavingsReportView
              rows={displayRows}
              orgName={branchInfo.orgName}
              branchName={branchInfo.branchName}
              branchAddress={branchInfo.branchAddress}
              weekRangeText={weekRange.dateRangeBangla}
              fieldOfficerName={currentOfficerObj ? `${currentOfficerObj.officerName} (${currentOfficerObj.officerCode})` : "সকল মাঠ কর্মকর্তা (একত্রে)"}
            />
          )}
        </div>
      </main>

      {/* Branch & Address Edit Modal */}
      <BranchEditModal
        isOpen={isBranchModalOpen}
        onClose={() => setIsBranchModalOpen(false)}
        branchInfo={branchInfo}
        onSave={handleSaveBranchInfo}
      />

      {/* Add Field Officer Modal */}
      <AddOfficerModal
        isOpen={isAddOfficerModalOpen}
        onClose={() => setIsAddOfficerModalOpen(false)}
        branchName={branchInfo.branchName}
        onAddOfficer={handleAddOfficer}
        existingCount={officersData.length}
      />

      {/* Officer Detail & Samity Management Modal */}
      <OfficerDetailModal
        isOpen={!!managingOfficerId}
        onClose={() => setManagingOfficerId(null)}
        officer={officerBeingManaged}
        onUpdateOfficer={handleUpdateSingleOfficer}
        onDeleteOfficer={handleDeleteOfficer}
      />

      {/* Footer */}
      <footer className="no-print mt-auto py-4 bg-white border-t border-slate-200 text-center text-xs text-slate-500">
        <p>MFI Weekly Report Engine & Multi-Officer Consolidation Module • Standalone Project</p>
      </footer>
    </div>
  );
}
