// Officer dataset definitions and optional demo templates

import { WeeklyLoanReportRowData, WeeklySavingsReportRowData, SavingsOfficerDataset } from "./report-engine";

export interface OfficerDataset {
  officerId: string;
  officerName: string;
  officerCode: string;
  branchName: string;
  phone: string;
  rows: WeeklyLoanReportRowData[];
}

// Default is completely EMPTY (Purged of mock data)
export const DEFAULT_OFFICERS_DATA: OfficerDataset[] = [];
export const DEFAULT_SAVINGS_OFFICERS_DATA: SavingsOfficerDataset[] = [];

// Optional sample template if user explicitly requests to load demo data
export const DEMO_SAMPLE_OFFICERS: OfficerDataset[] = [
  {
    officerId: "fo-01",
    officerName: "মাঠ কর্মকর্তা ১",
    officerCode: "FO-101",
    branchName: "মিরপুর শাখা (০১)",
    phone: "০১৭xxxxxxxx",
    rows: [
      {
        id: "s-01",
        samityOrOfficerName: "সমিতি ১",
        samityCode: "0101",
        officerId: "fo-01",
        officerName: "মাঠ কর্মকর্তা ১",
        samityCount: 1,
        cumulativeBorrowers: 30,
        activeBorrowers: 25,
        thisWeekNewBorrowers: 1,
        thisWeekDefaulters: 0,
        pastDisbursedPrincipal: 500000,
        startOverdueCount: 0,
        startOverdueAmount: 0,
        openingPrincipal: 300000,
        openingInterest: 38100,
        duePrincipal: 15000,
        dueInterest: 1905,
        recoveredAdvance: 500,
        recoveredArrear: 0,
        recoveredTotal: 17405,
        disbursedThisWeek: 40000,
        serviceChargeAssessed: 5080,
        endingPrincipal: 325000,
        endingInterest: 41275,
        endingOverdueCount: 0,
        endingOverdueAmount: 0,
        closedThisWeekCount: 1,
        closedThisWeekAmount: 20000,
        closedCumulativeCount: 3,
        closedCumulativeAmount: 70000,
        savingsCollection: 4000,
        savingsRefund: 500,
        endingSavingsBalance: 90000,
      },
    ],
  },
];
