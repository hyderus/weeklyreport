// MFI Weekly Report Calculation and Multi-Officer Consolidation Engine

export interface WeeklyLoanReportRowData {
  id: string;
  samityOrOfficerName: string;
  samityCode?: string;
  officerId?: string;
  officerName?: string;
  samityCount: number;
  cumulativeBorrowers: number;        // এ পর্যন্ত ঋণ গ্রহীতা
  activeBorrowers: number;            // বর্তমান ঋণী সংখ্যা
  thisWeekNewBorrowers: number;       // এ সপ্তাহে নতুন ঋণ গ্রহীতা
  thisWeekDefaulters: number;         // মোট খেলাপী সংখ্যা
  pastDisbursedPrincipal: number;     // গত সপ্তাহ পর্যন্ত বিতরণ
  startOverdueCount: number;          // সপ্তাহের শুরুতে বকেয়া ঋণী সংখ্যা
  startOverdueAmount: number;         // সপ্তাহের শুরুতে বকেয়া টাকার পরিমাণ
  openingPrincipal: number;           // প্রারম্ভিক স্থিতি আসল
  openingInterest: number;            // প্রারম্ভিক স্থিতি সুদ
  duePrincipal: number;               // এ সপ্তাহে পাওনা আসল
  dueInterest: number;                // এ সপ্তাহে পাওনা সুদ
  recoveredAdvance: number;           // এ সপ্তাহে আদায় অগ্রীম
  recoveredArrear: number;            // এ সপ্তাহে আদায় বকেয়া আদায়
  recoveredTotal: number;             // এ সপ্তাহে আদায় মোট আদায়
  disbursedThisWeek: number;          // এ সপ্তাহে বিতরণ
  serviceChargeAssessed: number;      // সার্ভিস চার্জ ধার্য্য
  endingPrincipal: number;            // সপ্তাহ শেষে স্থিতি আসল
  endingInterest: number;             // সপ্তাহ শেষে স্থিতি সুদ
  endingOverdueCount: number;         // সপ্তাহ শেষে বকেয়া মোট ঋণী
  endingOverdueAmount: number;        // সপ্তাহ শেষে বকেয়া টাকার পরিমাণ
  closedThisWeekCount: number;        // পূর্ণ পরিশোধ এ সপ্তাহে মোট
  closedThisWeekAmount: number;       // পূর্ণ পরিশোধ এ সপ্তাহে টাকা
  closedCumulativeCount: number;      // পূর্ণ পরিশোধ এ পর্যন্ত মোট
  closedCumulativeAmount: number;     // পূর্ণ পরিশোধ এ পর্যন্ত টাকা
  
  // Optional savings integration
  savingsCollection?: number;         // এ সপ্তাহে সঞ্চয় আদায়
  savingsRefund?: number;             // এ সপ্তাহে সঞ্চয় ফেরত
  endingSavingsBalance?: number;      // সঞ্চয় স্থিতি
}

// 16-Column Weekly Savings Report Row Data (সাপ্তাহিক সভার উপস্থিত সঞ্চয় সংক্রান্ত প্রতিবেদন)
export interface WeeklySavingsReportRowData {
  id: string;
  samityOrOfficerName: string;        // ২. সমিতির/কর্মীর নাম ও নম্বর
  samityCode?: string;
  officerId?: string;
  officerName?: string;
  samityCount: number;                // ৩. সমিতি সংখ্যা
  cumulativeMembers: number;          // ৪. এ পর্যন্ত সদস্য
  newMembers: number;                 // ৫. যোগদানকারী (নতুন)
  leavingMembers: number;             // ৬. দল ত্যাগকারী
  currentMembers: number;             // ৭. বর্তমান সদস্য
  meetingAttendees: number;           // ৮. সাপ্তাহিক সভায় উপস্থিত
  partialWithdrawers: number;         // ৯. আংশিক উত্তোলনকারী
  fullWithdrawers: number;            // ১০. উত্তোলন কারী
  savingsDefaulters: number;          // ১১. সঞ্চয় খেলাপী
  activeSavers: number;               // ১২. এ সপ্তাহে সঞ্চয়কারী
  openingBalance: number;             // ১৩. প্রারম্ভিক স্থিতি
  savingsCollection: number;          // ১৪. এ সপ্তাহে জমা
  savingsRefund: number;              // ১৫. উত্তোলন
  endingSavingsBalance: number;       // ১৬. সপ্তাহ শেষে স্থিতি
}

export interface SavingsOfficerDataset {
  officerId: string;
  officerName: string;
  officerCode: string;
  branchName: string;
  phone?: string;
  rows: WeeklySavingsReportRowData[];
}

export interface OfficerSummaryData {
  officerId: string;
  officerName: string;
  officerCode?: string;
  branchName: string;
  samityCount: number;
  cumulativeBorrowers: number;
  activeBorrowers: number;
  newBorrowersThisWeek: number;
  disbursedThisWeek: number;
  serviceChargeAssessed: number;
  openingOutstanding: number;
  duePrincipal: number;
  dueInterest: number;
  totalDue: number;
  recoveredPrincipal: number;
  recoveredInterest: number;
  recoveredArrear: number;
  recoveredAdvance: number;
  totalRecovered: number;
  recoveryRatePercent: number;        // আদায় হার %
  endingPrincipal: number;
  endingInterest: number;
  totalEndingOutstanding: number;
  overdueDefaultersCount: number;
  overdueAmount: number;
  savingsCollection: number;
  savingsRefund: number;
  netCashFlow: number;                 // মোট আদায় - খরচ/বিতরণ
  samityRows: WeeklyLoanReportRowData[];
}

export interface ConsolidatedReportResult {
  officers: OfficerSummaryData[];
  grandTotal: {
    totalOfficers: number;
    samityCount: number;
    cumulativeBorrowers: number;
    activeBorrowers: number;
    newBorrowersThisWeek: number;
    disbursedThisWeek: number;
    serviceChargeAssessed: number;
    openingOutstanding: number;
    duePrincipal: number;
    dueInterest: number;
    totalDue: number;
    recoveredPrincipal: number;
    recoveredInterest: number;
    recoveredArrear: number;
    recoveredAdvance: number;
    totalRecovered: number;
    recoveryRatePercent: number;
    endingPrincipal: number;
    endingInterest: number;
    totalEndingOutstanding: number;
    overdueDefaultersCount: number;
    overdueAmount: number;
    savingsCollection: number;
    savingsRefund: number;
    netCashFlow: number;
  };
  reconciliation: {
    openingCash: number;
    totalLoanRecovery: number;
    totalSavingsDeposit: number;
    totalInflow: number;
    totalDisbursed: number;
    totalSavingsRefund: number;
    totalOutflow: number;
    closingCash: number;
  };
}

/**
 * Consolidates multiple field officers' weekly reports into:
 * 1. Officer-by-Officer subtotal summary
 * 2. Grand total aggregation across all officers
 * 3. Cash reconciliation statement
 */
export function consolidateOfficersWeeklyReport(
  officerInputs: {
    officerId: string;
    officerName: string;
    officerCode?: string;
    branchName?: string;
    rows: WeeklyLoanReportRowData[];
  }[],
  openingCash: number = 0
): ConsolidatedReportResult {
  const officers: OfficerSummaryData[] = [];

  let grandSamityCount = 0;
  let grandCumulativeBorrowers = 0;
  let grandActiveBorrowers = 0;
  let grandNewBorrowers = 0;
  let grandDisbursed = 0;
  let grandServiceCharge = 0;
  let grandOpeningOutstanding = 0;
  let grandDuePrincipal = 0;
  let grandDueInterest = 0;
  let grandTotalDue = 0;
  let grandRecoveredPrincipal = 0;
  let grandRecoveredInterest = 0;
  let grandRecoveredArrear = 0;
  let grandRecoveredAdvance = 0;
  let grandTotalRecovered = 0;
  let grandEndingPrincipal = 0;
  let grandEndingInterest = 0;
  let grandTotalEndingOutstanding = 0;
  let grandOverdueCount = 0;
  let grandOverdueAmount = 0;
  let grandSavingsCollection = 0;
  let grandSavingsRefund = 0;
  let grandNetCashFlow = 0;

  for (const officer of officerInputs) {
    const rows = officer.rows;

    let oSamityCount = rows.reduce((s, r) => s + (r.samityCount || 1), 0);
    let oCumulativeBorrowers = rows.reduce((s, r) => s + (r.cumulativeBorrowers || 0), 0);
    let oActiveBorrowers = rows.reduce((s, r) => s + (r.activeBorrowers || 0), 0);
    let oNewBorrowers = rows.reduce((s, r) => s + (r.thisWeekNewBorrowers || 0), 0);
    let oDisbursed = rows.reduce((s, r) => s + (r.disbursedThisWeek || 0), 0);
    let oServiceCharge = rows.reduce((s, r) => s + (r.serviceChargeAssessed || 0), 0);
    let oOpeningP = rows.reduce((s, r) => s + (r.openingPrincipal || 0), 0);
    let oOpeningI = rows.reduce((s, r) => s + (r.openingInterest || 0), 0);
    let oOpeningOutstanding = oOpeningP + oOpeningI;

    let oDueP = rows.reduce((s, r) => s + (r.duePrincipal || 0), 0);
    let oDueI = rows.reduce((s, r) => s + (r.dueInterest || 0), 0);
    let oTotalDue = oDueP + oDueI;

    let oRecTotal = rows.reduce((s, r) => s + (r.recoveredTotal || 0), 0);
    let oRecArrear = rows.reduce((s, r) => s + (r.recoveredArrear || 0), 0);
    let oRecAdvance = rows.reduce((s, r) => s + (r.recoveredAdvance || 0), 0);

    // Approximate principal vs interest recovery based on due ratio if not split
    const pRatio = oTotalDue > 0 ? oDueP / oTotalDue : 0.88;
    let oRecP = Math.round(oRecTotal * pRatio);
    let oRecI = oRecTotal - oRecP;

    let oEndingP = rows.reduce((s, r) => s + (r.endingPrincipal || 0), 0);
    let oEndingI = rows.reduce((s, r) => s + (r.endingInterest || 0), 0);
    let oEndingTotal = oEndingP + oEndingI;

    let oOverdueCount = rows.reduce((s, r) => s + (r.endingOverdueCount || 0), 0);
    let oOverdueAmount = rows.reduce((s, r) => s + (r.endingOverdueAmount || 0), 0);

    let oSavingsColl = rows.reduce((s, r) => s + (r.savingsCollection || 0), 0);
    let oSavingsRef = rows.reduce((s, r) => s + (r.savingsRefund || 0), 0);

    let recoveryRate = oTotalDue > 0 ? Math.round((oRecTotal / oTotalDue) * 10000) / 100 : 100;
    let netCash = (oRecTotal + oSavingsColl) - (oDisbursed + oSavingsRef);

    officers.push({
      officerId: officer.officerId,
      officerName: officer.officerName,
      officerCode: officer.officerCode,
      branchName: officer.branchName || "প্রধান শাখা",
      samityCount: oSamityCount,
      cumulativeBorrowers: oCumulativeBorrowers,
      activeBorrowers: oActiveBorrowers,
      newBorrowersThisWeek: oNewBorrowers,
      disbursedThisWeek: oDisbursed,
      serviceChargeAssessed: oServiceCharge,
      openingOutstanding: oOpeningOutstanding,
      duePrincipal: oDueP,
      dueInterest: oDueI,
      totalDue: oTotalDue,
      recoveredPrincipal: oRecP,
      recoveredInterest: oRecI,
      recoveredArrear: oRecArrear,
      recoveredAdvance: oRecAdvance,
      totalRecovered: oRecTotal,
      recoveryRatePercent: recoveryRate,
      endingPrincipal: oEndingP,
      endingInterest: oEndingI,
      totalEndingOutstanding: oEndingTotal,
      overdueDefaultersCount: oOverdueCount,
      overdueAmount: oOverdueAmount,
      savingsCollection: oSavingsColl,
      savingsRefund: oSavingsRef,
      netCashFlow: netCash,
      samityRows: rows,
    });

    grandSamityCount += oSamityCount;
    grandCumulativeBorrowers += oCumulativeBorrowers;
    grandActiveBorrowers += oActiveBorrowers;
    grandNewBorrowers += oNewBorrowers;
    grandDisbursed += oDisbursed;
    grandServiceCharge += oServiceCharge;
    grandOpeningOutstanding += oOpeningOutstanding;
    grandDuePrincipal += oDueP;
    grandDueInterest += oDueI;
    grandTotalDue += oTotalDue;
    grandRecoveredPrincipal += oRecP;
    grandRecoveredInterest += oRecI;
    grandRecoveredArrear += oRecArrear;
    grandRecoveredAdvance += oRecAdvance;
    grandTotalRecovered += oRecTotal;
    grandEndingPrincipal += oEndingP;
    grandEndingInterest += oEndingI;
    grandTotalEndingOutstanding += oEndingTotal;
    grandOverdueCount += oOverdueCount;
    grandOverdueAmount += oOverdueAmount;
    grandSavingsCollection += oSavingsColl;
    grandSavingsRefund += oSavingsRef;
    grandNetCashFlow += netCash;
  }

  const grandRecoveryRate = grandTotalDue > 0
    ? Math.round((grandTotalRecovered / grandTotalDue) * 10000) / 100
    : (officers.length > 0 ? 100 : 0);


  const totalInflow = grandTotalRecovered + grandSavingsCollection;
  const totalOutflow = grandDisbursed + grandSavingsRefund;
  const closingCash = openingCash + totalInflow - totalOutflow;

  return {
    officers,
    grandTotal: {
      totalOfficers: officers.length,
      samityCount: grandSamityCount,
      cumulativeBorrowers: grandCumulativeBorrowers,
      activeBorrowers: grandActiveBorrowers,
      newBorrowersThisWeek: grandNewBorrowers,
      disbursedThisWeek: grandDisbursed,
      serviceChargeAssessed: grandServiceCharge,
      openingOutstanding: grandOpeningOutstanding,
      duePrincipal: grandDuePrincipal,
      dueInterest: grandDueInterest,
      totalDue: grandTotalDue,
      recoveredPrincipal: grandRecoveredPrincipal,
      recoveredInterest: grandRecoveredInterest,
      recoveredArrear: grandRecoveredArrear,
      recoveredAdvance: grandRecoveredAdvance,
      totalRecovered: grandTotalRecovered,
      recoveryRatePercent: grandRecoveryRate,
      endingPrincipal: grandEndingPrincipal,
      endingInterest: grandEndingInterest,
      totalEndingOutstanding: grandTotalEndingOutstanding,
      overdueDefaultersCount: grandOverdueCount,
      overdueAmount: grandOverdueAmount,
      savingsCollection: grandSavingsCollection,
      savingsRefund: grandSavingsRefund,
      netCashFlow: grandNetCashFlow,
    },
    reconciliation: {
      openingCash,
      totalLoanRecovery: grandTotalRecovered,
      totalSavingsDeposit: grandSavingsCollection,
      totalInflow,
      totalDisbursed: grandDisbursed,
      totalSavingsRefund: grandSavingsRefund,
      totalOutflow,
      closingCash,
    },
  };
}

/**
 * Calculates row-level arithmetic consistency for a single Samity or Loan record:
 * - Ending Principal = Opening Principal + Disbursed - Recovered Principal
 * - Ending Interest = Opening Interest + Service Charge Assessed - Recovered Interest
 * - Ending Overdue = Start Overdue + Due - Recovered (capped logically)
 */
export function calculateRowBalances(input: {
  openingPrincipal: number;
  openingInterest: number;
  disbursedThisWeek: number;
  serviceChargeAssessed: number;
  duePrincipal: number;
  dueInterest: number;
  recoveredTotal: number;
  recoveredArrear?: number;
  recoveredAdvance?: number;
  startOverdueAmount?: number;
}) {
  const totalDue = input.duePrincipal + input.dueInterest;
  const pRatio = totalDue > 0 ? input.duePrincipal / totalDue : 0.88;
  const recoveredP = Math.round(input.recoveredTotal * pRatio);
  const recoveredI = input.recoveredTotal - recoveredP;

  const openBal = (input.openingPrincipal || 0) + (input.openingInterest || 0);
  const dueBal = (input.duePrincipal || 0) + (input.dueInterest || 0);
  // সপ্তাহ শেষে স্থিতি = (প্রারম্ভিক স্থিতি - এ সপ্তাহে পাওনা) + এ সপ্তাহে বিতরণ + সার্ভিস চার্জ ধার্য্য
  const endingPrincipal = Math.max(0, (openBal - dueBal) + (input.disbursedThisWeek || 0) + (input.serviceChargeAssessed || 0));
  const endingInterest = 0;

  const startOverdue = input.startOverdueAmount || 0;
  const arrearPaid = input.recoveredArrear || 0;
  const regularShortfall = Math.max(0, totalDue - (input.recoveredTotal - arrearPaid));
  const endingOverdueAmount = Math.max(0, startOverdue - arrearPaid + regularShortfall);

  return {
    recoveredPrincipal: recoveredP,
    recoveredInterest: recoveredI,
    endingPrincipal,
    endingInterest,
    endingOverdueAmount,
  };
}
