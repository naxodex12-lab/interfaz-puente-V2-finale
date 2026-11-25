import React from 'react';
import { Shield, ArrowRight, RotateCcw, CheckCircle2 } from 'lucide-react';
import { Contact } from '../../types';
import { money } from '../../utils/speech';
import { hapticTap } from '../../utils/haptics';

interface SafetySummaryWidgetProps {
  contact: Contact;
  amount: number;
  balance: number;
  onProceedToAuth: () => void;
  onModify: () => void;
  isCompleted?: boolean;
}

export const SafetySummaryWidget: React.FC<SafetySummaryWidgetProps> = ({
  contact,
  amount,
  balance,
  onProceedToAuth,
  onModify,
  isCompleted,
}) => {
  const remaining = balance - amount;

  return (
    <div className="bg-white rounded-2xl p-3.5 border-2 border-[#29398E]/30 shadow-sm space-y-2.5 bg-gradient-to-b from-[#E8ECFB]/30 to-white">
      {/* Cabecera */}
      <div className="flex items-center justify-between pb-1.5 border-b border-indigo-100 gap-2">
        <div className="flex items-center gap-2 text-[#29398E] min-w-0">
          <Shield className="w-5 h-5 text-[#29398E] shrink-0" />
          <span className="text-[13px] font-black uppercase tracking-wider truncate">
            Paso 4 · Resumen Claro y Sin Letra Chica
          </span>
        </div>
        {isCompleted && (
          <span className="flex items-center gap-1 text-[13px] font-extrabold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full shrink-0">
            <CheckCircle2 className="w-4 h-4" />
            <span>Confirmado</span>
          </span>
        )}
      </div>

      {/* Tarjeta de Resumen Detallada */}
      <div className="bg-white rounded-xl p-3.5 border border-slate-200/90 shadow-xs space-y-2.5 text-[15px]">
        <div className="flex justify-between items-start gap-3 pb-2 border-b border-slate-100">
          <span className="text-slate-600 font-bold shrink-0">Destinatario:</span>
          <div className="text-right min-w-0">
            <span className="font-black text-[#1E2538] block leading-tight">{contact.name}</span>
            <span className="text-[13.5px] text-slate-600 font-semibold block mt-0.5">
              RUT {contact.rut} · {contact.bank}
            </span>
          </div>
        </div>

        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
          <span className="text-slate-600 font-bold">Monto a transferir:</span>
          <span className="text-[20px] font-black text-[#29398E] font-['Nunito'] tabular-nums">
            {money(amount)}
          </span>
        </div>

        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
          <span className="text-slate-600 font-bold">Costo de transferencia:</span>
          <span className="font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md text-[13.5px]">
            $0 (Gratis)
          </span>
        </div>

        <div className="flex justify-between items-center pt-0.5">
          <span className="text-slate-700 font-extrabold">Saldo que te quedará:</span>
          <span className="font-black text-slate-900 text-[16px] tabular-nums">
            {money(remaining)}
          </span>
        </div>
      </div>

      <div className="p-3 bg-blue-50/70 rounded-xl text-[13.5px] font-semibold text-[#102048] leading-relaxed">
        <b>Tranquilidad:</b> Tu dinero aún no ha salido de tu cuenta. En el siguiente paso podrás confirmar con tu clave de seguridad, tu rostro o tu huella.
      </div>

      {/* Botones de acción */}
      {!isCompleted ? (
        <div className="flex flex-col sm:flex-row gap-2.5 pt-0.5">
          <button
            onClick={() => {
              hapticTap();
              onProceedToAuth();
            }}
            className="flex-1 min-h-[50px] px-4 rounded-xl bg-[#1B2A73] hover:bg-[#142059] text-white font-extrabold text-[15.5px] flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98] cursor-pointer"
            type="button"
          >
            <span>Confirmar con tu clave de seguridad</span>
            <ArrowRight className="w-5 h-5 shrink-0" />
          </button>
          <button
            onClick={() => {
              hapticTap();
              onModify();
            }}
            className="sm:w-38 min-h-[48px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[#1E2538] font-extrabold text-[14px] flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
            type="button"
          >
            <RotateCcw className="w-4 h-4 text-[#1E2538] shrink-0" />
            <span>Modificar datos</span>
          </button>
        </div>
      ) : (
        <div className="p-3 rounded-xl bg-indigo-50 text-[#29398E] text-[13.5px] font-bold text-center border border-indigo-200">
          ✓ Resumen aceptado. Abriendo confirmación de seguridad…
        </div>
      )}
    </div>
  );
};
