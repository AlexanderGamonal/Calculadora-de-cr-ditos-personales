
import React, { useState } from 'react';
import type { LoanCalculationResult, Savings } from '../types';
import { Card } from './ui/Card';
import { SummaryCards } from './SummaryCards';
import { LoanCharts } from './LoanCharts';
import { AmortizationTable } from './AmortizationTable';

interface ResultsDisplayProps {
  original: LoanCalculationResult;
  simulated: LoanCalculationResult;
  savings: Savings;
  hasSimulation: boolean;
  isCalculated: boolean;
}

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({
  original,
  simulated,
  savings,
  hasSimulation,
  isCalculated,
}) => {
  const [view, setView] = useState<'charts' | 'table'>('charts');

  if (!isCalculated) {
    return (
        <Card className="flex items-center justify-center h-96">
            <div className="text-center text-slate-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M12 21a9 9 0 110-18 9 9 0 010 18z" />
                </svg>
                <h3 className="text-xl font-semibold mt-4">Calculadora de Créditos</h3>
                <p className="mt-2">Ingrese los datos de su crédito y presione "Calcular" para ver los resultados.</p>
            </div>
        </Card>
    )
  }
  
  if (original.schedule.length === 0) {
     return (
        <Card className="flex items-center justify-center h-96">
            <div className="text-center text-slate-500">
                 <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-xl font-semibold mt-4">No se pudo generar el cronograma</h3>
                <p className="mt-2">Por favor, verifique que los datos del crédito sean válidos.</p>
            </div>
        </Card>
    )
  }

  return (
    <div className="space-y-8">
      <SummaryCards
        originalSummary={original.summary}
        simulatedSummary={simulated.summary}
        savings={savings}
        hasSimulation={hasSimulation}
      />

      <Card>
        <div className="flex justify-between items-center mb-4 border-b pb-3">
          <h3 className="text-lg font-semibold text-slate-700">Análisis del Crédito</h3>
          <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setView('charts')}
              className={`px-3 py-1 text-sm rounded-md ${view === 'charts' ? 'bg-white shadow-sm text-blue-600 font-semibold' : 'text-slate-600'}`}
            >
              Gráficos
            </button>
            <button
              onClick={() => setView('table')}
              className={`px-3 py-1 text-sm rounded-md ${view === 'table' ? 'bg-white shadow-sm text-blue-600 font-semibold' : 'text-slate-600'}`}
            >
              Cronograma
            </button>
          </div>
        </div>
        {view === 'charts' ? (
          <LoanCharts original={original} simulated={simulated} hasSimulation={hasSimulation} />
        ) : (
          <AmortizationTable original={original} simulated={simulated} hasSimulation={hasSimulation} />
        )}
      </Card>
    </div>
  );
};