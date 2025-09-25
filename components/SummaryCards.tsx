
import React from 'react';
import type { LoanSummary, Savings } from '../types';
import { Card } from './ui/Card';

interface SummaryCardsProps {
  originalSummary: LoanSummary;
  simulatedSummary: LoanSummary;
  savings: Savings;
  hasSimulation: boolean;
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);

const MetricCard: React.FC<{ title: string; value: string; subtitle?: string; className?: string }> = ({ title, value, subtitle, className }) => (
    <div className={`p-4 rounded-lg ${className}`}>
        <p className="text-sm text-slate-500">{title}</p>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
        {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
    </div>
);

export const SummaryCards: React.FC<SummaryCardsProps> = ({ originalSummary, simulatedSummary, savings, hasSimulation }) => {
  return (
    <div>
        {hasSimulation && savings.interestSaved > 0 && (
            <Card className="mb-6 bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-500">
                <h3 className="text-lg font-semibold text-green-800">¡Ahorro Simulado!</h3>
                <p className="text-green-700 mt-1">Con tus pagos extras, estás ahorrando <span className="font-bold">{formatCurrency(savings.interestSaved)}</span> en intereses y terminando tu crédito <span className="font-bold">{savings.monthsReduced}</span> meses antes.</p>
            </Card>
        )}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard title="Cuota Mensual" value={formatCurrency(hasSimulation ? simulatedSummary.monthlyPayment : originalSummary.monthlyPayment)} subtitle={hasSimulation ? "Nueva cuota" : "Cuota regular"} className="bg-slate-100" />
            <MetricCard title="Total Intereses" value={formatCurrency(hasSimulation ? simulatedSummary.totalInterest : originalSummary.totalInterest)} subtitle={hasSimulation ? `Antes ${formatCurrency(originalSummary.totalInterest)}` : "Costo del dinero"} className="bg-slate-100" />
            <MetricCard title="Plazo Final" value={`${hasSimulation ? simulatedSummary.finalTerm : originalSummary.finalTerm} meses`} subtitle={hasSimulation ? `Antes ${originalSummary.finalTerm} meses` : "Duración total"} className="bg-slate-100" />
            <MetricCard title="Costo Total" value={formatCurrency(hasSimulation ? simulatedSummary.totalPayment : originalSummary.totalPayment)} subtitle="Capital + Intereses + Seguros" className="bg-slate-100" />
        </div>
    </div>
  );
};
