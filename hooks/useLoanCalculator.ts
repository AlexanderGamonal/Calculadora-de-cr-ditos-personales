
import { useMemo } from 'react';
import type { LoanParams, ExtraPayment, ScheduleEntry, LoanSummary, LoanCalculationResult, Savings } from '../types';
import { ExtraPaymentType } from '../types';

// --- Date Helper Functions ---
const parseDate = (dateStr: string): Date => {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};

const isWeekend = (date: Date): boolean => {
  const day = date.getUTCDay();
  return day === 6 || day === 0; // Saturday or Sunday
};

const getNextBusinessDay = (date: Date): Date => {
  let newDate = new Date(date.getTime());
  while (isWeekend(newDate)) {
    newDate.setUTCDate(newDate.getUTCDate() + 1);
  }
  return newDate;
};

const daysBetween = (date1: Date, date2: Date): number => {
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.round(Math.abs((date1.getTime() - date2.getTime()) / oneDay));
};

const findCorrectMonthlyPayment = (
    loanAmount: number,
    loanTerm: number,
    tde: number, // Daily Effective Rate
    monthlyInsuranceRate: number,
    startDate: Date,
    firstPaymentDate: Date,
    paymentDay: number
): number => {
    if (loanAmount <= 0) return 0;

    let low = loanAmount / loanTerm;
    let high = loanAmount * (1 + Math.pow(1 + tde, loanTerm * 31)) + (loanAmount * monthlyInsuranceRate);
    let mid = 0;
    const precision = 0.01;

    for(let i = 0; i < 100; i++) { // Max 100 iterations to prevent infinite loops
        mid = (low + high) / 2;
        if (high - low < precision) break;

        let balance = loanAmount;
        let prevPaymentDate = new Date(startDate.getTime());
        let simulationFailed = false;

        for (let j = 1; j <= loanTerm; j++) {
            let pDate;
            if (j === 1) {
                pDate = new Date(firstPaymentDate.getTime());
            } else {
                 let tempDate = new Date(firstPaymentDate.getTime());
                 tempDate.setUTCMonth(tempDate.getUTCMonth() + (j - 1));
                 const targetYear = tempDate.getUTCFullYear();
                 const targetMonth = tempDate.getUTCMonth();
                 const daysInTargetMonth = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
                 pDate = new Date(Date.UTC(targetYear, targetMonth, Math.min(paymentDay, daysInTargetMonth)));
            }
            pDate = getNextBusinessDay(pDate);
            const daysInPeriod = daysBetween(prevPaymentDate, pDate);
            
            // Precise interest calculation using daily rate
            const interest = balance * (Math.pow(1 + tde, daysInPeriod) - 1);
            const insurance = balance * monthlyInsuranceRate;
            
            const principal = mid - interest - insurance;

            if (principal <= 0 && balance > 0) {
              simulationFailed = true; // Loan will never be paid off.
              break;
            }

            balance -= principal;
            prevPaymentDate = new Date(pDate.getTime());
        }

        if (balance > 0 || simulationFailed) {
            low = mid;
        } else {
            high = mid;
        }
    }
    return (low + high) / 2;
}

const calculateSchedule = (
  params: LoanParams,
  extraPayments: ExtraPayment[] = []
): LoanCalculationResult => {
  if (params.amount <= 0 || params.term <= 0 || params.tea <= 0 || !params.disbursementDate) {
    return {
      schedule: [],
      summary: { monthlyPayment: 0, tcea: 0, totalInterest: 0, totalInsurance: 0, totalPayment: 0, finalTerm: 0 },
    };
  }
  
  // Calculate Daily Effective Rate (Tasa Diaria Efectiva) based on 360 days
  const tde = Math.pow(1 + params.tea / 100, 1 / 360) - 1;
  const monthlyInsuranceRate = params.hasInsurance ? params.insuranceRate / 100 : 0;

  const disbursementDate = parseDate(params.disbursementDate);
  let paymentDay = params.paymentDay;
  if (!paymentDay || paymentDay < 1 || paymentDay > 31) {
    paymentDay = disbursementDate.getUTCDate();
  }

  let firstPaymentYear = disbursementDate.getUTCFullYear();
  const monthOffset = params.hasGracePeriod ? 2 : 1;
  let firstPaymentMonth = disbursementDate.getUTCMonth() + monthOffset;

  if (firstPaymentMonth > 11) {
    const yearIncrement = Math.floor(firstPaymentMonth / 12);
    firstPaymentMonth = firstPaymentMonth % 12;
    firstPaymentYear += yearIncrement;
  }

  const daysInTargetMonth = new Date(Date.UTC(firstPaymentYear, firstPaymentMonth + 1, 0)).getUTCDate();
  const firstPaymentDayOfMonth = Math.min(paymentDay, daysInTargetMonth);
  const firstPaymentDate = new Date(Date.UTC(firstPaymentYear, firstPaymentMonth, firstPaymentDayOfMonth));

  let correctTotalPayment = findCorrectMonthlyPayment(params.amount, params.term, tde, monthlyInsuranceRate, disbursementDate, firstPaymentDate, paymentDay);

  let schedule: ScheduleEntry[] = [];
  let currentBalance = params.amount;
  let currentTerm = params.term;
  
  let previousPaymentDate = new Date(disbursementDate.getTime());

  for (let i = 1; i <= currentTerm; i++) {
    let paymentDate;
    if (i === 1) {
        paymentDate = new Date(firstPaymentDate.getTime());
    } else {
        let tempDate = new Date(firstPaymentDate.getTime());
        tempDate.setUTCMonth(tempDate.getUTCMonth() + (i - 1));
        
        const targetYear = tempDate.getUTCFullYear();
        const targetMonth = tempDate.getUTCMonth();
        const daysInMonth = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
        paymentDate = new Date(Date.UTC(targetYear, targetMonth, Math.min(paymentDay, daysInMonth)));
    }
    
    paymentDate = getNextBusinessDay(paymentDate);

    const daysInPeriod = daysBetween(previousPaymentDate, paymentDate);
    // Precise interest calculation using daily rate
    const interest = currentBalance * (Math.pow(1 + tde, daysInPeriod) - 1);
    
    const insurance = currentBalance * monthlyInsuranceRate;
    const extraPayment = extraPayments.find((p) => p.month === i);
    const extraPaymentAmount = extraPayment?.amount || 0;
    
    let totalPayment = correctTotalPayment;
    let principal = totalPayment - interest - insurance;
    if (principal < 0) principal = 0;

    // Adjust for the final payment
    if (currentBalance + interest + insurance <= totalPayment) {
        principal = currentBalance;
        totalPayment = principal + interest + insurance;
    }
    
    // The balance is reduced by principal from the regular payment AND the extra payment.
    let finalBalance = currentBalance - principal - extraPaymentAmount;
    if (finalBalance < 0) finalBalance = 0;

    schedule.push({
      month: i,
      paymentDate,
      initialBalance: currentBalance,
      payment: totalPayment,
      interest,
      principal,
      insurance,
      extraPayment: extraPaymentAmount,
      finalBalance,
    });
    
    // The new balance for the next period is the final balance from this one.
    currentBalance = finalBalance;
    previousPaymentDate = new Date(paymentDate.getTime());

    if (currentBalance <= 0.01) {
      currentTerm = i;
      break;
    }

    // If an extra payment was made, check if we need to recalculate future payments.
    if (extraPayment && extraPayment.type === ExtraPaymentType.REDUCE_PAYMENT) {
        const remainingTerm = params.term - i; // Use original term to calculate what's left.

        if (remainingTerm > 0 && currentBalance > 0) {
            // For recalculating payment, we need the next month's payment date as the new "first" date.
            let nextPaymentDateCalc = new Date(firstPaymentDate.getTime());
            nextPaymentDateCalc.setUTCMonth(firstPaymentDate.getUTCMonth() + i);
            const targetYear = nextPaymentDateCalc.getUTCFullYear();
            const targetMonth = nextPaymentDateCalc.getUTCMonth();
            const daysInMonth = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
            const nextPaymentDate = getNextBusinessDay(new Date(Date.UTC(targetYear, targetMonth, Math.min(paymentDay, daysInMonth))));

            // Recalculate the fixed payment for the rest of the term based on the new, lower balance.
            correctTotalPayment = findCorrectMonthlyPayment(
                currentBalance, 
                remainingTerm, 
                tde, 
                monthlyInsuranceRate, 
                paymentDate, // The "start date" for the new loan is the current payment date.
                nextPaymentDate, 
                paymentDay
            );
        } else {
             correctTotalPayment = 0; // Loan is paid off, no more payments needed.
        }
    }
  }

  const totalInterest = schedule.reduce((sum, row) => sum + row.interest, 0);
  const totalInsurance = schedule.reduce((sum, row) => sum + row.insurance, 0);
  const totalPayment = totalInterest + totalInsurance + params.amount;

  const totalCost = totalInterest + totalInsurance;
  const years = schedule.length > 0 ? daysBetween(disbursementDate, schedule[schedule.length - 1].paymentDate) / 360 : params.term / 12;
  const tcea = years > 0 ? (Math.pow(1 + (totalCost / params.amount), 1 / years) - 1) * 100 : 0;

  const summary: LoanSummary = {
    monthlyPayment: correctTotalPayment,
    tcea,
    totalInterest,
    totalInsurance,
    totalPayment,
    finalTerm: schedule.length,
  };

  return { schedule, summary };
};


export const useLoanCalculator = (params: LoanParams | null, extraPayments: ExtraPayment[]) => {
  const original = useMemo(() => {
    if (!params) return { schedule: [], summary: { monthlyPayment: 0, tcea: 0, totalInterest: 0, totalInsurance: 0, totalPayment: 0, finalTerm: 0 } };
    return calculateSchedule(params);
  }, [params]);

  const simulated = useMemo(() => {
    if (!params) return { schedule: [], summary: { monthlyPayment: 0, tcea: 0, totalInterest: 0, totalInsurance: 0, totalPayment: 0, finalTerm: 0 } };
    return calculateSchedule(params, extraPayments);
  }, [params, extraPayments]);

  const savings: Savings = useMemo(() => {
    if (!extraPayments.length || extraPayments.every(p => p.amount === 0)) {
        return { interestSaved: 0, monthsReduced: 0 };
    }
    return {
        interestSaved: original.summary.totalInterest - simulated.summary.totalInterest,
        monthsReduced: original.summary.finalTerm - simulated.summary.finalTerm
    }
  }, [original, simulated, extraPayments]);


  return { original, simulated, savings };
};
