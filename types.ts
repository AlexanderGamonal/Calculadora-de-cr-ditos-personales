export interface LoanParams {
  amount: number;
  term: number; // in months
  tea: number; // Annual interest rate in %
  insuranceRate: number; // monthly rate in %
  hasInsurance: boolean;
  disbursementDate: string; // YYYY-MM-DD
  paymentDay: number; // Day of the month for payments
  hasGracePeriod: boolean;
}

export enum ExtraPaymentType {
  REDUCE_TERM = 'REDUCE_TERM',
  REDUCE_PAYMENT = 'REDUCE_PAYMENT',
}

export interface ExtraPayment {
  id: string;
  month: number;
  amount: number;
  type: ExtraPaymentType;
}

export interface ScheduleEntry {
  month: number;
  paymentDate: Date;
  initialBalance: number;
  payment: number; // total payment incl. insurance
  interest: number;
  principal: number;
  insurance: number;
  extraPayment: number;
  finalBalance: number;
}

export interface LoanSummary {
  monthlyPayment: number;
  tcea: number;
  totalInterest: number;
  totalInsurance: number;
  totalPayment: number;
  finalTerm: number;
}

export interface LoanCalculationResult {
  schedule: ScheduleEntry[];
  summary: LoanSummary;
}

export interface Savings {
  interestSaved: number;
  monthsReduced: number;
}