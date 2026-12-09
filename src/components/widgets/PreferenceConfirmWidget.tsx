import React from 'react';
import { Contrast, Volume2, CheckCircle2, X, LogOut } from 'lucide-react';
import { hapticTap, hapticConfirm, hapticSelection } from '../../utils/haptics';

interface ContrastConfirmWidgetProps {
  currentlyEnabled: boolean;
  isCompleted?: boolean;
  onConfirm: (enable: boolean) => void;
  onCancel: () => void;
}

export const ContrastConfirmWidget: React.FC<ContrastConfirmWidgetProps> = ({
  currentlyEnabled,
  isCompleted,
  onConfirm,
  onCancel,
}) => {
  const targetEnable = !currentlyEnabled;
  return (
    <div className="bg-white rounded-2xl p-4 border-2 border-slate-200/80 shadow-sm space-y-3">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Contrast className="w-4 h-4 text-[#29398E]" />
          <span className="text-[13px] font-black text-[#535F7A] uppercase tracking-wider">
            Accesibilidad visual
          </span>
        </div>
        {isCompleted && (
          <span className="inline-flex items-center gap-1 text-[12px] font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Respondido
          </span>
        )}
      </div>

      <p className="text-[15px] font-bold text-[#1E2538] leading-snug">
        {targetEnable
          ? '¿Seguro que deseas activar el modo alto contraste (modo oscuro accesible)?'
          : 'El modo alto contraste ya está activo. ¿Deseas volver al modo normal?'}
      </p>

      {!isCompleted && (
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            onClick={() => {
              hapticConfirm();
              onConfirm(targetEnable);
            }}
            className="min-h-[46px] rounded-xl bg-[#1B2A73] hover:bg-[#142059] text-white font-extrabold text-[14.5px] flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
            type="button"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{targetEnable ? 'Sí, activar' : 'Sí, volver'}</span>
          </button>
          <button
            onClick={() => {
              hapticTap();
              onCancel();
            }}
            className="min-h-[46px] rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[#1E2538] font-extrabold text-[14.5px] flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
            type="button"
          >
            <X className="w-4 h-4" />
            <span>No, cancelar</span>
          </button>
        </div>
      )}
    </div>
  );
};

interface VoiceSwitchWidgetProps {
  currentVoice: 'es-CL-CatalinaNeural' | 'es-CL-LorenzoNeural';
  onSelectVoice: (voice: 'es-CL-CatalinaNeural' | 'es-CL-LorenzoNeural') => void;
}

export const VoiceSwitchWidget: React.FC<VoiceSwitchWidgetProps> = ({
  currentVoice,
  onSelectVoice,
}) => {
  return (
    <div className="bg-white rounded-2xl p-4 border-2 border-slate-200/80 shadow-sm space-y-3">
      <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
        <Volume2 className="w-4 h-4 text-[#29398E]" />
        <span className="text-[13px] font-black text-[#535F7A] uppercase tracking-wider">
          Elegir voz del asistente
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={() => {
            hapticSelection();
            onSelectVoice('es-CL-CatalinaNeural');
          }}
          className={`p-3 rounded-xl border-2 text-left transition-all active:scale-[0.98] cursor-pointer ${
            currentVoice === 'es-CL-CatalinaNeural'
              ? 'border-[#1B2A73] bg-[#E8ECFB] text-[#1B2A73]'
              : 'border-slate-200 bg-slate-50 text-[#1E2538] hover:border-slate-300'
          }`}
          type="button"
        >
          <div className="text-[15px] font-black">Catalina</div>
          <div className="text-[12.5px] font-semibold opacity-80">Voz femenina (Chile)</div>
          {currentVoice === 'es-CL-CatalinaNeural' && (
            <div className="text-[11.5px] font-black mt-1">✓ Activa</div>
          )}
        </button>

        <button
          onClick={() => {
            hapticSelection();
            onSelectVoice('es-CL-LorenzoNeural');
          }}
          className={`p-3 rounded-xl border-2 text-left transition-all active:scale-[0.98] cursor-pointer ${
            currentVoice === 'es-CL-LorenzoNeural'
              ? 'border-[#1B2A73] bg-[#E8ECFB] text-[#1B2A73]'
              : 'border-slate-200 bg-slate-50 text-[#1E2538] hover:border-slate-300'
          }`}
          type="button"
        >
          <div className="text-[15px] font-black">Lorenzo</div>
          <div className="text-[12.5px] font-semibold opacity-80">Voz masculina (Chile)</div>
          {currentVoice === 'es-CL-LorenzoNeural' && (
            <div className="text-[11.5px] font-black mt-1">✓ Activa</div>
          )}
        </button>
      </div>
    </div>
  );
};

interface LogoutConfirmWidgetProps {
  isCompleted?: boolean;
  onConfirmLogout: () => void;
  onStayAndContinue: () => void;
}

export const LogoutConfirmWidget: React.FC<LogoutConfirmWidgetProps> = ({
  isCompleted,
  onConfirmLogout,
  onStayAndContinue,
}) => {
  return (
    <div className="bg-white rounded-2xl p-4 border-2 border-slate-200/80 shadow-sm space-y-3">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <LogOut className="w-4 h-4 text-[#29398E]" />
          <span className="text-[13px] font-black text-[#535F7A] uppercase tracking-wider">
            Cerrar sesión segura
          </span>
        </div>
        {isCompleted && (
          <span className="inline-flex items-center gap-1 text-[12px] font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Respondido
          </span>
        )}
      </div>

      <p className="text-[15px] font-bold text-[#1E2538] leading-snug">
        ¿Estás seguro(a) que deseas cerrar tu sesión de BancoEstado?
      </p>

      {!isCompleted && (
        <div className="grid grid-cols-1 gap-2 pt-1">
          <button
            onClick={() => {
              hapticConfirm();
              onConfirmLogout();
            }}
            className="min-h-[46px] rounded-xl bg-[#1B2A73] hover:bg-[#142059] text-white font-extrabold text-[14.5px] flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
            type="button"
          >
            <LogOut className="w-4 h-4" />
            <span>Sí, cerrar sesión</span>
          </button>
          <button
            onClick={() => {
              hapticTap();
              onStayAndContinue();
            }}
            className="min-h-[46px] rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[#1E2538] font-extrabold text-[14.5px] flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
            type="button"
          >
            <span>No, hacer más cosas</span>
          </button>
        </div>
      )}
    </div>
  );
};
