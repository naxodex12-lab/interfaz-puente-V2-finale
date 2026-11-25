import React, { useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Coins,
  CreditCard,
  KeyRound,
  Smartphone,
  Globe,
  Truck,
  ScanFace,
  Lock,
  X,
  Copy,
  CheckCircle2,
} from 'lucide-react';
import { BePassWidget } from './widgets/BePassWidget';
import { hapticTap, hapticSelection, hapticSuccess } from '../utils/haptics';

interface CardDetailViewProps {
  onBack: () => void;
  onOpenMovements: () => void;
  onOpenCardBlock: () => void;
  onOpenChangePin: () => void;
  isCardTempBlocked: boolean;
  isCardPermBlocked: boolean;
  onNotify: (msg: string) => void;
}

type CardSubModal = 'none' | 'auth-sheet' | 'auth-verify' | 'subscriptions' | 'international' | 'replacement';

export const CardDetailView: React.FC<CardDetailViewProps> = ({
  onBack,
  onOpenMovements,
  onOpenCardBlock,
  onOpenChangePin,
  isCardTempBlocked,
  isCardPermBlocked,
  onNotify,
}) => {
  const [dataRevealed, setDataRevealed] = useState(false);
  const [modal, setModal] = useState<CardSubModal>('none');
  const [authMethod, setAuthMethod] = useState<'face' | 'pass'>('pass');
  const [intlEnabled, setIntlEnabled] = useState(true);
  const [subs, setSubs] = useState([
    { id: 's1', name: 'Netflix Estándar', amount: '$6.540 / mes', active: true },
    { id: 's2', name: 'Spotify Individual', amount: '$4.550 / mes', active: true },
    { id: 's3', name: 'Entel Pago Automático', amount: '$12.990 / mes', active: false },
  ]);

  const handleToggleReveal = () => {
    hapticTap();
    if (dataRevealed) {
      setDataRevealed(false);
      onNotify('Datos de tu Tarjeta CuentaRUT ocultados.');
      return;
    }
    setModal('auth-sheet');
  };

  // Subvista de verificación BE Face / BE Pass
  if (modal === 'auth-verify') {
    return (
      <div className="flex-1 flex flex-col overflow-hidden bg-[#F4F6FA] select-none animate-msg-in">
        <header className="px-4 h-[56px] flex items-center gap-3 bg-white border-b border-slate-100 shrink-0">
          <button
            onClick={() => {
              hapticTap();
              setModal('none');
            }}
            className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-[#29398E] hover:bg-slate-100 cursor-pointer"
            aria-label="Volver"
            type="button"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[18px] font-extrabold text-[#1E2538]">
            {authMethod === 'face' ? 'Autorizar con Biometría' : 'Autorizar con BE Pass'}
          </h1>
        </header>

        <div className="flex-1 overflow-y-auto p-4">
          <BePassWidget
            onSuccess={() => {
              hapticSuccess();
              setDataRevealed(true);
              setModal('none');
              onNotify('Identidad verificada. Datos de tarjeta visibles.');
            }}
            onCancel={() => setModal('none')}
            externalBiometricAction={
              authMethod === 'face' ? { type: 'face', nonce: Date.now() } : null
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-white select-none relative animate-msg-in">
      {/* Cabecera */}
      <header className="px-4 h-[56px] flex items-center gap-3 bg-white border-b border-slate-100 shrink-0">
        <button
          onClick={() => {
            hapticTap();
            onBack();
          }}
          className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-[#29398E] hover:bg-slate-100 active:scale-95 cursor-pointer"
          aria-label="Volver al inicio"
          type="button"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[18px] font-extrabold text-[#1E2538]">Tarjeta CuentaRUT</h1>
      </header>

      <div className="flex-1 overflow-y-auto pb-8">
        {/* Bloque superior gris claro con la tarjeta y botón Mostrar datos */}
        <div className="bg-[#F4F6FA] px-4 pt-4 pb-6 flex flex-col items-center">
          <div className="w-full max-w-[350px] bg-white rounded-2xl p-4 pl-5 shadow-[0_4px_16px_rgba(25,35,70,0.08)] border border-slate-200/80 relative overflow-hidden">
            {/* Banda lateral azul y roja (idéntica a captura) */}
            <div className="absolute left-0 top-0 bottom-0 w-2 bg-gradient-to-b from-[#1D4ED8] via-[#1D4ED8] to-[#DC2626]" />

            <div className="flex items-start justify-between">
              <div>
                <div className="text-[16px] font-extrabold text-[#1E2538]">Tarjeta CuentaRUT</div>
                <div className="flex items-center gap-3 mt-1.5 text-[14.5px]">
                  <span className="font-mono font-bold text-[#1E2538] tracking-wide">
                    {dataRevealed ? '4281 5509 3014 1706' : 'N° **** 1706'}
                  </span>
                  {!dataRevealed && <span className="text-slate-500 font-semibold">Titular</span>}
                </div>
              </div>
              <span className="text-[20px] font-black italic text-[#1A2F87] leading-none">
                VISA
              </span>
            </div>

            <div className="flex items-center gap-8 mt-4">
              <div>
                <div className="text-[12.5px] text-slate-600 font-semibold">Válida hasta</div>
                <div className="text-[14.5px] font-mono font-extrabold text-[#1E2538] mt-0.5">
                  {dataRevealed ? '08/29' : '*****'}
                </div>
              </div>
              <div>
                <div className="text-[12.5px] text-slate-600 font-semibold">CVV</div>
                <div className="text-[14.5px] font-mono font-extrabold text-[#1E2538] mt-0.5">
                  {dataRevealed ? '482' : '***'}
                </div>
              </div>
              {dataRevealed && (
                <button
                  onClick={() => {
                    hapticTap();
                    navigator.clipboard?.writeText('4281550930141706');
                    onNotify('Número de tarjeta copiado.');
                  }}
                  className="ml-auto p-2 rounded-full bg-indigo-50 text-[#29398E] hover:bg-indigo-100 cursor-pointer"
                  aria-label="Copiar número de tarjeta"
                  type="button"
                >
                  <Copy className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <div className="text-[13.5px] font-extrabold text-[#1E2538] uppercase tracking-wide">
                MARÍA ELENA TORRES SOTO
              </div>
              {(isCardTempBlocked || isCardPermBlocked) && (
                <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                  {isCardPermBlocked ? 'BLOQUEADA' : 'BLOQUEO TEMP.'}
                </span>
              )}
            </div>
          </div>

          {/* Botón pill azul Mostrar / Ocultar datos */}
          <button
            onClick={handleToggleReveal}
            className="mt-4 min-h-[44px] px-7 rounded-full bg-[#3949AB] hover:bg-[#2c3a8f] text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98] cursor-pointer"
            type="button"
          >
            {dataRevealed ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
            <span>{dataRevealed ? 'Ocultar datos' : 'Mostrar datos'}</span>
          </button>
        </div>

        {/* Sección "¿Qué necesitas hacer con tu tarjeta?" (Grilla 2x3 igual a captura) */}
        <div className="px-4 pt-5">
          <h2 className="text-[16px] font-extrabold text-[#1E2538] mb-3.5">
            ¿Qué necesitas hacer con tu tarjeta?
          </h2>

          <div className="grid grid-cols-2 gap-3">
            {/* 1. Saldos y movimientos */}
            <button
              onClick={() => {
                hapticTap();
                onOpenMovements();
              }}
              className="bg-white rounded-xl p-4 min-h-[108px] border border-slate-200 shadow-2xs flex flex-col items-center justify-center text-center gap-2.5 hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer"
              type="button"
            >
              <span className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
                <Coins className="w-6 h-6" />
              </span>
              <span className="text-[13.5px] font-bold text-[#29398E] leading-snug">
                Saldos y movimientos
              </span>
            </button>

            {/* 2. Bloquear la tarjeta */}
            <button
              onClick={() => {
                hapticTap();
                onOpenCardBlock();
              }}
              className="bg-white rounded-xl p-4 min-h-[108px] border border-slate-200 shadow-2xs flex flex-col items-center justify-center text-center gap-2.5 hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer"
              type="button"
            >
              <span className="w-10 h-10 rounded-full bg-slate-100 text-[#29398E] flex items-center justify-center">
                <CreditCard className="w-6 h-6" />
              </span>
              <span className="text-[13.5px] font-bold text-[#29398E] leading-snug">
                Bloquear la tarjeta
              </span>
            </button>

            {/* 3. Cambiar la clave */}
            <button
              onClick={() => {
                hapticTap();
                onOpenChangePin();
              }}
              className="bg-white rounded-xl p-4 min-h-[108px] border border-slate-200 shadow-2xs flex flex-col items-center justify-center text-center gap-2.5 hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer"
              type="button"
            >
              <span className="w-10 h-10 rounded-full bg-orange-50 text-[#F77F00] flex items-center justify-center">
                <KeyRound className="w-6 h-6" />
              </span>
              <span className="text-[13.5px] font-bold text-[#29398E] leading-snug">
                Cambiar la clave
              </span>
            </button>

            {/* 4. Mis suscripciones */}
            <button
              onClick={() => {
                hapticTap();
                setModal('subscriptions');
              }}
              className="bg-white rounded-xl p-4 min-h-[108px] border border-slate-200 shadow-2xs flex flex-col items-center justify-center text-center gap-2.5 hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer"
              type="button"
            >
              <span className="w-10 h-10 rounded-full bg-indigo-50 text-[#29398E] flex items-center justify-center">
                <Smartphone className="w-6 h-6" />
              </span>
              <span className="text-[13.5px] font-bold text-[#29398E] leading-snug">
                Mis suscripciones
              </span>
            </button>

            {/* 5. Habilita el uso internacional */}
            <button
              onClick={() => {
                hapticTap();
                setModal('international');
              }}
              className="bg-white rounded-xl p-4 min-h-[108px] border border-slate-200 shadow-2xs flex flex-col items-center justify-center text-center gap-2.5 hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer"
              type="button"
            >
              <span className="w-10 h-10 rounded-full bg-sky-50 text-sky-700 flex items-center justify-center">
                <Globe className="w-6 h-6" />
              </span>
              <span className="text-[13.5px] font-bold text-[#29398E] leading-snug">
                Habilita el uso internacional
              </span>
            </button>

            {/* 6. Reposición y activación */}
            <button
              onClick={() => {
                hapticTap();
                setModal('replacement');
              }}
              className="bg-white rounded-xl p-4 min-h-[108px] border border-slate-200 shadow-2xs flex flex-col items-center justify-center text-center gap-2.5 hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer"
              type="button"
            >
              <span className="w-10 h-10 rounded-full bg-orange-50 text-[#F77F00] flex items-center justify-center">
                <Truck className="w-6 h-6" />
              </span>
              <span className="text-[13.5px] font-bold text-[#29398E] leading-snug">
                Reposición y activación
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Sheet de Autorización para Mostrar Datos */}
      {modal === 'auth-sheet' && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <div
            onClick={() => setModal('none')}
            className="absolute inset-0 bg-black/45"
            aria-hidden="true"
          />
          <div className="relative z-10 bg-white rounded-t-[28px] px-5 pt-5 pb-7 shadow-2xl space-y-3 animate-msg-in">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-[18px] font-extrabold text-[#1E2538]">Autorización requerida</h3>
              <button
                onClick={() => setModal('none')}
                className="w-9 h-9 rounded-full bg-[#DCE2F5] text-[#29398E] flex items-center justify-center cursor-pointer"
                aria-label="Cerrar"
                type="button"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[14px] text-slate-600 pb-1">
              Para ver el número completo y código CVV de tu Tarjeta CuentaRUT, verifica tu identidad:
            </p>

            <button
              onClick={() => {
                hapticTap();
                setAuthMethod('face');
                setModal('auth-verify');
              }}
              className="w-full min-h-[48px] rounded-full bg-[#29398E] hover:bg-[#1f2c73] text-white font-bold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
              type="button"
            >
              <ScanFace className="w-5 h-5" />
              <span>Autorizar con Biometría / BE Face</span>
            </button>

            <button
              onClick={() => {
                hapticTap();
                setAuthMethod('pass');
                setModal('auth-verify');
              }}
              className="w-full min-h-[48px] rounded-full bg-white border-2 border-[#1E2538] text-[#1E2538] hover:bg-slate-50 font-bold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
              type="button"
            >
              <Lock className="w-4 h-4 text-[#29398E]" />
              <span>Autorizar con BE Pass</span>
            </button>

            <button
              onClick={() => {
                hapticTap();
                setModal('none');
              }}
              className="w-full py-2 text-center text-[#29398E] font-bold text-[15px] hover:underline cursor-pointer"
              type="button"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Modal Mis suscripciones */}
      {modal === 'subscriptions' && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <div onClick={() => setModal('none')} className="absolute inset-0 bg-black/45" />
          <div className="relative z-10 bg-white rounded-t-[28px] px-5 pt-5 pb-7 shadow-2xl space-y-3 animate-msg-in">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-extrabold text-[#1E2538]">Mis suscripciones</h3>
              <button
                onClick={() => setModal('none')}
                className="w-9 h-9 rounded-full bg-[#DCE2F5] text-[#29398E] flex items-center justify-center cursor-pointer"
                type="button"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {subs.map((s) => (
                <div key={s.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[14.5px] font-extrabold text-[#1E2538]">{s.name}</div>
                    <div className="text-[13px] text-slate-600">{s.amount}</div>
                  </div>
                  <button
                    onClick={() => {
                      hapticSelection();
                      setSubs((prev) =>
                        prev.map((item) =>
                          item.id === s.id ? { ...item, active: !item.active } : item
                        )
                      );
                      onNotify(
                        s.active
                          ? `Suscripción ${s.name} pausada.`
                          : `Suscripción ${s.name} reactivada.`
                      );
                    }}
                    className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer ${
                      s.active ? 'bg-[#F77F00]' : 'bg-slate-300'
                    }`}
                    type="button"
                  >
                    <span
                      className={`block w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                        s.active ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal Uso Internacional */}
      {modal === 'international' && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <div onClick={() => setModal('none')} className="absolute inset-0 bg-black/45" />
          <div className="relative z-10 bg-white rounded-t-[28px] px-5 pt-5 pb-7 shadow-2xl space-y-4 animate-msg-in">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-extrabold text-[#1E2538]">Uso internacional</h3>
              <button
                onClick={() => setModal('none')}
                className="w-9 h-9 rounded-full bg-[#DCE2F5] text-[#29398E] flex items-center justify-center cursor-pointer"
                type="button"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center justify-between bg-[#F4F6FA] p-4 rounded-2xl">
              <div>
                <div className="text-[15px] font-extrabold text-[#1E2538]">
                  Compras y giros en el extranjero
                </div>
                <div className="text-[13px] text-slate-600">
                  Estado actual: <strong>{intlEnabled ? 'Habilitado' : 'Desactivado'}</strong>
                </div>
              </div>
              <button
                onClick={() => {
                  hapticSelection();
                  const next = !intlEnabled;
                  setIntlEnabled(next);
                  onNotify(
                    next ? 'Uso internacional habilitado.' : 'Uso internacional desactivado.'
                  );
                }}
                className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer ${
                  intlEnabled ? 'bg-[#F77F00]' : 'bg-slate-300'
                }`}
                type="button"
              >
                <span
                  className={`block w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                    intlEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Reposición y activación */}
      {modal === 'replacement' && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <div onClick={() => setModal('none')} className="absolute inset-0 bg-black/45" />
          <div className="relative z-10 bg-white rounded-t-[28px] px-5 pt-5 pb-7 shadow-2xl space-y-3 animate-msg-in">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-extrabold text-[#1E2538]">Reposición y activación</h3>
              <button
                onClick={() => setModal('none')}
                className="w-9 h-9 rounded-full bg-[#DCE2F5] text-[#29398E] flex items-center justify-center cursor-pointer"
                type="button"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[14px] text-slate-600">
              Solicita una nueva Tarjeta CuentaRUT con despacho a domicilio o activa una tarjeta que ya recibiste.
            </p>
            <button
              onClick={() => {
                hapticSuccess();
                setModal('none');
                onNotify('Solicitud de reposición con despacho a domicilio registrada.');
              }}
              className="w-full min-h-[46px] rounded-full bg-[#29398E] text-white font-bold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
              type="button"
            >
              <Truck className="w-4.5 h-4.5" />
              <span>Solicitar reposición a domicilio</span>
            </button>
            <button
              onClick={() => {
                hapticSuccess();
                setModal('none');
                onNotify('Tu nueva Tarjeta CuentaRUT está lista para activación.');
              }}
              className="w-full min-h-[46px] rounded-full bg-white border-2 border-[#29398E] text-[#29398E] font-bold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
              type="button"
            >
              <CheckCircle2 className="w-4.5 h-4.5" />
              <span>Activar tarjeta recibida</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
