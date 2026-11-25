import React from 'react';
import { UserCheck, UserPlus, CheckCircle2 } from 'lucide-react';
import { hapticTap } from '../../utils/haptics';

export type TransferDestinationType = 'saved_contact' | 'new_account';

interface TransferTypeWidgetProps {
  selectedType: TransferDestinationType | string | null;
  onSelectType: (type: TransferDestinationType) => void;
  isCompleted?: boolean;
}

export const TransferTypeWidget: React.FC<TransferTypeWidgetProps> = ({
  selectedType,
  onSelectType,
  isCompleted,
}) => {
  return (
    <div className="bg-white rounded-2xl p-3.5 border-2 border-slate-200/80 shadow-sm space-y-2.5">
      <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 gap-2">
        <span className="text-[13.5px] font-black text-[#535F7A] uppercase tracking-wider">
          Paso 1 · ¿A quién deseas transferir?
        </span>
        {isCompleted && (
          <span className="flex items-center gap-1 text-[13px] font-extrabold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full shrink-0">
            <CheckCircle2 className="w-4 h-4" />
            <span>Seleccionado</span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3">
        {/* Opción 1: A un contacto guardado */}
        <button
          onClick={() => {
            hapticTap();
            onSelectType('saved_contact');
          }}
          className={`flex items-start gap-3.5 p-3.5 rounded-xl border-2 text-left transition-all active:scale-[0.98] cursor-pointer ${
            selectedType === 'saved_contact' || selectedType === 'third_party'
              ? 'border-[#1B2A73] bg-[#E8ECFB]/80 shadow-sm ring-2 ring-[#1B2A73]/20'
              : 'border-slate-300 bg-white hover:border-[#1B2A73]/60 hover:bg-slate-50'
          }`}
          type="button"
        >
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              selectedType === 'saved_contact' || selectedType === 'third_party'
                ? 'bg-[#1B2A73] text-white'
                : 'bg-[#E8ECFB] text-[#1B2A73]'
            }`}
          >
            <UserCheck className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[17px] font-black text-[#1E2538] leading-tight">
              A un contacto guardado
            </div>
            <div className="text-[14px] text-slate-700 font-semibold mt-1 leading-snug">
              Familiares, amigos o cuentas a las que ya les has transferido antes.
            </div>
            <div className="mt-2 inline-flex items-center text-[13.5px] font-black text-[#1B2A73]">
              {selectedType === 'saved_contact' || selectedType === 'third_party'
                ? '✓ Seleccionado'
                : 'Ver contactos guardados →'}
            </div>
          </div>
        </button>

        {/* Opción 2: A una cuenta nueva */}
        <button
          onClick={() => {
            hapticTap();
            onSelectType('new_account');
          }}
          className={`flex items-start gap-3.5 p-3.5 rounded-xl border-2 text-left transition-all active:scale-[0.98] cursor-pointer ${
            selectedType === 'new_account'
              ? 'border-[#1B2A73] bg-[#E8ECFB]/80 shadow-sm ring-2 ring-[#1B2A73]/20'
              : 'border-slate-300 bg-white hover:border-[#1B2A73]/60 hover:bg-slate-50'
          }`}
          type="button"
        >
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              selectedType === 'new_account'
                ? 'bg-[#1B2A73] text-white'
                : 'bg-[#FFEDD5] text-[#9A3412]'
            }`}
          >
            <UserPlus className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[17px] font-black text-[#1E2538] leading-tight">
              A una cuenta nueva
            </div>
            <div className="text-[14px] text-slate-700 font-semibold mt-1 leading-snug">
              Ingresa los datos de una persona nueva para transferirle por primera vez.
            </div>
            <div className="mt-2 inline-flex items-center text-[13.5px] font-black text-[#9A3412]">
              {selectedType === 'new_account' ? '✓ Seleccionado' : 'Ingresar cuenta nueva →'}
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
