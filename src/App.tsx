/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, ArrowLeft } from 'lucide-react';
import { Header } from './components/Header';
import { AccountCards } from './components/AccountCards';
import { BottomNav } from './components/BottomNav';
import { CopilotTimeline } from './components/CopilotTimeline';
import { DockedVoiceBar } from './components/DockedVoiceBar';
import { LoadingHalo } from './components/LoadingHalo';
import { DraggableFAB } from './components/DraggableFAB';
import { BancoEstadoLogo } from './components/BancoEstadoLogo';
import { MovementsView } from './components/MovementsView';
import { SecurityView, SecuritySubView } from './components/SecurityView';
import { HamburgerMenu } from './components/HamburgerMenu';
import { NativeTransferFlow } from './components/NativeTransferFlow';
import { PayServicesView } from './components/PayServicesView';
import { CardDetailView } from './components/CardDetailView';
import { BiometricActionTrigger } from './components/widgets/BePassWidget';
import { CONTACTS, DEFAULT_ORIGIN_ACCOUNT } from './data/contacts';
import { INITIAL_UTILITY_BILLS, UtilityBill } from './data/services';
import {
  loadStoredBalance,
  saveStoredBalance,
  loadStoredMovements,
  saveStoredMovements,
} from './data/movements';
import {
  TimelineMessage,
  Contact,
  TransactionReceipt,
  AssistantStatus,
  BankMovement,
  MovementFilter,
} from './types';
import {
  norm,
  money,
  spokenMoney,
  rutSpoken,
  firstName,
  extractAmount,
  extractContact,
  yesNo,
  detectIntent,
  hasAny,
  humanizeSpokenText,
  findBestNaturalVoice,
  isSpokenEcho,
  repairNoisyTranscript,
  pickBestTranscriptAlternative,
  scoreTranscriptForContext,
  fetchNaturalSpeechAudio,
  prefetchNaturalSpeechAudio,
} from './utils/speech';
import { hapticTap, hapticConfirm, hapticSuccess, hapticWarning } from './utils/haptics';

export default function App() {
  // Referencia al contenedor de la aplicación para límites del botón desplazable
  const phoneContainerRef = useRef<HTMLDivElement>(null);

  // Estado de saldos (inicia siempre en $100.000 al recargar la página), movimientos y vista activa
  const [balance, setBalance] = useState<number>(100000);
  const [movements, setMovements] = useState<BankMovement[]>(() => loadStoredMovements());
  const [showMovementsView, setShowMovementsView] = useState(false);
  const [showSecurityView, setShowSecurityView] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showNativeTransfer, setShowNativeTransfer] = useState(false);
  const [showPayServicesView, setShowPayServicesView] = useState(false);
  const [showCardDetailView, setShowCardDetailView] = useState(false);
  const [returnToCardDetail, setReturnToCardDetail] = useState(false);
  const [securityInitialSubView, setSecurityInitialSubView] = useState<SecuritySubView>('menu');
  const [utilityBills, setUtilityBills] = useState<UtilityBill[]>(INITIAL_UTILITY_BILLS);
  const [isCardTempBlocked, setIsCardTempBlocked] = useState(false);
  const [isCardPermBlocked, setIsCardPermBlocked] = useState(false);
  const [assistantVoice, setAssistantVoice] = useState<'es-CL-CatalinaNeural' | 'es-CL-LorenzoNeural'>('es-CL-CatalinaNeural');
  const assistantVoiceRef = useRef<'es-CL-CatalinaNeural' | 'es-CL-LorenzoNeural'>('es-CL-CatalinaNeural');
  const [slowSpeech, setSlowSpeech] = useState(false);
  const slowSpeechRef = useRef(false);
  const [fontSizeMode, setFontSizeMode] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [pendingBillToPay, setPendingBillToPay] = useState<UtilityBill | null>(null);
  const pendingBillToPayRef = useRef<UtilityBill | null>(null);

  useEffect(() => {
    assistantVoiceRef.current = assistantVoice;
  }, [assistantVoice]);

  useEffect(() => {
    slowSpeechRef.current = slowSpeech;
  }, [slowSpeech]);

  useEffect(() => {
    const scale = fontSizeMode === 'xlarge' ? '116%' : fontSizeMode === 'large' ? '108%' : '100%';
    document.documentElement.style.fontSize = scale;
    return () => {
      document.documentElement.style.fontSize = '100%';
    };
  }, [fontSizeMode]);

  useEffect(() => {
    pendingBillToPayRef.current = pendingBillToPay;
  }, [pendingBillToPay]);
  const [movementsFilter, setMovementsFilter] = useState<MovementFilter>('todos');
  const [highContrast, setHighContrast] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('be_high_contrast') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    saveStoredBalance(balance);
  }, [balance]);

  useEffect(() => {
    saveStoredMovements(movements);
  }, [movements]);

  // Precargar audios frecuentes de la voz neuronal chilena (Catalina) en segundo plano para respuesta instantánea (0ms)
  useEffect(() => {
    prefetchNaturalSpeechAudio([
      '¡Hola!, Qué gusto saludarte. Soy tu asistente de BancoEstado y estoy aquí para acompañarte paso a paso con total calma. Antes de empezar, recuerda hacer esto en un lugar tranquilo y seguro, como tu casa o una habitación privada, y no en la calle, para que tengas completa seguridad.',
      '¿Qué te gustaría hacer hoy?, Puedes decirme por ejemplo quiero transferir dinero, o consultar tu saldo.',
      'Con gusto te acompaño a transferir. ¿A quién le enviaremos dinero hoy?',
      'Excelente. Aquí tienes tus contactos guardados. ¿A quién le transferimos hoy?',
      'Con gusto, abriendo tus saldos y movimientos.',
    ]);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem('be_high_contrast', String(highContrast));
    } catch {
      // Ignorar si localStorage no está disponible
    }
    document.documentElement.classList.toggle('high-contrast', highContrast);
    document.documentElement.setAttribute('data-high-contrast', highContrast ? 'true' : 'false');
    return () => {
      document.documentElement.classList.remove('high-contrast');
      document.documentElement.removeAttribute('data-high-contrast');
    };
  }, [highContrast]);

  // Modo Copiloto Asistido: true cuando se abre el asistente
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const isCopilotOpenRef = useRef(false);
  useEffect(() => {
    isCopilotOpenRef.current = isCopilotOpen;
  }, [isCopilotOpen]);

  // Control de flujo de bienvenida y barge-in del usuario
  const welcomeActiveRef = useRef<boolean>(false);

  // Control estricto anti-eco acústico y auto-escucha
  const lastSpeechEndedAtRef = useRef<number>(0);
  const recentSpokenListRef = useRef<string[]>([]);

  // Datos de la transacción en curso
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [amount, setAmount] = useState<number | null>(null);
  const [receipt, setReceipt] = useState<TransactionReceipt | null>(null);
  const selectedContactRef = useRef<Contact | null>(null);
  const amountRef = useRef<number | null>(null);
  useEffect(() => {
    selectedContactRef.current = selectedContact;
    amountRef.current = amount;
  }, [selectedContact, amount]);

  // Estado del motor de voz y asistente
  const [assistantStatus, setAssistantStatus] = useState<AssistantStatus>('idle');
  const [assistantStatusText, setAssistantStatusText] = useState('TOCA PARA HABLAR');
  const [heardText, setHeardText] = useState('');
  const [isMicBlocked, setIsMicBlocked] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isLoadingHalo, setIsLoadingHalo] = useState(false);

  // Referencias de audio y reconocimiento
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const speechGenerationRef = useRef(0);
  const isSpeakingRef = useRef(false);
  const isListeningRef = useRef(false);
  const recognitionRef = useRef<any>(null);
  const currentUtterFinishRef = useRef<(() => void) | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const toastTimerRef = useRef<any>(null);
  const startListeningRef = useRef<(force?: boolean) => void>(() => {});
  const handleUserUtteranceRef = useRef<(raw: string) => Promise<void>>(async () => {});
  const idSeqRef = useRef(0);
  const createUniqueId = useCallback((prefix: string) => {
    idSeqRef.current += 1;
    return `${prefix}-${Date.now()}-${idSeqRef.current}`;
  }, []);

  // Hilo de mensajes interactivos (Timeline) para el Modo Copiloto Asistido
  // Comienza con el saludo cálido inicial del Asistente
  const [messages, setMessages] = useState<TimelineMessage[]>([
    {
      id: 'welcome-greeting',
      sender: 'assistant',
      text: '¡Hola! Qué gusto saludarte. Soy tu asistente de BancoEstado y estoy aquí para acompañarte paso a paso con total calma.',
      spokenText:
        '¡Hola!, Qué gusto saludarte. Soy tu asistente de BancoEstado y estoy aquí para acompañarte paso a paso con total calma.',
      timestamp: 'Ahora',
      widgetType: 'none',
    },
  ]);

  const [biometricTrigger, setBiometricTrigger] = useState<BiometricActionTrigger | null>(null);
  const latestWidgetTypeRef = useRef<TimelineMessage['widgetType']>('none');
  useEffect(() => {
    const last = messages[messages.length - 1];
    latestWidgetTypeRef.current = last?.widgetType || 'none';
  }, [messages]);

  // Toast de retroalimentación
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3400);
  }, []);

  // Transición corporativa BancoEstado (1.25 segundos)
  const showHalo = useCallback((durationMs = 1250) => {
    const ms = Math.max(durationMs, 1250);
    return new Promise<void>((resolve) => {
      setIsLoadingHalo(true);
      setTimeout(() => {
        setIsLoadingHalo(false);
        resolve();
      }, ms);
    });
  }, []);

  // Abrir vista oficial Saldos y movimientos
  const handleOpenMovements = useCallback((initialFilter: MovementFilter = 'todos') => {
    setMovementsFilter(initialFilter);
    setIsCopilotOpen(false);
    setShowSecurityView(false);
    setShowMovementsView(true);
  }, []);

  const handleToggleHighContrast = useCallback(() => {
    setHighContrast((prev) => {
      const next = !prev;
      showToast(
        next
          ? 'Contraste Alto activado para mayor legibilidad.'
          : 'Contraste Alto desactivado.'
      );
      return next;
    });
  }, [showToast]);

  // Configuración de la voz más humana y natural disponible en el dispositivo
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const updateVoices = () => {
      const vs = window.speechSynthesis.getVoices() || [];
      const best = findBestNaturalVoice(vs);
      if (best) {
        voiceRef.current = best;
      }
    };

    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;
  }, []);

  // Interrupción inmediata de voz (Barge-In) universal para Audio y SpeechSynthesis
  const cancelSpeech = useCallback(() => {
    speechGenerationRef.current += 1;
    lastSpeechEndedAtRef.current = Date.now();
    isSpeakingRef.current = false;

    // 1. Detener elemento de audio HTML5 de inmediato si existiera
    if (audioElementRef.current) {
      try {
        audioElementRef.current.pause();
        audioElementRef.current.currentTime = 0;
        audioElementRef.current.onended = null;
        audioElementRef.current.onerror = null;
        audioElementRef.current.removeAttribute('src');
        audioElementRef.current.load();
      } catch (err) {
        console.warn(err);
      }
      audioElementRef.current = null;
    }

    // 2. Desconectar callbacks de la utterance activa antes de cancelar
    if (activeUtteranceRef.current) {
      activeUtteranceRef.current.onend = null;
      activeUtteranceRef.current.onerror = null;
      activeUtteranceRef.current = null;
    }

    // 3. Detener síntesis de voz nativa SpeechSynthesis solo si está activa o pendiente
    if ('speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch (err) {
        console.warn(err);
      }
    }

    // 4. Resolver y limpiar cualquier promesa pendiente de speak()
    if (currentUtterFinishRef.current) {
      const finish = currentUtterFinishRef.current;
      currentUtterFinishRef.current = null;
      finish();
    }
  }, []);

  // Detener escucha inmediatamente
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onstart = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch (err) {
        console.warn(err);
      }
      recognitionRef.current = null;
    }
    isListeningRef.current = false;
  }, []);

  // Síntesis de voz garantizada, pausada (0.90x) y clara para adultos mayores (58–79 años)
  const speak = useCallback(
    async (displayText: string, spokenText?: string) => {
      // 1. Detener escucha activa antes de hablar para evitar eco acústico
      stopListening();

      const wasSynthBusy =
        isSpeakingRef.current ||
        Boolean(audioElementRef.current) ||
        Boolean(currentUtterFinishRef.current) ||
        ('speechSynthesis' in window &&
          (window.speechSynthesis.speaking || window.speechSynthesis.pending));

      if (wasSynthBusy) {
        cancelSpeech();
      }

      // Identificador único de turno de voz: invalida cualquier petición o audio anterior en vuelo
      const myGen = ++speechGenerationRef.current;

      const rawText = spokenText || displayText;
      const textToSpeak = humanizeSpokenText(rawText);

      // Registrar en el historial reciente para anulación de eco
      recentSpokenListRef.current = [
        textToSpeak,
        ...recentSpokenListRef.current.slice(0, 5),
      ];

      isSpeakingRef.current = true;
      setAssistantStatus('speaking');
      setAssistantStatusText('ASISTENTE HABLANDO');

      return new Promise<void>((resolve) => {
        if (!('speechSynthesis' in window)) {
          isSpeakingRef.current = false;
          lastSpeechEndedAtRef.current = Date.now();
          setAssistantStatus('idle');
          setAssistantStatusText('TOCA PARA HABLAR');
          resolve();
          return;
        }

        const startUtterance = () => {
          if (!isSpeakingRef.current || myGen !== speechGenerationRef.current) {
            resolve();
            return;
          }

          let finished = false;
          let safetyTimer: ReturnType<typeof setTimeout> | null = null;
          let keepAliveInterval: ReturnType<typeof setInterval> | null = null;

          const finish = () => {
            if (finished) return;
            finished = true;
            if (safetyTimer) clearTimeout(safetyTimer);
            if (keepAliveInterval) clearInterval(keepAliveInterval);
            if (myGen === speechGenerationRef.current) {
              activeUtteranceRef.current = null;
              isSpeakingRef.current = false;
              lastSpeechEndedAtRef.current = Date.now();
              currentUtterFinishRef.current = null;
              setAssistantStatus('idle');
              setAssistantStatusText('TOCA PARA HABLAR');
            }
            resolve();
          };

          currentUtterFinishRef.current = finish;

          const launchSpeech = (useFallbackDefaultVoice: boolean) => {
            if (finished || !isSpeakingRef.current || myGen !== speechGenerationRef.current) return;

            try {
              if (window.speechSynthesis.paused) {
                window.speechSynthesis.resume();
              }
            } catch {
              // Ignorar
            }

            const utter = new SpeechSynthesisUtterance(textToSpeak);
            activeUtteranceRef.current = utter; // Evita garbage-collection en V8 mientras habla

            // Velocidad pausada y clara (0.90x normal / 0.78x modo lento) para adultos mayores
            utter.rate = slowSpeechRef.current ? 0.78 : 0.9;
            utter.pitch = 1.0;
            utter.volume = 1.0;

            if (!useFallbackDefaultVoice) {
              const vs = window.speechSynthesis.getVoices() || [];
              const best = voiceRef.current || findBestNaturalVoice(vs);
              if (best) {
                utter.voice = best;
                utter.lang = best.lang || 'es-CL';
              } else {
                const anyEs = vs.find(
                  (v) =>
                    v.lang &&
                    (v.lang.toLowerCase().startsWith('es') ||
                      v.lang.toLowerCase().includes('spa'))
                );
                if (anyEs) {
                  utter.voice = anyEs;
                  utter.lang = anyEs.lang;
                } else {
                  utter.lang = 'es-CL';
                }
              }
            } else {
              // Voz nativa base en español sin forzar objeto externo
              utter.lang = 'es-CL';
            }

            utter.onend = () => {
              finish();
            };

            utter.onerror = (e: any) => {
              const errCode = e?.error || '';
              if (errCode === 'canceled' || errCode === 'interrupted') {
                finish();
                return;
              }
              // Si la voz seleccionada falló (ej. voz online sin red), reintentar de inmediato con la voz base del sistema
              if (!useFallbackDefaultVoice && isSpeakingRef.current && !finished) {
                launchSpeech(true);
                return;
              }
              console.warn('SpeechSynthesis error:', e);
              finish();
            };

            try {
              window.speechSynthesis.speak(utter);
              if (window.speechSynthesis.paused) {
                window.speechSynthesis.resume();
              }
            } catch (err) {
              console.warn('SpeechSynthesis speak failed:', err);
              finish();
            }
          };

          // Keep-alive para evitar que Chromium pause locuciones largas a velocidad 0.90x
          keepAliveInterval = setInterval(() => {
            if (!isSpeakingRef.current || finished) {
              if (keepAliveInterval) clearInterval(keepAliveInterval);
              return;
            }
            try {
              if (window.speechSynthesis.paused) {
                window.speechSynthesis.resume();
              }
            } catch {
              // Ignorar
            }
          }, 1000);

          safetyTimer = setTimeout(
            finish,
            Math.max(5000, 2600 + textToSpeak.length * 115)
          );

          launchSpeech(false);
        };

        const runBrowserFallback = () => {
          if (!isSpeakingRef.current || myGen !== speechGenerationRef.current) {
            resolve();
            return;
          }
          if (wasSynthBusy) {
            setTimeout(startUtterance, 60);
          } else {
            startUtterance();
          }
        };

        // Usar voz neuronal chilena activa (Catalina o Lorenzo) desde /api/tts;
        // si no hay conexión o falla la reproducción, usar la voz nativa del navegador.
        fetchNaturalSpeechAudio(
          textToSpeak,
          assistantVoiceRef.current,
          slowSpeechRef.current ? '-22%' : '-8%'
        )
          .then((audioUrl) => {
            if (!isSpeakingRef.current || myGen !== speechGenerationRef.current) {
              resolve();
              return;
            }
            if (!audioUrl) {
              runBrowserFallback();
              return;
            }

            // Garantizar que ningún otro audio o síntesis siga sonando antes de reproducir
            if (audioElementRef.current) {
              try {
                audioElementRef.current.pause();
                audioElementRef.current.currentTime = 0;
              } catch {
                // Ignorar
              }
              audioElementRef.current = null;
            }
            if ('speechSynthesis' in window) {
              try {
                if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
                  window.speechSynthesis.cancel();
                }
              } catch {
                // Ignorar
              }
            }

            let finished = false;
            const finishAudio = () => {
              if (finished) return;
              finished = true;
              if (myGen === speechGenerationRef.current) {
                audioElementRef.current = null;
                isSpeakingRef.current = false;
                lastSpeechEndedAtRef.current = Date.now();
                currentUtterFinishRef.current = null;
                setAssistantStatus('idle');
                setAssistantStatusText('TOCA PARA HABLAR');
              }
              resolve();
            };

            currentUtterFinishRef.current = finishAudio;
            const audio = new Audio(audioUrl);
            audioElementRef.current = audio;
            audio.onended = finishAudio;
            audio.onerror = () => {
              if (finished || myGen !== speechGenerationRef.current) return;
              audioElementRef.current = null;
              currentUtterFinishRef.current = null;
              runBrowserFallback();
            };

            audio.play().catch(() => {
              if (finished || myGen !== speechGenerationRef.current) return;
              audioElementRef.current = null;
              currentUtterFinishRef.current = null;
              runBrowserFallback();
            });
          })
          .catch(() => {
            if (!isSpeakingRef.current || myGen !== speechGenerationRef.current) {
              resolve();
              return;
            }
            runBrowserFallback();
          });
      });
    },
    [cancelSpeech, stopListening]
  );

  // Iniciar reconocimiento de voz con auto-recuperación y filtro anti-eco
  const startListening = useCallback(
    (force = false) => {
      // Si no es una llamada forzada (por pulsar el botón de mic) y el asistente aún habla, esperar
      if (!force && isSpeakingRef.current) return;

      if (force) {
        cancelSpeech();
      }

      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null;

      if (!SpeechRecognition) {
        showToast('El navegador no tiene disponible el reconocimiento de voz.');
        return;
      }

      // Detener cualquier instancia previa para evitar conflictos de estado
      if (recognitionRef.current) {
        try {
          recognitionRef.current.onstart = null;
          recognitionRef.current.onresult = null;
          recognitionRef.current.onerror = null;
          recognitionRef.current.onend = null;
          recognitionRef.current.abort();
        } catch {
          // Ignorar
        }
        recognitionRef.current = null;
      }

      try {
        const rec = new SpeechRecognition();
        rec.lang = 'es-CL';
        rec.continuous = false;
        rec.interimResults = true;
        rec.maxAlternatives = 5;

        const getVoiceContext = () => ({
          widgetType: latestWidgetTypeRef.current,
          hasSelectedContact: Boolean(selectedContactRef.current),
          hasAmount: Boolean(amountRef.current),
        });

        let hasHandledFinal = false;
        let bestInterimCandidate = '';
        let bestInterimScore = -1;

        rec.onstart = () => {
          isListeningRef.current = true;
          hasHandledFinal = false;
          bestInterimCandidate = '';
          bestInterimScore = -1;
          setAssistantStatus('listening');
          setAssistantStatusText('TE ESCUCHO CON CALMA…');
          setIsMicBlocked(false);
        };

        rec.onresult = (e: any) => {
          if (hasHandledFinal) return;

          const ctx = getVoiceContext();
          const finalAlts: string[] = [];
          const interimAlts: string[] = [];
          let hasAnyFinal = false;

          for (let k = 0; k < 5; k++) {
            let fAcc = '';
            let iAcc = '';
            for (let i = 0; i < e.results.length; i++) {
              const res = e.results[i];
              const alt = res[k]?.transcript || res[0]?.transcript || '';
              if (res.isFinal) {
                hasAnyFinal = true;
                fAcc += alt + ' ';
              } else {
                iAcc += alt + ' ';
              }
            }
            if (fAcc.trim()) finalAlts.push(fAcc.trim());
            if (iAcc.trim()) interimAlts.push(iAcc.trim());
          }

          const bestFinal = hasAnyFinal
            ? pickBestTranscriptAlternative(finalAlts, ctx, recentSpokenListRef.current)
            : { text: '', score: 0 };
          const bestInterim = !hasAnyFinal
            ? pickBestTranscriptAlternative(interimAlts, ctx, recentSpokenListRef.current)
            : { text: '', score: 0 };

          const candidate = (bestFinal.text || bestInterim.text || '').trim();
          if (!candidate) return;

          // Barge-In por Voz: si el usuario interrumpe hablando mientras el asistente emitía sonido,
          // detener instantáneamente cualquier audio o proceso de SpeechSynthesis antes de continuar
          if (isSpeakingRef.current) {
            if (!isSpokenEcho(candidate, recentSpokenListRef.current)) {
              cancelSpeech();
            } else {
              return;
            }
          }

          // Filtro estricto contra eco acústico
          if (isSpokenEcho(candidate, recentSpokenListRef.current)) {
            return;
          }

          if (hasAnyFinal && bestFinal.text) {
            hasHandledFinal = true;
            welcomeActiveRef.current = false;
            try {
              rec.stop();
            } catch {
              // Ignorar
            }
            // Detener cualquier síntesis residual de inmediato antes de procesar el comando
            cancelSpeech();
            setHeardText(bestFinal.text);
            handleUserUtteranceRef.current(bestFinal.text);
          } else if (bestInterim.text) {
            setHeardText(bestInterim.text);
            if (
              bestInterim.score > bestInterimScore ||
              (bestInterim.score === bestInterimScore &&
                bestInterim.text.length >= bestInterimCandidate.length)
            ) {
              bestInterimScore = bestInterim.score;
              bestInterimCandidate = bestInterim.text;
            }
          }
        };

        rec.onerror = (e: any) => {
          isListeningRef.current = false;
          if (e.error === 'no-speech') {
            if (!hasHandledFinal) {
              showToast('No alcancé a escucharte bien. Acércate un poco al micrófono e intenta de nuevo.');
            }
            if (!isSpeakingRef.current) {
              setAssistantStatus('idle');
              setAssistantStatusText('TOCA PARA HABLAR');
            }
            return;
          }
          if (e.error === 'aborted') {
            if (!isSpeakingRef.current) {
              setAssistantStatus('idle');
              setAssistantStatusText('TOCA PARA HABLAR');
            }
            return;
          }
          if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
            setIsMicBlocked(true);
          }
          setAssistantStatus('idle');
          setAssistantStatusText('TOCA PARA HABLAR');
        };

        rec.onend = () => {
          isListeningRef.current = false;
          // Rescate automático si el ruido ambiente cortó el reconocimiento antes de emitir cierre final
          if (!hasHandledFinal && bestInterimCandidate) {
            const ctx = getVoiceContext();
            const rescued = repairNoisyTranscript(bestInterimCandidate, ctx);
            const rescuedScore = scoreTranscriptForContext(rescued, ctx);
            if (rescued && !isSpokenEcho(rescued, recentSpokenListRef.current) && rescuedScore >= 25) {
              hasHandledFinal = true;
              welcomeActiveRef.current = false;
              cancelSpeech();
              setHeardText(rescued);
              handleUserUtteranceRef.current(rescued);
              return;
            }
            if (bestInterimCandidate.trim().length >= 3) {
              showToast('Había algo de ruido ambiente. ¿Puedes repetirlo un poco más cerca?');
            }
          }
          if (!isSpeakingRef.current) {
            setAssistantStatus('idle');
            setAssistantStatusText('TOCA PARA HABLAR');
          }
        };

        recognitionRef.current = rec;
        rec.start();
      } catch (err) {
        console.warn('Error en SpeechRecognition:', err);
        setAssistantStatus('idle');
        setAssistantStatusText('TOCA PARA HABLAR');
      }
    },
    [cancelSpeech, showToast]
  );

  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  // Agregar mensaje del usuario a la conversación
  const appendUserMessage = useCallback(
    (text: string) => {
      const newMsg: TimelineMessage = {
        id: createUniqueId('user'),
        sender: 'user',
        text,
        timestamp: 'Ahora',
      };
      setMessages((prev) => [...prev, newMsg]);
    },
    [createUniqueId]
  );

  // Agregar mensaje del asistente a la conversación
  // Al terminar de hablar, permanece en espera tranquila ("TOCA PARA HABLAR") sin grabar automáticamente
  const appendAssistantMessage = useCallback(
    async (
      text: string,
      spokenText?: string,
      widgetType: any = 'none',
      widgetData?: any
    ) => {
      const newMsg: TimelineMessage = {
        id: createUniqueId('asst'),
        sender: 'assistant',
        text,
        spokenText: spokenText || text,
        timestamp: 'Ahora',
        widgetType,
        widgetData,
      };

      setMessages((prev) => [...prev, newMsg]);
      await speak(text, spokenText);

      // Para adultos mayores (58–79 años): NO iniciar grabación automática al terminar el texto.
      // El micrófono queda en reposo esperando que el usuario presione el botón cuando esté listo.
      if (!isSpeakingRef.current && !isListeningRef.current) {
        setAssistantStatus('idle');
        setAssistantStatusText('TOCA PARA HABLAR');
      }
    },
    [createUniqueId, speak]
  );

  // Marcar widgets anteriores como completados
  const markLatestWidgetCompleted = useCallback(() => {
    setMessages((prev) =>
      prev.map((m) => (m.widgetType !== 'none' ? { ...m, isCompleted: true } : m))
    );
  }, []);

  // Abrir Copiloto Asistido: Comienza con ¡Hola!, hace una pausa tranquila de 1.8s y luego pregunta qué le gustaría hacer
  const handleOpenCopilot = useCallback(async () => {
    hapticTap();
    setIsCopilotOpen(true);
    isCopilotOpenRef.current = true;
    setSelectedContact(null);
    setAmount(null);
    setReceipt(null);

    // Activamos la bandera de bienvenida inicial
    welcomeActiveRef.current = true;

    // 1. Mensaje de bienvenida inicial ("¡Hola!") con recordatorio amigable de entorno seguro
    const greetingMsg: TimelineMessage = {
      id: createUniqueId('welcome'),
      sender: 'assistant',
      text: '¡Hola! Qué gusto saludarte. Soy tu asistente de BancoEstado y estoy aquí para acompañarte paso a paso con total calma.\n\nAntes de empezar, recuerda hacer tus operaciones en un lugar tranquilo y seguro —como tu casa o una habitación privada— y no en la calle, para que tengas completa seguridad.',
      spokenText:
        '¡Hola!, Qué gusto saludarte. Soy tu asistente de BancoEstado y estoy aquí para acompañarte paso a paso con total calma. Antes de empezar, recuerda hacer esto en un lugar tranquilo y seguro, como tu casa o una habitación privada, y no en la calle, para que tengas completa seguridad.',
      timestamp: 'Ahora',
      widgetType: 'none',
    };

    setMessages([greetingMsg]);

    // 2. El asistente pronuncia de inmediato el saludo de bienvenida
    await speak(greetingMsg.text, greetingMsg.spokenText);

    // Si el usuario interrumpió (apretó el micrófono, habló o seleccionó algo),
    // no se muestra ni se dice la frase de cortesía secundaria
    if (!welcomeActiveRef.current || !isCopilotOpenRef.current) return;

    // 3. Pausa tranquila de 1.8 segundos (entre 1.5 y 2s) para que el adulto mayor asimile con calma
    await new Promise((r) => setTimeout(r, 1800));

    if (!welcomeActiveRef.current || !isCopilotOpenRef.current) return;

    // 4. Aparece y se pronuncia la pregunta de "¿Qué te gustaría hacer hoy?"
    await appendAssistantMessage(
      '¿Qué te gustaría hacer hoy?\n\nPuedes decirme por ejemplo: “Quiero transferir dinero” o “¿Cuál es mi saldo?”\n\nO toca una de las opciones sugeridas abajo:',
      '¿Qué te gustaría hacer hoy?, Puedes decirme por ejemplo quiero transferir dinero, o consultar tu saldo.',
      'none'
    );
  }, [createUniqueId, speak, appendAssistantMessage]);

  // Iniciar transferencia: Despliega las opciones acordadas (A un contacto guardado o Cuenta nueva)
  const handleStartTransfer = useCallback(async () => {
    hapticTap();
    welcomeActiveRef.current = false;
    cancelSpeech();
    stopListening();
    setSelectedContact(null);
    setAmount(null);
    setReceipt(null);
    setIsCopilotOpen(true);
    markLatestWidgetCompleted();
    appendUserMessage('Quiero transferir dinero');
    await showHalo(350);

    await appendAssistantMessage(
      '¡Con gusto te acompaño a transferir! ¿A quién le enviaremos dinero hoy?',
      'Con gusto te acompaño a transferir. ¿A quién le enviaremos dinero hoy?',
      'transfer_type'
    );
  }, [markLatestWidgetCompleted, appendUserMessage, showHalo, appendAssistantMessage, cancelSpeech, stopListening]);

  // PASO 1: Selección de Destino de Transferencia (Contacto Guardado o Cuenta Nueva)
  const handleSelectTransferType = useCallback(
    async (type: 'saved_contact' | 'new_account' | string) => {
      hapticTap();
      cancelSpeech();
      markLatestWidgetCompleted();

      if (type === 'saved_contact' || type === 'third_party') {
        appendUserMessage('A un contacto guardado');
        await showHalo(350);

        await appendAssistantMessage(
          'Excelente. Aquí tienes tus contactos guardados. ¿A quién le transferimos hoy? Puedes tocar a la persona o decir su nombre con tu voz:',
          'Excelente. Aquí tienes tus contactos guardados. ¿A quién le transferimos hoy?',
          'recipient_picker'
        );
      } else if (type === 'new_account') {
        appendUserMessage('A una cuenta nueva');
        await showHalo(350);

        await appendAssistantMessage(
          'De acuerdo. Ingresa con calma los datos del nuevo destinatario. Te acompañaré a verificar todo antes de autorizar:',
          'De acuerdo. Ingresa con calma los datos del nuevo destinatario. Te acompañaré a verificar todo antes de autorizar.',
          'new_account_form'
        );
      }
    },
    [cancelSpeech, markLatestWidgetCompleted, appendUserMessage, showHalo, appendAssistantMessage]
  );

  // PASO 2: Selección de Destinatario
  const handleSelectRecipient = useCallback(
    async (contact: Contact) => {
      hapticTap();
      cancelSpeech();
      setSelectedContact(contact);
      markLatestWidgetCompleted();

      appendUserMessage(`A ${contact.name}`);
      await showHalo(350);

      const msgText = `Perfecto. Seleccionaste a ${contact.name}.\n\nVerifiquemos juntos con calma sus datos oficiales:\n• RUT: ${contact.rut}\n• Banco: ${contact.bank}\n• Cuenta: ${contact.account}\n\n¿Es la persona exacta que buscas?`;
      const msgSpoken = `Perfecto. Seleccionaste a ${contact.name}. RUT ${rutSpoken(
        contact.rut
      )}, en ${contact.bank}. ¿Es la persona exacta que buscas?`;

      await appendAssistantMessage(msgText, msgSpoken, 'recipient_confirm');
    },
    [cancelSpeech, markLatestWidgetCompleted, appendUserMessage, showHalo, appendAssistantMessage]
  );

  // Manejo de confirmación o cancelación de nueva cuenta
  const handleConfirmNewAccount = useCallback(
    async (newContact: Contact) => {
      await handleSelectRecipient(newContact);
    },
    [handleSelectRecipient]
  );

  const handleCancelNewAccount = useCallback(async () => {
    hapticTap();
    cancelSpeech();
    markLatestWidgetCompleted();
    appendUserMessage('Cancelar ingreso de cuenta nueva');
    await showHalo(250);

    await appendAssistantMessage(
      'No hay problema. ¿A quién le enviaremos dinero hoy? Puedes elegir a un contacto guardado:',
      'No hay problema. ¿A quién le enviaremos dinero hoy? Puedes elegir a un contacto guardado.',
      'transfer_type'
    );
  }, [cancelSpeech, markLatestWidgetCompleted, appendUserMessage, showHalo, appendAssistantMessage]);

  // PASO 3: Confirmación de Destinatario
  const handleConfirmRecipient = useCallback(async () => {
    hapticConfirm();
    cancelSpeech();
    markLatestWidgetCompleted();

    appendUserMessage('✓ Sí, es la persona correcta');
    await showHalo(350);

    const msgText = `¡Muy bien! Ahora, ¿cuánto dinero quieres transferirle a ${firstName(
      selectedContact?.name || ''
    )}?\n\nPuedes tocar el monto para escribirlo, elegir una ficha sugerida abajo o decírmelo en voz alta (por ejemplo: “treinta mil pesos”):`;
    const msgSpoken = `Muy bien. Ahora, ¿cuánto dinero quieres transferirle a ${firstName(
      selectedContact?.name || ''
    )}? Puedes tocar el monto para escribirlo, elegir una opción o decírmelo.`;

    await appendAssistantMessage(msgText, msgSpoken, 'amount_selector');
  }, [cancelSpeech, markLatestWidgetCompleted, appendUserMessage, showHalo, selectedContact, appendAssistantMessage]);

  const handleRejectRecipient = useCallback(async () => {
    hapticWarning();
    cancelSpeech();
    setSelectedContact(null);
    markLatestWidgetCompleted();

    appendUserMessage('No, buscar a otra persona');
    await showHalo(300);

    await appendAssistantMessage(
      'De acuerdo, dime a quién quieres transferir o elígelo en la lista:',
      'De acuerdo, dime a quién quieres transferir o elígelo en la lista:',
      'recipient_picker'
    );
  }, [cancelSpeech, markLatestWidgetCompleted, appendUserMessage, showHalo, appendAssistantMessage]);

  // PASO 4: Confirmación del Monto
  const handleConfirmAmount = useCallback(
    async (confirmedAmount: number) => {
      hapticTap();
      cancelSpeech();
      markLatestWidgetCompleted();

      appendUserMessage(`${money(confirmedAmount)} pesos`);
      await showHalo(300);

      if (confirmedAmount > balance) {
        hapticWarning();
        const overText = `Tu saldo disponible en CuentaRUT es de ${money(balance)}, así que ${money(
          confirmedAmount
        )} supera lo que tienes en tu cuenta.\n\nElige o dime un monto menor para continuar con calma:`;
        const overSpoken = `Tu saldo disponible es de ${spokenMoney(balance)}, así que ${spokenMoney(
          confirmedAmount
        )} supera lo que tienes. Elige o dime un monto menor.`;
        await appendAssistantMessage(overText, overSpoken, 'amount_selector');
        return;
      }

      setAmount(confirmedAmount);
      const remaining = balance - confirmedAmount;
      const recipientFullName = selectedContact?.name || 'tu destinatario';
      const recipientShortName = firstName(selectedContact?.name || '') || 'tu destinatario';
      const msgText = `Perfecto. ¿Confirmas entonces que vamos a enviar ${money(
        confirmedAmount
      )} a ${recipientFullName}?\n\nTu saldo restante en CuentaRUT será de ${money(
        remaining
      )}. Revisemos juntos este resumen con calma antes de confirmar con tu clave de seguridad:`;
      const msgSpoken = `¿Confirmas entonces que vamos a enviar ${spokenMoney(
        confirmedAmount
      )} a ${recipientShortName}? Tu saldo restante en CuentaRUT será de ${spokenMoney(
        remaining
      )}. Revisa el resumen con calma y dime si confirmamos para pasar a tu clave de seguridad.`;

      await appendAssistantMessage(msgText, msgSpoken, 'pre_auth_summary');
    },
    [cancelSpeech, markLatestWidgetCompleted, appendUserMessage, showHalo, balance, selectedContact, appendAssistantMessage]
  );

  // PASO 5: Ir a Confirmación con Clave de Seguridad, Rostro o Huella
  const handleProceedToAuth = useCallback(async () => {
    hapticTap();
    cancelSpeech();
    markLatestWidgetCompleted();
    setBiometricTrigger(null);

    appendUserMessage('Confirmar con tu clave de seguridad');
    await showHalo(300);

    const msgText =
      'Para tu tranquilidad, confirma esta operación ingresando tu clave de seguridad de 6 dígitos.\n\nSi prefieres, también puedes usar los botones de verificar con tu cara o huella digital abajo:';
    const msgSpoken =
      'Para tu tranquilidad, confirma esta operación ingresando tu clave de seguridad de 6 dígitos, o tocando verificar con tu cara o tu huella digital.';

    await appendAssistantMessage(msgText, msgSpoken, 'bepass_keypad');
  }, [cancelSpeech, markLatestWidgetCompleted, appendUserMessage, showHalo, appendAssistantMessage]);

  const handleModifyDetails = useCallback(async () => {
    hapticTap();
    cancelSpeech();
    markLatestWidgetCompleted();

    appendUserMessage('Modificar monto o datos');
    await showHalo(300);

    await appendAssistantMessage(
      'Revisemos el monto. ¿Cuánto dinero prefieres transferir?',
      'Revisemos el monto. ¿Cuánto dinero prefieres transferir?',
      'amount_selector'
    );
  }, [cancelSpeech, markLatestWidgetCompleted, appendUserMessage, showHalo, appendAssistantMessage]);

  // PASO 6: Éxito y Generación de Comprobante
  const handleAuthSuccess = useCallback(async () => {
    hapticSuccess();
    cancelSpeech();
    markLatestWidgetCompleted();

    // Si hay un pago de servicio pendiente de autorización BE Pass / BE Face
    const billToPay = pendingBillToPayRef.current;
    if (billToPay) {
      pendingBillToPayRef.current = null;
      setPendingBillToPay(null);

      const newBalance = Math.max(0, balance - billToPay.amount);
      setBalance(newBalance);
      setUtilityBills((prev) =>
        prev.map((b) => (b.id === billToPay.id ? { ...b, paid: true } : b))
      );

      const now = new Date();
      const pad = (n: number) => (n < 10 ? '0' : '') + n;
      const dateStr = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} · ${pad(
        now.getHours()
      )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      const opStr = String(8000000 + Math.floor(Math.random() * 999999));

      setReceipt({
        amount: billToPay.amount,
        destName: `${billToPay.alias} (${billToPay.provider})`,
        destRut: `N° Cliente ${billToPay.clientNumber}`,
        destBank: 'Pago de Servicios',
        destAccount: billToPay.category,
        sourceAccount: DEFAULT_ORIGIN_ACCOUNT,
        date: dateStr,
        opNumber: opStr,
      });

      setMovements((prev) => [
        {
          id: createUniqueId('mov_bill'),
          type: 'cargo',
          title: `Pago ${billToPay.alias}`,
          counterpartyName: billToPay.provider,
          counterpartyBank: 'Pago de servicios',
          concept: `N° Cliente ${billToPay.clientNumber}`,
          amount: billToPay.amount,
          timestampIso: now.toISOString(),
          opNumber: opStr,
        },
        ...prev,
      ]);

      await showHalo(600);
      await appendAssistantMessage(
        `🎉 ¡Listo! Pagaste tu cuenta de ${billToPay.alias} (${billToPay.provider}) por ${money(billToPay.amount)} con total seguridad.\n\nAquí tienes tu comprobante oficial:`,
        `Listo. Pagaste tu cuenta de ${billToPay.alias} en ${billToPay.provider} por ${spokenMoney(billToPay.amount)} con total seguridad.`,
        'receipt_card'
      );
      return;
    }

    if (!selectedContact || !amount) return;

    const newBalance = balance - amount;
    setBalance(newBalance);

    const now = new Date();
    const pad = (n: number) => (n < 10 ? '0' : '') + n;
    const dateStr = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} · ${pad(
      now.getHours()
    )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const opStr = String(8000000 + Math.floor(Math.random() * 999999));

    const newReceipt: TransactionReceipt = {
      amount,
      destName: selectedContact.name,
      destRut: selectedContact.rut,
      destBank: selectedContact.bank,
      destAccount: selectedContact.account,
      sourceAccount: DEFAULT_ORIGIN_ACCOUNT,
      date: dateStr,
      opNumber: opStr,
    };

    setReceipt(newReceipt);

    // Registrar automáticamente en el historial de Saldos y movimientos como Cargo
    const autoMovement: BankMovement = {
      id: createUniqueId('mov'),
      type: 'cargo',
      title: `Transferencia a ${selectedContact.name}`,
      counterpartyName: selectedContact.name,
      counterpartyRut: selectedContact.rut,
      counterpartyBank: selectedContact.bank,
      counterpartyAccount: selectedContact.account,
      concept: 'Transferencia CuentaRUT',
      amount,
      timestampIso: now.toISOString(),
      opNumber: opStr,
    };
    setMovements((prev) => [autoMovement, ...prev]);

    await showHalo(600);

    const msgText = `🎉 ¡Felicitaciones! Has completado tu transferencia con total autonomía y seguridad.\n\nLe enviamos ${money(amount)} a ${selectedContact.name} exitosamente.\n\nAquí tienes tu comprobante oficial con folio:`;
    const msgSpoken = `Felicitaciones. Has completado tu transferencia con total autonomía. Le enviamos ${spokenMoney(amount)} a ${selectedContact.name} exitosamente.`;

    await appendAssistantMessage(msgText, msgSpoken, 'receipt_card');
  }, [cancelSpeech, markLatestWidgetCompleted, selectedContact, amount, balance, createUniqueId, showHalo, appendAssistantMessage]);

  const handleAuthCancel = useCallback(async () => {
    hapticWarning();
    cancelSpeech();
    markLatestWidgetCompleted();
    pendingBillToPayRef.current = null;
    setPendingBillToPay(null);

    appendUserMessage('Cancelar autorización');
    await showHalo(300);

    await appendAssistantMessage(
      'Tranquilo(a), no se ha descontado ningún peso. La operación fue detenida.\n\n¿Quieres intentar otra transferencia o revisar tu saldo?',
      'No se ha descontado ningún peso. La operación fue detenida. ¿Qué te gustaría hacer ahora?',
      'none'
    );
  }, [cancelSpeech, markLatestWidgetCompleted, appendUserMessage, showHalo, appendAssistantMessage]);

  // Manejador de voz o texto
  const handleUserUtterance = useCallback(
    async (raw: string) => {
      welcomeActiveRef.current = false;
      cancelSpeech();
      stopListening();

      // Si la entrada coincide con el eco del asistente, abortar en silencio sin emitir respuesta
      if (isSpokenEcho(raw, recentSpokenListRef.current)) {
        setAssistantStatus('idle');
        setAssistantStatusText('TOCA PARA HABLAR');
        return;
      }

      setAssistantStatus('thinking');
      setAssistantStatusText('REVISANDO…');

      await new Promise((r) => setTimeout(r, 400));

      const voiceCtx = {
        widgetType: latestWidgetTypeRef.current,
        hasSelectedContact: Boolean(selectedContact),
        hasAmount: Boolean(amount),
      };
      const repaired = repairNoisyTranscript(raw, voiceCtx);
      const t = repaired || norm(raw);
      const yn = yesNo(t);
      const intent = detectIntent(t);
      const isAmountContext = latestWidgetTypeRef.current === 'amount_selector';
      const foundContact = extractContact(t);
      const detectedAmount = extractAmount(t, {
        assumeThousandsForSmallBare: isAmountContext,
      });

      // 0a. Confirmación por voz del widget de modo alto contraste ("sí" / "no")
      if (latestWidgetTypeRef.current === 'contrast_confirm' && (yn === 'yes' || yn === 'no')) {
        appendUserMessage(raw);
        markLatestWidgetCompleted();
        if (yn === 'yes') {
          const nextState = !highContrast;
          setHighContrast(nextState);
          showToast(nextState ? 'Modo alto contraste activado' : 'Modo normal restaurado');
          await appendAssistantMessage(
            nextState
              ? '¡Listo! Ya activé el modo alto contraste para que todo se lea con mucha mayor claridad. ¿En qué seguimos ahora?'
              : '¡Listo! Volvimos al modo normal. ¿En qué te puedo ayudar ahora?',
            nextState
              ? 'Listo, ya activé el modo alto contraste para que todo se lea más claro. ¿En qué seguimos ahora?'
              : 'Listo, volvimos al modo normal. ¿En qué te ayudo ahora?',
            'none'
          );
        } else {
          await appendAssistantMessage(
            'Perfecto, mantenemos la pantalla como está. ¿En qué más te puedo ayudar?',
            'Perfecto, mantenemos la pantalla tal como está. ¿En qué más te ayudo?',
            'none'
          );
        }
        return;
      }

      // 0b. Cambio de voz dentro de la interfaz ("no me gusta tu voz", "voz masculina", "voz femenina")
      if (intent === 'change_voice') {
        appendUserMessage(raw);
        const wantsMale = /\b(masculin\w*|hombre|varon|lorenzo)\b/.test(t);
        const wantsFemale = /\b(femenin\w*|mujer|catalina)\b/.test(t);
        const nextVoice: 'es-CL-CatalinaNeural' | 'es-CL-LorenzoNeural' = wantsMale
          ? 'es-CL-LorenzoNeural'
          : wantsFemale
          ? 'es-CL-CatalinaNeural'
          : assistantVoiceRef.current === 'es-CL-CatalinaNeural'
          ? 'es-CL-LorenzoNeural'
          : 'es-CL-CatalinaNeural';

        assistantVoiceRef.current = nextVoice;
        setAssistantVoice(nextVoice);
        const voiceLabel = nextVoice === 'es-CL-LorenzoNeural' ? 'Lorenzo (voz masculina)' : 'Catalina (voz femenina)';

        await appendAssistantMessage(
          `¡Oh, lamento escuchar eso! Con gusto cambié ahora mismo a ${voiceLabel} para que te sientas más cómodo(a). También puedes cambiarla cuando quieras aquí:`,
          `Oh, lamento escuchar eso. Con gusto cambié mi voz a ${voiceLabel} para que te sientas más cómodo. Si prefieres otra, puedes elegirla aquí abajo.`,
          'voice_switcher'
        );
        return;
      }

      // 0c. Activar o desactivar modo oscuro / alto contraste con tarjeta de confirmación
      if (intent === 'toggle_contrast') {
        appendUserMessage(raw);
        await appendAssistantMessage(
          highContrast
            ? 'El modo alto contraste ya está activo. ¿Deseas volver al modo normal?'
            : '¿Seguro que deseas activar el modo alto contraste para mejorar la visibilidad de los textos?',
          highContrast
            ? 'El modo alto contraste ya está activo. ¿Deseas volver al modo normal?'
            : '¿Seguro que deseas activar el modo alto contraste? Confírmame tocando sí o diciéndome sí.',
          'contrast_confirm'
        );
        return;
      }

      // 0d. Modo escuchar más lento / velocidad normal
      if (intent === 'slower_speech') {
        appendUserMessage(raw);
        const wantsNormal = /\b(velocidad normal|habla normal|mas rapido)\b/.test(t);
        const nextSlow = wantsNormal ? false : true;
        slowSpeechRef.current = nextSlow;
        setSlowSpeech(nextSlow);
        await appendAssistantMessage(
          nextSlow
            ? '¡Por supuesto! Activé el modo lento para hablar mucho más pausado y con toda la calma. ¿En qué seguimos?'
            : 'Listo, volví a la velocidad normal y clara. ¿En qué seguimos?',
          nextSlow
            ? 'Por supuesto. Activé el modo lento para hablar mucho más pausado y con toda la calma. ¿En qué seguimos?'
            : 'Listo, volví a la velocidad normal y clara. ¿En qué seguimos?',
          'none'
        );
        return;
      }

      // 0e. Repetir última instrucción del asistente
      if (intent === 'repeat_last') {
        appendUserMessage(raw);
        const lastAssistant = [...messages].reverse().find((m) => m.sender === 'assistant');
        if (lastAssistant) {
          await speak(lastAssistant.text, lastAssistant.spokenText || lastAssistant.text);
        } else {
          await appendAssistantMessage(
            'Con gusto: puedes pedirme transferir dinero, pagar tus cuentas, revisar tu saldo o bloquear tu tarjeta.',
            'Con gusto: puedes pedirme transferir dinero, pagar tus cuentas, revisar tu saldo o bloquear tu tarjeta.',
            'none'
          );
        }
        return;
      }

      // 0f. Agrandar o achicar la letra
      if (intent === 'font_size') {
        appendUserMessage(raw);
        const wantsSmaller = /\b(chica|pequena|achica\w*|normal)\b/.test(t);
        const nextMode: 'normal' | 'large' | 'xlarge' = wantsSmaller
          ? 'normal'
          : fontSizeMode === 'normal'
          ? 'large'
          : 'xlarge';
        setFontSizeMode(nextMode);
        const label =
          nextMode === 'xlarge'
            ? 'extra grande'
            : nextMode === 'large'
            ? 'grande'
            : 'normal';
        showToast(`Tamaño de letra: ${label}`);
        await appendAssistantMessage(
          `¡Listo! Cambié el tamaño de la letra a ${label} para que puedas leer mucho más cómodo(a).`,
          `Listo, cambié el tamaño de la letra a ${label} para que puedas leer mucho más cómodo.`,
          'none'
        );
        return;
      }

      // 1. Emergencias: pérdida, robo, bloqueo de tarjeta o sospecha de estafa -> abre widget interactivo en el chat
      if (intent === 'emergency') {
        appendUserMessage(raw);
        await appendAssistantMessage(
          'Mantén la calma, estoy contigo. Recuerda que BancoEstado JAMÁS te pedirá claves por teléfono ni WhatsApp.\n\nAquí mismo puedes bloquear tu Tarjeta CuentaRUT al instante o abrir el menú completo de Seguridad:',
          'Mantén la calma, estoy contigo. Recuerda que Banco Estado jamás te pedirá claves por teléfono ni por WhatsApp. Aquí mismo puedes bloquear tu Tarjeta Cuenta rut al instante o abrir Seguridad.',
          'card_block'
        );
        return;
      }

      // 2. Pensión, PGU y bonos ("¿ya me pagaron?") -> responde y muestra últimos abonos en el chat
      if (intent === 'pension') {
        appendUserMessage(raw);
        const latestDeposit = movements.find((m) => m.type === 'abono');
        if (latestDeposit) {
          await appendAssistantMessage(
            `Tu saldo disponible actual en CuentaRUT es de ${money(balance)}.\n\nEl último depósito registrado es “${latestDeposit.title}” por ${money(latestDeposit.amount)}. Aquí puedes ver tus últimos abonos:`,
            `Tu saldo disponible actual en Cuenta rut es de ${spokenMoney(balance)}. El último depósito registrado es ${latestDeposit.title}, por ${spokenMoney(latestDeposit.amount)}. Aquí te muestro tus últimos abonos.`,
            'recent_movements',
            { filter: 'abonos' }
          );
        } else {
          await appendAssistantMessage(
            `Tu saldo disponible en CuentaRUT es de ${money(balance)}. Aquí puedes revisar tus últimos movimientos:`,
            `Tu saldo disponible en Cuenta rut es de ${spokenMoney(balance)}. Aquí tienes tus últimos movimientos.`,
            'recent_movements',
            { filter: 'todos' }
          );
        }
        return;
      }

      // 3. Ahorros / Plazo Vivienda Giro Diferido
      if (intent === 'savings') {
        appendUserMessage(raw);
        await appendAssistantMessage(
          'En tu cuenta de ahorro Plazo Vivienda Giro Diferido (N° 41829471036) tienes un total ahorrado de $307.529.',
          'En tu cuenta de ahorro Plazo Vivienda Giro Diferido tienes un total ahorrado de trescientos siete mil quinientos veintinueve pesos.',
          'none'
        );
        return;
      }

      // 4. Dudas sobre claves, BE Pass o huella
      if (intent === 'password_help') {
        appendUserMessage(raw);
        await appendAssistantMessage(
          'La clave BE Pass es tu clave personal de 6 números para autorizar transferencias con seguridad. También puedes usar tu huella digital o reconocimiento facial (BE Face) para no tener que escribirla.\n\nSi la olvidaste o quieres cambiarla, entra a “Seguridad” en la barra inferior.',
          'La clave B E Pass es tu clave personal de seis números para autorizar transferencias con seguridad. También puedes usar tu huella o tu rostro para no escribirla. Si la olvidaste, puedes recuperarla en el botón Seguridad de abajo.',
          'none'
        );
        return;
      }

      // 5. Pago de cuentas básicas (luz, agua, gas, teléfono) -> abre widget interactivo en el chat
      if (intent === 'pay_bills') {
        appendUserMessage(raw);
        await appendAssistantMessage(
          '¡Con gusto! Aquí tienes tus cuentas inscritas (luz, agua, celular y gas) listas para pagar con calma desde tu CuentaRUT:',
          'Con gusto. Aquí tienes tus cuentas de luz, agua, celular y gas listas para pagar con calma desde tu Cuenta rut. Toca la cuenta que quieres pagar.',
          'pay_services'
        );
        return;
      }

      // 6. Consultar / compartir datos de mi CuentaRUT
      if (intent === 'my_account_info') {
        appendUserMessage(raw);
        await appendAssistantMessage(
          'Para que te transfieran a tu CuentaRUT, solo debes dar estos datos:\n• Banco: BancoEstado\n• Tipo de cuenta: CuentaRUT\n• Número de cuenta: Tu RUT sin puntos ni dígito verificador (00015748293).',
          'Para que te depositen en tu Cuenta rut, solo debes decir que es Banco Estado, tipo Cuenta rut, y que el número de cuenta es tu mismo rut sin puntos ni el número después del guion.',
          'none'
        );
        return;
      }

      // 7. Sucursales, CajaVecina y cajeros cercanos
      if (intent === 'branches') {
        appendUserMessage(raw);
        await appendAssistantMessage(
          'Puedes girar efectivo o hacer trámites en cualquier sucursal, BancoEstado Express, cajero automático o CajaVecina de tu barrio.\n\nPara buscar la más cercana por comuna, abre el menú de las tres rayitas arriba a la derecha y toca “Red de atención”.',
          'Puedes sacar efectivo en cajeros automáticos, sucursales o en una Caja Vecina de tu barrio. Si quieres buscar la más cercana por comuna, abre el menú de las tres rayitas arriba a la derecha y toca Red de atención.',
          'none'
        );
        return;
      }

      // 8. Contención emocional (miedo a equivocarse / ir lento)
      if (intent === 'reassurance') {
        appendUserMessage(raw);
        await appendAssistantMessage(
          'No te preocupes en absoluto, vamos a tu ritmo y con toda la calma del mundo.\n\nRecuerda que no se descuenta ni un solo peso hasta que revisemos juntos el resumen y tú confirmes al final. ¿En qué te gustaría que te ayude ahora?',
          'No te preocupes para nada, vamos a tu ritmo y con toda la calma. No se descuenta ni un solo peso hasta que revisemos juntos el resumen y tú confirmes al final. Cuéntame con tranquilidad qué necesitas hacer.',
          'none'
        );
        return;
      }

      // 9. Agradecimientos
      if (intent === 'thanks') {
        appendUserMessage(raw);
        await appendAssistantMessage(
          '¡Con mucho gusto! Estoy aquí para acompañarte cuando lo necesites. ¿Te ayudo con algo más hoy?',
          'Con mucho gusto, para eso estoy aquí. ¿Te ayudo con algo más hoy?',
          'none'
        );
        return;
      }

      // 10. Saludos
      if (intent === 'greeting') {
        appendUserMessage(raw);
        await appendAssistantMessage(
          '¡Hola! Qué alegría escucharte. Puedes pedirme transferir dinero, consultar tu saldo, revisar si llegó tu pensión o preguntarme cualquier duda sobre tu cuenta.',
          '¡Hola!, qué alegría escucharte. Puedes pedirme transferir dinero, consultar tu saldo, revisar si llegó tu pensión o preguntarme cualquier duda sobre tu cuenta.',
          'none'
        );
        return;
      }

      // Si pide ver movimientos, abonos o cargos -> muestra recuadro de últimos 6 movimientos DENTRO del copiloto
      if (intent === 'movements') {
        appendUserMessage(raw);
        const targetFilter: MovementFilter = t.includes('abono') || t.includes('depositaron') || t.includes('deposito')
          ? 'abonos'
          : t.includes('cargo') || t.includes('gaste') || t.includes('gasto') || t.includes('pague')
          ? 'cargos'
          : 'todos';
        await appendAssistantMessage(
          'Aquí tienes tus últimos movimientos recientes de tu CuentaRUT. Puedes filtrar por abonos o cargos, o abrir el historial completo:',
          'Aquí tienes tus últimos movimientos recientes de tu Cuenta rut.',
          'recent_movements',
          { filter: targetFilter }
        );
        return;
      }

      // Si pregunta saldo ("cuánta plata tengo", "me cayó la pensión", etc.)
      if (intent === 'saldo') {
        appendUserMessage(raw);
        await appendAssistantMessage(
          `Tu saldo disponible en CuentaRUT es de ${money(balance)}.`,
          `Tu saldo disponible en CuentaRUT es de ${spokenMoney(balance)}.`,
          'none'
        );
        return;
      }

      // PRIORIDAD EN PASO DE MONTO: si ya eligió destinatario y está definiendo el monto
      // (ej: "unas 40 lucas", "mándale unas 40 lucas", "ponle como 30 mil", "unas 40", "40 lucas no más")
      if (isAmountContext && detectedAmount && selectedContact && !foundContact) {
        await handleConfirmAmount(detectedAmount);
        return;
      }

      // Si dice transferir / mandar / pasar plata
      if (intent === 'transfer' || hasAny(t, ['transferir', 'enviar', 'mandar plata', 'pasar plata', 'plata'])) {
        if (foundContact && CONTACTS[foundContact]) {
          appendUserMessage(raw);
          const contact = CONTACTS[foundContact];
          setSelectedContact(contact);
          if (detectedAmount) setAmount(detectedAmount);

          await appendAssistantMessage(
            `¡Perfecto! Encontré a ${contact.name} en tus contactos guardados${
              detectedAmount ? ` para enviarle ${money(detectedAmount)}` : ''
            }.\n\nVerifiquemos que sea la persona correcta:\n• RUT: ${contact.rut}\n• Banco: ${contact.bank}`,
            `Perfecto. Encontré a ${contact.name}${
              detectedAmount ? ` para enviarle ${spokenMoney(detectedAmount)}` : ''
            }. Verifiquemos que sea la persona correcta.`,
            'recipient_confirm'
          );
          return;
        }

        // Si ya hay contacto seleccionado y mencionó un monto ("mándale unas 40 lucas"), no reiniciar a Paso 1
        if (detectedAmount && selectedContact) {
          await handleConfirmAmount(detectedAmount);
          return;
        }

        setSelectedContact(null);
        setAmount(null);
        setReceipt(null);
        markLatestWidgetCompleted();
        appendUserMessage(raw);
        await appendAssistantMessage(
          '¡Con gusto te acompaño a transferir! ¿A quién le enviaremos dinero hoy?',
          'Con gusto te acompaño a transferir. ¿A quién le enviaremos dinero hoy?',
          'transfer_type'
        );
        return;
      }

      // Si elige contacto guardado o cuenta nueva (sin atrapar la palabra suelta "cuenta")
      if (hasAny(t, ['contacto guardado', 'guardado', 'mis contactos', 'contactos', 'familiar', 'conocido'])) {
        await handleSelectTransferType('saved_contact');
        return;
      }

      if (
        hasAny(t, [
          'cuenta nueva',
          'nueva cuenta',
          'nuevo destinatario',
          'otra cuenta',
          'persona nueva',
          'alguien nuevo',
          'agregar cuenta',
          'ingresar cuenta',
          'ingresar una cuenta',
        ])
      ) {
        await handleSelectTransferType('new_account');
        return;
      }

      // Contacto mencionado
      if (foundContact && CONTACTS[foundContact]) {
        if (detectedAmount) setAmount(detectedAmount);
        await handleSelectRecipient(CONTACTS[foundContact]);
        return;
      }

      // Monto mencionado fuera de orden o directo ("unas 40 lucas", "media luca", "cincuenta mil")
      if (detectedAmount && selectedContact) {
        await handleConfirmAmount(detectedAmount);
        return;
      }

      // Opciones biométricas y de clave de seguridad (voz o ficha rápida)
      if (
        latestWidgetTypeRef.current === 'bepass_keypad' &&
        hasAny(t, [
          'verificar con tu cara',
          'con tu cara',
          'con la cara',
          'mi cara',
          'poner la cara',
          'verificame la cara',
          'rostro',
          'facial',
          'camara',
        ])
      ) {
        setBiometricTrigger({ type: 'face', nonce: Date.now() });
        await speak(
          'Abriendo la cámara frontal. Ubica tu cara en el centro del óvalo.',
          'Abriendo la cámara frontal. Ubica tu cara en el centro del óvalo.'
        );
        return;
      }

      if (
        latestWidgetTypeRef.current === 'bepass_keypad' &&
        hasAny(t, ['usar huella digital', 'huella digital', 'huella', 'con el dedo', 'poner el dedo', 'dedito'])
      ) {
        setBiometricTrigger({ type: 'fingerprint', nonce: Date.now() });
        await speak('Verificando con tu huella digital.', 'Verificando con tu huella digital.');
        return;
      }

      if (
        hasAny(norm(raw), [
          'confirmar con tu clave de seguridad',
          'clave de seguridad',
          'autorizar con be pass',
          'be pass',
        ]) &&
        selectedContact &&
        amount
      ) {
        await handleProceedToAuth();
        return;
      }

      if (
        hasAny(norm(raw), ['modificar datos', 'modificar monto', 'cambiar monto']) &&
        selectedContact &&
        amount
      ) {
        await handleModifyDetails();
        return;
      }

      if (latestWidgetTypeRef.current === 'bepass_keypad' && hasAny(norm(raw), ['cancelar'])) {
        await handleAuthCancel();
        return;
      }

      // Confirmaciones según el paso activo
      if (yn === 'yes') {
        if (latestWidgetTypeRef.current === 'recipient_confirm' && selectedContact) {
          await handleConfirmRecipient();
          return;
        }
        if (latestWidgetTypeRef.current === 'pre_auth_summary' && selectedContact && amount) {
          await handleProceedToAuth();
          return;
        }
        if (selectedContact && !amount) {
          await handleConfirmRecipient();
          return;
        }
        if (selectedContact && amount) {
          await handleProceedToAuth();
          return;
        }
      }

      if (yn === 'no') {
        if (latestWidgetTypeRef.current === 'recipient_confirm' && selectedContact) {
          await handleRejectRecipient();
          return;
        }
        if (latestWidgetTypeRef.current === 'pre_auth_summary' && selectedContact && amount) {
          await handleModifyDetails();
          return;
        }
        if (selectedContact && !amount) {
          await handleRejectRecipient();
          return;
        }
        if (selectedContact && amount) {
          await handleModifyDetails();
          return;
        }
      }

      appendUserMessage(raw);
      await appendAssistantMessage(
        'Te escuché, cuéntame con confianza: ¿quieres hacer una transferencia o revisar tu saldo?',
        'Te escuché, pero cuéntame con calma. ¿Quieres hacer una transferencia o revisar tu saldo?',
        'none'
      );
    },
    [
      cancelSpeech,
      stopListening,
      balance,
      speak,
      handleOpenMovements,
      appendUserMessage,
      appendAssistantMessage,
      selectedContact,
      amount,
      handleSelectRecipient,
      handleSelectTransferType,
      handleConfirmRecipient,
      handleRejectRecipient,
      handleConfirmAmount,
      handleProceedToAuth,
      handleModifyDetails,
      handleAuthCancel,
      markLatestWidgetCompleted,
    ]
  );

  useEffect(() => {
    handleUserUtteranceRef.current = handleUserUtterance;
  }, [handleUserUtterance]);

  // Click en el micrófono del Dock inferior con Barge-In por toque instantáneo
  const handleMicClick = useCallback(() => {
    hapticTap();
    welcomeActiveRef.current = false; // Interrupción deliberada del usuario
    const wasSpeaking = isSpeakingRef.current;

    // Detener instantáneamente cualquier síntesis o reproducción antes de actuar
    cancelSpeech();

    if (!wasSpeaking && isListeningRef.current) {
      stopListening();
      setAssistantStatus('idle');
      setAssistantStatusText('TOCA PARA HABLAR');
      return;
    }

    stopListening();
    setHeardText('');
    setAssistantStatus('listening');
    setAssistantStatusText('TE ESCUCHO CON CALMA…');
    setTimeout(() => {
      startListeningRef.current(true);
    }, 20);
  }, [cancelSpeech, stopListening]);

  // Píldoras contextuales
  const getContextualChips = (): string[] => {
    const lastMsg = messages[messages.length - 1];
    if (!lastMsg) return ['Quiero transferir', '¿Cuál es mi saldo?'];

    switch (lastMsg.widgetType) {
      case 'transfer_type':
        return ['A un contacto guardado', 'A una cuenta nueva', '¿Cuál es mi saldo?'];
      case 'recipient_picker':
        return ['Belén Pardo', 'Luis Olate', 'Armando Paredes', '+ Cuenta nueva'];
      case 'new_account_form':
        return ['Cancelar'];
      case 'recipient_confirm':
        return ['✓ Sí, es correcto', '✕ No, cambiar persona'];
      case 'amount_selector':
        return ['10 mil pesos', '20 mil pesos', '30 mil pesos', '50 mil pesos'];
      case 'pre_auth_summary':
        return ['Confirmar con tu clave de seguridad', 'Modificar datos'];
      case 'bepass_keypad':
        return ['Verificar con tu cara', 'Usar huella digital', 'Cancelar'];
      case 'receipt_card':
        return ['Compartir comprobante', '+ Otra transferencia', 'Volver al inicio'];
      default:
        return ['Quiero transferir', '¿Cuál es mi saldo?'];
    }
  };

  // Acciones de Comprobante (formato claro y humano listo para WhatsApp o portapapeles)
  const buildFriendlyReceiptText = (r: TransactionReceipt) =>
    [
      '✅ Comprobante BancoEstado',
      `Operación: ${r.destBank === 'Pago de Servicios' ? 'Pago de servicio' : 'Transferencia'}`,
      `Destinatario: ${r.destName}`,
      `Monto: ${money(r.amount)}`,
      `Fecha: ${r.date}`,
      `N° Operación: ${r.opNumber}`,
      'Realizado con seguridad en App BancoEstado.',
    ].join('\n');

  const handleShareReceipt = () => {
    hapticTap();
    if (!receipt) return;
    const text = buildFriendlyReceiptText(receipt);
    if (navigator.share) {
      navigator.share({ title: 'Comprobante BancoEstado', text }).catch(() => {
        navigator.clipboard?.writeText(text);
        showToast('Comprobante copiado, listo para pegar en WhatsApp.');
      });
    } else {
      navigator.clipboard?.writeText(text);
      showToast('Comprobante copiado (listo para pegar en WhatsApp).');
      const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleCopyReceipt = () => {
    hapticTap();
    if (!receipt) return;
    const text = buildFriendlyReceiptText(receipt);
    navigator.clipboard?.writeText(text);
    showToast('✓ Comprobante copiado listo para pegar en WhatsApp.');
  };

  const handleResetJourney = () => {
    hapticTap();
    setSelectedContact(null);
    setAmount(null);
    setReceipt(null);
    appendAssistantMessage(
      'Listo. ¿Qué te gustaría hacer ahora? Puedes decirme “quiero transferir” o preguntar por tu saldo:',
      'Listo. ¿Qué te gustaría hacer ahora?',
      'none'
    );
  };

  return (
    <div className="min-h-screen bg-slate-900 text-[#1E2538] flex flex-col items-center justify-start">
      {/* Contenedor del teléfono móvil */}
      <main
        ref={phoneContainerRef}
        className="w-full relative bg-[#F4F6FA] overflow-hidden flex flex-col h-[100dvh] md:h-[min(840px,calc(100vh-24px))] md:my-3 md:rounded-[32px] md:shadow-[0_25px_60px_-15px_rgba(13,27,62,0.45)] md:border-[6px] md:border-slate-800 max-w-[440px]"
      >
        {/* ================= VISTA 1: APLICACIÓN BANCOESTADO OFICIAL (INICIO / SALDOS Y MOVIMIENTOS) ================= */}
        {!isCopilotOpen ? (
          showMovementsView ? (
            <MovementsView
              balance={balance}
              movements={movements}
              initialFilter={movementsFilter}
              onBack={() => {
                setShowMovementsView(false);
                if (returnToCardDetail) {
                  setReturnToCardDetail(false);
                  setShowCardDetailView(true);
                }
              }}
              onNotify={showToast}
            />
          ) : (
            <div className="flex-1 flex flex-col overflow-hidden relative">
              <HamburgerMenu
                isOpen={isMenuOpen}
                onClose={() => setIsMenuOpen(false)}
                onOpenSecurity={() => setShowSecurityView(true)}
                onNotify={showToast}
              />
              <NativeTransferFlow
                isOpen={showNativeTransfer}
                balance={balance}
                contacts={CONTACTS}
                onClose={() => setShowNativeTransfer(false)}
                onNotify={showToast}
                onCompleteTransfer={({ recipientName, recipientBank, amount: txAmount, message, isOwnAccount }) => {
                  const isIncoming = Boolean(isOwnAccount);
                  const newBalance = isIncoming ? balance + txAmount : Math.max(0, balance - txAmount);
                  setBalance(newBalance);
                  setMovements((prev) => [
                    {
                      id: `mov_native_${Date.now()}`,
                      type: isIncoming ? 'abono' : 'cargo',
                      title: isIncoming
                        ? 'Traspaso desde Ahorro'
                        : `Transferencia a ${recipientName}`,
                      counterpartyName: recipientName,
                      counterpartyBank: recipientBank,
                      concept: message || undefined,
                      amount: txAmount,
                      timestampIso: new Date().toISOString(),
                      opNumber: `BE-${Math.floor(100000 + Math.random() * 900000)}`,
                    },
                    ...prev,
                  ]);
                }}
              />
              {showCardDetailView ? (
                <CardDetailView
                  onBack={() => {
                    setReturnToCardDetail(false);
                    setShowCardDetailView(false);
                  }}
                  onOpenMovements={() => {
                    setReturnToCardDetail(true);
                    setShowCardDetailView(false);
                    handleOpenMovements('todos');
                  }}
                  onOpenCardBlock={() => {
                    setReturnToCardDetail(true);
                    setSecurityInitialSubView('block-intro-1');
                    setShowCardDetailView(false);
                    setShowSecurityView(true);
                  }}
                  onOpenChangePin={() => {
                    setReturnToCardDetail(true);
                    setSecurityInitialSubView('change-pin');
                    setShowCardDetailView(false);
                    setShowSecurityView(true);
                  }}
                  isCardTempBlocked={isCardTempBlocked}
                  isCardPermBlocked={isCardPermBlocked}
                  onNotify={showToast}
                />
              ) : showPayServicesView ? (
                <PayServicesView
                  bills={utilityBills}
                  balance={balance}
                  onBack={() => setShowPayServicesView(false)}
                  onNotify={showToast}
                  onEnrollBill={(newBill) => {
                    setUtilityBills((prev) => [newBill, ...prev]);
                  }}
                  onPayBills={(paidBills) => {
                    const paidIds = new Set(paidBills.map((b) => b.id));
                    const total = paidBills.reduce((acc, b) => acc + b.amount, 0);
                    setUtilityBills((prev) =>
                      prev.map((b) => (paidIds.has(b.id) ? { ...b, paid: true } : b))
                    );
                    setBalance((prev) => Math.max(0, prev - total));
                    const nowIso = new Date().toISOString();
                    setMovements((prev) => [
                      ...paidBills.map((b, idx) => ({
                        id: `mov_bill_${Date.now()}_${idx}`,
                        type: 'cargo' as const,
                        title: `Pago ${b.alias}`,
                        counterpartyName: b.provider,
                        counterpartyBank: 'Pago de servicios',
                        concept: `N° Cliente ${b.clientNumber}`,
                        amount: b.amount,
                        timestampIso: nowIso,
                        opNumber: `BE-${Math.floor(100000 + Math.random() * 900000)}`,
                      })),
                      ...prev,
                    ]);
                  }}
                />
              ) : showSecurityView ? (
                <SecurityView
                  key={securityInitialSubView}
                  initialSubView={securityInitialSubView}
                  directReturnOnBack={returnToCardDetail}
                  onBack={() => {
                    setShowSecurityView(false);
                    setSecurityInitialSubView('menu');
                    if (returnToCardDetail) {
                      setReturnToCardDetail(false);
                      setShowCardDetailView(true);
                    }
                  }}
                  onNotify={showToast}
                  highContrast={highContrast}
                  onToggleHighContrast={handleToggleHighContrast}
                  isCardTempBlocked={isCardTempBlocked}
                  isCardPermBlocked={isCardPermBlocked}
                  onToggleCardTempBlock={setIsCardTempBlocked}
                  onPermanentCardBlock={() => {
                    setIsCardTempBlocked(true);
                    setIsCardPermBlocked(true);
                  }}
                />
              ) : (
                /* Contenedor desplazable de Inicio (Header y AccountCards) */
                <div className="flex-1 overflow-y-auto relative pb-6 overscroll-contain">
                  {/* Cabecera BancoEstado limpia oficial */}
                  <Header
                    onNotify={showToast}
                    onOpenMenu={() => setIsMenuOpen(true)}
                    onResetToHome={() => {
                      setIsCopilotOpen(false);
                      setShowMovementsView(false);
                      setShowSecurityView(false);
                      setShowPayServicesView(false);
                      setIsMenuOpen(false);
                    }}
                  />

                  {/* Tarjetas de cuentas oficiales y saldos */}
                  <AccountCards
                    balance={balance}
                    onStartTransfer={handleStartTransfer}
                    onOpenMovements={() => handleOpenMovements('todos')}
                    onOpenCartolas={() => {
                      handleOpenMovements('todos');
                      showToast('Cartola lista para consultar o copiar.');
                    }}
                    onOpenPayServices={() => setShowPayServicesView(true)}
                    onOpenCardDetail={() => setShowCardDetailView(true)}
                    onNotify={showToast}
                  />
                </div>
              )}

              {/* Navegación inferior BancoEstado: SIEMPRE fija en su lugar en la pantalla */}
              <BottomNav
                currentView={showSecurityView ? 'security' : 'home'}
                onGoHome={() => {
                  setIsCopilotOpen(false);
                  setShowMovementsView(false);
                  setShowSecurityView(false);
                  setShowPayServicesView(false);
                  setShowCardDetailView(false);
                  setReturnToCardDetail(false);
                  setSecurityInitialSubView('menu');
                  setShowNativeTransfer(false);
                }}
                onStartTransfer={() => {
                  setShowSecurityView(false);
                  setShowPayServicesView(false);
                  setShowCardDetailView(false);
                  setReturnToCardDetail(false);
                  setSecurityInitialSubView('menu');
                  setShowNativeTransfer(true);
                }}
                onOpenSecurity={() => {
                  setIsCopilotOpen(false);
                  setShowMovementsView(false);
                  setShowPayServicesView(false);
                  setShowCardDetailView(false);
                  setReturnToCardDetail(false);
                  setSecurityInitialSubView('menu');
                  setShowSecurityView(true);
                }}
                onNotify={showToast}
              />

              {/* Burbuja flotante desplazable con el dedo (estilo Messenger) con ajuste magnético */}
              <DraggableFAB
                onClick={handleOpenCopilot}
                containerRef={phoneContainerRef}
              />
            </div>
          )
        ) : (
          /* ================= VISTA 2: ASISTENTE GUIADO LIMPIO (MÁXIMO ESPACIO PARA LA CONVERSACIÓN) ================= */
          <div className="flex-1 flex flex-col overflow-hidden relative bg-[#F4F6FA]">
            {/* Cabecera limpia de BancoEstado en la vista del asistente */}
            <div className="hc-brand-header bg-gradient-to-r from-[#F77F00] to-[#FF9A3C] text-white px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-xs shrink-0">
              <div className="flex items-center min-h-[32px] min-w-0">
                <BancoEstadoLogo
                  variant="official-asset"
                  className="w-[118px] h-auto drop-shadow-sm select-none shrink-0"
                />
              </div>

              {/* Controles rápidos de accesibilidad (A+ letra, Lento y volver) */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => {
                    hapticTap();
                    const next: 'normal' | 'large' | 'xlarge' =
                      fontSizeMode === 'normal'
                        ? 'large'
                        : fontSizeMode === 'large'
                        ? 'xlarge'
                        : 'normal';
                    setFontSizeMode(next);
                    showToast(
                      next === 'xlarge'
                        ? 'Letra: Extra grande'
                        : next === 'large'
                        ? 'Letra: Grande'
                        : 'Letra: Normal'
                    );
                  }}
                  className={`px-2.5 py-1.5 rounded-full text-[12.5px] font-black shadow-xs border transition-colors active:scale-95 cursor-pointer ${
                    fontSizeMode !== 'normal'
                      ? 'bg-[#1B2A73] text-white border-[#1B2A73]'
                      : 'bg-white text-[#1B2A73] border-white/80 hover:bg-slate-100'
                  }`}
                  title="Cambiar tamaño de letra"
                  aria-label="Cambiar tamaño de letra"
                  type="button"
                >
                  {fontSizeMode === 'xlarge' ? 'A++' : fontSizeMode === 'large' ? 'A+' : 'A'}
                </button>

                <button
                  onClick={() => {
                    hapticTap();
                    const next = !slowSpeech;
                    slowSpeechRef.current = next;
                    setSlowSpeech(next);
                    showToast(next ? 'Voz en modo lento activada' : 'Voz en velocidad normal');
                  }}
                  className={`px-2.5 py-1.5 rounded-full text-[12px] font-black shadow-xs border transition-colors active:scale-95 cursor-pointer ${
                    slowSpeech
                      ? 'bg-[#1B2A73] text-white border-[#1B2A73]'
                      : 'bg-white text-[#1B2A73] border-white/80 hover:bg-slate-100'
                  }`}
                  title="Activar o desactivar voz más lenta"
                  aria-label="Activar o desactivar voz más lenta"
                  type="button"
                >
                  {slowSpeech ? 'Lento ✓' : 'Lento'}
                </button>

                <button
                  onClick={() => {
                    welcomeActiveRef.current = false;
                    hapticTap();
                    cancelSpeech();
                    stopListening();
                    setIsCopilotOpen(false);
                  }}
                  className="hc-copilot-header-back flex items-center gap-1 px-3 py-1.5 rounded-full bg-white hover:bg-slate-100 text-[#1B2A73] text-[12.5px] font-black shadow-sm border border-white/80 transition-colors active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
                  type="button"
                >
                  <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
                  <span>Cuentas</span>
                </button>
              </div>
            </div>

            {/* Línea de tiempo conversacional con opacidad reducida en mensajes pasados */}
            <CopilotTimeline
              messages={messages}
              contacts={CONTACTS}
              balance={balance}
              selectedContact={selectedContact}
              amount={amount}
              receipt={receipt}
              onReplayAudio={(text) => speak(text)}
              onSelectTransferType={handleSelectTransferType}
              onSelectRecipient={handleSelectRecipient}
              onConfirmNewAccount={handleConfirmNewAccount}
              onCancelNewAccount={handleCancelNewAccount}
              onConfirmRecipient={handleConfirmRecipient}
              onRejectRecipient={handleRejectRecipient}
              onConfirmAmount={handleConfirmAmount}
              onProceedToAuth={handleProceedToAuth}
              onModifyDetails={handleModifyDetails}
              onAuthSuccess={handleAuthSuccess}
              onAuthCancel={handleAuthCancel}
              onShareReceipt={handleShareReceipt}
              onCopyReceipt={handleCopyReceipt}
              onNewTransfer={handleResetJourney}
              onGoHome={() => {
                welcomeActiveRef.current = false;
                cancelSpeech();
                stopListening();
                setIsCopilotOpen(false);
              }}
              externalBiometricAction={biometricTrigger}
              movements={movements}
              utilityBills={utilityBills}
              isCardTempBlocked={isCardTempBlocked}
              isCardPermBlocked={isCardPermBlocked}
              onOpenFullMovements={(filter) => handleOpenMovements(filter)}
              onToggleCardTempBlock={(blocked) => {
                setIsCardTempBlocked(blocked);
                showToast(
                  blocked
                    ? 'Tarjeta CuentaRUT bloqueada temporalmente.'
                    : 'Tarjeta CuentaRUT desbloqueada.'
                );
                void speak(
                  blocked
                    ? 'Listo, tu Tarjeta Cuenta rut quedó bloqueada temporalmente por seguridad.'
                    : 'Listo, tu Tarjeta Cuenta rut está activa nuevamente.'
                );
              }}
              onPermanentCardBlock={() => {
                setIsCardTempBlocked(true);
                setIsCardPermBlocked(true);
                showToast('Tarjeta CuentaRUT bloqueada permanentemente.');
                void speak(
                  'Listo, tu Tarjeta Cuenta rut fue bloqueada permanentemente. Nadie puede usarla.'
                );
              }}
              onOpenSecurityView={() => {
                welcomeActiveRef.current = false;
                cancelSpeech();
                stopListening();
                setIsCopilotOpen(false);
                setShowMovementsView(false);
                setShowPayServicesView(false);
                setShowSecurityView(true);
              }}
              onPayBillInCopilot={async (bill) => {
                if (bill.paid || bill.amount > balance) return;
                cancelSpeech();
                stopListening();
                markLatestWidgetCompleted();
                pendingBillToPayRef.current = bill;
                setPendingBillToPay(bill);
                appendUserMessage(`Pagar ${bill.alias} (${money(bill.amount)})`);
                await showHalo(350);
                await appendAssistantMessage(
                  `Para tu tranquilidad y seguridad, autoriza el pago de ${money(bill.amount)} a ${bill.provider} usando tu clave BE Pass, huella digital o BE Face:`,
                  `Para tu tranquilidad, autoriza el pago de ${spokenMoney(bill.amount)} a ${bill.provider} usando tu clave B E Pass, tu huella o tu rostro.`,
                  'bepass_keypad'
                );
              }}
              onOpenFullPayServices={() => {
                welcomeActiveRef.current = false;
                cancelSpeech();
                stopListening();
                setIsCopilotOpen(false);
                setShowMovementsView(false);
                setShowSecurityView(false);
                setShowPayServicesView(true);
              }}
              highContrast={highContrast}
              assistantVoice={assistantVoice}
              onConfirmContrast={async (enable) => {
                markLatestWidgetCompleted();
                setHighContrast(enable);
                showToast(enable ? 'Modo alto contraste activado' : 'Modo normal restaurado');
                await appendAssistantMessage(
                  enable
                    ? '¡Listo! Ya activé el modo alto contraste. ¿Qué te gustaría hacer ahora?'
                    : '¡Listo! Volvimos al modo normal. ¿Qué te gustaría hacer ahora?',
                  enable
                    ? 'Listo, ya activé el modo alto contraste. ¿Qué te gustaría hacer ahora?'
                    : 'Listo, volvimos al modo normal. ¿Qué te gustaría hacer ahora?',
                  'none'
                );
              }}
              onCancelContrast={async () => {
                markLatestWidgetCompleted();
                await appendAssistantMessage(
                  'Perfecto, dejamos la pantalla como está. ¿En qué más te ayudo?',
                  'Perfecto, dejamos la pantalla como está. ¿En qué más te ayudo?',
                  'none'
                );
              }}
              onSelectVoice={async (voice) => {
                assistantVoiceRef.current = voice;
                setAssistantVoice(voice);
                const label = voice === 'es-CL-LorenzoNeural' ? 'Lorenzo' : 'Catalina';
                showToast(`Voz cambiada a ${label}`);
                await speak(
                  `Hola, ahora estoy hablando con la voz de ${label}. ¿Cómo me escuchas ahora?`,
                  `Hola, ahora estoy hablando con la voz de ${label}. ¿Cómo me escuchas ahora?`
                );
              }}
            />

            {/* Barra de audio y control inferior (Docked) */}
            <DockedVoiceBar
              status={assistantStatus}
              statusText={assistantStatusText}
              heardText={heardText}
              quickChips={getContextualChips()}
              isMicBlocked={isMicBlocked}
              onMicClick={handleMicClick}
              onChipClick={(chip) => {
                welcomeActiveRef.current = false;
                cancelSpeech();
                stopListening();
                handleUserUtterance(chip);
              }}
              onSubmitText={(text) => {
                welcomeActiveRef.current = false;
                cancelSpeech();
                stopListening();
                handleUserUtterance(text);
              }}
              onRequestMicPermission={async () => {
                if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                  try {
                    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                    stream.getTracks().forEach((t) => t.stop());
                    setIsMicBlocked(false);
                    showToast('✓ Micrófono activado');
                    startListeningRef.current(true);
                  } catch {
                    showToast('Permite el acceso al micrófono en la barra del navegador.');
                  }
                }
              }}
            />
          </div>
        )}

        {/* Aureola BancoEstado */}
        <LoadingHalo isLoading={isLoadingHalo} />

        {/* Toast flotante */}
        {toastMessage && (
          <div
            className="absolute left-4 right-4 bottom-24 z-50 bg-[#102048] text-white text-[14px] leading-snug font-bold px-4 py-3 rounded-xl shadow-xl border border-slate-600 animate-pop-in flex items-center justify-between"
            role="status"
          >
            <span>{toastMessage}</span>
          </div>
        )}
      </main>
    </div>
  );
}
