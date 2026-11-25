import React, { useState, useEffect } from 'react';
import { Mic, Send, Keyboard, X, VolumeX, AlertCircle } from 'lucide-react';
import { AssistantStatus } from '../types';
import { hapticTap, hapticSelection } from '../utils/haptics';

interface DockedVoiceBarProps {
  status: AssistantStatus;
  statusText: string;
  heardText: string;
  quickChips: string[];
  isMicBlocked: boolean;
  onMicClick: () => void;
  onChipClick: (chipText: string) => void;
  onSubmitText: (text: string) => void;
  onRequestMicPermission: () => void;
}

export const DockedVoiceBar: React.FC<DockedVoiceBarProps> = ({
  status,
  statusText,
  heardText,
  quickChips,
  isMicBlocked,
  onMicClick,
  onChipClick,
  onSubmitText,
  onRequestMicPermission,
}) => {
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [inputText, setInputText] = useState('');
  const [chipsReady, setChipsReady] = useState(false);

  // Evita clics accidentales ("ghost click") sobre los chips rápidos justo al abrir el copiloto
  useEffect(() => {
    const timer = window.setTimeout(() => setChipsReady(true), 400);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      hapticTap();
      onSubmitText(inputText.trim());
      setInputText('');
      setShowKeyboard(false);
    }
  };

  return (
    <div className="relative z-30 shrink-0 bg-[#102048] border-t-2 border-slate-700/80 px-4 pt-2 pb-3 shadow-[0_-8px_24px_rgba(0,0,0,0.3)] select-none">
      {/* Aviso de micrófono bloqueado */}
      {isMicBlocked && (
        <div className="mb-2 bg-red-950/80 border border-red-500/50 rounded-xl p-2.5 flex items-center justify-between text-[13.5px] text-red-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>El micrófono no tiene permiso en este navegador.</span>
          </div>
          <button
            onClick={() => {
              hapticTap();
              onRequestMicPermission();
            }}
            className="px-3 py-1.5 bg-red-600 text-white font-extrabold rounded-lg hover:bg-red-500 active:scale-95 cursor-pointer shrink-0"
            type="button"
          >
            Habilitar
          </button>
        </div>
      )}

      {/* Chips de Respuesta Rápida Contextual */}
      {quickChips.length > 0 && (
        <div
          className={`flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none ${
            chipsReady ? '' : 'pointer-events-none'
          }`}
        >
          {quickChips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => {
                if (!chipsReady) return;
                hapticSelection();
                onChipClick(chip);
              }}
              className="min-h-[44px] px-4 rounded-full text-[13.5px] font-black text-white bg-white/15 hover:bg-white/25 border border-white/45 shrink-0 transition-all active:scale-95 cursor-pointer whitespace-nowrap shadow-xs"
              type="button"
            >
              {chip}
            </button>
          ))}
        </div>
      )}

      {/* Input de texto manual si está activo */}
      {showKeyboard && (
        <form onSubmit={handleSend} className="flex gap-2 mb-2 pt-1 animate-msg-in">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Escribe lo que necesitas aquí..."
            className="flex-1 px-3.5 py-2.5 bg-slate-900 border border-slate-600 rounded-xl text-base font-bold text-white outline-none focus:border-[#2EC4A4]"
            autoFocus
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="px-4 py-2.5 bg-[#2EC4A4] disabled:opacity-40 text-[#0D1B3E] font-black rounded-xl hover:bg-[#25ab8e] transition-colors cursor-pointer flex items-center justify-center"
          >
            <Send className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => {
              hapticTap();
              setShowKeyboard(false);
            }}
            className="p-2.5 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </form>
      )}

      {/* Fila principal del micrófono y estado */}
      <div className="flex items-center justify-between gap-3 pt-1">
        {/* Estado y Transcript */}
        <div className="flex-1 min-w-0">
          <div
            className={`flex items-center gap-2 text-[13px] font-black tracking-wider uppercase truncate ${
              status === 'listening'
                ? 'text-[#FF8A80]'
                : status === 'waiting'
                ? 'text-[#FFD166]'
                : status === 'thinking'
                ? 'text-[#D5DEFF]'
                : 'text-[#2EC4A4]'
            }`}
          >
            {/* Animación del ecualizador */}
            <span className="flex items-end gap-0.5 h-3.5 w-4 shrink-0">
              <i
                className={`w-[3px] bg-current rounded-full ${
                  status === 'speaking' || status === 'listening' || status === 'thinking'
                    ? 'eq-bar-1'
                    : 'h-1'
                }`}
              />
              <i
                className={`w-[3px] bg-current rounded-full ${
                  status === 'speaking' || status === 'listening' || status === 'thinking'
                    ? 'eq-bar-2'
                    : 'h-1.5'
                }`}
              />
              <i
                className={`w-[3px] bg-current rounded-full ${
                  status === 'speaking' || status === 'listening' || status === 'thinking'
                    ? 'eq-bar-3'
                    : 'h-1'
                }`}
              />
            </span>
            <span className="truncate">{statusText}</span>
          </div>

          <div className="text-[13px] text-slate-200 italic leading-snug line-clamp-2 mt-0.5 min-h-[20px]">
            {heardText ? `“${heardText}”` : 'Presiona el micrófono y habla naturalmente'}
          </div>
        </div>

        {/* Botón teclado toggle */}
        <button
          onClick={() => {
            hapticTap();
            setShowKeyboard(!showKeyboard);
          }}
          className="w-12 h-12 rounded-full bg-white/15 hover:bg-white/25 border border-white/35 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          title="Escribir con teclado"
          aria-label="Escribir con teclado"
          type="button"
        >
          <Keyboard className="w-6 h-6" />
        </button>

        {/* Botón Micrófono ampliado con Universal Barge-In */}
        <div className="relative shrink-0">
          <button
            onClick={() => {
              hapticTap();
              onMicClick();
            }}
            className={`relative w-[72px] h-[72px] rounded-full flex items-center justify-center transition-transform active:scale-95 shadow-xl cursor-pointer ${
              status === 'listening'
                ? 'bg-gradient-to-br from-[#DC2626] to-[#991B1B] text-white ring-4 ring-red-400/50'
                : status === 'speaking'
                ? 'bg-gradient-to-br from-[#5EEAD4] to-[#2EC4A4] text-[#091534] ring-4 ring-teal-400/45'
                : 'bg-gradient-to-br from-[#5EEAD4] to-[#2EC4A4] text-[#091534]'
            }`}
            aria-label={
              status === 'speaking'
                ? 'Interrumpir y hablar (Barge-in)'
                : status === 'listening'
                ? 'Pausar micrófono'
                : 'Hablar con el asistente'
            }
            type="button"
          >
            <Mic className="w-8 h-8" />

            {(status === 'listening' || status === 'speaking') && (
              <span
                className={`pointer-events-none absolute -inset-1 rounded-full border-2 ${
                  status === 'listening' ? 'border-red-400' : 'border-[#2EC4A4]'
                } animate-ping opacity-75`}
              />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
