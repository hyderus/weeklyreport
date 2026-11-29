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
  UserPlus,
  FileDown
} from "lucide-react";

import { DEFAULT_OFFICERS_DATA, DEFAULT_SAVINGS_OFFICERS_DATA, OfficerDataset } from "@/lib/sample-data";
import { 
  consolidateOfficersWeeklyReport, 
  WeeklyLoanReportRowData, 
  WeeklySavingsReportRowData, 
  SavingsOfficerDataset 
} from "@/lib/report-engine";
import { BANGLA_MONTHS, getAutomaticWeekRange, getMonthWeeks, toBanglaDigits } from "@/lib/date-utils";
import { exportSavingsReportToExcel, exportLoanReportToExcel } from "@/lib/excel-export";
import { MultiOfficerConsolidatedView } from "@/components/MultiOfficerConsolidatedView";
import { WeeklyLoanReportView } from "@/components/WeeklyLoanReportView";
import { WeeklySavingsReportView } from "@/components/WeeklySavingsReportView";
import { BranchEditModal, BranchInfo } from "@/components/BranchEditModal";
import { AddOfficerModal } from "@/components/AddOfficerModal";
import { OfficerDetailModal } from "@/components/OfficerDetailModal";

export default function WeeklyReportHomePage() {
  // Completely separate state for Loan and Savings reports
  const [loanOfficersData, setLoanOfficersData] = useState<OfficerDataset[]>(DEFAULT_OFFICERS_DATA);
  const [savingsOfficersData, setSavingsOfficersData] = useState<SavingsOfficerDataset[]>(DEFAULT_SAVINGS_OFFICERS_DATA);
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
      // 1. Load Loan Report Officers
      const savedLoan = localStorage.getItem("mfi_weekly_loan_officers_data") || localStorage.getItem("mfi_weekly_officers_data");
      let initialLoan: OfficerDataset[] = [];
      if (savedLoan) {
        const parsed = JSON.parse(savedLoan);
        if (Array.isArray(parsed)) {
          // Sanitize any mock data and convert all English numbers in names to Bangla
          initialLoan = parsed.map((officer: OfficerDataset) => ({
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
              // সপ্তাহ শেষে স্থিতি = (প্রারম্ভিক স্থিতি - এ সপ্তাহে পাওনা) + এ সপ্তাহে বিতরণ + সার্ভিস চার্জ ধার্য্য
              const openBal = (baseRow.openingPrincipal || 0) + (baseRow.openingInterest || 0);
              const dueBal = (baseRow.duePrincipal || 0) + (baseRow.dueInterest || 0);
              const disThisWeek = (baseRow.disbursedThisWeek || 0);
              const sCharge = (baseRow.serviceChargeAssessed || 0);
              baseRow.endingPrincipal = Math.max(0, (openBal - dueBal) + disThisWeek + sCharge);
              baseRow.endingInterest = 0;
              return baseRow;
            }),
          }));
          setLoanOfficersData(initialLoan);
        }
      }

      // 2. Load Savings Report Officers (COMPLETELY SEPARATE)
      const savedSavings = localStorage.getItem("mfi_weekly_savings_officers_data");
      if (savedSavings) {
        const parsedSavings = JSON.parse(savedSavings);
        if (Array.isArray(parsedSavings)) {
          const sanitizedSavings = parsedSavings.map((officer: SavingsOfficerDataset) => ({
            ...officer,
            officerName: toBanglaDigits(officer.officerName),
            rows: (officer.rows || []).map((r) => ({
              ...r,
              samityOrOfficerName: toBanglaDigits(r.samityOrOfficerName),
            })),
          }));
          setSavingsOfficersData(sanitizedSavings);
        }
      } else if (initialLoan.length > 0) {
        // Initialize savings officer shells with EMPTY rows (Never pull loan data into savings!)
        const separateSavings = initialLoan.map((lo) => ({
          officerId: lo.officerId,
          officerName: lo.officerName,
          officerCode: lo.officerCode,
          branchName: lo.branchName,
          phone: lo.phone,
          rows: [],
        }));
        setSavingsOfficersData(separateSavings);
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
        const parsed = JSON.parse(savedHeaders);
        if (parsed.projectName === "জাগরণ (সাধারণ ঋণ)") {
          parsed.projectName = "ঋণ হিসাব";
        }
        setHeaderSettings(parsed);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Update and persist Loan Officers Data
  const handleUpdateLoanOfficersData = (newData: OfficerDataset[]) => {
    const sanitized = newData.map((o) => ({
      ...o,
      officerName: toBanglaDigits(o.officerName),
      rows: o.rows.map((r) => ({
        ...r,
        samityOrOfficerName: toBanglaDigits(r.samityOrOfficerName),
      })),
    }));
    setLoanOfficersData(sanitized);
    try {
      localStorage.setItem("mfi_weekly_loan_officers_data", JSON.stringify(sanitized));
      localStorage.setItem("mfi_weekly_officers_data", JSON.stringify(sanitized));
    } catch (e) {
      console.error(e);
    }
  };

  // Update and persist Savings Officers Data (COMPLETELY SEPARATE)
  const handleUpdateSavingsOfficersData = (newData: SavingsOfficerDataset[]) => {
    const sanitized = newData.map((o) => ({
      ...o,
      officerName: toBanglaDigits(o.officerName),
      rows: o.rows.map((r) => ({
        ...r,
        samityOrOfficerName: toBanglaDigits(r.samityOrOfficerName),
      })),
    }));
    setSavingsOfficersData(sanitized);
    try {
      localStorage.setItem("mfi_weekly_savings_officers_data", JSON.stringify(sanitized));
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

  // Combined unique list of officers for navbar selection
  const officersList = useMemo(() => {
    const map = new Map<string, { officerId: string; officerName: string; officerCode: string; branchName: string; phone?: string }>();
    loanOfficersData.forEach((o) => {
      map.set(o.officerId, { officerId: o.officerId, officerName: o.officerName, officerCode: o.officerCode, branchName: o.branchName, phone: o.phone });
    });
    savingsOfficersData.forEach((o) => {
      if (!map.has(o.officerId)) {
        map.set(o.officerId, { officerId: o.officerId, officerName: o.officerName, officerCode: o.officerCode, branchName: o.branchName, phone: o.phone });
      }
    });
    return Array.from(map.values());
  }, [loanOfficersData, savingsOfficersData]);

  const handleAddOfficer = (newOfficer: OfficerDataset) => {
    const updatedLoan = [...loanOfficersData, newOfficer];
    const newSavingsOff: SavingsOfficerDataset = {
      officerId: newOfficer.officerId,
      officerName: newOfficer.officerName,
      officerCode: newOfficer.officerCode,
      branchName: newOfficer.branchName,
      phone: newOfficer.phone,
      rows: [], // EMPTY rows! Never pull loan rows into savings!
    };
    const updatedSavings = [...savingsOfficersData, newSavingsOff];
    handleUpdateLoanOfficersData(updatedLoan);
    handleUpdateSavingsOfficersData(updatedSavings);
    setSelectedOfficerId(newOfficer.officerId);
  };

  const handleUpdateSingleOfficer = (updatedOfficer: OfficerDataset) => {
    const updatedLoan = loanOfficersData.map((o) =>
      o.officerId === updatedOfficer.officerId ? updatedOfficer : o
    );
    const updatedSavings = savingsOfficersData.map((o) =>
      o.officerId === updatedOfficer.officerId
        ? {
            ...o,
            officerName: updatedOfficer.officerName,
            officerCode: updatedOfficer.officerCode,
            branchName: updatedOfficer.branchName,
            phone: updatedOfficer.phone,
          }
        : o
    );
    handleUpdateLoanOfficersData(updatedLoan);
    handleUpdateSavingsOfficersData(updatedSavings);
  };

  const handleDeleteOfficer = (officerId: string) => {
    const updatedLoan = loanOfficersData.filter((o) => o.officerId !== officerId);
    const updatedSavings = savingsOfficersData.filter((o) => o.officerId !== officerId);
    handleUpdateLoanOfficersData(updatedLoan);
    handleUpdateSavingsOfficersData(updatedSavings);
    if (selectedOfficerId === officerId) {
      setSelectedOfficerId("ALL");
    }
  };

  const handlePurgeAllData = () => {
    if (activeTab === "savings16") {
      if (confirm("আপনি কি নিশ্চিত সঞ্চয় প্রতিবেদনের সমস্ত তথ্য মুছে ফেলতে চান?")) {
        handleUpdateSavingsOfficersData([]);
        setSelectedOfficerId("ALL");
      }
    } else if (activeTab === "loan27") {
      if (confirm("আপনি কি নিশ্চিত ঋণ প্রতিবেদনের সমস্ত তথ্য মুছে ফেলতে চান?")) {
        handleUpdateLoanOfficersData([]);
        setSelectedOfficerId("ALL");
      }
    } else {
      if (confirm("আপনি কি নিশ্চিত সমস্ত প্রতিবেদনের তথ্য মুছে ফেলতে চান?")) {
        handleUpdateLoanOfficersData([]);
        handleUpdateSavingsOfficersData([]);
        setSelectedOfficerId("ALL");
      }
    }
  };

  // Zero-out numbers across samities for the active report
  const handleZeroOutAllData = () => {
    if (activeTab === "savings16") {
      if (confirm("আপনি কি নিশ্চিত সঞ্চয় প্রতিবেদনের সমস্ত হিসাবের সংখ্যা শূন্য (০) করতে চান?")) {
        const updated = savingsOfficersData.map((o) => ({
          ...o,
          rows: o.rows.map((r) => ({
            ...r,
            cumulativeMembers: 0,
            newMembers: 0,
            leavingMembers: 0,
            currentMembers: 0,
            meetingAttendees: 0,
            partialWithdrawers: 0,
            fullWithdrawers: 0,
            savingsDefaulters: 0,
            activeSavers: 0,
            openingBalance: 0,
            savingsCollection: 0,
            savingsRefund: 0,
            endingSavingsBalance: 0,
          })),
        }));
        handleUpdateSavingsOfficersData(updated);
      }
    } else {
      if (confirm("আপনি কি নিশ্চিত ঋণ প্রতিবেদনের সমস্ত হিসাবের সংখ্যা শূন্য (০) করতে চান?")) {
        const updated = loanOfficersData.map((o) => ({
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
        handleUpdateLoanOfficersData(updated);
      }
    }
  };

  // Direct table cell editing & autocalculation for Loan Report
  const handleUpdateLoanRowField = (rowId: string, field: keyof WeeklyLoanReportRowData, val: any) => {
    const updated = loanOfficersData.map((officer) => {
      const rowIndex = officer.rows.findIndex((r) => r.id === rowId);
      if (rowIndex === -1) return officer;

      const updatedRows = [...officer.rows];
      const targetRow = { ...updatedRows[rowIndex] };
      (targetRow as any)[field] = field === "samityOrOfficerName" ? toBanglaDigits(val) : val;

      // Autocalculate dependent financial values
      const openBal = (targetRow.openingPrincipal || 0) + (targetRow.openingInterest || 0);
      const disThisWeek = (targetRow.disbursedThisWeek || 0);
      const sCharge = (targetRow.serviceChargeAssessed || 0);
      const dueBal = (targetRow.duePrincipal || 0) + (targetRow.dueInterest || 0);

      if (field === "recoveredAdvance" || field === "recoveredArrear" || field === "duePrincipal" || field === "dueInterest") {
        targetRow.recoveredTotal = dueBal + (targetRow.recoveredAdvance || 0) + (targetRow.recoveredArrear || 0);
      }

      const recTotal = (targetRow.recoveredTotal || 0);

      // সপ্তাহ শেষে স্থিতি = (প্রারম্ভিক স্থিতি - এ সপ্তাহে পাওনা) + এ সপ্তাহে বিতরণ + সার্ভিস চার্জ ধার্য্য
      targetRow.endingPrincipal = Math.max(0, (openBal - dueBal) + disThisWeek + sCharge);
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

    handleUpdateLoanOfficersData(updated);
  };

  // Add row directly to Loan Report
  const handleAddLoanRow = () => {
    let targetOfficerId = selectedOfficerId;
    let updatedOfficers = [...loanOfficersData];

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
        id: `loan-${Date.now()}-${samityNum}`,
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
      };

      updatedOfficers[officerIndex] = {
        ...targetOfficer,
        rows: [...targetOfficer.rows, newRow],
      };

      handleUpdateLoanOfficersData(updatedOfficers);
    }
  };

  // Delete row directly from Loan Report
  const handleDeleteLoanRow = (rowId: string) => {
    const updated = loanOfficersData.map((o) => ({
      ...o,
      rows: o.rows.filter((r) => r.id !== rowId),
    }));
    handleUpdateLoanOfficersData(updated);
  };

  // Direct table cell editing & autocalculation for Savings Report (COMPLETELY SEPARATE)
  const handleUpdateSavingsRowField = (rowId: string, field: keyof WeeklySavingsReportRowData, val: any) => {
    const updated = savingsOfficersData.map((officer) => {
      const rowIndex = officer.rows.findIndex((r) => r.id === rowId);
      if (rowIndex === -1) return officer;

      const updatedRows = [...officer.rows];
      const targetRow = { ...updatedRows[rowIndex] };
      (targetRow as any)[field] = field === "samityOrOfficerName" ? toBanglaDigits(val) : val;

      // Autocalculate members if appropriate
      if (field === "cumulativeMembers" || field === "newMembers" || field === "leavingMembers") {
        const cum = targetRow.cumulativeMembers || 0;
        const nMember = targetRow.newMembers || 0;
        const lMember = targetRow.leavingMembers || 0;
        if (targetRow.currentMembers === 0 || targetRow.currentMembers === undefined || field === "cumulativeMembers") {
          targetRow.currentMembers = Math.max(0, cum + nMember - lMember);
        }
      }

      // Autocalculate savings amounts
      const open = targetRow.openingBalance || 0;
      const dep = targetRow.savingsCollection || 0;
      const ref = targetRow.savingsRefund || 0;

      if (field === "openingBalance" || field === "savingsCollection" || field === "savingsRefund") {
        targetRow.endingSavingsBalance = Math.max(0, open + dep - ref);
      } else if (field === "endingSavingsBalance") {
        if (targetRow.openingBalance === 0) {
          targetRow.openingBalance = Math.max(0, (targetRow.endingSavingsBalance || 0) - dep + ref);
        }
      }

      updatedRows[rowIndex] = targetRow;
      return { ...officer, rows: updatedRows };
    });

    handleUpdateSavingsOfficersData(updated);
  };

  // Add row directly to Savings Report (COMPLETELY SEPARATE)
  const handleAddSavingsRow = () => {
    let targetOfficerId = selectedOfficerId;
    let updatedOfficers = [...savingsOfficersData];

    if (updatedOfficers.length === 0) {
      const loanOfficer = loanOfficersData[0];
      const newOffId = loanOfficer ? loanOfficer.officerId : `fo-${Date.now()}`;
      const newOff: SavingsOfficerDataset = {
        officerId: newOffId,
        officerName: loanOfficer ? loanOfficer.officerName : "মাঠ কর্মকর্তা ১",
        officerCode: loanOfficer ? loanOfficer.officerCode : "FO-101",
        branchName: branchInfo.branchName || "পাথরাইল শাখা",
        rows: [],
      };
      updatedOfficers = [newOff];
      targetOfficerId = newOffId;
    }

    const officerIndex = targetOfficerId === "ALL"
      ? 0
      : updatedOfficers.findIndex((o) => o.officerId === targetOfficerId);

    if (officerIndex !== -1) {
      const targetOfficer = updatedOfficers[officerIndex];
      const samityNum = targetOfficer.rows.length + 1;
      const newRow: WeeklySavingsReportRowData = {
        id: `sav-${Date.now()}-${samityNum}`,
        samityOrOfficerName: `সমিতি ${toBanglaDigits(samityNum)}`,
        samityCode: `${targetOfficer.officerCode || "FO"}-0${samityNum}`,
        officerId: targetOfficer.officerId,
        officerName: targetOfficer.officerName,
        samityCount: 1,
        cumulativeMembers: 0,
        newMembers: 0,
        leavingMembers: 0,
        currentMembers: 0,
        meetingAttendees: 0,
        partialWithdrawers: 0,
        fullWithdrawers: 0,
        savingsDefaulters: 0,
        activeSavers: 0,
        openingBalance: 0,
        savingsCollection: 0,
        savingsRefund: 0,
        endingSavingsBalance: 0,
      };

      updatedOfficers[officerIndex] = {
        ...targetOfficer,
        rows: [...targetOfficer.rows, newRow],
      };

      handleUpdateSavingsOfficersData(updatedOfficers);
    }
  };

  // Delete row directly from Savings Report
  const handleDeleteSavingsRow = (rowId: string) => {
    const updated = savingsOfficersData.map((o) => ({
      ...o,
      rows: o.rows.filter((r) => r.id !== rowId),
    }));
    handleUpdateSavingsOfficersData(updated);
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
    projectName: "ঋণ হিসাব",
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

  // Consolidate reports across all officers (Loan Report)
  const consolidated = useMemo(() => {
    return consolidateOfficersWeeklyReport(
      loanOfficersData.map((o) => ({
        officerId: o.officerId,
        officerName: o.officerName,
        officerCode: o.officerCode,
        branchName: branchInfo.branchName,
        rows: o.rows,
      })),
      0
    );
  }, [loanOfficersData, branchInfo.branchName]);

  // Filtered rows for 24-column Loan Report
  const loanDisplayRows = useMemo(() => {
    if (selectedOfficerId === "ALL") {
      return loanOfficersData.flatMap((o) => o.rows);
    }
    const found = loanOfficersData.find((o) => o.officerId === selectedOfficerId);
    return found ? found.rows : [];
  }, [loanOfficersData, selectedOfficerId]);

  // Filtered rows for 16-column Savings Report - COMPLETELY SEPARATE
  const savingsDisplayRows = useMemo(() => {
    if (selectedOfficerId === "ALL") {
      return savingsOfficersData.flatMap((o) => o.rows);
    }
    const found = savingsOfficersData.find((o) => o.officerId === selectedOfficerId);
    return found ? found.rows : [];
  }, [savingsOfficersData, selectedOfficerId]);

  const currentOfficerObj = officersList.find((o) => o.officerId === selectedOfficerId);
  const officerBeingManaged = loanOfficersData.find((o) => o.officerId === managingOfficerId) || null;

  const handlePrint = () => {
    window.print();
  };

  const handleExportToExcel = async () => {
    try {
      const headerInfo = {
        orgName: branchInfo.orgName,
        branchName: branchInfo.branchName,
        branchAddress: branchInfo.branchAddress,
        projectName: headerSettings.projectName,
        monthName: headerSettings.monthName,
        dateRange: headerSettings.dateRange || weekRange.dateRangeBangla,
        weekNumber: headerSettings.weekNumber,
        officerName: currentOfficerObj ? `${currentOfficerObj.officerName} (${currentOfficerObj.officerCode})` : undefined,
        managerName: branchInfo.managerName,
        accountantName: branchInfo.accountantName,
      };

      if (activeTab === "savings16") {
        await exportSavingsReportToExcel(savingsDisplayRows, headerInfo);
      } else {
        await exportLoanReportToExcel(loanDisplayRows, headerInfo);
      }
    } catch (e) {
      console.error("Excel export error:", e);
      alert("এক্সেল ফাইল তৈরিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    }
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
            {(activeTab === "savings16" ? savingsDisplayRows.length > 0 : loanDisplayRows.length > 0) && (
              <button
                onClick={handleZeroOutAllData}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-slate-100 text-black border border-black text-xs font-bold transition-colors"
                title="সমস্ত হিসাবের সংখ্যা ০ করুন"
              >
                <span>ডাটা ০ করুন</span>
              </button>
            )}
            {(activeTab === "savings16" ? savingsDisplayRows.length > 0 : loanDisplayRows.length > 0) && (
              <button
                onClick={handlePurgeAllData}
                className="flex items-center gap-1 px-2 py-1.5 bg-white hover:bg-slate-100 text-black border border-black text-xs font-bold transition-colors"
                title="সমস্ত ডাটা খালি করুন"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={handleExportToExcel}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold transition-colors"
              title="ফর্মুলাসহ এক্সেল ফাইলে ডাউনলোড করুন"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>এক্সেল (.xlsx)</span>
            </button>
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
                  {officersList.map((o) => (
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
              rows={loanDisplayRows}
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
              onUpdateRowField={handleUpdateLoanRowField}
              onAddRow={handleAddLoanRow}
              onDeleteRow={handleDeleteLoanRow}
            />
          )}

          {activeTab === "savings16" && (
            <WeeklySavingsReportView
              rows={savingsDisplayRows}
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
              onUpdateRowField={handleUpdateSavingsRowField}
              onAddRow={handleAddSavingsRow}
              onDeleteRow={handleDeleteSavingsRow}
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
        existingCount={officersList.length}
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
