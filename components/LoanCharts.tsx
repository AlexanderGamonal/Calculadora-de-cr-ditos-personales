import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, ComposedChart, Line } from 'recharts';
import type { LoanCalculationResult } from '../types';

interface LoanChartsProps {
  original: LoanCalculationResult;
  simulated: LoanCalculationResult;
  hasSimulation: boolean;
}

const COLORS = ['#0ea5e9', '#f97316', '#84cc16']; // sky-500, orange-500, lime-500

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', minimumFractionDigits: 0 }).format(value);
  
const formatDate = (date: Date) => 
  new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(date);

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white p-3 border rounded-lg shadow-sm">
                <p className="label font-semibold">{`Mes ${label}`}</p>
                <p className="text-sm text-slate-500">{formatDate(payload[0].payload.paymentDate)}</p>
                <hr className="my-1"/>
                <p style={{ color: '#0ea5e9' }}>{`Principal: ${formatCurrency(payload[0].value)}`}</p>
                <p style={{ color: '#f97316' }}>{`Interés: ${formatCurrency(payload[1].value)}`}</p>
                <p style={{ color: '#64748b' }}>{`Saldo: ${formatCurrency(payload[2].payload.finalBalance)}`}</p>
            </div>
        );
    }
    return null;
};


export const LoanCharts: React.FC<LoanChartsProps> = ({ original, simulated, hasSimulation }) => {
  const chartData = hasSimulation ? simulated : original;
  const pieData = [
    { name: 'Capital', value: chartData.schedule.reduce((sum, row) => sum + row.principal, 0) },
    { name: 'Intereses', value: chartData.summary.totalInterest },
    { name: 'Seguros', value: chartData.summary.totalInsurance },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6" style={{ minHeight: '350px' }}>
      <div className="md:col-span-1 flex flex-col items-center">
        <h4 className="font-semibold text-center text-slate-600 mb-2">Composición del Costo Total</h4>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie data={pieData} cx="50%" cy="50%" labelLine={false} outerRadius={100} fill="#8884d8" dataKey="value" nameKey="name" >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => formatCurrency(value)} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="md:col-span-2">
       <h4 className="font-semibold text-center text-slate-600 mb-2">Amortización y Saldo</h4>
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={chartData.schedule} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" label={{ value: 'Meses', position: 'insideBottom', offset: -5 }}/>
            <YAxis yAxisId="left" tickFormatter={(value) => `${value/1000}k`} />
            <YAxis yAxisId="right" orientation="right" tickFormatter={(value) => `${value/1000}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar yAxisId="left" dataKey="principal" stackId="a" fill="#0ea5e9" name="Principal" />
            <Bar yAxisId="left" dataKey="interest" stackId="a" fill="#f97316" name="Interés" />
            <Line yAxisId="right" type="monotone" dataKey="initialBalance" stroke="#475569" name="Saldo" dot={false} strokeWidth={2}/>
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};