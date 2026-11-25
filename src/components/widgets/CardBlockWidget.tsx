import React, { useState } from 'react';
import { ShieldAlert, ShieldCheck, Lock, Unlock, ExternalLink } from 'lucide-react';
import { hapticTap, hapticWarning, hapticSuccess } from '../../utils/haptics';

interface CardBlockWidgetProps {
  isTemporarilyBlocked: boolean;
  isPermanentlyBlocked: boolean;
  onToggleTempBlock: (blocked: boolean) => void;
  onPermanentBlock: () => void;
  onOpenSecurityView: () => void;
}

export const CardBlockWidget: React.FC<CardBlockWidgetProps> = ({
  isTemporarilyBlocked,
  isPermanentlyBlocked,
  onToggleTempBlock,
  onPermanentBlock,
  onOpenSecurityView,
}) => {
  const [confirmPermanent, setConfirmPermanent] = useState(false);

  const isLocked = isTemporarilyBlocked || isPermanentlyBlocked;

  return (
    <div className="bg-white rounded-2xl p-3.5 border-2 border-slate-200/80 shadow-sm space-y-3">
      {/* Cabecera */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2">
          {isLocked ? (
            <ShieldAlert className="w-4 h-4 text-rose-600" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          )}
          <span className="text-[13px] font-black text-[#535F7A] uppercase tracking-wider">
            Seguridad · Tarjeta CuentaRUT
          </span>
        </div>
        <span
          className={`text-[12px] font-black px-2.5 py-0.5 rounded-full ${
            isPermanentlyBlocked
              ? 'bg-rose-100 text-rose-800'
              : isTemporarilyBlocked
              ? 'bg-amber-100 text-amber-800'
              : 'bg-emerald-100 text-emerald-800'
          }`}
        >
          {isPermanentlyBlocked
            ? 'Bloqueada definitiva'
            : isTemporarilyBlocked
            ? 'Bloqueo temporal'
            : 'Activa'}
        </span>
      </div>

      {/* Resumen tarjeta */}
      <div className="rounded-xl bg-[#F4F6FA] p-3 border border-slate-200/80 flex items-center justify-between">
        <div>
          <div className="text-[15px] font-black text-[#1E2538]">Tarjeta CuentaRUT Débito</div>
          <div className="text-[13px] font-mono text-slate-600">**** **** **** 1706</div>
        </div>
        <span className="text-[12px] font-extrabold text-[#29398E] bg-white px-2.5 py-1 rounded-lg border border-slate-200">
          VISA
        </span>
      </div>

      {/* Acciones de bloqueo */}
      {isPermanentlyBlocked ? (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-[13.5px] text-rose-900 font-semibold leading-snug">
          Tu tarjeta fue bloqueada de forma permanente por seguridad. Nadie puede usarla. Cuando estés tranquilo(a), puedes solicitar una nueva en cualquier sucursal o BancoEstado Express.
        </div>
      ) : (
        <div className="space-y-2">
          <button
            onClick={() => {
              if (isTemporarilyBlocked) {
                hapticSuccess();
                onToggleTempBlock(false);
              } else {
                hapticWarning();
                onToggleTempBlock(true);
              }
            }}
            className={`w-full min-h-[46px] rounded-xl font-extrabold text-[14.5px] flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer ${
              isTemporarilyBlocked
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-[#F77F00] hover:bg-[#df7200] text-white'
            }`}
            type="button"
          >
            {isTemporarilyBlocked ? (
              <>
                <Unlock className="w-4 h-4" />
                <span>Desbloquear tarjeta temporalmente</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>Bloquear temporalmente (reversible)</span>
              </>
            )}
          </button>

          {!confirmPermanent ? (
            <button
              onClick={() => {
                hapticWarning();
                setConfirmPermanent(true);
              }}
              className="w-full min-h-[44px] rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700 font-extrabold text-[14px] flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
              type="button"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Bloqueo permanente (robo o pérdida)</span>
            </button>
          ) : (
            <div className="rounded-xl bg-rose-50 border-2 border-rose-400 p-3 space-y-2.5">
              <div className="text-[13.5px] font-bold text-rose-900 leading-snug">
                ¿Confirmas bloquear definitivamente tu tarjeta? Esta acción no se puede deshacer y deberás pedir una tarjeta nueva.
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    hapticWarning();
                    onPermanentBlock();
                    setConfirmPermanent(false);
                  }}
                  className="min-h-[40px] rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[13.5px] cursor-pointer"
                  type="button"
                >
                  Sí, bloquear
                </button>
                <button
                  onClick={() => {
                    hapticTap();
                    setConfirmPermanent(false);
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
      )}

      {/* Abrir apartado completo de Seguridad */}
      <button
        onClick={() => {
          hapticTap();
          onOpenSecurityView();
        }}
        className="w-full min-h-[42px] rounded-xl bg-[#EEF1F8] hover:bg-[#dfe5f5] text-[#29398E] font-extrabold text-[13.5px] flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
        type="button"
      >
        <span>Abrir menú completo de Seguridad</span>
        <ExternalLink className="w-4 h-4" />
      </button>
    </div>
  );
};
