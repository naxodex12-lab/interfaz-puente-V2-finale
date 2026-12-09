import React, { useState, useRef } from 'react';
import {
  Lock,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  QrCode,
  CreditCard,
  MapPin,
  X,
  CheckCircle2,
  Wifi,
  Bus,
} from 'lucide-react';
import { BancoEstadoLogo } from './BancoEstadoLogo';
import { BePassWidget } from './widgets/BePassWidget';
import { LoadingHalo } from './LoadingHalo';
import { hapticTap, hapticKeypadPress, hapticSuccess } from '../utils/haptics';

interface LoginScreenProps {
  onLoginSuccess: () => void;
  onNotify: (msg: string) => void;
}

type LoginModal =
  | 'none'
  | 'login-pin'
  | 'forgot-pin'
  | 'bepass'
  | 'pasaje-qr'
  | 'pagar-qr'
  | 'bepay'
  | 'bus-tren';

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess, onNotify }) => {
  const [modal, setModal] = useState<LoginModal>('none');
  const [pin, setPin] = useState('');
  const [isTransitionLoading, setIsTransitionLoading] = useState(false);
  const [quickExpanded, setQuickExpanded] = useState(false);
  const [forgotRut, setForgotRut] = useState('');
  const pinInputRef = useRef<HTMLInputElement>(null);

  const handleOpenPinScreen = () => {
    hapticTap();
    setPin('');
    setIsTransitionLoading(true);
    window.setTimeout(() => {
      setIsTransitionLoading(false);
      setModal('login-pin');
      window.setTimeout(() => {
        pinInputRef.current?.focus();
      }, 60);
    }, 550);
  };

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (digits.length > pin.length) {
      hapticKeypadPress();
    }
    setPin(digits);
    if (digits.length === 4) {
      pinInputRef.current?.blur();
      setIsTransitionLoading(true);
      window.setTimeout(() => {
        hapticSuccess();
        setIsTransitionLoading(false);
        setPin('');
        setModal('none');
        onLoginSuccess();
      }, 750);
    }
  };

  // Pantalla completa "Ingresa tu clave" (idéntica a captura oficial BancoEstado)
  if (modal === 'login-pin') {
    return (
      <div className="flex-1 flex flex-col overflow-hidden bg-white relative select-none">
        {/* Franja superior naranja + banner promocional */}
        <div className="bg-[#F77F00] pt-1.5 pb-4 shrink-0">
          <div className="bg-white h-[56px] flex items-center justify-between pr-3 overflow-hidden shadow-2xs">
            {/* Decoración regalo rojo con puntos blancos */}
            <div className="w-[82px] h-full bg-[#C81E2B] relative shrink-0 overflow-hidden">
              <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1.5 bg-[#475569]/80" />
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1.5 bg-[#475569]/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-white absolute top-1.5 left-2" />
              <span className="w-2.5 h-2.5 rounded-full bg-white absolute bottom-2 left-3" />
              <span className="w-2.5 h-2.5 rounded-full bg-white absolute top-2 right-2.5" />
              <span className="w-2.5 h-2.5 rounded-full bg-white absolute bottom-1.5 right-2" />
              <span className="w-4 h-4 rounded-full border-2 border-[#475569] bg-white/80 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>

            <div className="flex-1 px-2.5 text-center leading-tight">
              <div className="text-[12.5px] font-extrabold text-[#1E2538]">
                Este fin de año disfruta los beneficios
              </div>
            </div>

            <button
              onClick={() => {
                hapticTap();
                onNotify('Revisa tus descuentos y beneficios de fin de año al ingresar.');
              }}
              className="px-3 py-1.5 rounded-full bg-[#2E4CE6] hover:bg-[#233cc4] text-white text-[11px] font-extrabold shrink-0 cursor-pointer"
              type="button"
            >
              Ver Beneficios
            </button>
          </div>
        </div>

        {/* Contenido blanco principal */}
        <div className="flex-1 flex flex-col items-center px-6 pt-4 relative">
          {/* Botón X superior derecho */}
          <button
            onClick={() => {
              hapticTap();
              setPin('');
              setModal('none');
            }}
            className="self-end w-9 h-9 rounded-full flex items-center justify-center text-slate-600 hover:bg-slate-100 active:scale-95 transition-all cursor-pointer"
            aria-label="Cerrar ingreso de clave"
            type="button"
          >
            <X className="w-6 h-6 stroke-[2.2]" />
          </button>

          {/* Candado azul índigo centrado */}
          <div className="mt-6 mb-5 text-[#3949AB]">
            <Lock className="w-12 h-12 stroke-[2.1]" />
          </div>

          <h2 className="text-[20px] font-extrabold text-[#1E2538] tracking-tight">
            Ingresa tu clave
          </h2>

          {/* 4 casillas cuadradas conectadas a un input numérico nativo (despliega teclado en celular y acepta teclado en PC) */}
          <div
            onClick={() => pinInputRef.current?.focus()}
            className="relative mt-7 flex items-center justify-center gap-3.5 cursor-text"
          >
            <input
              ref={pinInputRef}
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="one-time-code"
              maxLength={4}
              value={pin}
              onChange={handlePinChange}
              autoFocus
              aria-label="Ingresa tu clave de 4 dígitos"
              className="absolute inset-0 w-full h-full opacity-0 cursor-text z-10"
            />
            {[0, 1, 2, 3].map((idx) => {
              const filled = idx < pin.length;
              const isCurrent = idx === pin.length;
              return (
                <div
                  key={idx}
                  className={`w-13 h-13 rounded-lg border-2 flex items-center justify-center transition-all ${
                    isCurrent
                      ? 'border-[#3949AB] bg-indigo-50/30 ring-2 ring-[#3949AB]/20'
                      : filled
                      ? 'border-[#3949AB] bg-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {filled && <span className="w-3.5 h-3.5 rounded-full bg-[#1E2538]" />}
                </div>
              );
            })}
          </div>

          <button
            onClick={() => {
              hapticTap();
              setForgotRut('');
              setModal('forgot-pin');
            }}
            className="mt-7 text-[#2E42B8] font-extrabold text-[15px] hover:underline cursor-pointer"
            type="button"
          >
            ¿Problemas con tu clave?
          </button>
        </div>

        {/* Aureola de carga oficial BancoEstado */}
        <LoadingHalo isLoading={isTransitionLoading} />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden relative select-none bg-gradient-to-b from-[#FF8400] via-[#F66B00] to-[#EE5200]">
      {/* Facetas geométricas sutiles de fondo (igual a la app oficial BancoEstado) */}
      <div
        className="absolute inset-0 pointer-events-none opacity-15"
        style={{
          backgroundImage:
            'linear-gradient(135deg, rgba(255,255,255,0.28) 0%, transparent 45%, rgba(0,0,0,0.12) 100%)',
        }}
      />

      {/* Área principal naranja */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 pb-8 pt-10">
        {/* Logo oficial BancoEstado */}
        <BancoEstadoLogo
          variant="official-asset"
          className="w-[205px] h-auto drop-shadow-sm mb-10"
        />

        {/* Saludo */}
        <h1 className="text-white text-[22px] font-bold tracking-tight mb-5">Hola María</h1>

        {/* Botón pill blanco Ingresar -> muestra carga y abre pantalla Ingresa tu clave */}
        <button
          onClick={handleOpenPinScreen}
          className="w-full max-w-[270px] min-h-[50px] rounded-full bg-white hover:bg-orange-50 text-[#E66500] font-extrabold text-[17px] shadow-md transition-all active:scale-[0.98] cursor-pointer"
          type="button"
        >
          Ingresar
        </button>

        {/* ¿Olvidaste tu clave? */}
        <button
          onClick={() => {
            hapticTap();
            setForgotRut('');
            setModal('forgot-pin');
          }}
          className="mt-5 text-white text-[15px] font-bold hover:underline cursor-pointer"
          type="button"
        >
          ¿Olvidaste tu clave?
        </button>

        {/* Tarjeta BE Pass: Autoriza tus operaciones */}
        <button
          onClick={() => {
            hapticTap();
            setModal('bepass');
          }}
          className="mt-10 w-full max-w-[310px] bg-white hover:bg-slate-50 rounded-xl px-4 py-3.5 shadow-md flex items-center justify-between gap-2.5 transition-all active:scale-[0.98] cursor-pointer"
          type="button"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-6 h-6 rounded-md bg-[#00C48C] text-white flex items-center justify-center shrink-0">
              <Lock className="w-3.5 h-3.5 stroke-[2.5]" />
            </span>
            <span className="text-[13.5px] font-extrabold text-[#1E2538] truncate">
              BE Pass: Autoriza tus operaciones
            </span>
          </div>
          <ChevronRight className="w-5 h-5 text-[#1E2538] shrink-0" />
        </button>

        {/* Versión discreta */}
        <div className="absolute right-4 bottom-2 text-[10.5px] text-white/80 font-semibold">
          7.2.0.046890 R 70
        </div>
      </div>

      {/* Panel inferior blanco: Accesos rápidos */}
      <div className="relative z-20 bg-white rounded-t-[24px] px-3.5 pt-4 pb-5 shadow-[0_-6px_24px_rgba(0,0,0,0.16)] shrink-0">
        {/* Botón circular ^ flotante en el borde superior */}
        <button
          onClick={() => {
            hapticTap();
            setQuickExpanded((prev) => !prev);
          }}
          className="w-9 h-9 rounded-full bg-white shadow-md border border-slate-100 text-[#1E2538] flex items-center justify-center absolute left-1/2 -translate-x-1/2 -top-4.5 hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
          aria-label={quickExpanded ? 'Contraer accesos rápidos' : 'Expandir accesos rápidos'}
          type="button"
        >
          {quickExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
        </button>

        <div className="text-[13px] font-extrabold text-[#1E2538] mb-3 px-0.5">Accesos rápidos</div>

        <div className="grid grid-cols-4 gap-2">
          {/* 1. Generar Pasaje QR (Red) */}
          <button
            onClick={() => {
              hapticTap();
              setModal('pasaje-qr');
            }}
            className="bg-white rounded-xl p-2 min-h-[104px] border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.06)] flex flex-col items-center justify-start gap-2 text-center hover:bg-slate-50 active:scale-[0.97] transition-all cursor-pointer"
            type="button"
          >
            <span className="w-9 h-9 rounded-lg bg-[#D91A3C] text-white font-black text-[12px] flex items-center justify-center shadow-2xs mt-1">
              Red
            </span>
            <span className="text-[11px] font-bold text-[#1E2538] leading-tight">
              Generar Pasaje QR
            </span>
          </button>

          {/* 2. Pagar o girar con QR */}
          <button
            onClick={() => {
              hapticTap();
              setModal('pagar-qr');
            }}
            className="bg-white rounded-xl p-2 min-h-[104px] border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.06)] flex flex-col items-center justify-start gap-2 text-center hover:bg-slate-50 active:scale-[0.97] transition-all cursor-pointer"
            type="button"
          >
            <span className="w-9 h-9 rounded-lg bg-slate-50 text-[#1E2538] flex items-center justify-center mt-1">
              <QrCode className="w-7 h-7 stroke-[1.8]" />
            </span>
            <span className="text-[11px] font-bold text-[#1E2538] leading-tight">
              Pagar o girar con QR
            </span>
          </button>

          {/* 3. BE Pay */}
          <button
            onClick={() => {
              hapticTap();
              setModal('bepay');
            }}
            className="bg-white rounded-xl p-2 min-h-[104px] border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.06)] flex flex-col items-center justify-start gap-2 text-center hover:bg-slate-50 active:scale-[0.97] transition-all cursor-pointer"
            type="button"
          >
            <span className="w-9 h-9 rounded-lg bg-orange-50 text-[#F77F00] flex items-center justify-center mt-1 relative">
              <CreditCard className="w-7 h-7" />
              <span className="w-4 h-4 rounded-full bg-[#29398E] text-white flex items-center justify-center absolute -right-0.5 -bottom-0.5">
                <Wifi className="w-2.5 h-2.5 rotate-90" />
              </span>
            </span>
            <span className="text-[11px] font-bold text-[#1E2538] leading-tight">BE Pay</span>
          </button>

          {/* 4. Bus, tren y transfer */}
          <button
            onClick={() => {
              hapticTap();
              setModal('bus-tren');
            }}
            className="bg-white rounded-xl p-2 min-h-[104px] border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.06)] flex flex-col items-center justify-start gap-2 text-center hover:bg-slate-50 active:scale-[0.97] transition-all cursor-pointer"
            type="button"
          >
            <span className="w-9 h-9 rounded-lg bg-slate-50 text-[#1E2538] flex items-center justify-center mt-1">
              <MapPin className="w-6 h-6 stroke-[1.8]" />
            </span>
            <span className="text-[11px] font-bold text-[#1E2538] leading-tight">
              Bus, tren y transfer
            </span>
          </button>
        </div>

        {quickExpanded && (
          <div className="mt-3 pt-3 border-t border-slate-100 text-[12.5px] text-slate-600 text-center">
            Estos accesos rápidos te permiten pagar transporte o usar QR sin necesidad de ingresar tu clave principal.
          </div>
        )}
      </div>

      {/* Aureola de carga suave al tocar Ingresar */}
      <LoadingHalo isLoading={isTransitionLoading} />

      {/* ================= MODALES FUNCIONALES ================= */}

      {/* 1. Modal ¿Olvidaste tu clave? / ¿Problemas con tu clave? */}
      {modal === 'forgot-pin' && (
        <div className="absolute inset-0 z-50 bg-black/50 flex flex-col justify-end">
          <div className="bg-white rounded-t-[28px] px-5 pt-5 pb-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-extrabold text-[#1E2538]">Recuperar clave App</h2>
              <button
                onClick={() => setModal('none')}
                className="w-9 h-9 rounded-full bg-[#DCE2F5] text-[#29398E] flex items-center justify-center cursor-pointer"
                type="button"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[14px] text-slate-600">
              Ingresa tu RUT para enviarte un enlace seguro de recuperación a tu correo registrado:
            </p>
            <input
              type="text"
              value={forgotRut}
              onChange={(e) => setForgotRut(e.target.value)}
              placeholder="Ej.: 12.345.678-9"
              className="w-full px-3.5 py-3 rounded-lg border border-slate-400 text-[15px] text-[#1E2538] outline-none focus:border-[#29398E]"
            />
            <button
              onClick={() => {
                hapticSuccess();
                setModal('none');
                onNotify('Enviamos instrucciones de recuperación a tu correo registrado.');
              }}
              className="w-full min-h-[46px] rounded-full bg-[#29398E] text-white font-bold text-[15px] cursor-pointer"
              type="button"
            >
              Enviar recuperación
            </button>
          </div>
        </div>
      )}

      {/* 2. Modal BE Pass */}
      {modal === 'bepass' && (
        <div className="absolute inset-0 z-50 bg-[#F4F6FA] flex flex-col">
          <div className="px-4 h-[56px] bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
            <h2 className="text-[17px] font-extrabold text-[#1E2538]">BE Pass · Autorizaciones</h2>
            <button
              onClick={() => setModal('none')}
              className="w-9 h-9 rounded-full bg-[#DCE2F5] text-[#29398E] flex items-center justify-center cursor-pointer"
              type="button"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <BePassWidget
              onSuccess={() => {
                hapticSuccess();
                setModal('none');
                onNotify('Operación autorizada con BE Pass correctamente.');
              }}
              onCancel={() => setModal('none')}
            />
          </div>
        </div>
      )}

      {/* 3. Modal Generar Pasaje QR (Red Movilidad) */}
      {modal === 'pasaje-qr' && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-5">
          <div className="bg-white rounded-3xl w-full max-w-[330px] p-6 text-center space-y-3 relative shadow-2xl">
            <button
              onClick={() => setModal('none')}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#DCE2F5] text-[#29398E] flex items-center justify-center cursor-pointer"
              type="button"
            >
              <X className="w-5 h-5" />
            </button>
            <span className="inline-flex px-3 py-1 rounded-full bg-[#D91A3C] text-white text-[12px] font-black">
              Red Movilidad
            </span>
            <h3 className="text-[19px] font-black text-[#1E2538]">Pasaje QR listo</h3>
            <div className="mx-auto w-44 h-44 rounded-2xl border-2 border-slate-200 bg-slate-50 flex items-center justify-center">
              <QrCode className="w-36 h-36 text-[#1E2538]" />
            </div>
            <p className="text-[13.5px] text-slate-600">
              Acerca este código al validador del bus o Metro. Se descuenta de tu CuentaRUT.
            </p>
            <button
              onClick={() => setModal('none')}
              className="w-full min-h-[44px] rounded-full bg-[#29398E] text-white font-bold text-[15px] cursor-pointer"
              type="button"
            >
              Cerrar QR
            </button>
          </div>
        </div>
      )}

      {/* 4. Modal Pagar o girar con QR */}
      {modal === 'pagar-qr' && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-5">
          <div className="bg-white rounded-3xl w-full max-w-[330px] p-6 text-center space-y-3 relative shadow-2xl">
            <button
              onClick={() => setModal('none')}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#DCE2F5] text-[#29398E] flex items-center justify-center cursor-pointer"
              type="button"
            >
              <X className="w-5 h-5" />
            </button>
            <QrCode className="w-12 h-12 text-[#29398E] mx-auto" />
            <h3 className="text-[19px] font-black text-[#1E2538]">Pagar o girar con QR</h3>
            <p className="text-[14px] text-slate-600">
              Escanea un código PagoRUT en comercios o en un cajero BancoEstado para girar efectivo sin tarjeta.
            </p>
            <button
              onClick={() => {
                hapticSuccess();
                setModal('none');
                onNotify('Escáner PagoRUT listo para leer código QR.');
              }}
              className="w-full min-h-[44px] rounded-full bg-[#29398E] text-white font-bold text-[15px] cursor-pointer"
              type="button"
            >
              Abrir escáner QR
            </button>
          </div>
        </div>
      )}

      {/* 5. Modal BE Pay */}
      {modal === 'bepay' && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-5">
          <div className="bg-white rounded-3xl w-full max-w-[330px] p-6 text-center space-y-3 relative shadow-2xl">
            <button
              onClick={() => setModal('none')}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#DCE2F5] text-[#29398E] flex items-center justify-center cursor-pointer"
              type="button"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-14 h-14 rounded-full bg-orange-50 text-[#F77F00] flex items-center justify-center mx-auto">
              <CreditCard className="w-8 h-8" />
            </div>
            <h3 className="text-[19px] font-black text-[#1E2538]">BE Pay sin contacto</h3>
            <p className="text-[14px] text-slate-600">
              Acerca tu celular al lector del comercio para pagar directo con tu Tarjeta CuentaRUT **** 1706.
            </p>
            <div className="inline-flex items-center gap-1.5 text-[13px] font-extrabold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full">
              <CheckCircle2 className="w-4 h-4" />
              <span>Tarjeta lista para pago NFC</span>
            </div>
            <button
              onClick={() => setModal('none')}
              className="w-full min-h-[44px] rounded-full bg-[#29398E] text-white font-bold text-[15px] cursor-pointer"
              type="button"
            >
              Listo
            </button>
          </div>
        </div>
      )}

      {/* 6. Modal Bus, tren y transfer */}
      {modal === 'bus-tren' && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-5">
          <div className="bg-white rounded-3xl w-full max-w-[330px] p-6 text-center space-y-3 relative shadow-2xl">
            <button
              onClick={() => setModal('none')}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#DCE2F5] text-[#29398E] flex items-center justify-center cursor-pointer"
              type="button"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-14 h-14 rounded-full bg-indigo-50 text-[#29398E] flex items-center justify-center mx-auto">
              <Bus className="w-8 h-8" />
            </div>
            <h3 className="text-[19px] font-black text-[#1E2538]">Bus, tren y transfer</h3>
            <p className="text-[14px] text-slate-600">
              Compra pasajes interurbanos, boletos EFE Trenes o transfer al aeropuerto directo con tu CuentaRUT.
            </p>
            <button
              onClick={() => {
                hapticSuccess();
                setModal('none');
                onNotify('Portal de pasajes Bus, Tren y Transfer listo.');
              }}
              className="w-full min-h-[44px] rounded-full bg-[#29398E] text-white font-bold text-[15px] cursor-pointer"
              type="button"
            >
              Buscar pasajes
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
