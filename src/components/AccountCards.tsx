import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Eye, EyeOff, MoreVertical, Share2, ChevronRight, ChevronLeft } from 'lucide-react';
import { money } from '../utils/speech';
import cardsPromoImg from '../assets/images/cards_promo_be_1794525458202.jpg';

import { hapticTap, hapticSelection } from '../utils/haptics';

interface AccountCardsProps {
  balance: number;
  onStartTransfer: () => void;
  onOpenMovements: () => void;
  onOpenCartolas: () => void;
  onOpenPayServices?: () => void;
  onOpenCardDetail?: () => void;
  onNotify: (msg: string) => void;
}

interface PromoSlide {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  imageSrc: string;
  imageAlt: string;
  imageBgClass: string;
  notifyMsg: string;
}

const PROMO_SLIDES: PromoSlide[] = [
  {
    id: 'tarjeta-credito',
    title: 'Pide tu Tarjeta de Crédito',
    description: 'Solicita ahora tu tarjeta y disfruta de todos los beneficios.',
    ctaLabel: 'Contáctenme',
    imageSrc: cardsPromoImg,
    imageAlt: 'Tarjetas BancoEstado',
    imageBgClass: 'bg-[#0B0E14]',
    notifyMsg: 'Solicitud de contacto enviada a tu ejecutivo.',
  },
  {
    id: 'cuenta-corriente-digital',
    title: 'Cuenta Corriente Digital',
    description:
      'Abre tu Cuenta Corriente Digital desde tu celular y disfruta sus beneficios. Hasta el 27-11-2026.',
    ctaLabel: 'Ábrela aquí',
    imageSrc: '/assets/home/promo-cuenta-corriente.webp',
    imageAlt: 'Cuenta Corriente Digital BancoEstado',
    imageBgClass: 'bg-white',
    notifyMsg: 'Iniciando apertura de Cuenta Corriente Digital BancoEstado.',
  },
  {
    id: 'visa-smart-domicilio',
    title: 'Tarjeta Visa smart a domicilio',
    description:
      'Pide tu Tarjeta de Crédito Visa smart y recíbela con despacho gratis. Desde el 31-10 al 27-11-2026',
    ctaLabel: 'Solicítala aquí',
    imageSrc: '/assets/home/promo-visa-smart.webp',
    imageAlt: 'Tarjeta Visa smart a domicilio',
    imageBgClass: 'bg-white',
    notifyMsg: 'Solicitud de Tarjeta Visa smart con despacho a domicilio.',
  },
];

interface QuickActionItem {
  id: string;
  label: string;
  iconSrc: string;
  notifyMsg: string;
}

const QUICK_ACTIONS: QuickActionItem[] = [
  {
    id: 'club-leones',
    label: 'Aportar a Club de Leones de Magallanes',
    iconSrc: '/assets/home/icon-lions.png',
    notifyMsg: 'Aporte solidario a Club de Leones de Magallanes.',
  },
  {
    id: 'ahorro-medida',
    label: 'Ahorro a tu medida',
    iconSrc: '/assets/home/icon-ahorro.png',
    notifyMsg: 'Ahorro a tu medida: programa tus metas de ahorro.',
  },
  {
    id: 'pagar-servicios',
    label: 'Pagar servicios',
    iconSrc: '/assets/home/icon-pagar-servicios.png',
    notifyMsg: 'Pago de cuentas y servicios básicos (luz, agua, telefonía).',
  },
  {
    id: 'pagar-productos',
    label: 'Pagar productos',
    iconSrc: '/assets/home/icon-pagar-productos.png',
    notifyMsg: 'Pago de tarjetas de crédito y productos BancoEstado.',
  },
  {
    id: 'enviar-extranjero',
    label: 'Enviar dinero al extranjero',
    iconSrc: '/assets/home/icon-enviar-extranjero.png',
    notifyMsg: 'Transferencias internacionales y remesas al extranjero.',
  },
  {
    id: 'seguros',
    label: 'Seguros',
    iconSrc: '/assets/home/icon-seguros.png',
    notifyMsg: 'Consulta y contrata seguros BancoEstado.',
  },
  {
    id: 'beneficios',
    label: 'Beneficios',
    iconSrc: '/assets/home/icon-beneficios.png',
    notifyMsg: 'Revisa tus descuentos y beneficios BancoEstado.',
  },
  {
    id: 'mis-documentos',
    label: 'Mis documentos',
    iconSrc: '/assets/home/icon-mis-documentos.png',
    notifyMsg: 'Accede a tus certificados, contratos y documentos.',
  },
  {
    id: 'productos-retiro',
    label: 'Productos disponibles para retiro',
    iconSrc: '/assets/home/icon-productos-retiro.png',
    notifyMsg: 'Revisa tus tarjetas y productos listos para retiro en sucursal.',
  },
];

export const AccountCards: React.FC<AccountCardsProps> = ({
  balance,
  onStartTransfer: _onStartTransfer,
  onOpenMovements,
  onOpenCartolas,
  onOpenPayServices,
  onOpenCardDetail,
  onNotify,
}) => {
  const [showBalance, setShowBalance] = useState(true);
  const [showSavingsBalance, setShowSavingsBalance] = useState(true);

  // Estado del carrusel promocional (3 tarjetas con avance automático suave y deslizamiento táctil)
  const [activePromo, setActivePromo] = useState(0);
  const [isPromoPaused, setIsPromoPaused] = useState(false);
  const promoTouchStartXRef = useRef<number | null>(null);
  const promoResumeTimerRef = useRef<number | null>(null);

  // Estado del carrusel horizontal "¿Qué necesitas hacer?"
  const actionsScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const pausePromoTemporarily = useCallback(() => {
    setIsPromoPaused(true);
    if (promoResumeTimerRef.current !== null) {
      window.clearTimeout(promoResumeTimerRef.current);
    }
    promoResumeTimerRef.current = window.setTimeout(() => {
      setIsPromoPaused(false);
    }, 9000);
  }, []);

  useEffect(() => {
    if (isPromoPaused) return;
    const timer = window.setInterval(() => {
      setActivePromo((prev) => (prev + 1) % PROMO_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isPromoPaused]);

  useEffect(() => {
    return () => {
      if (promoResumeTimerRef.current !== null) {
        window.clearTimeout(promoResumeTimerRef.current);
      }
    };
  }, []);

  const updateActionsScrollButtons = useCallback(() => {
    const el = actionsScrollRef.current;
    if (!el) return;
    // Mostrar la flecha izquierda solo cuando el usuario ya avanzó y al menos un cuadro quedó oculto a la izquierda
    setCanScrollLeft(el.scrollLeft >= 40);
    // Mostrar la flecha derecha solo si aún quedan cuadros ocultos hacia la derecha
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 20);
  }, []);

  useEffect(() => {
    const el = actionsScrollRef.current;
    if (el) {
      el.scrollLeft = 0;
    }
    updateActionsScrollButtons();
    const rafId = window.requestAnimationFrame(updateActionsScrollButtons);
    window.addEventListener('resize', updateActionsScrollButtons);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateActionsScrollButtons);
    };
  }, [updateActionsScrollButtons]);

  const scrollActionsBy = (direction: 'left' | 'right') => {
    const el = actionsScrollRef.current;
    if (!el) return;
    hapticSelection();
    const step = Math.max(240, Math.round(el.clientWidth * 0.85));
    el.scrollBy({
      left: direction === 'right' ? step : -step,
      behavior: 'smooth',
    });
  };

  const handlePromoTouchStart = (e: React.TouchEvent) => {
    promoTouchStartXRef.current = e.touches[0].clientX;
  };

  const handlePromoTouchEnd = (e: React.TouchEvent) => {
    if (promoTouchStartXRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - promoTouchStartXRef.current;
    promoTouchStartXRef.current = null;

    if (Math.abs(deltaX) > 36) {
      hapticSelection();
      pausePromoTemporarily();
      if (deltaX < 0) {
        setActivePromo((prev) => (prev + 1) % PROMO_SLIDES.length);
      } else {
        setActivePromo((prev) => (prev - 1 + PROMO_SLIDES.length) % PROMO_SLIDES.length);
      }
    }
  };

  return (
    <div className="px-3.5 pb-6 -mt-18 relative space-y-3">
      {/* Tarjeta CuentaRUT Principal */}
      <article className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(25,35,70,0.06)] border border-slate-100">
        <div className="flex items-center justify-between">
          <div className="text-[15px] text-[#1E2538] font-bold tracking-tight">
            <span className="font-extrabold">CuentaRUT</span>{' '}
            <span className="font-semibold text-slate-600">00015748293</span>
          </div>
          <button
            onClick={() => onNotify('Opciones adicionales de cuenta.')}
            className="text-[#29398E] p-1.5 rounded-full hover:bg-slate-50 transition-colors"
            aria-label="Más opciones de cuenta"
            type="button"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2.5 mt-1.5">
          <span className="text-[30px] font-black tracking-tight text-[#1E2538] tabular-nums font-brand">
            {showBalance ? money(balance) : '$ •••••••'}
          </span>
          <button
            onClick={() => setShowBalance(!showBalance)}
            className="text-[#29398E] p-1.5 rounded-full hover:bg-indigo-50/50 transition-colors focus:outline-none"
            aria-label={showBalance ? 'Ocultar saldo' : 'Mostrar saldo'}
            type="button"
          >
            {showBalance ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
          </button>
        </div>

        <div className="text-[13px] font-bold text-[#535F7A] mt-0.5">Saldo disponible</div>

        <div className="flex gap-2.5 mt-3.5">
          <button
            onClick={() => {
              hapticTap();
              onOpenMovements();
            }}
            className="flex-1 min-h-[44px] rounded-full bg-[#29398E] text-white font-extrabold text-sm shadow-sm hover:bg-[#1f2c73] transition-all active:scale-[0.98] cursor-pointer"
            type="button"
          >
            Movimientos
          </button>
          <button
            onClick={() => {
              hapticTap();
              onOpenCartolas();
            }}
            className="flex-1 min-h-[44px] rounded-full border-2 border-[#29398E] text-[#29398E] bg-white font-extrabold text-sm hover:bg-indigo-50/50 transition-all active:scale-[0.98] cursor-pointer"
            type="button"
          >
            Cartolas
          </button>
        </div>
      </article>

      {/* Carrusel Promocional (Tarjeta de Crédito, Cuenta Corriente Digital, Visa Smart) */}
      <div>
        <div
          className="overflow-hidden rounded-2xl shadow-[0_2px_10px_rgba(25,35,70,0.06)] border border-slate-100 bg-white"
          onTouchStart={handlePromoTouchStart}
          onTouchEnd={handlePromoTouchEnd}
        >
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${activePromo * 100}%)` }}
          >
            {PROMO_SLIDES.map((slide) => (
              <article
                key={slide.id}
                className="w-full shrink-0 bg-white flex h-[140px] overflow-hidden"
              >
                <div className="flex-1 p-3 pr-2 flex flex-col justify-between gap-1.5 min-w-0">
                  <div className="min-w-0">
                    <h3 className="text-[14.5px] font-extrabold text-[#1E2538] leading-tight">
                      {slide.title}
                    </h3>
                    <p className="text-[12px] text-slate-600 mt-1 leading-[1.3] line-clamp-3">
                      {slide.description}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      hapticTap();
                      onNotify(slide.notifyMsg);
                    }}
                    className="self-start min-h-[30px] px-3.5 rounded-full bg-[#29398E] text-white font-extrabold text-[11.5px] shadow-sm hover:bg-[#1f2c73] transition-all active:scale-[0.98] cursor-pointer shrink-0"
                    type="button"
                  >
                    {slide.ctaLabel}
                  </button>
                </div>
                <div
                  className={`w-[40%] h-full rounded-tl-[44px] overflow-hidden relative shrink-0 ${slide.imageBgClass}`}
                >
                  <img
                    src={slide.imageSrc}
                    alt={slide.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top select-none"
                    draggable={false}
                  />
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Puntos interactivos del carrusel */}
        <div
          className="flex justify-center items-center gap-1 mt-1.5"
          role="tablist"
          aria-label="Promociones destacadas"
        >
          {PROMO_SLIDES.map((slide, idx) => {
            const isActive = idx === activePromo;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Ver promoción ${idx + 1}: ${slide.title}`}
                onClick={() => {
                  hapticSelection();
                  pausePromoTemporarily();
                  setActivePromo(idx);
                }}
                className="p-1.5 cursor-pointer flex items-center justify-center focus:outline-none"
              >
                <span
                  className={`block w-2.5 h-2.5 rounded-full transition-colors duration-300 ${
                    isActive ? 'bg-[#F77F00]' : 'bg-[#D0D4DE] hover:bg-slate-400'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Tus Tarjetas */}
      <div className="pt-0.5">
        <h2 className="text-[15px] font-extrabold text-[#1E2538] mb-2 px-0.5">Tus tarjetas</h2>
        <article
          onClick={() => {
            hapticTap();
            onOpenCardDetail?.();
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              hapticTap();
              onOpenCardDetail?.();
            }
          }}
          className="relative bg-white rounded-2xl pl-6 pr-4 py-3.5 min-h-[116px] shadow-[0_2px_10px_rgba(25,35,70,0.06)] border border-slate-100 overflow-hidden flex flex-col justify-between cursor-pointer hover:border-[#29398E]/40 active:scale-[0.99] transition-all"
        >
          {/* Franja izquierda de color oficial */}
          <div className="absolute left-0 top-0 bottom-0 w-2.5 bg-gradient-to-b from-[#1d3d97_50%] to-[#ef3c4a_50%]" />

          <div className="flex justify-between items-start">
            <div>
              <b className="text-[15px] font-extrabold text-[#1E2538] block leading-tight">
                Tarjeta CuentaRUT
              </b>
              <div className="text-[13.5px] text-slate-700 font-semibold tracking-wider mt-1 font-mono">
                **** **** **** 1706
              </div>
            </div>
            {/* Chip EMV Dorado SVG */}
            <svg
              className="w-8 h-6 rounded border border-amber-600/30 shadow-inner"
              viewBox="0 0 34 26"
              fill="none"
              aria-label="Chip EMV"
            >
              <rect width="34" height="26" rx="4" fill="#D4AF37" />
              <path d="M0 9h34M0 17h34M12 0v26M22 0v26" stroke="#997A15" strokeWidth="0.8" />
              <rect x="12" y="9" width="10" height="8" rx="2" fill="#E8C85A" stroke="#997A15" strokeWidth="0.8" />
            </svg>
          </div>

          <div className="flex justify-between items-end mt-3">
            <span className="text-[10.5px] font-bold text-slate-600 tracking-wider uppercase">
              Débito
            </span>
            {/* VISA Logo SVG */}
            <svg className="hc-visa-logo w-12 h-4" viewBox="0 0 48 16" fill="none" aria-label="VISA">
              <path
                d="M19.2 1.2L12.6 15.2H8.3L5.1 4.1C4.9 3.3 4.7 3 4.1 2.7C3.1 2.2 1.5 1.7 0 1.4L0.1 1L7 1C7.9 1 8.7 1.6 8.9 2.6L10.6 11.7L14.9 1.2H19.2ZM36 10.4C36 6.5 30.5 6.3 30.5 4.5C30.5 3.9 31.1 3.2 32.3 3C32.9 2.9 34.6 2.8 36.3 3.6L37 0.7C36 0.3 34.7 0 33.1 0C29 0 26.2 2.2 26.2 5.3C26.2 7.6 28.3 8.9 29.8 9.7C31.4 10.5 31.9 11 31.9 11.7C31.9 12.8 30.6 13.3 29.3 13.3C27.3 13.3 26.1 13 24.8 12.4L24.1 15.5C25.4 16.1 27.2 16.5 29.1 16.5C33.5 16.5 36 14.3 36 10.4ZM46.6 15.2H42.7C41.8 15.2 41.1 14.7 40.8 13.9L34.8 1.2H39.2L41.9 8.2L44.5 1.2H48.4L46.6 15.2ZM25.2 1.2L21.8 15.2H17.7L21.1 1.2H25.2Z"
                fill="#1A2F87"
              />
            </svg>
          </div>
        </article>
      </div>

      {/* Tus Ahorros */}
      <div className="pt-1">
        <h2 className="text-[15px] font-extrabold text-[#1E2538] mb-2 px-0.5">Tus ahorros</h2>
        <article className="relative bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(25,35,70,0.06)] border border-slate-100">
          <div className="flex justify-between items-start pr-8">
            <div>
              <b className="text-[15px] font-extrabold text-[#1E2538] block leading-snug">
                Plazo Vivienda Giro Diferido
              </b>
              <div className="text-[12.5px] text-slate-600 font-semibold mt-0.5 font-mono">
                41829471036
              </div>
            </div>
            <button
              onClick={() => onNotify('Detalle de cuenta de ahorro compartido.')}
              className="text-[#29398E] p-1.5 rounded-full hover:bg-slate-50 transition-colors"
              aria-label="Compartir cuenta de ahorro"
              type="button"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <span className="text-[24px] font-black text-[#1E2538] font-brand tabular-nums">
              {showSavingsBalance ? '$307.529' : '$ •••••••'}
            </span>
            <button
              onClick={() => {
                hapticTap();
                setShowSavingsBalance((prev) => !prev);
              }}
              className="text-[#29398E] p-1.5 rounded-full hover:bg-indigo-50/50 transition-colors focus:outline-none cursor-pointer"
              aria-label={showSavingsBalance ? 'Ocultar saldo de ahorro' : 'Mostrar saldo de ahorro'}
              type="button"
            >
              {showSavingsBalance ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>

          <div className="text-[12px] font-bold text-[#535F7A] mt-0.5">Total ahorrado</div>

          <button
            onClick={() => onNotify('Visualizando detalles del plan de ahorro.')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#E8ECFB] text-[#29398E] flex items-center justify-center hover:bg-[#d8e0f7] transition-transform active:scale-95"
            aria-label="Ver cuenta de ahorro"
            type="button"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </article>
      </div>

      {/* ¿Qué necesitas hacer? */}
      <section className="pt-1.5" aria-label="¿Qué necesitas hacer?">
        <h2 className="text-[15px] font-extrabold text-[#1E2538] mb-2.5 px-0.5">
          ¿Qué necesitas hacer?
        </h2>

        <div className="relative -mx-3.5">
          {/* Lista horizontal desplazable de tarjetas */}
          <div
            ref={actionsScrollRef}
            onScroll={updateActionsScrollButtons}
            className="flex gap-2.5 overflow-x-auto scrollbar-none snap-x snap-proximity scroll-px-3.5 px-3.5 pb-1.5 scroll-smooth"
          >
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action.id}
                onClick={() => {
                  hapticTap();
                  if (action.id === 'pagar-servicios' && onOpenPayServices) {
                    onOpenPayServices();
                  } else {
                    onNotify(action.notifyMsg);
                  }
                }}
                className="w-[112px] min-h-[154px] shrink-0 snap-start bg-white rounded-2xl px-2.5 pt-3.5 pb-3 shadow-[0_2px_10px_rgba(25,35,70,0.06)] border border-slate-100 flex flex-col items-center justify-start text-center gap-2.5 hover:shadow-md active:scale-[0.97] transition-all cursor-pointer"
                type="button"
              >
                <img
                  src={action.iconSrc}
                  alt={action.label}
                  className="hc-action-icon w-12 h-12 object-contain shrink-0 select-none"
                  draggable={false}
                />
                <span className="text-[12.5px] font-semibold text-[#1E2538] leading-snug">
                  {action.label}
                </span>
              </button>
            ))}
          </div>

          {/* Botón flecha izquierda (solo visible tras avanzar cuando quedan tarjetas ocultas a la izquierda) */}
          {canScrollLeft && (
            <button
              onClick={() => scrollActionsBy('left')}
              className="absolute left-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#DCE2F7]/95 text-[#29398E] shadow-md border border-white/80 flex items-center justify-center hover:bg-[#CFD8F5] active:scale-95 transition-all animate-pop-in cursor-pointer z-10"
              aria-label="Ver opciones anteriores"
              type="button"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.4]" />
            </button>
          )}

          {/* Botón flecha derecha (solo visible mientras queden tarjetas por ver a la derecha) */}
          {canScrollRight && (
            <button
              onClick={() => scrollActionsBy('right')}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#DCE2F7]/95 text-[#29398E] shadow-md border border-white/80 flex items-center justify-center hover:bg-[#CFD8F5] active:scale-95 transition-all animate-pop-in cursor-pointer z-10"
              aria-label="Ver más opciones"
              type="button"
            >
              <ChevronRight className="w-5 h-5 stroke-[2.4]" />
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
