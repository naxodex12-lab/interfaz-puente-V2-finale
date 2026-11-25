import React, { useState } from 'react';
import { Lightbulb, Droplets, Smartphone, Flame, CheckCircle2, ArrowRight, ExternalLink } from 'lucide-react';
import { UtilityBill } from '../../data/services';
import { money } from '../../utils/speech';
import { hapticTap, hapticSelection, hapticSuccess } from '../../utils/haptics';

interface PayServicesWidgetProps {
  bills: UtilityBill[];
  balance: number;
  onPayBill: (bill: UtilityBill) => void;
  onOpenFullPayServices: () => void;
}

export const PayServicesWidget: React.FC<PayServicesWidgetProps> = ({
  bills,
  balance,
  onPayBill,
  onOpenFullPayServices,
}) => {
  const [confirmBillId, setConfirmBillId] = useState<string | null>(null);

  const renderIcon = (cat: UtilityBill['category']) => {
    switch (cat) {
      case 'Luz':
        return <Lightbulb className="w-4 h-4 text-amber-500" />;
      case 'Agua':
        return <Droplets className="w-4 h-4 text-sky-500" />;
      case 'Telecomunicaciones':
        return <Smartphone className="w-4 h-4 text-indigo-600" />;
      case 'Gas':
      default:
        return <Flame className="w-4 h-4 text-orange-500" />;
    }
  };

  return (
    <div className="bg-white rounded-2xl p-3.5 border-2 border-slate-200/80 shadow-sm space-y-3">
      {/* Cabecera */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <span className="text-[13px] font-black text-[#535F7A] uppercase tracking-wider">
          Pago de servicios inscritos
        </span>
        <span className="text-[12.5px] font-black text-[#1E2538] font-brand">
          Saldo: {money(balance)}
        </span>
      </div>

      {/* Lista de cuentas pendientes */}
      <div className="space-y-2">
        {bills.map((bill) => {
          const exceeds = bill.amount > balance;
          const isConfirming = confirmBillId === bill.id;
          return (
            <div
              key={bill.id}
              className={`rounded-xl p-3 border-2 transition-all ${
                bill.paid
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : isConfirming
                  ? 'bg-[#EEF1F8]/70 border-[#29398E]'
                  : 'bg-slate-50/70 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    {renderIcon(bill.category)}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-extrabold text-[#1E2538] truncate">
                      {bill.alias} · {bill.provider}
                    </div>
                    <div className="text-[12px] text-slate-600">
                      {bill.paid ? 'Pagada al día' : `${bill.dueDate} · N° ${bill.clientNumber}`}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[15px] font-black font-brand text-[#1E2538] tabular-nums">
                    {money(bill.amount)}
                  </div>
                  {bill.paid && (
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-extrabold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Pagada
                    </span>
                  )}
                </div>
              </div>

              {!bill.paid && !isConfirming && (
                <button
                  onClick={() => {
                    hapticSelection();
                    setConfirmBillId(bill.id);
                  }}
                  disabled={exceeds}
                  className="mt-2.5 w-full min-h-[40px] rounded-lg bg-[#29398E] hover:bg-[#1f2c73] disabled:bg-slate-300 disabled:text-slate-600 text-white font-extrabold text-[13.5px] flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed"
                  type="button"
                >
                  <span>{exceeds ? 'Saldo insuficiente' : `Pagar ${bill.alias}`}</span>
                  {!exceeds && <ArrowRight className="w-4 h-4" />}
                </button>
              )}

              {!bill.paid && isConfirming && (
                <div className="mt-2.5 pt-2.5 border-t border-slate-200/80 space-y-2">
                  <div className="text-[13px] font-bold text-[#1E2538]">
                    ¿Confirmas pagar <strong>{money(bill.amount)}</strong> a{' '}
                    <strong>{bill.provider}</strong> desde tu CuentaRUT? Te pediremos autorizar con BE Pass o BE Face.
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        hapticSuccess();
                        onPayBill(bill);
                        setConfirmBillId(null);
                      }}
                      className="min-h-[40px] rounded-lg bg-[#1B2A73] hover:bg-[#142059] text-white font-extrabold text-[13.5px] cursor-pointer"
                      type="button"
                    >
                      Autorizar pago
                    </button>
                    <button
                      onClick={() => {
                        hapticTap();
                        setConfirmBillId(null);
                      }}
                      className="min-h-[40px] rounded-lg bg-white border border-slate-300 text-slate-700 font-extrabold text-[13.5px] cursor-pointer"
                      type="button"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Botón inscribir otro servicio / abrir vista completa */}
      <button
        onClick={() => {
          hapticTap();
          onOpenFullPayServices();
        }}
        className="w-full min-h-[42px] rounded-xl bg-[#EEF1F8] hover:bg-[#dfe5f5] text-[#29398E] font-extrabold text-[13.5px] flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
        type="button"
      >
        <span>Inscribir nuevo servicio / Ver todo</span>
        <ExternalLink className="w-4 h-4" />
      </button>
    </div>
  );
};
