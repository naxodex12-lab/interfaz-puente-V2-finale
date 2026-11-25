import React, { useState, useMemo } from 'react';
import {
  X,
  ArrowLeft,
  Users,
  ArrowLeftRight,
  ChevronRight,
  Search,
  MoreVertical,
  Plus,
  Lock,
  ScanFace,
  CheckCircle2,
  UserPlus,
} from 'lucide-react';
import { Contact } from '../types';
import { money } from '../utils/speech';
import { BePassWidget } from './widgets/BePassWidget';
import { hapticTap, hapticSelection, hapticSuccess } from '../utils/haptics';

interface NativeTransferFlowProps {
  isOpen: boolean;
  balance: number;
  contacts: Record<string, Contact>;
  onClose: () => void;
  onCompleteTransfer: (params: {
    recipientName: string;
    recipientBank: string;
    amount: number;
    message?: string;
    isOwnAccount?: boolean;
  }) => void;
  onNotify: (msg: string) => void;
}

type FlowStep =
  | 'sheet'
  | 'third-party-list'
  | 'new-recipient'
  | 'third-party-amount'
  | 'own-accounts'
  | 'authorize'
  | 'receipt';

type ContactTab = 'Favoritos' | 'Guardados' | 'Del celular';

export const NativeTransferFlow: React.FC<NativeTransferFlowProps> = ({
  isOpen,
  balance,
  contacts,
  onClose,
  onCompleteTransfer,
  onNotify,
}) => {
  const [step, setStep] = useState<FlowStep>('sheet');
  const [contactTab, setContactTab] = useState<ContactTab>('Guardados');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [newRut, setNewRut] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [showOwnNote, setShowOwnNote] = useState(false);
  const [ownSwapped, setOwnSwapped] = useState(false);
  const [isOwnTransfer, setIsOwnTransfer] = useState(false);
  const [savingsBalance, setSavingsBalance] = useState(307529);
  const [authMethodHint, setAuthMethodHint] = useState<'face' | 'pass' | null>(null);
  const [lastReceipt, setLastReceipt] = useState<{
    recipientName: string;
    recipientBank: string;
    amount: number;
    note: string;
    operationId: string;
  } | null>(null);

  const contactList = useMemo(() => {
    const all = Object.values(contacts);
    const q = searchQuery.trim().toLowerCase();
    const filtered = all.filter((c) => {
      if (contactTab === 'Favoritos' && !contactTab) return false;
      if (contactTab === 'Favoritos' && !c.isFavorite) {
        if (!q) return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.rut.toLowerCase().includes(q) ||
        c.bank.toLowerCase().includes(q)
      );
    });
    return [...filtered].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }, [contacts, searchQuery, contactTab]);

  // Agrupar alfabéticamente por inicial (igual a captura 1)
  const groupedContacts = useMemo(() => {
    const groups: Record<string, Contact[]> = {};
    for (const c of contactList) {
      const letter = (c.name.trim()[0] || '#').toUpperCase();
      if (!groups[letter]) groups[letter] = [];
      groups[letter].push(c);
    }
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b, 'es'));
  }, [contactList]);

  if (!isOpen) return null;

  const parsedAmount = Number(amountInput.replace(/\D/g, '')) || 0;
  const availableOriginBalance = isOwnTransfer && ownSwapped ? savingsBalance : balance;

  const resetAndClose = () => {
    hapticTap();
    setStep('sheet');
    setSearchQuery('');
    setSelectedContact(null);
    setNewRut('');
    setAmountInput('');
    setNoteInput('');
    setShowOwnNote(false);
    setOwnSwapped(false);
    setIsOwnTransfer(false);
    setAuthMethodHint(null);
    setLastReceipt(null);
    onClose();
  };

  const handleAmountChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 9);
    setAmountInput(digits);
  };

  const handleAuthSuccess = () => {
    hapticSuccess();
    const recipientName = isOwnTransfer
      ? ownSwapped
        ? 'CuentaRUT (Propia)'
        : 'Plazo Vivienda Giro Diferido'
      : selectedContact?.name || 'Destinatario';
    const recipientBank = isOwnTransfer
      ? 'BancoEstado'
      : selectedContact?.bank || 'BancoEstado';

    if (isOwnTransfer) {
      if (ownSwapped) {
        setSavingsBalance((prev) => Math.max(0, prev - parsedAmount));
      } else {
        setSavingsBalance((prev) => prev + parsedAmount);
      }
    }

    const opId = `BE-${Math.floor(100000 + Math.random() * 900000)}`;
    setLastReceipt({
      recipientName,
      recipientBank,
      amount: parsedAmount,
      note: noteInput.trim(),
      operationId: opId,
    });

    onCompleteTransfer({
      recipientName,
      recipientBank,
      amount: parsedAmount,
      message: noteInput.trim() || undefined,
      isOwnAccount: isOwnTransfer && ownSwapped,
    });

    setStep('receipt');
  };

  // 1. Bottom Sheet "Transferir" (Captura 3)
  if (step === 'sheet') {
    return (
      <div className="absolute inset-0 z-50 flex flex-col justify-end">
        <div
          onClick={resetAndClose}
          className="absolute inset-0 bg-black/45 transition-opacity"
          aria-hidden="true"
        />
        <div className="relative z-10 bg-white rounded-t-[28px] px-5 pt-5 pb-8 shadow-2xl animate-msg-in">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[20px] font-extrabold text-[#1E2538]">Transferir</h2>
            <button
              onClick={resetAndClose}
              className="w-9 h-9 rounded-full bg-[#DCE2F5] text-[#29398E] flex items-center justify-center hover:bg-[#ced6f0] active:scale-95 transition-all cursor-pointer"
              aria-label="Cerrar"
              type="button"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            <button
              onClick={() => {
                hapticTap();
                setIsOwnTransfer(false);
                setStep('third-party-list');
              }}
              className="w-full py-4 flex items-center justify-between text-left hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer"
              type="button"
            >
              <div className="flex items-center gap-3.5">
                <Users className="w-5 h-5 text-[#29398E]" />
                <span className="text-[16px] font-semibold text-[#1E2538]">A terceros</span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#29398E]" />
            </button>

            <button
              onClick={() => {
                hapticTap();
                setIsOwnTransfer(true);
                setAmountInput('');
                setNoteInput('');
                setShowOwnNote(false);
                setStep('own-accounts');
              }}
              className="w-full py-4 flex items-center justify-between text-left hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer"
              type="button"
            >
              <div className="flex items-center gap-3.5">
                <ArrowLeftRight className="w-5 h-5 text-[#29398E]" />
                <span className="text-[16px] font-semibold text-[#1E2538]">Entre mis cuentas</span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#29398E]" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Pantalla "Transferir -> A terceros" (Captura 1)
  if (step === 'third-party-list') {
    return (
      <div className="absolute inset-0 z-50 bg-white flex flex-col animate-msg-in">
        {/* Cabecera */}
        <div className="px-4 py-3.5 flex items-center gap-3 bg-white border-b border-slate-100 shrink-0">
          <button
            onClick={() => {
              hapticTap();
              setStep('sheet');
            }}
            className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center text-[#1E2538] hover:bg-slate-100 active:scale-95 cursor-pointer"
            aria-label="Volver"
            type="button"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-[18px] font-extrabold text-[#1E2538]">Transferir</h2>
        </div>

        {/* Accesos rápidos superiores */}
        <div className="bg-[#EEF1F8] px-4 py-4 grid grid-cols-2 gap-3 shrink-0">
          <button
            onClick={() => {
              hapticTap();
              setNewRut('');
              setStep('new-recipient');
            }}
            className="bg-white rounded-xl p-3 shadow-xs border border-slate-100 flex items-center gap-2.5 text-left hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer"
            type="button"
          >
            <span className="w-9 h-9 rounded-full bg-orange-100 text-[#F77F00] flex items-center justify-center shrink-0">
              <UserPlus className="w-5 h-5" />
            </span>
            <span className="text-[13.5px] font-bold text-[#29398E] leading-tight">
              Nuevo destinatario
            </span>
          </button>

          <button
            onClick={() => {
              hapticTap();
              setIsOwnTransfer(true);
              setAmountInput('');
              setNoteInput('');
              setStep('own-accounts');
            }}
            className="bg-white rounded-xl p-3 shadow-xs border border-slate-100 flex items-center gap-2.5 text-left hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer"
            type="button"
          >
            <span className="w-9 h-9 rounded-full bg-indigo-50 text-[#29398E] flex items-center justify-center shrink-0">
              <ArrowLeftRight className="w-5 h-5" />
            </span>
            <span className="text-[13.5px] font-bold text-[#29398E] leading-tight">
              Entre mis cuentas
            </span>
          </button>
        </div>

        {/* Buscador y pestañas */}
        <div className="px-4 pt-4 pb-2 space-y-3 shrink-0 bg-white">
          <div>
            <label className="block text-[14.5px] font-extrabold text-[#1E2538] mb-1.5">
              ¿A quién le quieres transferir?
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nombre, alias o RUT"
                className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-slate-400 text-[14.5px] text-[#1E2538] placeholder:text-slate-500 outline-none focus:border-[#29398E]"
              />
              <Search className="w-5 h-5 text-slate-600 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(['Favoritos', 'Guardados', 'Del celular'] as ContactTab[]).map((tab) => {
              const active = contactTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => {
                    hapticSelection();
                    setContactTab(tab);
                  }}
                  className={`py-2 px-2 rounded-lg text-[13.5px] font-bold border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#D6DCF5] border-[#29398E] text-[#29398E]'
                      : 'bg-white border-[#8FA8D6] text-[#29398E] hover:bg-indigo-50/40'
                  }`}
                  type="button"
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Lista alfabética de contactos */}
        <div className="flex-1 overflow-y-auto px-4 pb-6">
          {groupedContacts.length === 0 ? (
            <div className="text-center py-8 text-[14px] text-slate-500">
              No se encontraron contactos para “{searchQuery}”.
            </div>
          ) : (
            groupedContacts.map(([letter, list]) => (
              <div key={letter} className="mt-3">
                <div className="text-[14px] font-bold text-slate-600 pb-1 border-b border-slate-300">
                  {letter}
                </div>
                <div className="divide-y divide-slate-200">
                  {list.map((contact) => {
                    const initials = contact.name
                      .split(' ')
                      .slice(0, 2)
                      .map((p) => p[0])
                      .join('')
                      .toUpperCase();
                    return (
                      <div key={contact.id} className="py-3">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="w-8 h-8 rounded-full bg-[#FBE5D6] text-[#8B3A12] text-[12px] font-extrabold flex items-center justify-center shrink-0">
                            {initials}
                          </span>
                          <span className="text-[15px] font-extrabold text-[#1E2538]">
                            {contact.name}
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            hapticTap();
                            setSelectedContact(contact);
                            setAmountInput('');
                            setNoteInput('');
                            setIsOwnTransfer(false);
                            setStep('third-party-amount');
                          }}
                          className="w-full pl-11 pr-1 py-1.5 flex items-center justify-between text-left rounded-lg hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer"
                          type="button"
                        >
                          <div>
                            <div className="text-[14.5px] font-bold text-[#1E2538]">
                              {contact.name.split(' ')[0]}
                            </div>
                            <div className="text-[13px] text-slate-600">{contact.bank}</div>
                            <div className="text-[13px] text-slate-600">{contact.account}</div>
                          </div>
                          <MoreVertical className="w-4 h-4 text-[#29398E] shrink-0" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // 3. Pantalla "Nuevo destinatario" (Captura 4)
  if (step === 'new-recipient') {
    const canContinue = newRut.trim().length >= 7;
    return (
      <div className="absolute inset-0 z-50 bg-white flex flex-col animate-msg-in">
        <div className="px-4 py-3.5 flex items-center gap-3 bg-white border-b border-slate-100 shrink-0">
          <button
            onClick={() => {
              hapticTap();
              setStep('third-party-list');
            }}
            className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center text-[#1E2538] hover:bg-slate-100 active:scale-95 cursor-pointer"
            aria-label="Volver"
            type="button"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-[18px] font-extrabold text-[#1E2538]">Nuevo destinatario</h2>
        </div>

        <div className="flex-1 px-5 pt-7 flex flex-col">
          {/* Ilustración Carnet de Identidad */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-11 rounded-md bg-[#EEF1F8] border border-slate-200 p-1.5 flex items-center gap-2 shadow-xs">
              <div className="w-5 h-7 rounded-xs bg-[#CBD5E1] flex flex-col items-center justify-end overflow-hidden">
                <div className="w-2.5 h-2.5 rounded-full bg-[#334155] mb-0.5" />
                <div className="w-4 h-3 rounded-t-full bg-[#29398E]" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="h-1 bg-[#1E2538] rounded-full w-full" />
                <div className="h-1 bg-slate-400 rounded-full w-4/5" />
                <div className="h-1 bg-slate-400 rounded-full w-3/5" />
              </div>
            </div>
          </div>

          <label className="block text-[14.5px] font-extrabold text-[#1E2538] mb-2">
            Ingresa el RUT
          </label>
          <input
            type="text"
            value={newRut}
            onChange={(e) => setNewRut(e.target.value)}
            placeholder="Ej.: 12.345.678-9"
            className="w-full px-3.5 py-3 rounded-lg border border-slate-500 text-[15px] text-[#1E2538] placeholder:text-slate-400 outline-none focus:border-[#29398E]"
            autoFocus
          />

          <div className="mt-auto pb-6">
            <button
              onClick={() => {
                if (!canContinue) return;
                hapticTap();
                setSelectedContact({
                  id: `new_${Date.now()}`,
                  name: 'Nuevo Destinatario',
                  rut: newRut.trim(),
                  bank: 'BancoEstado',
                  account: `CuentaRUT ${newRut.replace(/\D/g, '').slice(0, -1) || '12345678'}`,
                  aliases: ['nuevo'],
                  initials: 'ND',
                });
                setAmountInput('');
                setNoteInput('');
                setIsOwnTransfer(false);
                setStep('third-party-amount');
              }}
              disabled={!canContinue}
              className="w-full min-h-[48px] rounded-full bg-[#29398E] disabled:bg-slate-200 disabled:text-slate-500 text-white font-bold text-[15.5px] transition-all active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed"
              type="button"
            >
              Continuar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. Pantalla "Transferir" monto a tercero (Captura 5)
  if (step === 'third-party-amount' && selectedContact) {
    const canContinue = parsedAmount > 0 && parsedAmount <= balance;
    return (
      <div className="absolute inset-0 z-50 bg-white flex flex-col animate-msg-in">
        <div className="px-4 py-3.5 flex items-center gap-3 bg-white border-b border-slate-100 shrink-0">
          <button
            onClick={() => {
              hapticTap();
              setStep('third-party-list');
            }}
            className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center text-[#1E2538] hover:bg-slate-100 active:scale-95 cursor-pointer"
            aria-label="Volver"
            type="button"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-[18px] font-extrabold text-[#1E2538]">Transferir</h2>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5 flex flex-col">
          {/* Cuenta de origen */}
          <div>
            <div className="text-[14.5px] font-extrabold text-[#1E2538] mb-2">Cuenta de origen</div>
            <div className="rounded-xl border border-slate-300 p-4 shadow-2xs bg-white">
              <div className="text-[14.5px] text-[#1E2538]">
                <strong className="font-extrabold">CuentaRUT</strong>{' '}
                <span className="text-slate-600">00015748293</span>
              </div>
              <div className="mt-1 text-[16px] text-[#1E2538]">
                <strong className="font-black font-brand">{money(balance)}</strong>{' '}
                <span className="text-[13.5px] text-slate-600">Disponible</span>
              </div>
            </div>
          </div>

          {/* Destinatario */}
          <div>
            <div className="text-[14.5px] font-extrabold text-[#1E2538] mb-2">Destinatario</div>
            <div className="rounded-xl border border-slate-300 p-4 shadow-2xs bg-white flex items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <div className="text-[15px] font-extrabold text-[#1E2538] truncate">
                  {selectedContact.name}
                </div>
                <div className="text-[13.5px] text-slate-600">{selectedContact.rut}</div>
                <div className="text-[13.5px] text-slate-600">{selectedContact.bank}</div>
                <div className="text-[13.5px] text-slate-600">{selectedContact.account}</div>
              </div>
              <button
                onClick={() => {
                  hapticTap();
                  setStep('third-party-list');
                }}
                className="px-4 py-1.5 rounded-full border border-[#29398E] text-[#29398E] text-[13.5px] font-bold hover:bg-indigo-50/50 active:scale-95 transition-all cursor-pointer shrink-0"
                type="button"
              >
                Cambiar
              </button>
            </div>
          </div>

          {/* Ingresa un monto */}
          <div>
            <label className="block text-[14.5px] font-extrabold text-[#1E2538] mb-2">
              Ingresa un monto
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={amountInput}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="Ej.: 5000"
              className="w-full px-3.5 py-3 rounded-lg border border-slate-500 text-[15px] text-[#1E2538] placeholder:text-slate-400 outline-none focus:border-[#29398E]"
            />
            {parsedAmount > balance && (
              <p className="text-[12.5px] text-red-600 font-bold mt-1">
                El monto supera tu saldo disponible ({money(balance)}).
              </p>
            )}
          </div>

          {/* Incluir mensaje */}
          <div>
            <label className="block text-[14.5px] font-extrabold text-[#1E2538] mb-2">
              Incluir mensaje
            </label>
            <input
              type="text"
              maxLength={50}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Ej.: Almuerzo"
              className="w-full px-3.5 py-3 rounded-lg border border-slate-500 text-[15px] text-[#1E2538] placeholder:text-slate-400 outline-none focus:border-[#29398E]"
            />
            <div className="flex items-center justify-between text-[12px] text-slate-500 mt-1">
              <span>Opcional</span>
              <span>{noteInput.length}/50</span>
            </div>
          </div>

          <div className="mt-auto pt-4 pb-2">
            <button
              onClick={() => {
                if (!canContinue) return;
                hapticTap();
                setAuthMethodHint(null);
                setStep('authorize');
              }}
              disabled={!canContinue}
              className="w-full min-h-[48px] rounded-full bg-[#29398E] disabled:bg-slate-200 disabled:text-slate-500 text-white font-bold text-[15.5px] transition-all active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed"
              type="button"
            >
              Continuar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 5. Pantalla "Transferencia entre mis cuentas" (Captura 2)
  if (step === 'own-accounts') {
    const canAuthorize = parsedAmount > 0 && parsedAmount <= availableOriginBalance;
    const originTitle = ownSwapped ? 'Plazo Vivienda Giro Diferido' : 'CuentaRUT';
    const originNumber = ownSwapped ? '30460553225' : '00015748293';
    const originSaldo = ownSwapped ? savingsBalance : balance;

    const destTitle = ownSwapped ? 'CuentaRUT' : 'Plazo Vivienda Giro Diferido';
    const destNumber = ownSwapped ? '00015748293' : '30460553225';
    const destSaldo = ownSwapped ? balance : savingsBalance;

    return (
      <div className="absolute inset-0 z-50 bg-white flex flex-col animate-msg-in">
        <div className="px-4 py-3.5 flex items-center gap-3 bg-white border-b border-slate-100 shrink-0">
          <button
            onClick={() => {
              hapticTap();
              setStep('sheet');
            }}
            className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center text-[#29398E] hover:bg-slate-100 active:scale-95 cursor-pointer"
            aria-label="Volver"
            type="button"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-[18px] font-extrabold text-[#1E2538]">
            Transferencia entre mis cuentas
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5 flex flex-col">
          {/* Cuenta de origen */}
          <div>
            <div className="text-[14.5px] font-extrabold text-[#1E2538] mb-2">Cuenta de origen</div>
            <div className="rounded-xl border border-slate-300 p-4 shadow-2xs bg-white">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    className={`w-8 h-5 rounded-xs mt-0.5 shrink-0 ${
                      ownSwapped ? 'bg-[#C49A3A]' : 'bg-slate-200 border border-slate-300'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-[15px] font-extrabold text-[#1E2538] truncate">
                      {originTitle}
                    </div>
                    <div className="text-[13.5px] text-slate-600 mt-0.5">{originNumber}</div>
                    <div className="mt-1.5 text-[16px] text-[#1E2538]">
                      <strong className="font-black font-brand">{money(originSaldo)}</strong>{' '}
                      <span className="text-[13.5px] text-slate-600">Disponible</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    hapticSelection();
                    setOwnSwapped((prev) => !prev);
                  }}
                  className="px-4 py-1.5 rounded-full border border-[#29398E] text-[#29398E] text-[13.5px] font-bold hover:bg-indigo-50/50 active:scale-95 transition-all cursor-pointer shrink-0"
                  type="button"
                >
                  Cambiar
                </button>
              </div>
            </div>
          </div>

          {/* Cuenta de destino */}
          <div>
            <div className="text-[14.5px] font-extrabold text-[#1E2538] mb-2">Cuenta de destino</div>
            <div className="rounded-xl border border-slate-300 p-4 shadow-2xs bg-white">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    className={`w-8 h-5 rounded-xs mt-0.5 shrink-0 ${
                      ownSwapped ? 'bg-slate-200 border border-slate-300' : 'bg-[#C49A3A]'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-[15px] font-extrabold text-[#1E2538] truncate">
                      {destTitle}
                    </div>
                    <div className="text-[13.5px] text-slate-600 mt-0.5">{destNumber}</div>
                    <div className="mt-1.5 text-[16px] text-[#1E2538]">
                      <strong className="font-black font-brand">{money(destSaldo)}</strong>{' '}
                      <span className="text-[13.5px] text-slate-600">Disponible</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    hapticSelection();
                    setOwnSwapped((prev) => !prev);
                  }}
                  className="px-4 py-1.5 rounded-full border border-[#29398E] text-[#29398E] text-[13.5px] font-bold hover:bg-indigo-50/50 active:scale-95 transition-all cursor-pointer shrink-0"
                  type="button"
                >
                  Cambiar
                </button>
              </div>
            </div>
          </div>

          {/* Ingresa un monto */}
          <div>
            <label className="block text-[14.5px] font-extrabold text-[#1E2538] mb-2">
              Ingresa un monto
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={amountInput}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="Monto"
              className="w-full px-3.5 py-3 rounded-lg border border-slate-500 text-[15px] text-[#1E2538] placeholder:text-slate-400 outline-none focus:border-[#29398E]"
            />
            {parsedAmount > availableOriginBalance && (
              <p className="text-[12.5px] text-red-600 font-bold mt-1">
                El monto supera tu saldo disponible ({money(availableOriginBalance)}).
              </p>
            )}

            {!showOwnNote ? (
              <button
                onClick={() => {
                  hapticTap();
                  setShowOwnNote(true);
                }}
                className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#DCE2F5] text-[#29398E] text-[13.5px] font-bold hover:bg-[#cfd7f2] active:scale-95 transition-all cursor-pointer"
                type="button"
              >
                <Plus className="w-4 h-4" />
                <span>Agregar un mensaje</span>
              </button>
            ) : (
              <input
                type="text"
                maxLength={50}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Mensaje opcional (ej. Ahorro del mes)"
                className="mt-3 w-full px-3.5 py-2.5 rounded-lg border border-slate-400 text-[14px] text-[#1E2538] outline-none focus:border-[#29398E]"
              />
            )}
          </div>

          {/* Bloque inferior Autorizar con BE Face / BE Pass / Cancelar */}
          <div className="mt-auto bg-[#F4F6FA] -mx-4 px-5 py-4 space-y-2.5 border-t border-slate-200/70">
            <button
              onClick={() => {
                if (!canAuthorize) {
                  onNotify('Ingresa un monto válido para autorizar.');
                  return;
                }
                hapticTap();
                setAuthMethodHint('face');
                setStep('authorize');
              }}
              className={`w-full min-h-[46px] rounded-full flex items-center justify-center gap-2 font-bold text-[15px] transition-all active:scale-[0.98] cursor-pointer ${
                canAuthorize
                  ? 'bg-[#29398E] text-white shadow-xs'
                  : 'bg-[#E5E7EB] text-slate-600'
              }`}
              type="button"
            >
              <ScanFace className="w-5 h-5" />
              <span>Autorizar con BE Face</span>
            </button>

            <button
              onClick={() => {
                if (!canAuthorize) {
                  onNotify('Ingresa un monto válido para autorizar.');
                  return;
                }
                hapticTap();
                setAuthMethodHint('pass');
                setStep('authorize');
              }}
              className="w-full min-h-[46px] rounded-full bg-white border-[1.5px] border-[#1E2538] text-[#1E2538] hover:bg-slate-50 flex items-center justify-center gap-2 font-bold text-[15px] transition-all active:scale-[0.98] cursor-pointer"
              type="button"
            >
              <Lock className="w-4 h-4 text-[#29398E]" />
              <span>Autorizar con BE Pass</span>
            </button>

            <button
              onClick={resetAndClose}
              className="w-full py-2 text-center text-[#29398E] font-bold text-[14.5px] hover:underline cursor-pointer"
              type="button"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 6. Autorización con BE Pass / BE Face
  if (step === 'authorize') {
    return (
      <div className="absolute inset-0 z-50 bg-[#F4F6FA] flex flex-col animate-msg-in">
        <div className="px-4 py-3.5 flex items-center gap-3 bg-white border-b border-slate-100 shrink-0">
          <button
            onClick={() => {
              hapticTap();
              setStep(isOwnTransfer ? 'own-accounts' : 'third-party-amount');
            }}
            className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center text-[#29398E] hover:bg-slate-100 active:scale-95 cursor-pointer"
            aria-label="Volver"
            type="button"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-[18px] font-extrabold text-[#1E2538]">
            {authMethodHint === 'face' ? 'Autorizar con BE Face' : 'Autorizar transferencia'}
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <BePassWidget
            onSuccess={handleAuthSuccess}
            onCancel={() => setStep(isOwnTransfer ? 'own-accounts' : 'third-party-amount')}
            externalBiometricAction={
              authMethodHint === 'face' ? { type: 'face', nonce: 1 } : null
            }
          />
        </div>
      </div>
    );
  }

  // 7. Comprobante de transferencia exitosa
  return (
    <div className="absolute inset-0 z-50 bg-white flex flex-col items-center justify-center p-6 text-center animate-msg-in">
      <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
        <CheckCircle2 className="w-10 h-10" />
      </div>
      <h2 className="text-[22px] font-black text-[#1E2538]">¡Transferencia realizada!</h2>
      <p className="text-[14.5px] text-slate-600 mt-1">
        Operación N° <strong>{lastReceipt?.operationId}</strong>
      </p>

      <div className="w-full bg-[#F4F6FA] rounded-2xl p-4 mt-5 text-left space-y-2 border border-slate-200/80 text-[14px]">
        <div className="flex justify-between">
          <span className="text-slate-600">Destinatario</span>
          <strong className="text-[#1E2538]">{lastReceipt?.recipientName}</strong>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600">Banco</span>
          <strong className="text-[#1E2538]">{lastReceipt?.recipientBank}</strong>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600">Monto</span>
          <strong className="text-[#1E2538] font-brand text-[16px]">
            {money(lastReceipt?.amount || 0)}
          </strong>
        </div>
        {lastReceipt?.note && (
          <div className="flex justify-between">
            <span className="text-slate-600">Mensaje</span>
            <strong className="text-[#1E2538]">{lastReceipt.note}</strong>
          </div>
        )}
      </div>

      <button
        onClick={resetAndClose}
        className="mt-6 w-full min-h-[48px] rounded-full bg-[#29398E] hover:bg-[#1f2c73] text-white font-bold text-[15.5px] transition-all active:scale-[0.98] cursor-pointer"
        type="button"
      >
        Volver al Inicio
      </button>
    </div>
  );
};
