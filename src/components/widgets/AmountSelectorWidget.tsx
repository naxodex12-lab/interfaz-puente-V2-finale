import React, { useState, useRef } from 'react';
import { DollarSign, CheckCircle2, AlertTriangle, ArrowRight, Pencil, X } from 'lucide-react';
import { money } from '../../utils/speech';
import { hapticTap, hapticSelection } from '../../utils/haptics';

interface AmountSelectorWidgetProps {
  balance: number;
  selectedAmount: number | null;
  onConfirmAmount: (amount: number) => void;
  isCompleted?: boolean;
}

function formatAmountDigits(value: number): string {
  if (!value || value <= 0) return '';
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export const AmountSelectorWidget: React.FC<AmountSelectorWidgetProps> = ({
  balance,
  selectedAmount,
  onConfirmAmount,
  isCompleted,
}) => {
  const initialAmount =
    selectedAmount !== null
      ? selectedAmount
      : balance >= 30000
      ? 30000
      : balance >= 10000
      ? 10000
      : balance;

  const [currentVal, setCurrentVal] = useState<number>(initialAmount);
  const [isEditingAmount, setIsEditingAmount] = useState(false);
  const amountInputRef = useRef<HTMLInputElement>(null);

  const quickAmounts = [
    { value: 5000, label: '$5.000', sub: '5 lucas' },
    { value: 10000, label: '$10.000', sub: '10 lucas' },
    { value: 20000, label: '$20.000', sub: '20 lucas' },
    { value: 30000, label: '$30.000', sub: '30 lucas' },
    { value: 50000, label: '$50.000', sub: '50 lucas' },
    { value: 100000, label: '$100.000', sub: '100 lucas' },
  ];

  const hasExceeded = currentVal > balance;
  const remaining = balance - currentVal;

  const handleSelectQuick = (val: number) => {
    hapticTap();
    setCurrentVal(val);
    amountInputRef.current?.blur();
  };

  const handleAmountInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 9);
    const parsed = digits ? parseInt(digits, 10) : 0;
    setCurrentVal(parsed);
  };

  const handleFocusAmountBox = () => {
    if (isCompleted) return;
    hapticSelection();
    amountInputRef.current?.focus();
  };

  const handleAddAmount = (addVal: number) => {
    hapticTap();
    setCurrentVal((prev) => prev + addVal);
  };

  const formattedInput = formatAmountDigits(currentVal);

  return (
    <div className="bg-white rounded-2xl p-3.5 border-2 border-slate-200/80 shadow-sm space-y-3">
      {/* Cabecera */}
      <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <DollarSign className="w-4 h-4 text-[#F77F00] shrink-0" />
          <span className="text-[13px] font-black text-[#535F7A] uppercase tracking-wider truncate">
            Paso 3 · ¿Cuánto dinero vas a transferir?
          </span>
        </div>
        {isCompleted && (
          <span className="flex items-center gap-1 text-[13px] font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full shrink-0">
            <CheckCircle2 className="w-4 h-4" />
            <span>Monto fijado</span>
          </span>
        )}
      </div>

      {/* Visor gigante de monto editable directamente al tocar */}
      <div
        onClick={handleFocusAmountBox}
        className={`p-3.5 rounded-2xl text-center border-2 transition-all ${
          isCompleted ? 'cursor-default' : 'cursor-text'
        } ${
          hasExceeded
            ? isEditingAmount
              ? 'bg-red-50/80 border-red-500 ring-4 ring-red-500/20 text-red-700'
              : 'bg-red-50/70 border-red-400 text-red-700'
            : isEditingAmount
            ? 'bg-white border-[#1B2A73] ring-4 ring-[#1B2A73]/15 text-[#1E2538]'
            : 'bg-[#FFFDF9] border-[#F77F00] hover:border-[#d96d00] text-[#1E2538]'
        }`}
      >
        <div className="text-[13px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
          Monto a enviar
        </div>

        {/* Campo numérico grande editable al apretar el monto */}
        <div className="flex items-center justify-center gap-1.5 px-2">
          <span className="text-[32px] font-black font-brand leading-none select-none">
            $
          </span>
          <input
            ref={amountInputRef}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            enterKeyHint="done"
            disabled={isCompleted}
            value={formattedInput}
            placeholder="0"
            onChange={handleAmountInputChange}
            onFocus={(e) => {
              setIsEditingAmount(true);
              const el = e.currentTarget;
              window.requestAnimationFrame(() => {
                el.select();
              });
            }}
            onBlur={() => setIsEditingAmount(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.currentTarget.blur();
              }
            }}
            aria-label="Monto a transferir en pesos chilenos"
            style={{
              width: `${Math.max(2, (formattedInput || '0').length) + 0.6}ch`,
            }}
            className="max-w-[78%] bg-transparent text-[34px] font-black tracking-tight font-brand tabular-nums leading-none text-center outline-none placeholder:text-slate-400 disabled:cursor-default"
          />

          {!isCompleted && isEditingAmount && currentVal > 0 && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.stopPropagation();
                hapticSelection();
                setCurrentVal(0);
                amountInputRef.current?.focus();
              }}
              aria-label="Borrar monto"
              className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 text-[#1E2538] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          )}
        </div>

        {/* Indicación clara de edición táctil o botón Listo para cerrar teclado */}
        {!isCompleted && (
          <div className="mt-1.5 flex items-center justify-center gap-2">
            {isEditingAmount ? (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.stopPropagation();
                  hapticTap();
                  amountInputRef.current?.blur();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#1B2A73] text-white text-[13px] font-extrabold shadow-xs hover:bg-[#142059] cursor-pointer"
              >
                <span>Listo</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1 text-[13px] font-bold text-[#1B2A73]">
                <Pencil className="w-3.5 h-3.5 shrink-0" />
                <span>Toca el monto para escribir el que quieras</span>
              </span>
            )}
          </div>
        )}

        {/* Desglose de saldo restante en CuentaRUT */}
        {hasExceeded ? (
          <div className="mt-2.5 space-y-1.5">
            <div className="text-[13.5px] font-extrabold text-red-700 flex items-center justify-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>El monto supera tu saldo disponible ({money(balance)}).</span>
            </div>
            {!isCompleted && balance > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  hapticTap();
                  setCurrentVal(balance);
                  amountInputRef.current?.blur();
                }}
                className="inline-flex items-center px-3 py-1 rounded-lg bg-white border border-red-300 text-red-800 text-[13px] font-extrabold hover:bg-red-50 cursor-pointer"
              >
                Ajustar al saldo disponible ({money(balance)})
              </button>
            )}
          </div>
        ) : currentVal <= 0 ? (
          <div className="mt-2 text-[13.5px] font-bold text-slate-700">
            Saldo en CuentaRUT: <b>{money(balance)}</b> · Ingresa un monto mayor a $0
          </div>
        ) : (
          <div className="mt-2 text-[13.5px] font-bold text-slate-700 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
            <span>
              Saldo en CuentaRUT: <b>{money(balance)}</b>
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#065F46]">
              Te quedarán: <b>{money(remaining)}</b>
            </span>
          </div>
        )}
      </div>

      {/* Fichas rápidas de dinero chileno */}
      <div>
        <div className="text-[14px] font-extrabold text-slate-700 mb-2">
          O toca un monto sugerido:
        </div>
        <div className="grid grid-cols-3 gap-2">
          {quickAmounts.map((q) => {
            const isPicked = currentVal === q.value;
            const exceedsBalance = q.value > balance;
            return (
              <button
                key={q.value}
                onClick={() => handleSelectQuick(q.value)}
                disabled={isCompleted || exceedsBalance}
                className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl border-2 transition-all active:scale-95 ${
                  exceedsBalance
                    ? 'border-slate-200 bg-slate-100 text-slate-500 opacity-55 cursor-not-allowed'
                    : isPicked
                    ? 'border-[#1B2A73] bg-[#1B2A73] text-white shadow-sm cursor-pointer'
                    : 'border-slate-300 bg-slate-50 text-[#1E2538] hover:bg-slate-100 hover:border-slate-400 cursor-pointer'
                }`}
                type="button"
              >
                <span className="text-[15.5px] font-black">{q.label}</span>
                <span
                  className={`text-[12px] font-bold mt-0.5 ${
                    exceedsBalance
                      ? 'text-slate-500'
                      : isPicked
                      ? 'text-white/95'
                      : 'text-slate-700'
                  }`}
                >
                  {q.sub}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sumadores rápidos */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-2 border-t border-slate-100 text-[13.5px]">
        <span className="font-bold text-slate-700">Sumar:</span>
        {[1000, 5000, 10000].map((step) => {
          const wouldExceed = currentVal + step > balance;
          return (
            <button
              key={step}
              onClick={() => handleAddAmount(step)}
              disabled={isCompleted || wouldExceed}
              className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-300 text-[#1E2538] font-extrabold hover:bg-slate-200 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
              type="button"
            >
              +{money(step)}
            </button>
          );
        })}
      </div>

      {/* Botón de Confirmación del Monto */}
      <button
        onClick={() => {
          hapticTap();
          onConfirmAmount(currentVal);
        }}
        disabled={isCompleted || hasExceeded || currentVal <= 0}
        className="w-full min-h-[50px] rounded-xl bg-[#1B2A73] hover:bg-[#142059] disabled:bg-slate-300 disabled:text-slate-700 disabled:cursor-not-allowed text-white font-extrabold text-[16px] flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98] cursor-pointer"
        type="button"
      >
        <span>Fijar este monto ({money(currentVal)})</span>
        <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );
};
