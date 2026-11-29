// Loan calculation and schedule generation engine for Microfinance (MFI)

export interface LoanScheduleItem {
  installmentNo: number;
  dueDate: Date;
  principalExpected: number;
  interestExpected: number;
  totalExpected: number;
  remainingTotal: number;
  isFinalWeek: boolean;
}

export interface LoanCalculationResult {
  isValid: boolean;
  errorMessage?: string;
  principal: number;
  baseInterestRate: number;
  multiplier: number;
  interestRate: number; // Effective total interest rate (baseInterestRate * multiplier)
  effectiveRate: number;
  interest: number;
  totalRepayment: number;
  totalWeeks: number;
  regularWeeks: number; // totalWeeks - 1
  weeklyPayment: number;
  regularPaymentTotal: number;
  finalPayment: number;
  processingFee: number;
  welfareFund: number;
  netDisbursed: number;
  schedule: LoanScheduleItem[];
}

export function getDefaultWeeklyPayment(loanAmount: number, interestRate?: number, multiplier: number = 1): number {
  if (loanAmount <= 0) return 0;
  const mult = Math.max(1, multiplier || 1);
  // Standard Bangladesh MRA Microfinance rule:
  // Weekly installment is 25 Tk per 1,000 Tk of loan (P / 40) for standard 46-week term.
  // E.g.: 20,000 -> 500 Tk/week; 40,000 -> 1,000 Tk/week; 50,000 -> 1,250 Tk/week; 100,000 -> 2,500 Tk/week.
  return Math.round(loanAmount / (40 * mult));
}

export function calculateWeeklyLoanSchedule({
  loanAmount,
  interestRate = 12.70,
  multiplier = 1,
  durationWeeks,
  weeklyPayment: customWeeklyPayment,
  disbursementDate = new Date(),
}: {
  loanAmount: number;
  interestRate?: number;
  multiplier?: number;
  durationWeeks?: number;
  weeklyPayment?: number;
  disbursementDate?: Date;
}): LoanCalculationResult {
  const mult = Math.max(1, multiplier || 1);
  const totalWeeks = durationWeeks && durationWeeks > 0 ? durationWeeks : 46 * mult;
  const regularWeeks = Math.max(1, totalWeeks - 1);
  const effectiveRate = Math.round((interestRate || 12.70) * mult * 100) / 100;

  if (!loanAmount || loanAmount <= 0) {
    return {
      isValid: false,
      errorMessage: "ঋণের পরিমাণ সঠিক নয়।",
      principal: 0,
      baseInterestRate: interestRate || 12.70,
      multiplier: mult,
      interestRate: effectiveRate,
      effectiveRate,
      interest: 0,
      totalRepayment: 0,
      totalWeeks,
      regularWeeks,
      weeklyPayment: 0,
      regularPaymentTotal: 0,
      finalPayment: 0,
      processingFee: 5,
      welfareFund: 0,
      netDisbursed: 0,
      schedule: [],
    };
  }

  const interest = Math.round(((loanAmount * effectiveRate) / 100) * 100) / 100;
  const totalRepayment = loanAmount + interest;
  const processingFee = 5;
  const welfareFund = Math.round(loanAmount * 0.01);
  const netDisbursed = loanAmount - (welfareFund + processingFee);

  const defaultWk = getDefaultWeeklyPayment(loanAmount, effectiveRate, mult);
  const weeklyPayment = customWeeklyPayment && customWeeklyPayment > 0 ? customWeeklyPayment : defaultWk;

  const regularPaymentTotal = weeklyPayment * regularWeeks;
  const rawFinalPayment = Math.round((totalRepayment - regularPaymentTotal) * 100) / 100;

  if (regularPaymentTotal > totalRepayment) {
    return {
      isValid: false,
      errorMessage: `সাপ্তাহিক কিস্তির পরিমাণ বেশি (${weeklyPayment} টাকা/সপ্তাহ)। ${regularWeeks} সপ্তাহের কিস্তি মোট পরিশোধ অতিক্রম করেছে।`,
      principal: loanAmount,
      baseInterestRate: interestRate,
      multiplier: mult,
      interestRate: effectiveRate,
      effectiveRate,
      interest,
      totalRepayment,
      totalWeeks,
      regularWeeks,
      weeklyPayment,
      regularPaymentTotal,
      finalPayment: 0,
      processingFee,
      welfareFund,
      netDisbursed,
      schedule: [],
    };
  }

  const finalPayment = Math.max(0, rawFinalPayment);

  const schedule: LoanScheduleItem[] = [];
  const baseDate = new Date(disbursementDate);

  // Exact integer distribution:
  const finalPrincipal = Math.min(finalPayment, Math.round(finalPayment * (loanAmount / totalRepayment)));
  const finalInterest = finalPayment - finalPrincipal;

  const regularPrincipalTotal = loanAmount - finalPrincipal;
  const baseP = Math.floor(regularPrincipalTotal / regularWeeks);
  const remP = regularPrincipalTotal % regularWeeks;

  let remainingTotal = totalRepayment;

  for (let week = 1; week <= totalWeeks; week++) {
    const isLast = week === totalWeeks;
    let pExp: number;
    let iExp: number;
    let currentTotal: number;

    if (isLast) {
      pExp = finalPrincipal;
      iExp = finalInterest;
      currentTotal = finalPayment;
    } else {
      pExp = baseP + (week <= remP ? 1 : 0);
      currentTotal = weeklyPayment;
      iExp = currentTotal - pExp;
    }

    remainingTotal = Math.max(0, Math.round((remainingTotal - currentTotal) * 100) / 100);

    const dueDate = new Date(baseDate);
    dueDate.setDate(baseDate.getDate() + week * 7);

    schedule.push({
      installmentNo: week,
      dueDate,
      principalExpected: pExp,
      interestExpected: iExp,
      totalExpected: currentTotal,
      remainingTotal,
      isFinalWeek: isLast,
    });
  }

  return {
    isValid: true,
    principal: loanAmount,
    baseInterestRate: interestRate,
    multiplier: mult,
    interestRate: effectiveRate,
    effectiveRate,
    interest,
    totalRepayment,
    totalWeeks,
    regularWeeks,
    weeklyPayment,
    regularPaymentTotal,
    finalPayment,
    processingFee,
    welfareFund,
    netDisbursed,
    schedule,
  };
}
