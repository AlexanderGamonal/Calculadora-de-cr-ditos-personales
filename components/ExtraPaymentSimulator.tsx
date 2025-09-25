import React from 'react';
import type { ExtraPayment } from '../types';
import { ExtraPaymentType } from '../types';
import { Card, CardHeader, CardTitle } from './ui/Card';
import { Input } from './ui/Input';

interface ExtraPaymentSimulatorProps {
  extraPayments: ExtraPayment[];
  setExtraPayments: React.Dispatch<React.SetStateAction<ExtraPayment[]>>;
  maxTerm: number;
}

const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>;

export const ExtraPaymentSimulator: React.FC<ExtraPaymentSimulatorProps> = ({
  extraPayments,
  setExtraPayments,
  maxTerm,
}) => {
  const addPayment = () => {
    setExtraPayments((prev) => [
      ...prev,
      { id: Date.now().toString(), month: 1, amount: 1000, type: ExtraPaymentType.REDUCE_TERM },
    ]);
  };

  const updatePayment = (id: string, field: keyof ExtraPayment, value: string | number | ExtraPaymentType) => {
    setExtraPayments((prev) =>
      prev.map((p) => {
        if (p.id !== id) {
          return p;
        }
        if (field === 'type') {
          return { ...p, type: value as ExtraPaymentType };
        }
        
        const stringValue = String(value);
        // Let Number() handle parsing. It correctly interprets '01000' as 1000.
        // If value is an empty string, we default to 0.
        const numericValue = stringValue === '' ? 0 : Number(stringValue);

        // Only update state if the result is a valid number, and return original on failure.
        if (!isNaN(numericValue)) {
           return { ...p, [field]: numericValue };
        }
        return p;
      })
    );
  };

  const removePayment = (id: string) => {
    setExtraPayments((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Simulador de Pagos Extras</CardTitle>
      </CardHeader>
      <div className="space-y-4">
        {extraPayments.map((p) => (
          <div key={p.id} className="p-4 bg-slate-50 rounded-lg space-y-3 relative">
             <button onClick={() => removePayment(p.id)} className="absolute top-2 right-2 text-slate-400 hover:text-red-500 transition-colors">
                <TrashIcon />
             </button>
            <Input
              label="Monto del Pago Extra (S/)"
              type="number"
              value={p.amount || ''}
              onChange={(e) => updatePayment(p.id, 'amount', e.target.value)}
              min="0"
              placeholder="Ej: 1000"
            />
            <Input
              label={`Mes del Pago (1-${maxTerm})`}
              type="number"
              value={p.month || ''}
              onChange={(e) => updatePayment(p.id, 'month', e.target.value)}
              min="1"
              max={maxTerm}
              placeholder="Ej: 12"
            />
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">Tipo de Amortización</label>
              <div className="flex space-x-2">
                <button
                  onClick={() => updatePayment(p.id, 'type', ExtraPaymentType.REDUCE_TERM)}
                  className={`flex-1 py-2 px-2 text-xs text-center rounded-md transition-all ${p.type === ExtraPaymentType.REDUCE_TERM ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}
                >
                  Reducir Plazo
                </button>
                <button
                  onClick={() => updatePayment(p.id, 'type', ExtraPaymentType.REDUCE_PAYMENT)}
                   className={`flex-1 py-2 px-2 text-xs text-center rounded-md transition-all ${p.type === ExtraPaymentType.REDUCE_PAYMENT ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}
                >
                  Reducir Cuota
                </button>
              </div>
            </div>
          </div>
        ))}
        <button
          onClick={addPayment}
          className="w-full flex items-center justify-center py-2 px-4 bg-blue-100 text-blue-700 font-semibold rounded-lg hover:bg-blue-200 transition-colors"
        >
          <PlusIcon /> Agregar Pago Extra
        </button>
      </div>
    </Card>
  );
};