// Excel Export Engine with Live Excel Cell Formulas
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { WeeklyLoanReportRowData, WeeklySavingsReportRowData } from "./report-engine";

interface ExcelHeaderInfo {
  orgName: string;
  branchName: string;
  branchAddress: string;
  projectName: string;
  monthName: string;
  dateRange: string;
  weekNumber: string;
  officerName?: string;
  managerName?: string;
  accountantName?: string;
}

// 1. Export Weekly Savings Report (16 Columns) with Real Excel Cell Formulas
export async function exportSavingsReportToExcel(
  rows: WeeklySavingsReportRowData[],
  header: ExcelHeaderInfo
) {
  const wb = new ExcelJS.Workbook();
  wb.creator = header.orgName;
  wb.created = new Date();

  const ws = wb.addWorksheet("সঞ্চয় প্রতিবেদন", {
    pageSetup: { orientation: "landscape", paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
  });

  // Column definitions & widths
  ws.columns = [
    { key: "col1", width: 6 },   // ১. নং
    { key: "col2", width: 22 },  // ২. সমিতির/কর্মীর নাম ও নম্বর
    { key: "col3", width: 8 },   // ৩. সমিতি সংখ্যা
    { key: "col4", width: 10 },  // ৪. এ পর্যন্ত সদস্য
    { key: "col5", width: 10 },  // ৫. যোগদানকারী (নতুন)
    { key: "col6", width: 9 },   // ৬. দল ত্যাগকারী
    { key: "col7", width: 10 },  // ৭. বর্তমান সদস্য (FORMULA)
    { key: "col8", width: 11 },  // ৮. সাপ্তাহিক সভায় উপস্থিত
    { key: "col9", width: 11 },  // ৯. আংশিক উত্তোলনকারী
    { key: "col10", width: 10 }, // ১০. উত্তোলন কারী
    { key: "col11", width: 9 },  // ১১. সঞ্চয় খেলাপী
    { key: "col12", width: 11 }, // ১২. এ সপ্তাহে সঞ্চয়কারী
    { key: "col13", width: 14 }, // ১৩. প্রারম্ভিক স্থিতি
    { key: "col14", width: 14 }, // ১৪. এ সপ্তাহে জমা
    { key: "col15", width: 12 }, // ১৫. উত্তোলন
    { key: "col16", width: 14 }, // ১৬. সপ্তাহ শেষে স্থিতি (FORMULA)
  ];

  // Top header metadata
  ws.mergeCells("A1:P1");
  const titleCell = ws.getCell("A1");
  titleCell.value = header.orgName;
  titleCell.font = { name: "Kalpurush", size: 16, bold: true };
  titleCell.alignment = { horizontal: "center", vertical: "middle" };

  ws.mergeCells("A2:P2");
  const subCell = ws.getCell("A2");
  subCell.value = `${header.branchAddress} | ${header.branchName}`;
  subCell.font = { name: "Kalpurush", size: 10 };
  subCell.alignment = { horizontal: "center", vertical: "middle" };

  ws.mergeCells("A3:P3");
  const repTitle = ws.getCell("A3");
  repTitle.value = "সাপ্তাহিক সভার উপস্থিত সঞ্চয় সংক্রান্ত প্রতিবেদন";
  repTitle.font = { name: "Kalpurush", size: 12, bold: true };
  repTitle.alignment = { horizontal: "center", vertical: "middle" };

  // Metadata Row 4
  ws.mergeCells("A4:D4");
  ws.getCell("A4").value = `প্রকল্পের নাম: ${header.projectName}`;
  ws.getCell("A4").font = { name: "Kalpurush", size: 10, bold: true };

  ws.mergeCells("E4:K4");
  ws.getCell("E4").value = header.officerName ? `মাঠ কর্মকর্তা: ${header.officerName}` : "";
  ws.getCell("E4").font = { name: "Kalpurush", size: 10, bold: true };
  ws.getCell("E4").alignment = { horizontal: "center" };

  ws.mergeCells("L4:P4");
  ws.getCell("L4").value = `তারিখ: ${header.dateRange} | ${header.weekNumber}`;
  ws.getCell("L4").font = { name: "Kalpurush", size: 10, bold: true };
  ws.getCell("L4").alignment = { horizontal: "right" };

  // Table Headers (Row 5)
  const headerRow = ws.getRow(5);
  headerRow.height = 28;
  const headers = [
    "নং",
    "সমিতির/কর্মীর নাম ও নম্বর",
    "সমিতি সংখ্যা",
    "এ পর্যন্ত সদস্য",
    "যোগদানকারী (নতুন)",
    "দল ত্যাগকারী",
    "বর্তমান সদস্য",
    "সাপ্তাহিক সভায় উপস্থিত",
    "আংশিক উত্তোলনকারী",
    "উত্তোলন কারী",
    "সঞ্চয় খেলাপী",
    "এ সপ্তাহে সঞ্চয়কারী",
    "প্রারম্ভিক স্থিতি",
    "এ সপ্তাহে জমা",
    "উত্তোলন",
    "সপ্তাহ শেষে স্থিতি",
  ];

  headers.forEach((h, idx) => {
    const cell = headerRow.getCell(idx + 1);
    cell.value = h;
    cell.font = { name: "Kalpurush", size: 9, bold: true };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF0EDE6" } };
    cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
    cell.border = {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "medium" },
      right: { style: "thin" },
    };
  });

  // Data Rows starting from Row 6
  let currentRow = 6;
  rows.forEach((r, idx) => {
    const row = ws.getRow(currentRow);
    row.height = 20;

    const rowNum = currentRow;
    const open = r.openingBalance || 0;
    const dep = r.savingsCollection || 0;
    const ref = r.savingsRefund || 0;
    const endResult = open + dep - ref;
    const currentMemberResult = Math.max(0, (r.cumulativeMembers || 0) + (r.newMembers || 0) - (r.leavingMembers || 0));

    // Col 1: ক্রমিক
    row.getCell(1).value = idx + 1;
    row.getCell(1).alignment = { horizontal: "center" };

    // Col 2: সমিতি নাম
    row.getCell(2).value = r.samityOrOfficerName || "";
    row.getCell(2).alignment = { horizontal: "left" };

    // Col 3: সমিতি সংখ্যা
    row.getCell(3).value = r.samityCount || 1;
    row.getCell(3).alignment = { horizontal: "center" };

    // Col 4: এ পর্যন্ত সদস্য
    row.getCell(4).value = r.cumulativeMembers || 0;
    row.getCell(4).alignment = { horizontal: "center" };

    // Col 5: যোগদানকারী (নতুন)
    row.getCell(5).value = r.newMembers || 0;
    row.getCell(5).alignment = { horizontal: "center" };

    // Col 6: দল ত্যাগকারী
    row.getCell(6).value = r.leavingMembers || 0;
    row.getCell(6).alignment = { horizontal: "center" };

    // Col 7: বর্তমান সদস্য -> EXCEL FORMULA: =D{row} + E{row} - F{row}
    row.getCell(7).value = {
      formula: `MAX(0, D${rowNum}+E${rowNum}-F${rowNum})`,
      result: currentMemberResult,
    };
    row.getCell(7).font = { name: "Kalpurush", size: 9, bold: true };
    row.getCell(7).alignment = { horizontal: "center" };

    // Col 8: সাপ্তাহিক সভায় উপস্থিত
    row.getCell(8).value = r.meetingAttendees || 0;
    row.getCell(8).alignment = { horizontal: "center" };

    // Col 9: আংশিক উত্তোলনকারী
    row.getCell(9).value = r.partialWithdrawers || 0;
    row.getCell(9).alignment = { horizontal: "center" };

    // Col 10: উত্তোলন কারী
    row.getCell(10).value = r.fullWithdrawers || 0;
    row.getCell(10).alignment = { horizontal: "center" };

    // Col 11: সঞ্চয় খেলাপী
    row.getCell(11).value = r.savingsDefaulters || 0;
    row.getCell(11).alignment = { horizontal: "center" };

    // Col 12: এ সপ্তাহে সঞ্চয়কারী
    row.getCell(12).value = r.activeSavers || 0;
    row.getCell(12).alignment = { horizontal: "center" };

    // Col 13: প্রারম্ভিক স্থিতি
    row.getCell(13).value = open;
    row.getCell(13).numFmt = "#,##0";
    row.getCell(13).alignment = { horizontal: "right" };

    // Col 14: এ সপ্তাহে জমা
    row.getCell(14).value = dep;
    row.getCell(14).numFmt = "#,##0";
    row.getCell(14).font = { name: "Kalpurush", size: 9, bold: true };
    row.getCell(14).alignment = { horizontal: "right" };

    // Col 15: উত্তোলন
    row.getCell(15).value = ref;
    row.getCell(15).numFmt = "#,##0";
    row.getCell(15).alignment = { horizontal: "right" };

    // Col 16: সপ্তাহ শেষে স্থিতি -> EXCEL FORMULA: =M{row} + N{row} - O{row}
    row.getCell(16).value = {
      formula: `MAX(0, M${rowNum}+N${rowNum}-O${rowNum})`,
      result: endResult,
    };
    row.getCell(16).numFmt = "#,##0";
    row.getCell(16).font = { name: "Kalpurush", size: 9, bold: true };
    row.getCell(16).alignment = { horizontal: "right" };

    // Borders for every cell in row
    for (let c = 1; c <= 16; c++) {
      const cell = row.getCell(c);
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
      if (!cell.font) cell.font = { name: "Kalpurush", size: 9 };
    }

    currentRow++;
  });

  // Total Summary Row (সর্বমোট) with EXCEL SUM FORMULAS!
  const totalRowIndex = currentRow;
  const totRow = ws.getRow(totalRowIndex);
  totRow.height = 22;

  // Merge A and B for "সর্বমোট"
  ws.mergeCells(`A${totalRowIndex}:B${totalRowIndex}`);
  const totLabel = ws.getCell(`A${totalRowIndex}`);
  totLabel.value = "সর্বমোট";
  totLabel.font = { name: "Kalpurush", size: 10, bold: true };
  totLabel.alignment = { horizontal: "center", vertical: "middle" };

  const startR = 6;
  const endR = Math.max(6, currentRow - 1);

  // Col C (সমিতি সংখ্যা SUM)
  totRow.getCell(3).value = { formula: `SUM(C${startR}:C${endR})` };
  totRow.getCell(3).alignment = { horizontal: "center" };

  // Col D (এ পর্যন্ত সদস্য SUM)
  totRow.getCell(4).value = { formula: `SUM(D${startR}:D${endR})` };
  totRow.getCell(4).alignment = { horizontal: "center" };

  // Col E (যোগদানকারী SUM)
  totRow.getCell(5).value = { formula: `SUM(E${startR}:E${endR})` };
  totRow.getCell(5).alignment = { horizontal: "center" };

  // Col F (দল ত্যাগকারী SUM)
  totRow.getCell(6).value = { formula: `SUM(F${startR}:F${endR})` };
  totRow.getCell(6).alignment = { horizontal: "center" };

  // Col G (বর্তমান সদস্য SUM)
  totRow.getCell(7).value = { formula: `SUM(G${startR}:G${endR})` };
  totRow.getCell(7).alignment = { horizontal: "center" };

  // Col H (উপস্থিত SUM)
  totRow.getCell(8).value = { formula: `SUM(H${startR}:H${endR})` };
  totRow.getCell(8).alignment = { horizontal: "center" };

  // Col I (আংশিক উত্তোলনকারী SUM)
  totRow.getCell(9).value = { formula: `SUM(I${startR}:I${endR})` };
  totRow.getCell(9).alignment = { horizontal: "center" };

  // Col J (উত্তোলনকারী SUM)
  totRow.getCell(10).value = { formula: `SUM(J${startR}:J${endR})` };
  totRow.getCell(10).alignment = { horizontal: "center" };

  // Col K (সঞ্চয় খেলাপী SUM)
  totRow.getCell(11).value = { formula: `SUM(K${startR}:K${endR})` };
  totRow.getCell(11).alignment = { horizontal: "center" };

  // Col L (সঞ্চয়কারী SUM)
  totRow.getCell(12).value = { formula: `SUM(L${startR}:L${endR})` };
  totRow.getCell(12).alignment = { horizontal: "center" };

  // Col M (প্রারম্ভিক স্থিতি SUM)
  totRow.getCell(13).value = { formula: `SUM(M${startR}:M${endR})` };
  totRow.getCell(13).numFmt = "#,##0";
  totRow.getCell(13).alignment = { horizontal: "right" };

  // Col N (এ সপ্তাহে জমা SUM)
  totRow.getCell(14).value = { formula: `SUM(N${startR}:N${endR})` };
  totRow.getCell(14).numFmt = "#,##0";
  totRow.getCell(14).alignment = { horizontal: "right" };

  // Col O (উত্তোলন SUM)
  totRow.getCell(15).value = { formula: `SUM(O${startR}:O${endR})` };
  totRow.getCell(15).numFmt = "#,##0";
  totRow.getCell(15).alignment = { horizontal: "right" };

  // Col P (সপ্তাহ শেষে স্থিতি SUM)
  totRow.getCell(16).value = { formula: `SUM(P${startR}:P${endR})` };
  totRow.getCell(16).numFmt = "#,##0";
  totRow.getCell(16).alignment = { horizontal: "right" };

  for (let c = 1; c <= 16; c++) {
    const cell = totRow.getCell(c);
    cell.font = { name: "Kalpurush", size: 9, bold: true };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF0EDE6" } };
    cell.border = {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "double" },
      right: { style: "thin" },
    };
  }

  // Signatures Row
  const sigRowIndex = totalRowIndex + 3;
  ws.mergeCells(`A${sigRowIndex}:D${sigRowIndex}`);
  ws.getCell(`A${sigRowIndex}`).value = "প্রতিবেদন প্রস্তুতকারী";
  ws.getCell(`A${sigRowIndex}`).alignment = { horizontal: "center" };
  ws.getCell(`A${sigRowIndex}`).border = { top: { style: "thin" } };
  ws.getCell(`A${sigRowIndex}`).font = { name: "Kalpurush", size: 10, bold: true };

  ws.mergeCells(`F${sigRowIndex}:J${sigRowIndex}`);
  ws.getCell(`F${sigRowIndex}`).value = header.accountantName || "হিসাব রক্ষকের স্বাক্ষর";
  ws.getCell(`F${sigRowIndex}`).alignment = { horizontal: "center" };
  ws.getCell(`F${sigRowIndex}`).border = { top: { style: "thin" } };
  ws.getCell(`F${sigRowIndex}`).font = { name: "Kalpurush", size: 10, bold: true };

  ws.mergeCells(`L${sigRowIndex}:P${sigRowIndex}`);
  ws.getCell(`L${sigRowIndex}`).value = header.managerName || "শাখা ব্যবস্থাপকের স্বাক্ষর";
  ws.getCell(`L${sigRowIndex}`).alignment = { horizontal: "center" };
  ws.getCell(`L${sigRowIndex}`).border = { top: { style: "thin" } };
  ws.getCell(`L${sigRowIndex}`).font = { name: "Kalpurush", size: 10, bold: true };

  // Generate and download
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  saveAs(blob, `সাপ্তাহিক_সঞ্চয়_প্রতিবেদন_${header.monthName}_${header.weekNumber}.xlsx`);
}

// 2. Export Weekly Loan Report (24 Columns) with Real Excel Cell Formulas
export async function exportLoanReportToExcel(
  rows: WeeklyLoanReportRowData[],
  header: ExcelHeaderInfo
) {
  const wb = new ExcelJS.Workbook();
  wb.creator = header.orgName;
  wb.created = new Date();

  const ws = wb.addWorksheet("ঋণ প্রতিবেদন", {
    pageSetup: { orientation: "landscape", paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
  });

  // Column definitions & widths
  ws.columns = [
    { key: "col1", width: 5 },   // ক্রমিক
    { key: "col2", width: 18 },  // সমিতির নাম
    { key: "col3", width: 6 },   // সমিতি
    { key: "col4", width: 7 },   // এ পর্যন্ত
    { key: "col5", width: 7 },   // বর্তমান
    { key: "col6", width: 7 },   // এ সপ্তাহে
    { key: "col7", width: 7 },   // খেলাপী
    { key: "col8", width: 12 },  // গত সপ্তাহ
    { key: "col9", width: 12 },  // এ সপ্তাহে
    { key: "col10", width: 10 }, // সার্ভিস চার্জ
    { key: "col11", width: 13 }, // প্রারম্ভিক স্থিতি
    { key: "col12", width: 13 }, // চলতি পাওনা
    { key: "col13", width: 10 }, // অগ্রীম
    { key: "col14", width: 10 }, // বকেয়া
    { key: "col15", width: 13 }, // মোট আদায় (FORMULA)
    { key: "col16", width: 14 }, // সপ্তাহ শেষে স্থিতি (FORMULA)
    { key: "col17", width: 6 },  // ঋণী
    { key: "col18", width: 10 }, // টাকা (FORMULA)
    { key: "col19", width: 6 },  // সংখ্যা
    { key: "col20", width: 10 }, // টাকা
    { key: "col21", width: 6 },  // সংখ্যা
    { key: "col22", width: 10 }, // টাকা
  ];

  // Title
  ws.mergeCells("A1:V1");
  const t1 = ws.getCell("A1");
  t1.value = header.orgName;
  t1.font = { name: "Kalpurush", size: 16, bold: true };
  t1.alignment = { horizontal: "center" };

  ws.mergeCells("A2:V2");
  const t2 = ws.getCell("A2");
  t2.value = `${header.branchAddress} | ${header.branchName}`;
  t2.font = { name: "Kalpurush", size: 10 };
  t2.alignment = { horizontal: "center" };

  ws.mergeCells("A3:V3");
  const t3 = ws.getCell("A3");
  t3.value = "সাপ্তাহিক ঋণ আদায় ও বিতরণ বিবরণী";
  t3.font = { name: "Kalpurush", size: 12, bold: true };
  t3.alignment = { horizontal: "center" };

  // Metadata Row 4
  ws.mergeCells("A4:E4");
  ws.getCell("A4").value = `প্রকল্প: ${header.projectName}`;
  ws.getCell("A4").font = { name: "Kalpurush", size: 10, bold: true };

  ws.mergeCells("F4:P4");
  ws.getCell("F4").value = header.officerName ? `দায়িত্বপ্রাপ্ত: ${header.officerName}` : "";
  ws.getCell("F4").font = { name: "Kalpurush", size: 10, bold: true };
  ws.getCell("F4").alignment = { horizontal: "center" };

  ws.mergeCells("Q4:V4");
  ws.getCell("Q4").value = `সময়কাল: ${header.dateRange} (${header.weekNumber})`;
  ws.getCell("Q4").font = { name: "Kalpurush", size: 10, bold: true };
  ws.getCell("Q4").alignment = { horizontal: "right" };

  // 2-Row Header (Rows 5 & 6)
  // Row 5: Grouped headers
  const r5 = ws.getRow(5);
  r5.height = 18;
  ws.mergeCells("A5:A6"); ws.getCell("A5").value = "ক্রমিক";
  ws.mergeCells("B5:B6"); ws.getCell("B5").value = "সমিতির নাম";
  ws.mergeCells("C5:C6"); ws.getCell("C5").value = "সমিতি";
  ws.mergeCells("D5:G5"); ws.getCell("D5").value = "ঋণ গ্রহীতার সংখ্যা";
  ws.mergeCells("H5:I5"); ws.getCell("H5").value = "ঋণ বিতরণ";
  ws.mergeCells("J5:J6"); ws.getCell("J5").value = "সার্ভিস চার্জ";
  ws.mergeCells("K5:K6"); ws.getCell("K5").value = "প্রারম্ভিক স্থিতি";
  ws.mergeCells("L5:L6"); ws.getCell("L5").value = "চলতি পাওনা";
  ws.mergeCells("M5:O5"); ws.getCell("M5").value = "চলতি আদায়";
  ws.mergeCells("P5:P6"); ws.getCell("P5").value = "সপ্তাহ শেষে স্থিতি";
  ws.mergeCells("Q5:R5"); ws.getCell("Q5").value = "বকেয়া";
  ws.mergeCells("S5:T5"); ws.getCell("S5").value = "পূর্ণ পরিশোধ (চলতি)";
  ws.mergeCells("U5:V5"); ws.getCell("U5").value = "পূর্ণ পরিশোধ (এ পর্যন্ত)";

  // Row 6: Sub headers
  const r6 = ws.getRow(6);
  r6.height = 18;
  r6.getCell(4).value = "এ পর্যন্ত";
  r6.getCell(5).value = "বর্তমান";
  r6.getCell(6).value = "এ সপ্তাহে";
  r6.getCell(7).value = "খেলাপী";
  r6.getCell(8).value = "গত সপ্তাহ";
  r6.getCell(9).value = "এ সপ্তাহে";
  r6.getCell(13).value = "অগ্রীম";
  r6.getCell(14).value = "বকেয়া";
  r6.getCell(15).value = "মোট আদায়";
  r6.getCell(17).value = "ঋণী";
  r6.getCell(18).value = "টাকা";
  r6.getCell(19).value = "সংখ্যা";
  r6.getCell(20).value = "টাকা";
  r6.getCell(21).value = "সংখ্যা";
  r6.getCell(22).value = "টাকা";

  for (let r = 5; r <= 6; r++) {
    const row = ws.getRow(r);
    for (let c = 1; c <= 22; c++) {
      const cell = row.getCell(c);
      cell.font = { name: "Kalpurush", size: 8, bold: true };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF0EDE6" } };
      cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    }
  }

  // Data Rows starting from Row 7
  let currentRow = 7;
  rows.forEach((r, idx) => {
    const row = ws.getRow(currentRow);
    row.height = 20;
    const rIdx = currentRow;

    const openPrin = (r.openingPrincipal || 0) + (r.openingInterest || 0);
    const dis = r.disbursedThisWeek || 0;
    const sCharge = r.serviceChargeAssessed || 0;
    const due = (r.duePrincipal || 0) + (r.dueInterest || 0);
    const adv = r.recoveredAdvance || 0;
    const arr = r.recoveredArrear || 0;
    const recTot = due + adv + arr;
    // সপ্তাহ শেষে স্থিতি = (প্রারম্ভিক স্থিতি - এ সপ্তাহে পাওনা) + এ সপ্তাহে বিতরণ + সার্ভিস চার্জ ধার্য্য
    const endPrin = Math.max(0, (openPrin - due) + dis + sCharge);

    row.getCell(1).value = idx + 1;
    row.getCell(1).alignment = { horizontal: "center" };

    row.getCell(2).value = r.samityOrOfficerName || "";
    row.getCell(2).alignment = { horizontal: "left" };

    row.getCell(3).value = r.samityCount || 1;
    row.getCell(3).alignment = { horizontal: "center" };

    row.getCell(4).value = r.cumulativeBorrowers || 0;
    row.getCell(4).alignment = { horizontal: "center" };

    row.getCell(5).value = r.activeBorrowers || 0;
    row.getCell(5).alignment = { horizontal: "center" };

    row.getCell(6).value = r.thisWeekNewBorrowers || 0;
    row.getCell(6).alignment = { horizontal: "center" };

    row.getCell(7).value = r.thisWeekDefaulters || 0;
    row.getCell(7).alignment = { horizontal: "center" };

    row.getCell(8).value = r.pastDisbursedPrincipal || 0;
    row.getCell(8).numFmt = "#,##0";
    row.getCell(8).alignment = { horizontal: "right" };

    row.getCell(9).value = dis;
    row.getCell(9).numFmt = "#,##0";
    row.getCell(9).alignment = { horizontal: "right" };

    row.getCell(10).value = sCharge;
    row.getCell(10).numFmt = "#,##0";
    row.getCell(10).alignment = { horizontal: "right" };

    row.getCell(11).value = openPrin;
    row.getCell(11).numFmt = "#,##0";
    row.getCell(11).alignment = { horizontal: "right" };

    row.getCell(12).value = due;
    row.getCell(12).numFmt = "#,##0";
    row.getCell(12).alignment = { horizontal: "right" };

    row.getCell(13).value = adv;
    row.getCell(13).numFmt = "#,##0";
    row.getCell(13).alignment = { horizontal: "right" };

    row.getCell(14).value = arr;
    row.getCell(14).numFmt = "#,##0";
    row.getCell(14).alignment = { horizontal: "right" };

    // Col 15: মোট আদায় -> EXCEL FORMULA: =L{r} + M{r} + N{r}
    row.getCell(15).value = {
      formula: `L${rIdx}+M${rIdx}+N${rIdx}`,
      result: recTot,
    };
    row.getCell(15).numFmt = "#,##0";
    row.getCell(15).font = { name: "Kalpurush", size: 8, bold: true };
    row.getCell(15).alignment = { horizontal: "right" };

    // Col 16: সপ্তাহ শেষে স্থিতি -> EXCEL FORMULA: =(K{r} - L{r}) + I{r} + J{r}
    row.getCell(16).value = {
      formula: `MAX(0, (K${rIdx}-L${rIdx})+I${rIdx}+J${rIdx})`,
      result: endPrin,
    };
    row.getCell(16).numFmt = "#,##0";
    row.getCell(16).font = { name: "Kalpurush", size: 8, bold: true };
    row.getCell(16).alignment = { horizontal: "right" };

    // Col 17: বকেয়া ঋণী
    row.getCell(17).value = r.endingOverdueCount || 0;
    row.getCell(17).alignment = { horizontal: "center" };

    // Col 18: বকেয়া টাকা -> EXCEL FORMULA: =IF(L{r}>O{r}, L{r}-O{r}, 0)
    row.getCell(18).value = {
      formula: `IF(L${rIdx}>O${rIdx}, L${rIdx}-O${rIdx}, 0)`,
      result: r.endingOverdueAmount || 0,
    };
    row.getCell(18).numFmt = "#,##0";
    row.getCell(18).alignment = { horizontal: "right" };

    // Col 19: পূর্ণ পরিশোধ চলতি সংখ্যা
    row.getCell(19).value = r.closedThisWeekCount || 0;
    row.getCell(19).alignment = { horizontal: "center" };

    // Col 20: পূর্ণ পরিশোধ চলতি টাকা
    row.getCell(20).value = r.closedThisWeekAmount || 0;
    row.getCell(20).numFmt = "#,##0";
    row.getCell(20).alignment = { horizontal: "right" };

    // Col 21: পূর্ণ পরিশোধ এ পর্যন্ত সংখ্যা
    row.getCell(21).value = r.closedCumulativeCount || 0;
    row.getCell(21).alignment = { horizontal: "center" };

    // Col 22: পূর্ণ পরিশোধ এ পর্যন্ত টাকা
    row.getCell(22).value = r.closedCumulativeAmount || 0;
    row.getCell(22).numFmt = "#,##0";
    row.getCell(22).alignment = { horizontal: "right" };

    for (let c = 1; c <= 22; c++) {
      const cell = row.getCell(c);
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
      if (!cell.font) cell.font = { name: "Kalpurush", size: 8 };
    }

    currentRow++;
  });

  // Total Summary Row (সর্বমোট) with EXCEL SUM FORMULAS!
  const totalRowIndex = currentRow;
  const totRow = ws.getRow(totalRowIndex);
  totRow.height = 22;

  ws.mergeCells(`A${totalRowIndex}:B${totalRowIndex}`);
  const totLabel = ws.getCell(`A${totalRowIndex}`);
  totLabel.value = "সর্বমোট";
  totLabel.font = { name: "Kalpurush", size: 9, bold: true };
  totLabel.alignment = { horizontal: "center", vertical: "middle" };

  const startR = 7;
  const endR = Math.max(7, currentRow - 1);

  // Apply SUM formula for columns 3 to 22
  for (let c = 3; c <= 22; c++) {
    const colLetter = ws.getColumn(c).letter;
    totRow.getCell(c).value = { formula: `SUM(${colLetter}${startR}:${colLetter}${endR})` };
    totRow.getCell(c).font = { name: "Kalpurush", size: 8, bold: true };
    totRow.getCell(c).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF0EDE6" } };
    totRow.getCell(c).border = {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "double" },
      right: { style: "thin" },
    };
    if ([8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 22].includes(c)) {
      totRow.getCell(c).numFmt = "#,##0";
      totRow.getCell(c).alignment = { horizontal: "right" };
    } else {
      totRow.getCell(c).alignment = { horizontal: "center" };
    }
  }

  // Signatures Row
  const sigRowIndex = totalRowIndex + 3;
  ws.mergeCells(`B${sigRowIndex}:E${sigRowIndex}`);
  ws.getCell(`B${sigRowIndex}`).value = "মাঠ কর্মকর্তার স্বাক্ষর";
  ws.getCell(`B${sigRowIndex}`).alignment = { horizontal: "center" };
  ws.getCell(`B${sigRowIndex}`).border = { top: { style: "thin" } };
  ws.getCell(`B${sigRowIndex}`).font = { name: "Kalpurush", size: 9, bold: true };

  ws.mergeCells(`I${sigRowIndex}:N${sigRowIndex}`);
  ws.getCell(`I${sigRowIndex}`).value = header.accountantName || "হিসাব রক্ষকের স্বাক্ষর";
  ws.getCell(`I${sigRowIndex}`).alignment = { horizontal: "center" };
  ws.getCell(`I${sigRowIndex}`).border = { top: { style: "thin" } };
  ws.getCell(`I${sigRowIndex}`).font = { name: "Kalpurush", size: 9, bold: true };

  ws.mergeCells(`R${sigRowIndex}:V${sigRowIndex}`);
  ws.getCell(`R${sigRowIndex}`).value = header.managerName || "শাখা ব্যবস্থাপকের স্বাক্ষর";
  ws.getCell(`R${sigRowIndex}`).alignment = { horizontal: "center" };
  ws.getCell(`R${sigRowIndex}`).border = { top: { style: "thin" } };
  ws.getCell(`R${sigRowIndex}`).font = { name: "Kalpurush", size: 9, bold: true };

  // Generate and download
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  saveAs(blob, `সাপ্তাহিক_ঋণ_প্রতিবেদন_${header.monthName}_${header.weekNumber}.xlsx`);
}
