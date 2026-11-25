import React from 'react';
import { Share2, Copy } from 'lucide-react';
import { TransactionReceipt } from '../../types';
import { money } from '../../utils/speech';
import { hapticTap } from '../../utils/haptics';

interface ReceiptWidgetProps {
  receipt: TransactionReceipt;
  onShare: () => void;
  onCopy: () => void;
  onNewTransfer: () => void;
  onGoHome: () => void;
}

export const ReceiptWidget: React.FC<ReceiptWidgetProps> = ({
  receipt,
  onShare,
  onCopy,
  onNewTransfer,
  onGoHome,
}) => {
  return (
    <div className="bg-white rounded-2xl p-4 border-2 border-emerald-500 shadow-md space-y-3 animate-receipt-enter bg-gradient-to-b from-white to-[#F4F9F7]">
      {/* Sello de Éxito con animación sutil de cierre */}
      <div className="text-center pb-2 border-b border-emerald-100">
        <div className="relative w-14 h-14 mx-auto mb-2 flex items-center justify-center">
          <span
            className="absolute inset-0 rounded-full border-2 border-emerald-400/70 animate-seal-ring pointer-events-none"
            aria-hidden="true"
          />
          <div className="relative w-14 h-14 rounded-full bg-emerald-100 text-[#0D8F72] flex items-center justify-center border-2 border-[#2EC4A4] shadow-xs animate-seal-badge">
            <svg
              className="w-7 h-7"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5.5 12.5L10 17L18.5 7.5"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-check-draw"
              />
            </svg>
          </div>
        </div>
        <div className="text-[20px] font-black text-slate-900 font-['Nunito']">
          ¡Transferencia Realizada!
        </div>
        <div className="text-[14px] font-bold text-emerald-700 mt-0.5">
          El dinero ya fue enviado a la cuenta de destino
        </div>
      </div>

      {/* Tarjeta de comprobante tipo recibo */}
      <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-xs space-y-3 text-[15px] divide-y divide-slate-100 animate-receipt-fade-up">
        <div className="pb-2.5">
          <div className="text-[13.5px] font-bold text-slate-600">Monto transferido:</div>
          <div className="text-[26px] font-black text-[#29398E] font-['Nunito'] tabular-nums mt-0.5">
            {money(receipt.amount)}
          </div>
        </div>

        <div className="pt-2.5 pb-2.5">
          <div className="text-[13.5px] font-bold text-slate-600">Destinatario:</div>
          <div className="text-[16.5px] font-black text-slate-900 mt-0.5">
            {receipt.destName}
          </div>
          <div className="text-[13.5px] text-slate-600 font-mono mt-0.5">
            RUT: {receipt.destRut}
          </div>
          <div className="text-[13.5px] text-slate-600 font-medium">
            {receipt.destBank} · {receipt.destAccount}
          </div>
        </div>

        <div className="pt-2.5 pb-2.5 flex flex-wrap justify-between items-center gap-2 text-[13.5px]">
          <span className="text-slate-600 font-bold">Cuenta de origen:</span>
          <span className="font-extrabold text-slate-800">{receipt.sourceAccount}</span>
        </div>

        <div className="pt-2.5 pb-2.5 flex flex-wrap justify-between items-center gap-2 text-[13.5px]">
          <span className="text-slate-600 font-bold">Fecha y hora:</span>
          <span className="font-bold text-slate-800">{receipt.date}</span>
        </div>

        <div className="pt-2.5 flex flex-wrap justify-between items-center gap-2 text-[13.5px]">
          <span className="text-slate-600 font-bold">N° de operación (Folio):</span>
          <span className="font-black text-[#29398E] font-mono">{receipt.opNumber}</span>
        </div>
      </div>

      {/* Botones de acción */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
        <button
          onClick={() => {
            hapticTap();
            onShare();
          }}
          className="min-h-[48px] px-3 rounded-xl bg-[#1B2A73] text-white font-extrabold text-[14.5px] flex items-center justify-center gap-2 hover:bg-[#142059] transition-all active:scale-[0.98] cursor-pointer shadow-xs"
          type="button"
        >
          <Share2 className="w-4 h-4 shrink-0" />
          <span>Compartir comprobante</span>
        </button>

        <button
          onClick={() => {
            hapticTap();
            onCopy();
          }}
          className="min-h-[48px] px-3 rounded-xl bg-slate-100 border-2 border-slate-300 text-[#1E2538] font-extrabold text-[14.5px] flex items-center justify-center gap-2 hover:bg-slate-200 transition-all active:scale-[0.98] cursor-pointer"
          type="button"
        >
          <Copy className="w-4 h-4 text-[#1E2538] shrink-0" />
          <span>Copiar comprobante</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-200/80">
        <button
          onClick={() => {
            hapticTap();
            onNewTransfer();
          }}
          className="min-h-[44px] px-3 py-2 rounded-xl bg-[#EEF2FF] hover:bg-[#E0E7FF] border border-[#1B2A73]/30 text-center text-[#1B2A73] text-[14px] font-black cursor-pointer transition-colors"
          type="button"
        >
          + Hacer otra transferencia
        </button>
        <button
          onClick={() => {
            hapticTap();
            onGoHome();
          }}
          className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-center text-[#1E2538] text-[14px] font-extrabold cursor-pointer transition-colors"
          type="button"
        >
          Volver a mis cuentas
        </button>
      </div>
    </div>
  );
};
