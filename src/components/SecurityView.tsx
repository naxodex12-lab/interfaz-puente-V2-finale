import React, { useState } from 'react';
import { ArrowLeft, ChevronRight, Contrast, CreditCard, Lock, CheckCircle2, ShieldAlert } from 'lucide-react';
import { hapticTap, hapticConfirm, hapticWarning, hapticSuccess } from '../utils/haptics';

export type SecuritySubView =
  | 'menu'
  | 'block-intro-1'
  | 'block-intro-2'
  | 'block-config'
  | 'change-pin'
  | 'bepass-config';

interface SecurityViewProps {
  onBack: () => void;
  onNotify: (msg: string) => void;
  highContrast: boolean;
  onToggleHighContrast: () => void;
  isCardTempBlocked?: boolean;
  isCardPermBlocked?: boolean;
  onToggleCardTempBlock?: (blocked: boolean) => void;
  onPermanentCardBlock?: () => void;
  initialSubView?: SecuritySubView;
  directReturnOnBack?: boolean;
}

export const SecurityView: React.FC<SecurityViewProps> = ({
  onBack,
  onNotify,
  highContrast,
  onToggleHighContrast,
  isCardTempBlocked = false,
  isCardPermBlocked = false,
  onToggleCardTempBlock,
  onPermanentCardBlock,
  initialSubView = 'menu',
  directReturnOnBack = false,
}) => {
  const [subView, setSubView] = useState<SecuritySubView>(initialSubView);
  const [skipBlockIntro, setSkipBlockIntro] = useState(false);
  const [intlUsageEnabled, setIntlUsageEnabled] = useState(true);
  const [showPermConfirm, setShowPermConfirm] = useState(false);
  const [pinContextTitle, setPinContextTitle] = useState('Cambio de claves tarjetas');
  const [pinCurrent, setPinCurrent] = useState('');
  const [pinNext, setPinNext] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');

  const handleExitSubView = () => {
    if (directReturnOnBack) {
      onBack();
    } else {
      setSubView('menu');
    }
  };

  const handleOpenCardBlock = () => {
    hapticTap();
    setSubView(skipBlockIntro ? 'block-config' : 'block-intro-1');
  };

  const handleOpenPinFlow = (title: string) => {
    hapticTap();
    setPinContextTitle(title);
    setPinCurrent('');
    setPinNext('');
    setPinConfirm('');
    setSubView('change-pin');
  };

  // Subvista Bloqueo Intro 1 (Captura 5)
  if (subView === 'block-intro-1') {
    return (
      <div className="flex-1 flex flex-col bg-white select-none animate-msg-in">
        <header className="px-4 h-[56px] flex items-center shrink-0">
          <button
            onClick={() => {
              hapticTap();
              handleExitSubView();
            }}
            className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-[#1E2538] hover:bg-slate-100 cursor-pointer"
            aria-label="Volver"
            type="button"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </header>

        <div className="flex-1 px-6 flex flex-col items-center justify-center text-center">
          {/* Ilustración tarjetas + candado */}
          <div className="w-36 h-36 rounded-full border-2 border-[#29398E]/30 flex items-center justify-center relative mb-7 bg-slate-50/50">
            <div className="w-24 h-16 rounded-xl bg-white border border-slate-300 shadow-sm p-2 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="w-4 h-3 rounded-xs bg-[#F77F00]" />
                <span className="w-6 h-4 rounded-xs bg-gradient-to-br from-[#29398E] to-[#DC2626]" />
              </div>
              <div className="h-1.5 w-12 bg-slate-300 rounded-full" />
            </div>
            <div className="w-10 h-10 rounded-full bg-[#3949AB] text-white flex items-center justify-center absolute -top-1 right-2 shadow-md">
              <Lock className="w-5 h-5" />
            </div>
          </div>

          <h2 className="text-[22px] font-black text-[#1E2538] leading-snug">
            Bloquea tus tarjetas CuentaRUT y Débito
          </h2>
          <p className="text-[15px] text-slate-600 mt-3 leading-relaxed max-w-[300px]">
            <strong className="text-[#1E2538]">Temporalmente,</strong> cada vez que quieras o{' '}
            <strong className="text-[#1E2538]">definitivamente</strong> en caso de robo o pérdida.
          </p>
        </div>

        <div className="px-6 pb-8">
          <button
            onClick={() => {
              hapticTap();
              setSubView('block-intro-2');
            }}
            className="w-full min-h-[48px] rounded-full bg-[#3949AB] hover:bg-[#2c3a8f] text-white font-bold text-[15.5px] transition-all active:scale-[0.98] cursor-pointer"
            type="button"
          >
            Siguiente
          </button>
        </div>
      </div>
    );
  }

  // Subvista Bloqueo Intro 2 (Captura 6)
  if (subView === 'block-intro-2') {
    return (
      <div className="flex-1 flex flex-col bg-white select-none animate-msg-in">
        <header className="px-4 h-[56px] flex items-center shrink-0">
          <button
            onClick={() => {
              hapticTap();
              setSubView('block-intro-1');
            }}
            className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-[#1E2538] hover:bg-slate-100 cursor-pointer"
            aria-label="Volver"
            type="button"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </header>

        <div className="flex-1 px-6 flex flex-col items-center justify-center text-center">
          <div className="w-28 h-28 rounded-full bg-slate-200/80 flex items-center justify-center mb-7">
            <div className="w-16 h-11 rounded-lg bg-[#9E7B2F] p-2 flex flex-col justify-between shadow-xs">
              <div className="w-3.5 h-2.5 rounded-xs bg-slate-200" />
              <div className="h-1 w-8 bg-white/70 rounded-full" />
            </div>
          </div>

          <h2 className="text-[20px] font-black text-[#1E2538] leading-snug max-w-[320px]">
            También bloquea tus tarjetas de crédito para compras en comercios, internet y avances nacionales e internacionales.
          </h2>
        </div>

        <div className="px-6 pb-8 space-y-4">
          <button
            onClick={() => {
              hapticTap();
              setSubView('block-config');
            }}
            className="w-full min-h-[48px] rounded-full bg-[#3949AB] hover:bg-[#2c3a8f] text-white font-bold text-[15.5px] transition-all active:scale-[0.98] cursor-pointer"
            type="button"
          >
            Entendido
          </button>

          <label className="flex items-center justify-center gap-2.5 text-[14px] font-bold text-[#1E2538] cursor-pointer">
            <input
              type="checkbox"
              checked={skipBlockIntro}
              onChange={(e) => setSkipBlockIntro(e.target.checked)}
              className="w-4 h-4 accent-[#3949AB] rounded"
            />
            <span>No volver a mostrar</span>
          </label>
        </div>
      </div>
    );
  }

  // Subvista Bloqueo y configuración de tarjetas (Capturas 7 y 8)
  if (subView === 'block-config') {
    const isActive = !isCardTempBlocked && !isCardPermBlocked;
    return (
      <div className="flex-1 flex flex-col overflow-hidden bg-white select-none animate-msg-in">
        <header className="bg-gradient-to-r from-[#F77F00] to-[#F05A1A] px-4 py-3.5 flex items-center gap-3 text-white shrink-0">
          <button
            onClick={() => {
              hapticTap();
              setShowPermConfirm(false);
              handleExitSubView();
            }}
            className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
            aria-label="Volver"
            type="button"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[18px] font-extrabold leading-tight">
            Bloqueo y configuración de tarjetas
          </h1>
        </header>

        <div className="flex-1 overflow-y-auto pb-8">
          {/* Tarjeta CuentaRUT visual */}
          <div className="bg-[#F4F6FA] px-5 pt-4 pb-5 flex flex-col items-center">
            <div
              className={`w-full max-w-[320px] rounded-2xl p-4 shadow-md border relative overflow-hidden transition-all ${
                isActive
                  ? 'bg-gradient-to-br from-white via-slate-50 to-slate-100 border-slate-200'
                  : 'bg-slate-200 border-slate-300 opacity-80 grayscale'
              }`}
            >
              {/* Acento tricolor derecha */}
              <div className="absolute -right-6 -top-4 w-28 h-28 rounded-full bg-gradient-to-b from-[#1D4ED8] via-white to-[#DC2626] opacity-20 pointer-events-none" />
              <div className="flex items-start justify-between relative z-10">
                <div>
                  <div className="text-[16px] font-black text-[#1E2538] italic">BancoEstado</div>
                  <div className="text-[12.5px] font-extrabold text-[#1E2538]">CuentaRUT</div>
                </div>
                <span
                  className={`text-[11px] font-black px-2 py-0.5 rounded-full ${
                    isCardPermBlocked
                      ? 'bg-rose-600 text-white'
                      : isCardTempBlocked
                      ? 'bg-amber-500 text-white'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {isCardPermBlocked
                    ? 'BLOQUEO PERMANENTE'
                    : isCardTempBlocked
                    ? 'BLOQUEO TEMPORAL'
                    : 'ACTIVA'}
                </span>
              </div>

              <div className="mt-7 font-mono text-[15px] font-extrabold text-[#1E2538] tracking-wider relative z-10">
                **** **** **** 1706
              </div>

              <div className="mt-2 flex items-end justify-between relative z-10">
                <div className="text-[11.5px] font-extrabold text-slate-700 uppercase">
                  MARÍA ELENA TORRES
                </div>
                <div className="text-right">
                  <div className="text-[18px] font-black italic text-[#1A2F87] leading-none">
                    VISA
                  </div>
                  <div className="text-[10px] font-bold text-slate-600">Débito</div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 mt-3">
              <span className="w-2 h-2 rounded-full bg-[#F77F00]" />
              <span className="w-2 h-2 rounded-full bg-slate-300" />
            </div>
          </div>

          <div className="divide-y divide-slate-200 px-5">
            {/* Estado de tu tarjeta */}
            <div className="py-4 flex items-start justify-between gap-3">
              <div>
                <div className="text-[15.5px] font-extrabold text-[#1E2538]">
                  Estado de tu tarjeta:{' '}
                  <span
                    className={
                      isCardPermBlocked
                        ? 'text-rose-700'
                        : isCardTempBlocked
                        ? 'text-amber-600'
                        : 'text-[#1E2538]'
                    }
                  >
                    {isCardPermBlocked
                      ? 'Bloqueada permanente'
                      : isCardTempBlocked
                      ? 'Bloqueada temporal'
                      : 'Activa'}
                  </span>
                </div>
                <p className="text-[13.5px] text-slate-600 mt-1 leading-snug">
                  Puedes <strong>bloquear temporalmente</strong> tu tarjeta si lo necesitas.
                </p>
              </div>
              <button
                onClick={() => {
                  if (isCardPermBlocked) {
                    onNotify('Tu tarjeta tiene bloqueo permanente. Solicita una nueva en sucursal.');
                    return;
                  }
                  const nextBlocked = !isCardTempBlocked;
                  if (nextBlocked) {
                    hapticWarning();
                    onNotify('Tarjeta CuentaRUT bloqueada temporalmente.');
                  } else {
                    hapticSuccess();
                    onNotify('Tarjeta CuentaRUT activada nuevamente.');
                  }
                  onToggleCardTempBlock?.(nextBlocked);
                }}
                disabled={isCardPermBlocked}
                className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer disabled:opacity-40 ${
                  isActive ? 'bg-[#F77F00]' : 'bg-slate-300'
                }`}
                role="switch"
                aria-checked={isActive}
                aria-label="Activar o bloquear temporalmente tarjeta"
                type="button"
              >
                <span
                  className={`block w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                    isActive ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Uso Internacional */}
            <div className="py-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="text-[15.5px] font-extrabold text-[#1E2538]">Uso Internacional</div>
                <button
                  onClick={() => {
                    hapticConfirm();
                    const next = !intlUsageEnabled;
                    setIntlUsageEnabled(next);
                    onNotify(
                      next
                        ? 'Uso internacional habilitado.'
                        : 'Uso internacional desactivado por seguridad.'
                    );
                  }}
                  disabled={isCardPermBlocked}
                  className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer disabled:opacity-40 ${
                    intlUsageEnabled ? 'bg-[#F77F00]' : 'bg-slate-300'
                  }`}
                  role="switch"
                  aria-checked={intlUsageEnabled}
                  aria-label="Activar o desactivar uso internacional"
                  type="button"
                >
                  <span
                    className={`block w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                      intlUsageEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="text-[13.5px] text-slate-600 leading-relaxed">
                Al desactivar el uso internacional <strong>no podrás realizar:</strong>
                <ul className="list-disc pl-5 mt-1 space-y-0.5">
                  <li>Compras en tiendas en el extranjero.</li>
                  <li>Compras internacionales en comercio online.</li>
                  <li>Giros fuera del país.</li>
                </ul>
              </div>

              <div className="rounded-xl bg-[#F0F7FF] border border-[#7EB6E8] p-3.5 text-[13.5px] text-slate-700 leading-snug">
                Para desbloquear tu Tarjeta de Débito te solicitaremos BE Pass o BE Face.
              </div>
            </div>

            {/* Bloqueo permanente */}
            <div className="py-4 space-y-3">
              <div>
                <div className="text-[15.5px] font-extrabold text-[#1E2538]">Bloqueo permanente</div>
                <p className="text-[13.5px] text-slate-600 mt-1 leading-snug">
                  Recomendable por robo. Deberás solicitar una nueva tarjeta.
                </p>
              </div>

              {isCardPermBlocked ? (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-[13.5px] text-rose-800 font-bold flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 shrink-0" />
                  <span>Esta tarjeta ya cuenta con bloqueo permanente.</span>
                </div>
              ) : !showPermConfirm ? (
                <button
                  onClick={() => {
                    hapticWarning();
                    setShowPermConfirm(true);
                  }}
                  className="w-full min-h-[48px] rounded-full bg-[#D94343] hover:bg-[#bf3535] text-white font-bold text-[15.5px] flex items-center justify-center gap-2 shadow-xs transition-all active:scale-[0.98] cursor-pointer"
                  type="button"
                >
                  <CreditCard className="w-5 h-5" />
                  <span>Bloqueo permanente</span>
                </button>
              ) : (
                <div className="rounded-2xl bg-rose-50 border-2 border-rose-400 p-3.5 space-y-3">
                  <div className="text-[13.5px] font-bold text-rose-900">
                    ¿Confirmas bloquear permanentemente tu Tarjeta CuentaRUT **** 1706? Esta acción no se puede revertir.
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        hapticWarning();
                        onPermanentCardBlock?.();
                        setShowPermConfirm(false);
                        onNotify('Tarjeta CuentaRUT bloqueada permanentemente por seguridad.');
                      }}
                      className="min-h-[42px] rounded-full bg-rose-600 text-white font-bold text-[14px] cursor-pointer"
                      type="button"
                    >
                      Confirmar bloqueo
                    </button>
                    <button
                      onClick={() => {
                        hapticTap();
                        setShowPermConfirm(false);
                      }}
                      className="min-h-[42px] rounded-full bg-white border border-slate-300 text-slate-700 font-bold text-[14px] cursor-pointer"
                      type="button"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Subvista Cambio de Claves (Tarjetas / App / Internet)
  if (subView === 'change-pin') {
    const canSave = pinCurrent.length >= 4 && pinNext.length >= 4 && pinNext === pinConfirm;
    return (
      <div className="flex-1 flex flex-col overflow-hidden bg-white select-none animate-msg-in">
        <header className="px-4 h-[56px] flex items-center gap-3 bg-white border-b border-slate-100 shrink-0">
          <button
            onClick={() => {
              hapticTap();
              handleExitSubView();
            }}
            className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-[#29398E] hover:bg-slate-100 cursor-pointer"
            aria-label="Volver"
            type="button"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[18px] font-extrabold text-[#1E2538]">{pinContextTitle}</h1>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col space-y-4">
          <p className="text-[14px] text-slate-600 leading-relaxed">
            Por tu seguridad, elige una clave que no sea tu fecha de nacimiento ni números repetidos (como 1111).
          </p>

          <div>
            <label className="block text-[14px] font-extrabold text-[#1E2538] mb-1.5">
              Clave actual
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pinCurrent}
              onChange={(e) => setPinCurrent(e.target.value.replace(/\D/g, ''))}
              placeholder="Ingresa tu clave actual"
              className="w-full px-3.5 py-3 rounded-lg border border-slate-400 text-[15px] outline-none focus:border-[#29398E]"
            />
          </div>

          <div>
            <label className="block text-[14px] font-extrabold text-[#1E2538] mb-1.5">
              Nueva clave (4 a 6 dígitos)
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pinNext}
              onChange={(e) => setPinNext(e.target.value.replace(/\D/g, ''))}
              placeholder="Ingresa tu nueva clave"
              className="w-full px-3.5 py-3 rounded-lg border border-slate-400 text-[15px] outline-none focus:border-[#29398E]"
            />
          </div>

          <div>
            <label className="block text-[14px] font-extrabold text-[#1E2538] mb-1.5">
              Repite tu nueva clave
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pinConfirm}
              onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, ''))}
              placeholder="Confirma tu nueva clave"
              className="w-full px-3.5 py-3 rounded-lg border border-slate-400 text-[15px] outline-none focus:border-[#29398E]"
            />
            {pinConfirm.length > 0 && pinNext !== pinConfirm && (
              <p className="text-[12.5px] font-bold text-rose-600 mt-1">
                Las claves nuevas no coinciden.
              </p>
            )}
          </div>

          <div className="mt-auto pt-4">
            <button
              onClick={() => {
                if (!canSave) return;
                hapticSuccess();
                onNotify(`${pinContextTitle}: clave actualizada correctamente.`);
                setSubView('menu');
              }}
              disabled={!canSave}
              className="w-full min-h-[48px] rounded-full bg-[#29398E] disabled:bg-slate-200 disabled:text-slate-500 text-white font-bold text-[15.5px] cursor-pointer disabled:cursor-not-allowed"
              type="button"
            >
              Guardar nueva clave
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Subvista Configuración BE Pass
  if (subView === 'bepass-config') {
    return (
      <div className="flex-1 flex flex-col overflow-hidden bg-white select-none animate-msg-in">
        <header className="px-4 h-[56px] flex items-center gap-3 bg-white border-b border-slate-100 shrink-0">
          <button
            onClick={() => {
              hapticTap();
              handleExitSubView();
            }}
            className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-[#29398E] hover:bg-slate-100 cursor-pointer"
            aria-label="Volver"
            type="button"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[18px] font-extrabold text-[#1E2538]">Configuración de BE Pass</h1>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-3">
            <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
            <div>
              <div className="text-[15px] font-extrabold text-emerald-900">BE Pass activa</div>
              <div className="text-[13px] text-emerald-800">
                Tu clave de 6 dígitos está habilitada para autorizar transferencias y pagos.
              </div>
            </div>
          </div>

          <button
            onClick={() => handleOpenPinFlow('Cambiar clave BE Pass')}
            className="w-full min-h-[48px] rounded-full bg-[#29398E] hover:bg-[#1f2c73] text-white font-bold text-[15px] cursor-pointer"
            type="button"
          >
            Cambiar mi clave BE Pass (6 dígitos)
          </button>

          <button
            onClick={() => {
              hapticSuccess();
              onNotify('Clave BE Pass sincronizada y desbloqueada en este dispositivo.');
            }}
            className="w-full min-h-[48px] rounded-full bg-white border-2 border-[#29398E] text-[#29398E] font-bold text-[15px] cursor-pointer"
            type="button"
          >
            Desbloquear o sincronizar BE Pass
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#F4F5F8] select-none">
      {/* Cabecera blanca oficial de Seguridad */}
      <header className="bg-white px-4 h-[56px] flex items-center gap-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)] shrink-0 z-10">
        <button
          onClick={() => {
            hapticTap();
            onBack();
          }}
          className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-[#29398E] hover:bg-slate-100 active:scale-95 transition-all cursor-pointer"
          aria-label="Volver al inicio"
          type="button"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2]" />
        </button>
        <h1 className="text-[19px] font-bold text-[#1E2538] tracking-tight">Seguridad</h1>
      </header>

      {/* Contenido desplazable */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        {/* Sección Emergencias (Fondo gris claro oficial) */}
        <section className="px-4 pt-5 pb-6 bg-[#F4F5F8]">
          <h2 className="text-[17px] font-normal text-[#1E2538] mb-4">Emergencias:</h2>

          <div className="grid grid-cols-2 gap-3.5">
            {/* 1. Bloqueo de tarjetas */}
            <button
              onClick={handleOpenCardBlock}
              className="bg-white rounded-xl p-4 min-h-[118px] shadow-[0_2px_8px_rgba(25,35,70,0.06)] border border-slate-100 flex flex-col items-center justify-center text-center gap-3 hover:shadow-md active:scale-[0.98] transition-all cursor-pointer"
              type="button"
            >
              {/* Ícono Tarjeta Naranja + Candado Azul */}
              <svg className="w-11 h-9 shrink-0" viewBox="0 0 44 36" fill="none" aria-hidden="true">
                <rect x="4" y="5" width="28" height="19" rx="3" fill="#F77F00" />
                <rect x="4" y="9" width="28" height="3.5" fill="#7C3AED" fillOpacity="0.25" />
                <rect x="4" y="9" width="28" height="3.5" fill="#1E2538" fillOpacity="0.7" />
                <rect x="8" y="16" width="8" height="2.5" rx="1" fill="#FFF1E2" />
                <circle cx="30" cy="23" r="8" fill="#1D63B8" />
                <rect x="27" y="22.5" width="6" height="4.8" rx="1" fill="white" />
                <path
                  d="M28.2 22.5V20.8C28.2 19.8 29 19 30 19C31 19 31.8 19.8 31.8 20.8V22.5"
                  stroke="white"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <circle cx="30" cy="24.8" r="0.7" fill="#1D63B8" />
              </svg>
              <span className="text-[14.5px] font-bold text-[#1E2538] leading-snug">
                Bloqueo de tarjetas
              </span>
            </button>

            {/* 2. Cambio de claves tarjetas */}
            <button
              onClick={() => handleOpenPinFlow('Cambio de claves tarjetas')}
              className="bg-white rounded-xl p-4 min-h-[118px] shadow-[0_2px_8px_rgba(25,35,70,0.06)] border border-slate-100 flex flex-col items-center justify-center text-center gap-2.5 hover:shadow-md active:scale-[0.98] transition-all cursor-pointer"
              type="button"
            >
              {/* Ícono Tarjeta Gris + Recuadro PIN y Candado */}
              <svg className="w-11 h-9 shrink-0" viewBox="0 0 44 36" fill="none" aria-hidden="true">
                <rect x="5" y="4" width="27" height="18" rx="2.5" fill="#E2E8F0" />
                <rect x="8" y="8" width="5" height="3.5" rx="0.8" fill="#64748B" />
                <rect x="8" y="14" width="9" height="1.8" rx="0.9" fill="#94A3B8" />
                {/* Candado rojo/azul superior derecho */}
                <path
                  d="M27.5 11V9.2C27.5 7.9 28.5 7 29.8 7C31.1 7 32 7.9 32 9.2V11"
                  stroke="#1D4ED8"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <rect x="26" y="11" width="7.5" height="5.5" rx="1.2" fill="#EF4444" />
                <circle cx="29.75" cy="13.7" r="1" fill="white" />
                {/* Casillero de asteriscos PIN */}
                <rect
                  x="22"
                  y="17"
                  width="16"
                  height="9"
                  rx="1.8"
                  fill="white"
                  stroke="#3B82F6"
                  strokeWidth="1.3"
                />
                <text
                  x="24.5"
                  y="23.5"
                  fill="#1D4ED8"
                  fontSize="7.5"
                  fontWeight="900"
                  fontFamily="monospace"
                >
                  ***
                </text>
              </svg>
              <span className="text-[14.5px] font-bold text-[#1E2538] leading-snug">
                Cambio de claves tarjetas
              </span>
            </button>

            {/* 3. Cambio de clave App */}
            <button
              onClick={() => handleOpenPinFlow('Cambio de clave App')}
              className="bg-white rounded-xl p-4 min-h-[118px] shadow-[0_2px_8px_rgba(25,35,70,0.06)] border border-slate-100 flex flex-col items-center justify-center text-center gap-2.5 hover:shadow-md active:scale-[0.98] transition-all cursor-pointer"
              type="button"
            >
              {/* Ícono Teléfono con Clave ***_ */}
              <svg className="w-11 h-9 shrink-0" viewBox="0 0 44 36" fill="none" aria-hidden="true">
                <rect x="14" y="2" width="16" height="31" rx="2.5" fill="#334155" />
                <rect x="15.5" y="5.5" width="13" height="23.5" rx="1" fill="white" />
                <rect x="19.5" y="3.5" width="5" height="1" rx="0.5" fill="#94A3B8" />
                <rect
                  x="16.8"
                  y="14"
                  width="10.4"
                  height="6"
                  rx="1"
                  fill="#F8FAFC"
                  stroke="#93C5FD"
                  strokeWidth="0.9"
                />
                <text
                  x="17.8"
                  y="18.6"
                  fill="#1D4ED8"
                  fontSize="5.8"
                  fontWeight="900"
                  fontFamily="monospace"
                >
                  ***
                </text>
                <line x1="24.6" y1="18.2" x2="26.2" y2="18.2" stroke="#1D4ED8" strokeWidth="1" />
              </svg>
              <span className="text-[14.5px] font-bold text-[#1E2538] leading-snug">
                Cambio de clave App
              </span>
            </button>

            {/* 4. Cambio de clave Internet */}
            <button
              onClick={() => handleOpenPinFlow('Cambio de clave Internet')}
              className="bg-white rounded-xl p-4 min-h-[118px] shadow-[0_2px_8px_rgba(25,35,70,0.06)] border border-slate-100 flex flex-col items-center justify-center text-center gap-2.5 hover:shadow-md active:scale-[0.98] transition-all cursor-pointer"
              type="button"
            >
              {/* Ícono Laptop con Clave ***_ */}
              <svg className="w-11 h-9 shrink-0" viewBox="0 0 44 36" fill="none" aria-hidden="true">
                <rect
                  x="9"
                  y="7"
                  width="26"
                  height="17"
                  rx="2"
                  fill="#94A3B8"
                />
                <rect x="11" y="9" width="22" height="13" rx="1" fill="white" />
                <path d="M5 24H39L36.5 27.5H7.5L5 24Z" fill="#CBD5E1" />
                <rect x="18" y="24" width="8" height="1.2" rx="0.6" fill="#64748B" />
                <text
                  x="14"
                  y="18"
                  fill="#1D4ED8"
                  fontSize="8.5"
                  fontWeight="900"
                  fontFamily="monospace"
                >
                  ***
                </text>
                <line x1="26.5" y1="17.5" x2="30" y2="17.5" stroke="#1D4ED8" strokeWidth="1.4" />
              </svg>
              <span className="text-[14.5px] font-bold text-[#1E2538] leading-snug">
                Cambio de clave Internet
              </span>
            </button>
          </div>
        </section>

        {/* Sección Más opciones (Fondo blanco oficial) */}
        <section className="bg-white px-4 pt-5 pb-8">
          <h2 className="text-[17px] font-bold text-[#1E2538] mb-2">Más opciones:</h2>

          <div className="divide-y divide-slate-200/80">
            {/* Opción 1: Configuración de BE Pass */}
            <button
              onClick={() => {
                hapticTap();
                setSubView('bepass-config');
              }}
              className="w-full py-4 flex items-center justify-between gap-3.5 text-left hover:bg-slate-50/80 active:bg-slate-100/70 transition-colors cursor-pointer"
              type="button"
            >
              {/* Ícono verde agua BE Pass con candado blanco */}
              <div className="w-8 h-8 rounded-lg bg-[#13C296] flex items-center justify-center shrink-0 shadow-2xs">
                <svg className="w-4.5 h-4.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  <circle cx="12" cy="16" r="1" fill="currentColor" />
                </svg>
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-[15.5px] font-bold text-[#1E2538] leading-snug">
                  Configuración de BE Pass
                </div>
                <div className="text-[13.5px] text-[#535F7A] font-normal leading-snug mt-0.5">
                  Crea, cambia o desbloquea tu clave BE Pass
                </div>
              </div>

              <ChevronRight className="w-5 h-5 text-[#29398E] shrink-0 stroke-[2.2]" />
            </button>

            {/* Opción 2: Configuración BE Face */}
            <button
              onClick={() => {
                hapticTap();
                onNotify('Configuración BE Face: Reconocimiento facial habilitado para tus transferencias.');
              }}
              className="w-full py-4 flex items-center justify-between gap-3.5 text-left hover:bg-slate-50/80 active:bg-slate-100/70 transition-colors cursor-pointer"
              type="button"
            >
              {/* Ícono naranja de escaneo facial BE Face */}
              <div className="w-8 h-8 flex items-center justify-center shrink-0 text-[#F77F00]">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 8V6a2 2 0 0 1 2-2h2" />
                  <path d="M4 16v2a2 2 0 0 0 2 2h2" />
                  <path d="M16 4h2a2 2 0 0 1 2 2v2" />
                  <path d="M16 20h2a2 2 0 0 0 2-2v-2" />
                  <path d="M9 10h.01" strokeWidth="2.4" />
                  <path d="M15 10h.01" strokeWidth="2.4" />
                  <path d="M12 10v3" />
                  <path d="M9.5 15.5c1.5 1.3 3.5 1.3 5 0" />
                </svg>
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-[15.5px] font-bold text-[#1E2538] leading-snug">
                  Configuración BE Face
                </div>
                <div className="text-[13.5px] text-[#535F7A] font-normal leading-snug mt-0.5">
                  Registra tu rostro para autorizar tus operaciones
                </div>
              </div>

              <ChevronRight className="w-5 h-5 text-[#29398E] shrink-0 stroke-[2.2]" />
            </button>

            {/* Opción 3: Reposición y activación de tarjeta */}
            <button
              onClick={() => {
                hapticTap();
                onNotify('Reposición y activación de tarjeta física o digital BancoEstado.');
              }}
              className="w-full py-4 flex items-center justify-between gap-3.5 text-left hover:bg-slate-50/80 active:bg-slate-100/70 transition-colors cursor-pointer"
              type="button"
            >
              {/* Ícono naranja de tarjetas superpuestas */}
              <div className="w-8 h-8 flex items-center justify-center shrink-0 text-[#F77F00]">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="8" width="16" height="11" rx="2" />
                  <line x1="3" y1="12" x2="19" y2="12" />
                  <path d="M6 8V6a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2" />
                </svg>
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-[15.5px] font-bold text-[#1E2538] leading-snug">
                  Reposición y activación de tarjeta
                </div>
                <div className="text-[13.5px] text-[#535F7A] font-normal leading-snug mt-0.5">
                  Solicita la reposición física o digital de tu tarjeta
                </div>
              </div>

              <ChevronRight className="w-5 h-5 text-[#29398E] shrink-0 stroke-[2.2]" />
            </button>

            {/* Opción 4: Interruptor de Contraste Alto para accesibilidad visual */}
            <button
              onClick={() => {
                hapticConfirm();
                onToggleHighContrast();
              }}
              role="switch"
              aria-checked={highContrast}
              aria-label="Contraste Alto para visión reducida"
              className="hc-switch-row w-full py-4 flex items-center justify-between gap-3.5 text-left hover:bg-slate-50/80 active:bg-slate-100/70 transition-colors cursor-pointer"
              type="button"
            >
              <div
                className={`hc-switch-icon w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                  highContrast
                    ? 'bg-[#FFD166] text-[#070B14]'
                    : 'bg-[#1E2538] text-white'
                }`}
              >
                <Contrast className="w-4.5 h-4.5 stroke-[2.3]" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[15.5px] font-bold text-[#1E2538] leading-snug">
                    Contraste Alto
                  </span>
                  <span
                    className={`hc-status-pill text-[11px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                      highContrast
                        ? 'bg-[#FFD166] text-[#070B14]'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {highContrast ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
                <div className="text-[13.5px] text-[#535F7A] font-normal leading-snug mt-0.5">
                  Colores más oscuros y texto de mayor legibilidad en toda la app
                </div>
              </div>

              {/* Interruptor táctil */}
              <span
                aria-hidden="true"
                className={`hc-toggle-track relative inline-flex h-[30px] w-[54px] shrink-0 items-center rounded-full border-2 transition-colors duration-200 ${
                  highContrast
                    ? 'bg-[#FFD166] border-[#FFF3B0]'
                    : 'bg-slate-300 border-slate-400/70'
                }`}
              >
                <span
                  className={`hc-toggle-thumb inline-block h-[22px] w-[22px] rounded-full shadow-sm transition-transform duration-200 ${
                    highContrast
                      ? 'translate-x-[26px] bg-[#070B14]'
                      : 'translate-x-[2px] bg-white'
                  }`}
                />
              </span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
