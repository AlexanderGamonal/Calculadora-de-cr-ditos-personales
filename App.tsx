import React, { useState, useMemo } from 'react';
import type { LoanParams, ExtraPayment, ScheduleEntry, LoanSummary } from './types';
import { useLoanCalculator } from './hooks/useLoanCalculator';
import { LoanInputForm } from './components/LoanInputForm';
import { ExtraPaymentSimulator } from './components/ExtraPaymentSimulator';
import { ResultsDisplay } from './components/ResultsDisplay';
import { Header } from './components/Header';
import { Footer } from './components/Footer';

// Helper to get today's date in YYYY-MM-DD format
const getTodayString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getTodayDay = () => {
    return new Date().getDate();
}


const App: React.FC = () => {
  const [inputParams, setInputParams] = useState<LoanParams>({
    amount: 10000,
    term: 24,
    tea: 30,
    insuranceRate: 0.05,
    hasInsurance: true,
    disbursementDate: getTodayString(),
    paymentDay: getTodayDay(),
    hasGracePeriod: true,
  });
  const [calculatedParams, setCalculatedParams] = useState<LoanParams | null>(null);
  const [extraPayments, setExtraPayments] = useState<ExtraPayment[]>([]);

  const { original, simulated, savings } = useLoanCalculator(calculatedParams, extraPayments);
  
  const handleCalculate = () => {
    setCalculatedParams(inputParams);
  };
  
  const hasSimulation = extraPayments.length > 0 && simulated.schedule.length > 0;

  return (
    <div className="min-h-screen bg-slate-100/50 font-sans text-slate-800">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* --- LEFT COLUMN: INPUTS --- */}
          <div className="lg:col-span-4 space-y-8">
            <LoanInputForm 
              params={inputParams} 
              setParams={setInputParams}
              onCalculate={handleCalculate}
            />
            <ExtraPaymentSimulator
              extraPayments={extraPayments}
              setExtraPayments={setExtraPayments}
              maxTerm={inputParams.term}
            />
          </div>

          {/* --- RIGHT COLUMN: RESULTS --- */}
          <div className="lg:col-span-8">
            <ResultsDisplay 
              original={original}
              simulated={simulated}
              savings={savings}
              hasSimulation={hasSimulation}
              isCalculated={!!calculatedParams}
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;