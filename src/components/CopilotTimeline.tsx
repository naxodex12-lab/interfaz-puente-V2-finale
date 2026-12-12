import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { Volume2, User, HelpCircle, ArrowDown, History } from 'lucide-react';
import { TimelineMessage, Contact, TransactionReceipt, BankMovement, MovementFilter } from '../types';
import { UtilityBill } from '../data/services';
import { hapticTap } from '../utils/haptics';
import { TransferTypeWidget, TransferDestinationType } from './widgets/TransferTypeWidget';
import { RecipientPickerWidget } from './widgets/RecipientPickerWidget';
import { NewAccountWidget } from './widgets/NewAccountWidget';
import { RecipientConfirmWidget } from './widgets/RecipientConfirmWidget';
import { AmountSelectorWidget } from './widgets/AmountSelectorWidget';
import { SafetySummaryWidget } from './widgets/SafetySummaryWidget';
import { BePassWidget, BiometricActionTrigger } from './widgets/BePassWidget';
import { ReceiptWidget } from './widgets/ReceiptWidget';
import { RecentMovementsWidget } from './widgets/RecentMovementsWidget';
import { CardBlockWidget } from './widgets/CardBlockWidget';
import { PayServicesWidget } from './widgets/PayServicesWidget';
import {
  ContrastConfirmWidget,
  VoiceSwitchWidget,
  LogoutConfirmWidget,
} from './widgets/PreferenceConfirmWidget';

interface CopilotTimelineProps {
  messages: TimelineMessage[];
  contacts: Record<string, Contact>;
  balance: number;
  selectedContact: Contact | null;
  amount: number | null;
  receipt: TransactionReceipt | null;
  onReplayAudio: (text: string) => void;
  onSelectTransferType: (type: TransferDestinationType | any) => void;
  onSelectRecipient: (contact: Contact) => void;
  onConfirmNewAccount: (contact: Contact) => void;
  onCancelNewAccount: () => void;
  onConfirmRecipient: () => void;
  onRejectRecipient: () => void;
  onConfirmAmount: (amount: number) => void;
  onProceedToAuth: () => void;
  onModifyDetails: () => void;
  onAuthSuccess: () => void;
  onAuthCancel: () => void;
  onShareReceipt: () => void;
  onCopyReceipt: () => void;
  onNewTransfer: () => void;
  onGoHome: () => void;
  externalBiometricAction?: BiometricActionTrigger | null;
  movements: BankMovement[];
  utilityBills: UtilityBill[];
  isCardTempBlocked: boolean;
  isCardPermBlocked: boolean;
  onOpenFullMovements: (filter: MovementFilter) => void;
  onToggleCardTempBlock: (blocked: boolean) => void;
  onPermanentCardBlock: () => void;
  onOpenSecurityView: () => void;
  onPayBillInCopilot: (bill: UtilityBill) => void;
  onOpenFullPayServices: () => void;
  highContrast: boolean;
  assistantVoice: 'es-CL-CatalinaNeural' | 'es-CL-LorenzoNeural';
  onConfirmContrast: (enable: boolean) => void;
  onCancelContrast: () => void;
  onSelectVoice: (voice: 'es-CL-CatalinaNeural' | 'es-CL-LorenzoNeural') => void;
  onConfirmLogout: () => void;
  onStayAfterLogoutPrompt: () => void;
  isAssistantTyping?: boolean;
  slowSpeech?: boolean;
}

/**
 * Revelado progresivo pausado y sincronizado con la cadencia de la voz del asistente
 * (sin saltos de altura ni CLS), con pausas naturales en signos de puntuación.
 * Tocar el texto muestra de inmediato el mensaje completo si el usuario prefiere leer antes.
 */
const SmoothAssistantText: React.FC<{
  text: string;
  animate: boolean;
  slowSpeech?: boolean;
  onDone?: () => void;
}> = ({ text, animate, slowSpeech = false, onDone }) => {
  const tokens = useMemo(() => text.match(/\S+\s*/g) || [text], [text]);
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const shouldAnimateRef = useRef(animate && !prefersReducedMotion && tokens.length > 1);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const [visibleCount, setVisibleCount] = useState<number>(() =>
    shouldAnimateRef.current ? 1 : tokens.length
  );

  useEffect(() => {
    if (!shouldAnimateRef.current) {
      setVisibleCount(tokens.length);
      onDoneRef.current?.();
      return;
    }

    let cancelled = false;
    let timeoutId: number | null = null;
    let current = 1;

    // Cadencia natural alineada a la voz chilena (~260 ms/palabra normal, ~340 ms en modo Lento)
    const baseWordMs = slowSpeech ? 340 : 260;

    const getDelayForToken = (token: string) => {
      const trimmed = token.trimEnd();
      let delay = baseWordMs;
      if (token.includes('\n\n')) {
        delay += 380;
      } else if (token.includes('\n')) {
        delay += 220;
      } else if (/[.!?…]["”»)]*$/.test(trimmed)) {
        delay += 280;
      } else if (/[,;:—–]$/.test(trimmed)) {
        delay += 140;
      }
      return delay;
    };

    const scheduleNext = () => {
      if (cancelled || !shouldAnimateRef.current) return;
      const prevToken = tokens[current - 1] || '';
      const delay = getDelayForToken(prevToken);

      timeoutId = window.setTimeout(() => {
        if (cancelled || !shouldAnimateRef.current) return;
        current += 1;
        setVisibleCount(current);
        if (current >= tokens.length) {
          shouldAnimateRef.current = false;
          onDoneRef.current?.();
        } else {
          scheduleNext();
        }
      }, delay);
    };

    scheduleNext();

    return () => {
      cancelled = true;
      if (timeoutId !== null) window.clearTimeout(timeoutId);
    };
  }, [text, tokens, slowSpeech]);

  const handleRevealAll = () => {
    if (visibleCount < tokens.length) {
      shouldAnimateRef.current = false;
      setVisibleCount(tokens.length);
      onDoneRef.current?.();
    }
  };

  if (!shouldAnimateRef.current && visibleCount >= tokens.length) {
    return <>{text}</>;
  }

  return (
    <span onClick={handleRevealAll} className="cursor-pointer">
      {tokens.map((token, i) => (
        <span
          key={i}
          className={`transition-opacity duration-700 ease-out ${
            i < visibleCount ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {token}
        </span>
      ))}
    </span>
  );
};

export const CopilotTimeline: React.FC<CopilotTimelineProps> = ({
  messages,
  contacts,
  balance,
  selectedContact,
  amount,
  receipt,
  onReplayAudio,
  onSelectTransferType,
  onSelectRecipient,
  onConfirmNewAccount,
  onCancelNewAccount,
  onConfirmRecipient,
  onRejectRecipient,
  onConfirmAmount,
  onProceedToAuth,
  onModifyDetails,
  onAuthSuccess,
  onAuthCancel,
  onShareReceipt,
  onCopyReceipt,
  onNewTransfer,
  onGoHome,
  externalBiometricAction,
  movements,
  utilityBills,
  isCardTempBlocked,
  isCardPermBlocked,
  onOpenFullMovements,
  onToggleCardTempBlock,
  onPermanentCardBlock,
  onOpenSecurityView,
  onPayBillInCopilot,
  onOpenFullPayServices,
  highContrast,
  assistantVoice,
  onConfirmContrast,
  onCancelContrast,
  onSelectVoice,
  onConfirmLogout,
  onStayAfterLogoutPrompt,
  isAssistantTyping = false,
  slowSpeech = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const latestMessageRef = useRef<HTMLDivElement>(null);
  const latestWidgetRef = useRef<HTMLDivElement>(null);
  const isUserScrolledUpRef = useRef(false);
  const revealedIdsRef = useRef<Set<string>>(new Set());
  const [showScrollBottomBtn, setShowScrollBottomBtn] = useState(false);

  const scrollToCurrentStep = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const container = containerRef.current;
    const latestMsg = latestMessageRef.current;
    if (!container || !latestMsg) return;

    const viewH = container.clientHeight;
    const maxScroll = Math.max(0, container.scrollHeight - viewH);
    const containerRect = container.getBoundingClientRect();
    const getRelTop = (el: HTMLElement) =>
      el.getBoundingClientRect().top - containerRect.top + container.scrollTop;

    const msgTop = getRelTop(latestMsg);
    const msgHeight = latestMsg.getBoundingClientRect().height;
    const widget = latestWidgetRef.current;

    let targetTop: number;

    if (widget) {
      const widgetTop = getRelTop(widget);
      const widgetHeight = widget.getBoundingClientRect().height;

      // Si el mensaje + tarjeta caben juntos en pantalla, centrar el paso completo.
      // Si la tarjeta es alta (Paso 2, 3, 4 o Clave), centrar la tarjeta completa para que su cabecera nunca se corte arriba ni deje espacio vacío abajo.
      if (msgHeight <= viewH - 16) {
        targetTop = msgTop - (viewH - msgHeight) / 2;
      } else if (widgetHeight <= viewH - 16) {
        targetTop = widgetTop - (viewH - widgetHeight) / 2;
      } else {
        targetTop = widgetTop - 10;
      }
    } else {
      targetTop = msgTop - Math.max(12, (viewH - msgHeight) / 2);
    }

    const clamped = Math.max(0, Math.min(maxScroll, Math.round(targetTop)));
    container.scrollTo({ top: clamped, behavior });
  }, []);

  // Centrar suavemente el paso actual cuando llegan nuevos mensajes o el asistente está escribiendo
  useEffect(() => {
    isUserScrolledUpRef.current = false;
    const timer = window.setTimeout(() => {
      requestAnimationFrame(() => scrollToCurrentStep('smooth'));
    }, 55);
    return () => window.clearTimeout(timer);
  }, [messages, isAssistantTyping, scrollToCurrentStep]);

  // Mantener centrada la tarjeta activa si su altura cambia dinámicamente (ej. al abrir cámara facial o monto manual)
  useEffect(() => {
    const widgetEl = latestWidgetRef.current;
    if (!widgetEl || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      if (!isUserScrolledUpRef.current) {
        requestAnimationFrame(() => scrollToCurrentStep('smooth'));
      }
    });
    observer.observe(widgetEl);
    return () => observer.disconnect();
  }, [messages, scrollToCurrentStep]);

  // Detectar si el usuario scrolleó hacia arriba para mostrar el botón de regreso
  const handleScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const { scrollTop, scrollHeight, clientHeight } = container;
    const isUp = scrollHeight - (scrollTop + clientHeight) > 140;
    isUserScrolledUpRef.current = isUp;
    setShowScrollBottomBtn(isUp);
  }, []);

  const scrollToBottom = () => {
    isUserScrolledUpRef.current = false;
    scrollToCurrentStep('smooth');
  };

  return (
    <div className="flex-1 relative flex flex-col min-h-0 select-none">
      {/* Sombra sutil superior para indicar que hay historial hacia arriba */}
      <div className="absolute top-0 left-0 right-0 h-6 bg-gradient-to-b from-[#F4F6FA] to-transparent z-10 pointer-events-none opacity-80" />

      {/* Contenedor scrolleable con los mensajes */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 relative overflow-y-auto px-3 py-3 space-y-3 pb-4 scroll-smooth"
      >
        {/* Cabecera discreta de inicio de conversación */}
        {messages.length > 2 && (
          <div className="flex items-center justify-center gap-2 py-0.5 text-slate-500 text-[13px] font-bold opacity-75">
            <History className="w-4 h-4" />
            <span>Inicio de tu conversación de hoy</span>
          </div>
        )}

        {messages.map((m, idx) => {
          const isAssistant = m.sender === 'assistant';
          const isLatest = !isAssistantTyping && idx === messages.length - 1;
          const isSecondLatest = isAssistantTyping
            ? idx === messages.length - 1
            : idx === messages.length - 2;
          const shouldRevealSmoothly =
            isAssistant && isLatest && !revealedIdsRef.current.has(m.id);

          // Gradación de opacidad (fade-out) para dar sentido de continuidad y foco en el paso actual
          const opacityStyle = isLatest
            ? 'opacity-100'
            : isSecondLatest
            ? 'opacity-85 hover:opacity-100'
            : 'opacity-55 hover:opacity-100 focus-within:opacity-100';

          return (
            <div
              key={m.id}
              ref={isLatest ? latestMessageRef : undefined}
              className={`space-y-2.5 transition-opacity duration-500 ease-out ${opacityStyle} group`}
            >
              {/* Burbuja de Mensaje */}
              <div
                className={`flex items-start gap-2 ${
                  isAssistant ? 'justify-start' : 'justify-end'
                }`}
              >
                {isAssistant && (
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-xs border mt-0.5 transition-colors animate-assistant-msg-in ${
                      isLatest
                        ? 'bg-[#102048] text-[#2EC4A4] border-teal-500/40 ring-2 ring-teal-500/20'
                        : 'bg-slate-800 text-teal-400/80 border-slate-700'
                    }`}
                  >
                    <HelpCircle className="w-4.5 h-4.5 stroke-[2.4]" />
                  </div>
                )}

                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-3 shadow-xs text-[16px] leading-snug transition-all ${
                    isAssistant
                      ? isLatest
                        ? 'hc-assistant-bubble animate-assistant-msg-in bg-[#102048] text-white border border-slate-700/80 rounded-tl-xs shadow-sm'
                        : 'hc-assistant-bubble animate-assistant-msg-in bg-[#14234b]/95 text-slate-100 border border-slate-800 rounded-tl-xs'
                      : 'hc-user-bubble animate-user-msg-in bg-[#29398E] text-white rounded-tr-xs'
                  }`}
                >
                  <div className="font-bold whitespace-pre-line font-['Nunito_Sans']">
                    {isAssistant ? (
                      <SmoothAssistantText
                        text={m.text}
                        animate={shouldRevealSmoothly}
                        slowSpeech={slowSpeech}
                        onDone={() => {
                          revealedIdsRef.current.add(m.id);
                        }}
                      />
                    ) : (
                      m.text
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 mt-2 pt-1.5 border-t border-white/15 text-[12.5px] text-slate-200">
                    <span className="opacity-85">{m.timestamp}</span>

                    {isAssistant && (
                      <button
                        onClick={() => {
                          hapticTap();
                          onReplayAudio(m.spokenText || m.text);
                        }}
                        className="inline-flex items-center gap-1.5 text-[#5EEAD4] hover:text-[#99F6E4] hover:underline font-extrabold cursor-pointer py-0.5"
                        title="Escuchar este mensaje en voz alta"
                        type="button"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>Escuchar</span>
                      </button>
                    )}
                  </div>
                </div>

                {!isAssistant && (
                  <div className="w-8 h-8 rounded-full bg-[#F77F00] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5 font-bold text-xs animate-user-msg-in">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>

              {/* Widget Interactivo centrado a ancho completo sin sangría lateral */}
              {m.widgetType && m.widgetType !== 'none' && (
                <div
                  ref={isLatest ? latestWidgetRef : undefined}
                  className={`w-full mx-auto animate-widget-in transition-all duration-300 ${
                    m.isCompleted && !isLatest ? 'opacity-85 hover:opacity-100' : 'opacity-100'
                  }`}
                >
                  {m.widgetType === 'transfer_type' && (
                    <TransferTypeWidget
                      selectedType={m.widgetData?.selectedType || null}
                      onSelectType={onSelectTransferType}
                      isCompleted={m.isCompleted}
                    />
                  )}

                  {m.widgetType === 'recipient_picker' && (
                    <RecipientPickerWidget
                      contacts={contacts}
                      selectedContactId={selectedContact?.id || null}
                      onSelectContact={onSelectRecipient}
                      onSwitchToNewAccount={() => onSelectTransferType('new_account')}
                      isCompleted={m.isCompleted}
                    />
                  )}

                  {m.widgetType === 'new_account_form' && (
                    <NewAccountWidget
                      onConfirmNewAccount={onConfirmNewAccount}
                      onCancel={onCancelNewAccount}
                      isCompleted={m.isCompleted}
                    />
                  )}

                  {m.widgetType === 'recipient_confirm' && selectedContact && (
                    <RecipientConfirmWidget
                      contact={selectedContact}
                      onConfirm={onConfirmRecipient}
                      onReject={onRejectRecipient}
                      isConfirmed={m.isCompleted}
                    />
                  )}

                  {m.widgetType === 'amount_selector' && (
                    <AmountSelectorWidget
                      balance={balance}
                      selectedAmount={amount}
                      onConfirmAmount={onConfirmAmount}
                      isCompleted={m.isCompleted}
                    />
                  )}

                  {m.widgetType === 'pre_auth_summary' && selectedContact && amount && (
                    <SafetySummaryWidget
                      contact={selectedContact}
                      amount={amount}
                      balance={balance}
                      onProceedToAuth={onProceedToAuth}
                      onModify={onModifyDetails}
                      isCompleted={m.isCompleted}
                    />
                  )}

                  {m.widgetType === 'bepass_keypad' && (
                    <BePassWidget
                      onSuccess={onAuthSuccess}
                      onCancel={onAuthCancel}
                      isCompleted={m.isCompleted}
                      externalBiometricAction={!m.isCompleted ? externalBiometricAction : null}
                    />
                  )}

                  {m.widgetType === 'receipt_card' && receipt && (
                    <ReceiptWidget
                      receipt={receipt}
                      onShare={onShareReceipt}
                      onCopy={onCopyReceipt}
                      onNewTransfer={onNewTransfer}
                      onGoHome={onGoHome}
                    />
                  )}

                  {m.widgetType === 'recent_movements' && (
                    <RecentMovementsWidget
                      movements={movements}
                      balance={balance}
                      initialFilter={m.widgetData?.filter || 'todos'}
                      onOpenFullMovements={onOpenFullMovements}
                    />
                  )}

                  {m.widgetType === 'card_block' && (
                    <CardBlockWidget
                      isTemporarilyBlocked={isCardTempBlocked}
                      isPermanentlyBlocked={isCardPermBlocked}
                      onToggleTempBlock={onToggleCardTempBlock}
                      onPermanentBlock={onPermanentCardBlock}
                      onOpenSecurityView={onOpenSecurityView}
                    />
                  )}

                  {m.widgetType === 'pay_services' && (
                    <PayServicesWidget
                      bills={utilityBills}
                      balance={balance}
                      onPayBill={onPayBillInCopilot}
                      onOpenFullPayServices={onOpenFullPayServices}
                    />
                  )}

                  {m.widgetType === 'contrast_confirm' && (
                    <ContrastConfirmWidget
                      currentlyEnabled={highContrast}
                      isCompleted={m.isCompleted}
                      onConfirm={onConfirmContrast}
                      onCancel={onCancelContrast}
                    />
                  )}

                  {m.widgetType === 'voice_switcher' && (
                    <VoiceSwitchWidget
                      currentVoice={assistantVoice}
                      onSelectVoice={onSelectVoice}
                    />
                  )}

                  {m.widgetType === 'logout_confirm' && (
                    <LogoutConfirmWidget
                      isCompleted={m.isCompleted}
                      onConfirmLogout={onConfirmLogout}
                      onStayAndContinue={onStayAfterLogoutPrompt}
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* Indicador suave de "Escribiendo..." mientras el asistente prepara su respuesta */}
        {isAssistantTyping && (
          <div
            ref={latestMessageRef}
            className="flex items-start gap-2 justify-start animate-assistant-msg-in"
            role="status"
            aria-live="polite"
            aria-label="Asistente preparando respuesta"
          >
            <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-xs border mt-0.5 bg-[#102048] text-[#2EC4A4] border-teal-500/40 ring-2 ring-teal-500/20">
              <HelpCircle className="w-4.5 h-4.5 stroke-[2.4]" />
            </div>
            <div className="hc-assistant-bubble bg-[#102048] text-white border border-slate-700/80 rounded-2xl rounded-tl-xs px-4 py-3 shadow-sm flex items-center gap-2.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-2 h-2 rounded-full bg-[#5EEAD4] typing-dot-1" />
                <span className="w-2 h-2 rounded-full bg-[#5EEAD4] typing-dot-2" />
                <span className="w-2 h-2 rounded-full bg-[#5EEAD4] typing-dot-3" />
              </div>
              <span className="text-[13.5px] font-bold text-slate-200/90">
                Escribiendo...
              </span>
            </div>
          </div>
        )}

        <div className="h-2 shrink-0" />
      </div>

      {/* Botón flotante accesible "Paso actual ↓" cuando el usuario sube a leer mensajes anteriores (oculto en el comprobante final para no tapar la fecha/hora) */}
      {showScrollBottomBtn && messages[messages.length - 1]?.widgetType !== 'receipt_card' && (
        <button
          onClick={() => {
            hapticTap();
            scrollToBottom();
          }}
          className="absolute right-4 bottom-4 z-20 flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1B2A73] text-white font-black text-[13.5px] shadow-lg hover:bg-[#142059] transition-all animate-pop-in active:scale-95 cursor-pointer border-2 border-white/40"
          type="button"
          aria-label="Volver al paso actual"
        >
          <span>Paso actual</span>
          <ArrowDown className="w-4 h-4 stroke-[2.5]" />
        </button>
      )}
    </div>
  );
};
