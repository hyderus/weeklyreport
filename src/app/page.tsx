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
  Edit2,
  UserPlus
} from "lucide-react";

import { DEFAULT_OFFICERS_DATA, OfficerDataset } from "@/lib/sample-data";
import { consolidateOfficersWeeklyReport, WeeklyLoanReportRowData } from "@/lib/report-engine";
import { BANGLA_MONTHS, getAutomaticWeekRange, getMonthWeeks, toBanglaDigits } from "@/lib/date-utils";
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
    branchName: "পাথরাইল শাখা",
    branchAddress: "পাথরাইল, দেলদুয়ার, টাঙ্গাইল।",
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
          // Sanitize any mock data and convert all English numbers in names to Bangla
          const sanitized = parsed.map((officer: OfficerDataset) => ({
            ...officer,
            officerName: toBanglaDigits(officer.officerName),
            rows: officer.rows.map((r) => {
              const baseRow = {
                ...r,
                samityOrOfficerName: toBanglaDigits(r.samityOrOfficerName),
              };
              if (
                (r.openingPrincipal === 300000 && r.openingInterest === 38100) ||
                (r.openingPrincipal === 250000 && r.pastDisbursedPrincipal === 400000) ||
                (r.openingPrincipal === 180000 && r.pastDisbursedPrincipal === 300000) ||
                r.endingSavingsBalance === 100000 ||
                r.endingSavingsBalance === 75000 ||
                r.endingSavingsBalance === 50000
              ) {
                return {
                  ...baseRow,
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
              }
              return baseRow;
            }),
          }));
          setOfficersData(sanitized);
        }
      }

      const savedBranch = localStorage.getItem("mfi_weekly_branch_info");
      if (savedBranch) {
        const parsed = JSON.parse(savedBranch);
        if (parsed && parsed.branchName && parsed.branchName !== "মিরপুর শাখা (০১)") {
          setBranchInfo(parsed);
        } else if (parsed) {
          setBranchInfo((prev) => ({
            ...prev,
            ...parsed,
            branchName: "পাথরাইল শাখা",
            branchAddress: "পাথরাইল, দেলদুয়ার, টাঙ্গাইল।",
          }));
        }
      }

      const savedHeaders = localStorage.getItem("mfi_weekly_header_settings");
      if (savedHeaders) {
        setHeaderSettings(JSON.parse(savedHeaders));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleUpdateOfficersData = (newData: OfficerDataset[]) => {
    const sanitized = newData.map((o) => ({
      ...o,
      officerName: toBanglaDigits(o.officerName),
      rows: o.rows.map((r) => ({
        ...r,
        samityOrOfficerName: toBanglaDigits(r.samityOrOfficerName),
      })),
    }));
    setOfficersData(sanitized);
    try {
      localStorage.setItem("mfi_weekly_officers_data", JSON.stringify(sanitized));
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
    if (confirm("আপনি কি নিশ্চিত সমস্ত কর্মকর্তার ডাটা মুছে ফেলতে চান?")) {
      handleUpdateOfficersData([]);
      setSelectedOfficerId("ALL");
    }
  };

  // Zero-out all numbers across all samities (Clean start)
  const handleZeroOutAllData = () => {
    if (confirm("আপনি কি নিশ্চিত সমস্ত হিসাবের সংখ্যা শূন্য (০) করতে চান?")) {
      const updated = officersData.map((o) => ({
        ...o,
        rows: o.rows.map((r) => ({
          ...r,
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
        })),
      }));
      handleUpdateOfficersData(updated);
    }
  };

  // Direct table cell editing & autocalculation
  const handleUpdateRowField = (rowId: string, field: keyof WeeklyLoanReportRowData, val: any) => {
    const updated = officersData.map((officer) => {
      const rowIndex = officer.rows.findIndex((r) => r.id === rowId);
      if (rowIndex === -1) return officer;

      const updatedRows = [...officer.rows];
      const targetRow = { ...updatedRows[rowIndex] };
      (targetRow as any)[field] = field === "samityOrOfficerName" ? toBanglaDigits(val) : val;

      // Autocalculate dependent financial values
      const openBal = (targetRow.openingPrincipal || 0) + (targetRow.openingInterest || 0);
      const disThisWeek = (targetRow.disbursedThisWeek || 0);
      const dueBal = (targetRow.duePrincipal || 0) + (targetRow.dueInterest || 0);

      if (field === "recoveredAdvance" || field === "recoveredArrear" || field === "duePrincipal" || field === "dueInterest") {
        targetRow.recoveredTotal = dueBal + (targetRow.recoveredAdvance || 0) + (targetRow.recoveredArrear || 0);
      }

      const recTotal = (targetRow.recoveredTotal || 0);

      // Ending balance = opening + disbursement - recovery
      targetRow.endingPrincipal = Math.max(0, openBal + disThisWeek - recTotal);
      targetRow.endingInterest = 0;

      // Overdue
      if (recTotal < dueBal) {
        targetRow.endingOverdueAmount = dueBal - recTotal;
        targetRow.endingOverdueCount = 1;
      } else {
        targetRow.endingOverdueAmount = 0;
        targetRow.endingOverdueCount = 0;
      }

      updatedRows[rowIndex] = targetRow;
      return { ...officer, rows: updatedRows };
    });

    handleUpdateOfficersData(updated);
  };

  // Add row directly from table view
  const handleAddRowFromTable = () => {
    let targetOfficerId = selectedOfficerId;
    let updatedOfficers = [...officersData];

    if (updatedOfficers.length === 0) {
      const newOffId = `fo-${Date.now()}`;
      const newOff: OfficerDataset = {
        officerId: newOffId,
        officerName: "মাঠ কর্মকর্তা ১",
        officerCode: "FO-101",
        branchName: branchInfo.branchName || "পাথরাইল শাখা",
        phone: "",
        rows: [],
      };
      updatedOfficers = [newOff];
      targetOfficerId = newOffId;
      setSelectedOfficerId(newOffId);
    }

    const officerIndex = targetOfficerId === "ALL" 
      ? 0 
      : updatedOfficers.findIndex((o) => o.officerId === targetOfficerId);

    if (officerIndex !== -1) {
      const targetOfficer = updatedOfficers[officerIndex];
      const samityNum = targetOfficer.rows.length + 1;
      const newRow: WeeklyLoanReportRowData = {
        id: `s-${Date.now()}-${samityNum}`,
        samityOrOfficerName: `সমিতি ${toBanglaDigits(samityNum)}`,
        samityCode: `${targetOfficer.officerCode || "FO"}-0${samityNum}`,
        officerId: targetOfficer.officerId,
        officerName: targetOfficer.officerName,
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

      updatedOfficers[officerIndex] = {
        ...targetOfficer,
        rows: [...targetOfficer.rows, newRow],
      };

      handleUpdateOfficersData(updatedOfficers);
    }
  };

  // Delete row directly
  const handleDeleteRowFromTable = (rowId: string) => {
    const updated = officersData.map((o) => ({
      ...o,
      rows: o.rows.filter((r) => r.id !== rowId),
    }));
    handleUpdateOfficersData(updated);
  };

  // Date and Week filters
  const now = new Date();
  const [year, setYear] = useState<number>(now.getFullYear());
  const [monthIndex, setMonthIndex] = useState<number>(now.getMonth());
  const [weekNo, setWeekNo] = useState<number>(4); // Week 4

  // Available weeks in this month (Sunday to Thursday)
  const weekOptions = useMemo(() => {
    return getMonthWeeks(year, monthIndex);
  }, [year, monthIndex]);

  // Header settings for project name, month, date range, and week number
  const [headerSettings, setHeaderSettings] = useState({
    projectName: "জাগরণ (সাধারণ ঋণ)",
    monthName: "নভেম্বর",
    dateRange: "২২/১১/২০২৬ হতে ২৬/১১/২০২৬",
    weekNumber: "৪র্থ সপ্তাহ",
  });

  const handleUpdateHeaderField = (field: string, val: string) => {
    setHeaderSettings((prev) => {
      const updated = { ...prev, [field]: val };
      try {
        localStorage.setItem("mfi_weekly_header_settings", JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  // Compute date range
  const weekRange = useMemo(() => {
    return getAutomaticWeekRange(year, monthIndex, weekNo);
  }, [year, monthIndex, weekNo]);

  // Keep header default fields in sync when navbar selectors change
  useEffect(() => {
    const currentWeekOpt = weekOptions.find((w) => w.weekNum === weekNo);
    const weekText =
      currentWeekOpt?.label.split(" ")[0] ||
      (weekNo === 1
        ? "১ম সপ্তাহ"
        : weekNo === 2
        ? "২য় সপ্তাহ"
        : weekNo === 3
        ? "৩য় সপ্তাহ"
        : weekNo === 4
        ? "৪র্থ সপ্তাহ"
        : `${toBanglaDigits(weekNo)}ম সপ্তাহ`);

    setHeaderSettings((prev) => ({
      ...prev,
      monthName: BANGLA_MONTHS[monthIndex] || prev.monthName,
      dateRange: weekRange.dateRangeBangla || prev.dateRange,
      weekNumber: weekText,
    }));
  }, [monthIndex, weekNo, weekRange.dateRangeBangla, weekOptions]);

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
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] print:bg-white text-black font-normal">
      {/* Top Navbar */}
      <header className="no-print bg-[#FAF7F2] text-black border-b border-black sticky top-0 z-50">
        <div className="w-full px-3 sm:px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 bg-black text-white flex items-center justify-center font-bold">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-sm sm:text-base leading-tight text-black">
                  {branchInfo.orgName}
                </h1>
                <span className="text-black">•</span>
                <span className="font-bold text-xs sm:text-sm text-black">{branchInfo.branchName}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-black">
                <span className="truncate max-w-[260px]">{branchInfo.branchAddress}</span>
                <button
                  onClick={() => setIsBranchModalOpen(true)}
                  className="text-black underline font-bold flex items-center gap-0.5 ml-1"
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
              className="flex items-center gap-1 px-2.5 py-1.5 bg-black hover:bg-slate-800 text-white text-xs font-bold transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ কর্মকর্তা যোগ</span>
            </button>
            <button
              onClick={() => setIsBranchModalOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-slate-100 text-black border border-black text-xs font-bold transition-colors"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>শাখার ঠিকানা</span>
            </button>
            {officersData.length > 0 && (
              <button
                onClick={handleZeroOutAllData}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-slate-100 text-black border border-black text-xs font-bold transition-colors"
                title="সমস্ত হিসাবের সংখ্যা ০ করুন"
              >
                <span>ডাটা ০ করুন</span>
              </button>
            )}
            {officersData.length > 0 && (
              <button
                onClick={handlePurgeAllData}
                className="flex items-center gap-1 px-2 py-1.5 bg-white hover:bg-slate-100 text-black border border-black text-xs font-bold transition-colors"
                title="সমস্ত ডাটা খালি করুন"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={handlePrint}
              className="flex items-center gap-1 px-3 py-1.5 bg-black hover:bg-slate-800 text-white text-xs font-bold transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>প্রিন্ট</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full px-2 sm:px-4 py-3 space-y-3 bg-[#FAF7F2] print:bg-white text-black">
        {/* Filter Controls Bar */}
        <div className="no-print bg-[#FAF7F2] p-2.5 border border-black space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              {/* Year Select */}
              <div className="flex items-center gap-1">
                <span className="font-bold text-black">বছর:</span>
                <select
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="px-1.5 py-0.5 border border-black bg-white font-bold text-black"
                >
                  <option value={2026}>২০২৬</option>
                  <option value={2025}>২০২৫</option>
                  <option value={2024}>২০২৪</option>
                </select>
              </div>

              {/* Month Select */}
              <div className="flex items-center gap-1">
                <span className="font-bold text-black">মাস:</span>
                <select
                  value={monthIndex}
                  onChange={(e) => setMonthIndex(Number(e.target.value))}
                  className="px-1.5 py-0.5 border border-black bg-white font-bold text-black"
                >
                  {BANGLA_MONTHS.map((m, idx) => (
                    <option key={m} value={idx}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              {/* Week Select */}
              <div className="flex items-center gap-1">
                <span className="font-bold text-black">সপ্তাহ:</span>
                <select
                  value={weekNo}
                  onChange={(e) => setWeekNo(Number(e.target.value))}
                  className="px-1.5 py-0.5 border border-black bg-white font-bold text-black"
                >
                  {weekOptions.length > 0 ? (
                    weekOptions.map((opt) => (
                      <option key={opt.weekNum} value={opt.weekNum}>
                        {opt.label}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value={1}>১ম সপ্তাহ (০১ - ০৫)</option>
                      <option value={2}>২য় সপ্তাহ (০৮ - ১২)</option>
                      <option value={3}>৩য় সপ্তাহ (১৫ - ১৯)</option>
                      <option value={4}>৪র্থ সপ্তাহ (২২ - ২৬)</option>
                      <option value={5}>৫ম সপ্তাহ (২৯ - ০৩)</option>
                    </>
                  )}
                </select>
              </div>

              {/* Officer Multi-Select / Filter */}
              <div className="flex items-center gap-1">
                <span className="font-bold text-black">কর্মকর্তা:</span>
                <select
                  value={selectedOfficerId}
                  onChange={(e) => setSelectedOfficerId(e.target.value)}
                  className="px-2 py-0.5 border border-black bg-white font-bold text-black"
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
              <div className="text-[11px] font-bold text-black border border-black px-2 py-0.5 bg-white">
                {branchInfo.branchName}
              </div>
              <div className="text-[11px] font-bold text-black border border-black px-2 py-0.5 bg-white">
                সময়কাল: {weekRange.dateRangeBangla}
              </div>
            </div>
          </div>
        </div>

        {/* Clean 3 Tabs */}
        <div className="no-print flex flex-wrap border-b border-black gap-1 text-xs font-bold">
          <button
            onClick={() => setActiveTab("consolidated")}
            className={`flex items-center gap-1.5 px-3 py-1.5 border-t border-l border-r border-black transition-all ${
              activeTab === "consolidated"
                ? "bg-black text-white"
                : "bg-white text-black hover:bg-slate-100"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>সমন্বিত ড্যাশবোর্ড ও তুলনা</span>
          </button>

          <button
            onClick={() => setActiveTab("loan27")}
            className={`flex items-center gap-1.5 px-3 py-1.5 border-t border-l border-r border-black transition-all ${
              activeTab === "loan27"
                ? "bg-black text-white"
                : "bg-white text-black hover:bg-slate-100"
            }`}
          >
            <TableProperties className="w-3.5 h-3.5" />
            <span>সাপ্তাহিক ঋণ প্রতিবেদন</span>
          </button>

          <button
            onClick={() => setActiveTab("savings16")}
            className={`flex items-center gap-1.5 px-3 py-1.5 border-t border-l border-r border-black transition-all ${
              activeTab === "savings16"
                ? "bg-black text-white"
                : "bg-white text-black hover:bg-slate-100"
            }`}
          >
            <PiggyBank className="w-3.5 h-3.5" />
            <span>সাপ্তাহিক সভার উপস্থিত সঞ্চয় সংক্রান্ত প্রতিবেদন (১৬ কলাম)</span>
          </button>
        </div>

        {/* Tab Content Rendering */}
        <div className="w-full">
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
              weekRangeText={headerSettings.dateRange || weekRange.dateRangeBangla}
              projectName={headerSettings.projectName}
              monthName={headerSettings.monthName}
              weekNumberText={headerSettings.weekNumber}
              onUpdateHeaderField={handleUpdateHeaderField}
              fieldOfficerName={currentOfficerObj ? `${currentOfficerObj.officerName} (${currentOfficerObj.officerCode})` : undefined}
              managerName={branchInfo.managerName}
              onUpdateRowField={handleUpdateRowField}
              onAddRow={handleAddRowFromTable}
              onDeleteRow={handleDeleteRowFromTable}
            />
          )}

          {activeTab === "savings16" && (
            <WeeklySavingsReportView
              rows={displayRows}
              orgName={branchInfo.orgName}
              branchName={branchInfo.branchName}
              branchAddress={branchInfo.branchAddress}
              weekRangeText={headerSettings.dateRange || weekRange.dateRangeBangla}
              projectName={headerSettings.projectName}
              monthName={headerSettings.monthName}
              weekNumberText={headerSettings.weekNumber}
              onUpdateHeaderField={handleUpdateHeaderField}
              fieldOfficerName={currentOfficerObj ? `${currentOfficerObj.officerName} (${currentOfficerObj.officerCode})` : undefined}
              managerName={branchInfo.managerName}
              accountantName={branchInfo.accountantName}
              onUpdateRowField={handleUpdateRowField}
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
      <footer className="no-print mt-auto py-2 bg-[#FAF7F2] border-t border-black text-center text-xs text-black">
        <p>{branchInfo.orgName} • সাপ্তাহিক প্রতিবেদন ও একাধিক মাঠ কর্মকর্তার সমন্বিত রিপোর্ট জেনারেটর</p>
      </footer>
    </div>
  );
}
