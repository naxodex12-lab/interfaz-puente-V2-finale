import React, { useState } from 'react';
import { Search, ChevronRight, CheckCircle2, UserCheck, X } from 'lucide-react';
import { Contact } from '../../types';
import { norm } from '../../utils/speech';
import { hapticTap, hapticSelection } from '../../utils/haptics';

interface RecipientPickerWidgetProps {
  contacts: Record<string, Contact>;
  selectedContactId: string | null;
  onSelectContact: (contact: Contact) => void;
  onSwitchToNewAccount?: () => void;
  isCompleted?: boolean;
}

export const RecipientPickerWidget: React.FC<RecipientPickerWidgetProps> = ({
  contacts,
  selectedContactId,
  onSelectContact,
  onSwitchToNewAccount,
  isCompleted,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterFavs, setFilterFavs] = useState(false);

  const filteredContacts = Object.values(contacts).filter((c) => {
    if (filterFavs && !c.isFavorite) return false;
    if (!searchQuery) return true;
    const q = norm(searchQuery);
    return (
      norm(c.name).includes(q) ||
      norm(c.rut).includes(q) ||
      norm(c.bank).includes(q) ||
      norm(c.account).includes(q)
    );
  });

  filteredContacts.sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="bg-white rounded-2xl p-3.5 border-2 border-slate-200/80 shadow-sm space-y-2.5">
      {/* Cabecera del widget */}
      <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <UserCheck className="w-4 h-4 text-[#29398E] shrink-0" />
          <span className="text-[13px] font-black text-[#535F7A] uppercase tracking-wider truncate">
            Paso 2 · Selecciona al destinatario
          </span>
        </div>
        {isCompleted && (
          <span className="flex items-center gap-1 text-[13px] font-extrabold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full shrink-0">
            <CheckCircle2 className="w-4 h-4" />
            <span>Elegido</span>
          </span>
        )}
      </div>

      {/* Buscador táctil simplificado */}
      <div className="flex items-center gap-2">
        <div className="flex-1 min-w-0 flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus-within:border-[#29398E] focus-within:bg-white transition-colors">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Escribe nombre o RUT..."
            className="w-full min-w-0 bg-transparent text-[15px] font-bold text-slate-800 outline-none placeholder:text-slate-400"
          />
          {searchQuery && (
            <button
              onClick={() => {
                hapticSelection();
                setSearchQuery('');
              }}
              className="text-slate-400 hover:text-slate-600 p-0.5"
              type="button"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          onClick={() => {
            hapticSelection();
            setFilterFavs(!filterFavs);
          }}
          className={`px-3 py-2.5 rounded-xl text-[13px] font-extrabold border-2 transition-colors cursor-pointer shrink-0 ${
            filterFavs
              ? 'bg-[#1B2A73] text-white border-[#1B2A73]'
              : 'bg-slate-100 text-[#1E2538] border-slate-300 hover:bg-slate-200'
          }`}
          type="button"
        >
          ★ Favoritos
        </button>
      </div>

      {/* Lista de contactos */}
      <div className="max-h-[210px] overflow-y-auto space-y-1 pr-1 divide-y divide-slate-100">
        {filteredContacts.length === 0 ? (
          <div className="py-5 text-center text-[15px] font-bold text-slate-500">
            No encontramos a nadie con “{searchQuery}”. Intenta con otro nombre.
          </div>
        ) : (
          filteredContacts.map((c) => {
            const isSelected = selectedContactId === c.id;
            return (
              <button
                key={c.id}
                onClick={() => {
                  hapticTap();
                  onSelectContact(c);
                }}
                className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-all active:scale-[0.99] cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFF9F2] border-2 border-[#F77F00] shadow-sm'
                    : 'hover:bg-[#E8ECFB]/50 border-2 border-transparent'
                }`}
                type="button"
              >
                {/* Avatar */}
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center font-black text-[15px] shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-[#C2410C] text-white shadow-sm'
                      : 'bg-[#FFEDD5] text-[#9A3412]'
                  }`}
                >
                  {c.initials}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="text-[16.5px] font-black text-[#1E2538] leading-tight truncate">
                    {c.name}
                  </div>
                  <div className="text-[13.5px] text-slate-700 font-semibold truncate mt-0.5">
                    {c.bank} · {c.account}
                  </div>
                  <div className="text-[13px] text-slate-600 font-mono mt-0.5">
                    RUT: {c.rut}
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-1">
                  {isSelected ? (
                    <span className="text-[13px] font-black text-[#9A3412] bg-orange-100 border border-orange-300 px-2.5 py-1 rounded-full">
                      ✓ Elegido
                    </span>
                  ) : (
                    <ChevronRight className="w-5 h-5 text-slate-600" />
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>

      {onSwitchToNewAccount && !isCompleted && (
        <div className="pt-2 border-t border-slate-100 text-center">
          <button
            onClick={() => {
              hapticTap();
              onSwitchToNewAccount();
            }}
            className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#EEF2FF] hover:bg-[#E0E7FF] border border-[#1B2A73]/30 text-[14px] font-black text-[#1B2A73] cursor-pointer transition-colors"
            type="button"
          >
            + ¿No está en la lista? Ingresar una cuenta nueva
          </button>
        </div>
      )}
    </div>
  );
};
