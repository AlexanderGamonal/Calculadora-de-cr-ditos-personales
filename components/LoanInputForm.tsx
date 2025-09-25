import React from "react";
import type { LoanParams } from "../types";
import { Card, CardHeader, CardTitle } from "./ui/Card";
import { Input } from "./ui/Input";
import { ToggleSwitch } from "./ui/ToggleSwitch";

interface LoanInputFormProps {
  params: LoanParams;
  setParams: React.Dispatch<React.SetStateAction<LoanParams>>;
  onCalculate: () => void;
}

const DollarIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8v1m0 6v1m0-1c-1.11 0-2.08.402-2.599 1M12 18c1.11 0 2.08-.402 2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

const PercentIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"
    />
  </svg>
);

const CalendarIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
    />
  </svg>
);

export const LoanInputForm: React.FC<LoanInputFormProps> = ({
  params,
  setParams,
  onCalculate,
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;

    if (type === "date") {
      setParams((prev) => ({ ...prev, [name]: value }));
      return;
    }

    const numericValue = value === "" ? 0 : Number(value);

    if (name === "paymentDay") {
      if (!isNaN(numericValue)) {
        const clampedValue = Math.max(0, Math.min(31, numericValue));
        setParams((prev) => ({ ...prev, [name]: clampedValue }));
      }
      return;
    }

    if (!isNaN(numericValue)) {
      setParams((prev) => ({ ...prev, [name]: numericValue }));
    }
  };

  const handleInsuranceToggle = (enabled: boolean) => {
    setParams((prev) => ({ ...prev, hasInsurance: enabled }));
  };

  const handleGracePeriodToggle = (enabled: boolean) => {
    setParams((prev) => ({ ...prev, hasGracePeriod: enabled }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Datos del Crédito</CardTitle>
      </CardHeader>
      <div className="space-y-4">
        <Input
          label="Monto del Préstamo (S/)"
          type="number"
          name="amount"
          value={params.amount || ""}
          onChange={handleChange}
          min="0"
          placeholder="Ej: 10000"
          icon={<DollarIcon />}
        />
        <Input
          label="Tasa de Interés Anual (TEA %)"
          type="number"
          name="tea"
          value={params.tea || ""}
          onChange={handleChange}
          min="0"
          step="0.1"
          placeholder="Ej: 30"
          icon={<PercentIcon />}
        />
        <Input
          label="Plazo del Crédito (meses)"
          type="number"
          name="term"
          value={params.term || ""}
          onChange={handleChange}
          min="0"
          placeholder="Ej: 24"
          icon={<CalendarIcon />}
        />
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Fecha de Desembolso"
            type="date"
            name="disbursementDate"
            value={params.disbursementDate}
            onChange={handleChange}
          />
          <Input
            label="Día de Pago del Mes"
            type="number"
            name="paymentDay"
            value={params.paymentDay || ""}
            onChange={handleChange}
            min="1"
            max="31"
            placeholder="Ej: 15"
          />
        </div>
        <div className="pt-2 space-y-3">
            <ToggleSwitch
              label="Incluir Período de Gracia"
              enabled={params.hasGracePeriod}
              onChange={handleGracePeriodToggle}
            />
            {params.hasGracePeriod && (
          <div className="pl-4 border-l-2 border-blue-200">
            <p className="text-red-500">
              Activar solo si tus pagos no son en el siguiente mes.
            </p>  
          </div>
        )}
          <ToggleSwitch 
            label="Incluir Seguro de Desgravamen"
            enabled={params.hasInsurance}
            onChange={handleInsuranceToggle}
          />
        </div>
        {params.hasInsurance && (
          <div className="pl-4 border-l-2 border-blue-200">
            <Input
              label="Seguro Desgravamen (% mensual)"
              type="number"
              name="insuranceRate"
              value={params.insuranceRate || "0"}
              onChange={handleChange}
              min="0"
              step="0.01"
              placeholder="Ej: 0.05"
              icon={<PercentIcon />}
            />
          </div>
        )}
      </div>
      <button
        onClick={onCalculate}
        className="w-full mt-6 bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 shadow-lg shadow-blue-500/30"
      >
        Calcular Crédito
      </button>
    </Card>
  );
};
