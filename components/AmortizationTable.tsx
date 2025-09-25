import React, { useState } from 'react';
import type { LoanCalculationResult } from '../types';

interface AmortizationTableProps {
  original: LoanCalculationResult;
  simulated: LoanCalculationResult;
  hasSimulation: boolean;
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
  
const formatDate = (date: Date) => 
  new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(date);


export const AmortizationTable: React.FC<AmortizationTableProps> = ({ original, simulated, hasSimulation }) => {
  const [showSimulated, setShowSimulated] = useState(true);
  const dataToShow = hasSimulation && showSimulated ? simulated : original;
  
  return (
    <div>
      {hasSimulation && (
        <div className="mb-4 flex justify-center">
            <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg">
                 <button onClick={() => setShowSimulated(false)} className={`px-4 py-1 text-sm rounded-md ${!showSimulated ? 'bg-white shadow text-blue-600 font-semibold' : 'text-slate-600'}`}>
                    Plan Original
                </button>
                 <button onClick={() => setShowSimulated(true)} className={`px-4 py-1 text-sm rounded-md ${showSimulated ? 'bg-white shadow text-blue-600 font-semibold' : 'text-slate-600'}`}>
                    Plan Simulado
                </button>
            </div>
        </div>
      )}
      <div className="max-h-96 overflow-auto rounded-lg border">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50 sticky top-0">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Mes</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Fecha Venc.</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Saldo Inicial</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Cuota</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Interés</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Capital</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Seguro</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Pago Extra</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Saldo Final</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {dataToShow.schedule.map((row) => (
              <tr key={row.month} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-slate-900">{row.month}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">{formatDate(row.paymentDate)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">{formatCurrency(row.initialBalance)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500 font-semibold">{formatCurrency(row.payment)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">{formatCurrency(row.interest)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">{formatCurrency(row.principal)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">{formatCurrency(row.insurance)}</td>
                <td className={`px-4 py-3 whitespace-nowrap text-sm font-bold ${row.extraPayment > 0 ? 'text-green-600' : 'text-slate-500'}`}>{formatCurrency(row.extraPayment)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500">{formatCurrency(row.finalBalance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};