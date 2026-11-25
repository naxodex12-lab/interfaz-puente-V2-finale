import React, { useState } from 'react';
import { History, ArrowDownLeft, ArrowUpRight, ExternalLink } from 'lucide-react';
import { BankMovement, MovementFilter } from '../../types';
import { money } from '../../utils/speech';
import { hapticTap, hapticSelection } from '../../utils/haptics';

interface RecentMovementsWidgetProps {
  movements: BankMovement[];
  balance: number;
  initialFilter?: MovementFilter;
  onOpenFullMovements: (filter: MovementFilter) => void;
}

export const RecentMovementsWidget: React.FC<RecentMovementsWidgetProps> = ({
  movements,
  balance,
  initialFilter = 'todos',
  onOpenFullMovements,
}) => {
  const [filter, setFilter] = useState<MovementFilter>(initialFilter);

  const visible = movements
    .filter((m) => {
      if (filter === 'abonos') return m.type === 'abono';
      if (filter === 'cargos') return m.type === 'cargo';
      return true;
    })
    .slice(0, 6);

  const formatShortDate = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('es-CL', { day: '2-digit', month: 'short' });
    } catch {
      return 'Reciente';
    }
  };

  return (
    <div className="bg-white rounded-2xl p-3.5 border-2 border-slate-200/80 shadow-sm space-y-3">
      {/* Cabecera */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-[#29398E]" />
          <span className="text-[13px] font-black text-[#535F7A] uppercase tracking-wider">
            Últimos movimientos
          </span>
        </div>
        <span className="text-[13px] font-black text-[#1E2538] font-brand">
          Saldo: {money(balance)}
        </span>
      </div>

      {/* Filtros rápidos */}
      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            { id: 'todos', label: 'Todos' },
            { id: 'abonos', label: 'Abonos' },
            { id: 'cargos', label: 'Cargos' },
          ] as { id: MovementFilter; label: string }[]
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                hapticSelection();
                setFilter(tab.id);
              }}
              className={`py-1.5 rounded-lg text-[13px] font-extrabold transition-all cursor-pointer border ${
                active
                  ? 'bg-[#29398E] text-white border-[#29398E]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
              type="button"
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Lista de últimos 6 movimientos */}
      <div className="divide-y divide-slate-100">
        {visible.length === 0 ? (
          <div className="py-5 text-center text-[13.5px] text-slate-500">
            No hay movimientos registrados en esta categoría.
          </div>
        ) : (
          visible.map((m) => {
            const isAbono = m.type === 'abono';
            return (
              <div key={m.id} className="py-2.5 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      isAbono
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {isAbono ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[14px] font-extrabold text-[#1E2538] truncate">
                      {m.title}
                    </div>
                    <div className="text-[12px] text-slate-600 truncate">
                      {m.counterpartyName} · {formatShortDate(m.timestampIso)}
                    </div>
                  </div>
                </div>
                <div
                  className={`text-[14.5px] font-black font-brand shrink-0 tabular-nums ${
                    isAbono ? 'text-emerald-700' : 'text-[#1E2538]'
                  }`}
                >
                  {isAbono ? '+' : '-'}
                  {money(m.amount)}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Botón ver historial completo */}
      <button
        onClick={() => {
          hapticTap();
          onOpenFullMovements(filter);
        }}
        className="w-full min-h-[44px] rounded-xl bg-[#EEF1F8] hover:bg-[#dfe5f5] text-[#29398E] font-extrabold text-[14px] flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
        type="button"
      >
        <span>Ver historial completo</span>
        <ExternalLink className="w-4 h-4" />
      </button>
    </div>
  );
};
