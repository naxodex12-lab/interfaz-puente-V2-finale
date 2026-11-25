import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Search,
  Lightbulb,
  Droplets,
  Radio,
  Flame,
  Car,
  Route,
  Store,
  CheckCircle2,
  MoreVertical,
  ReceiptText,
} from 'lucide-react';
import {
  UtilityBill,
  ServiceCategory,
  SERVICE_PROVIDERS_BY_CATEGORY,
} from '../data/services';
import { money } from '../utils/speech';
import { BePassWidget } from './widgets/BePassWidget';
import { hapticTap, hapticSelection, hapticSuccess } from '../utils/haptics';

interface PayServicesViewProps {
  bills: UtilityBill[];
  balance: number;
  onBack: () => void;
  onPayBills: (paidBills: UtilityBill[]) => void;
  onEnrollBill: (newBill: UtilityBill) => void;
  onNotify: (msg: string) => void;
}

type PayStep = 'list' | 'enroll-categories' | 'enroll-providers' | 'enroll-form' | 'authorize' | 'success';

export const PayServicesView: React.FC<PayServicesViewProps> = ({
  bills,
  balance,
  onBack,
  onPayBills,
  onEnrollBill,
  onNotify,
}) => {
  const [step, setStep] = useState<PayStep>('list');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>('Luz');
  const [selectedProvider, setSelectedProvider] = useState<string>('Enel Distribución');
  const [searchQuery, setSearchQuery] = useState('');
  const [clientIdInput, setClientIdInput] = useState('');
  const [aliasInput, setAliasInput] = useState('');
  const [lastPaidBills, setLastPaidBills] = useState<UtilityBill[]>([]);

  const selectedBills = bills.filter((b) => selectedIds.includes(b.id) && !b.paid);
  const totalSelected = selectedBills.reduce((acc, b) => acc + b.amount, 0);
  const exceedsBalance = totalSelected > balance;

  const toggleSelect = (id: string) => {
    hapticSelection();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const renderCategoryIcon = (cat: ServiceCategory, size = 'w-5 h-5') => {
    switch (cat) {
      case 'Luz':
        return <Lightbulb className={`${size} text-amber-500`} />;
      case 'Agua':
        return <Droplets className={`${size} text-sky-500`} />;
      case 'Telecomunicaciones':
        return <Radio className={`${size} text-indigo-700`} />;
      case 'Gas':
        return <Flame className={`${size} text-orange-500`} />;
      case 'Autopistas':
        return <Route className={`${size} text-amber-600`} />;
    }
  };

  // Pantalla 1: Lista de servicios inscritos (Captura 1)
  if (step === 'list') {
    return (
      <div className="flex-1 flex flex-col overflow-hidden bg-white select-none animate-msg-in">
        <header className="px-4 h-[56px] flex items-center gap-3 bg-white border-b border-slate-100 shrink-0">
          <button
            onClick={() => {
              hapticTap();
              onBack();
            }}
            className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-[#1E2538] hover:bg-slate-100 active:scale-95 cursor-pointer"
            aria-label="Volver"
            type="button"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[18px] font-extrabold text-[#1E2538]">Pagar servicios</h1>
        </header>

        {/* Banner Inscribir servicio */}
        <div className="bg-[#EEF1F8] px-4 py-4 shrink-0">
          <button
            onClick={() => {
              hapticTap();
              setSearchQuery('');
              setStep('enroll-categories');
            }}
            className="w-full bg-white rounded-xl py-3.5 px-4 shadow-xs border border-slate-200/70 flex items-center justify-center gap-2.5 hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer"
            type="button"
          >
            <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <ReceiptText className="w-4 h-4" />
            </span>
            <span className="text-[15px] font-extrabold text-[#29398E]">Inscribir servicio</span>
          </button>
        </div>

        {/* Lista de cuentas a pagar */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-extrabold text-[#1E2538]">
              Selecciona los servicios a pagar:
            </h2>
            <span className="text-[12.5px] font-bold text-slate-600">
              Saldo: <strong className="text-[#1E2538] font-brand">{money(balance)}</strong>
            </span>
          </div>

          {bills.map((bill) => {
            const isChecked = selectedIds.includes(bill.id) && !bill.paid;
            return (
              <div
                key={bill.id}
                onClick={() => !bill.paid && toggleSelect(bill.id)}
                className={`rounded-2xl border p-3.5 transition-all ${
                  bill.paid
                    ? 'border-emerald-200 bg-emerald-50/60 cursor-default'
                    : isChecked
                    ? 'border-[#29398E] bg-[#EEF1F8]/50 shadow-xs cursor-pointer'
                    : 'border-slate-300 bg-white hover:border-slate-400 cursor-pointer'
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      disabled={bill.paid}
                      onChange={() => {}}
                      className="mt-1.5 w-4 h-4 accent-[#29398E] rounded cursor-pointer"
                      aria-label={`Seleccionar ${bill.alias}`}
                    />
                    <span className="w-9 h-9 rounded-full bg-orange-50 flex items-center justify-center shrink-0">
                      {renderCategoryIcon(bill.category, 'w-4 h-4')}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[15px] font-extrabold text-[#1E2538] truncate">
                        {bill.alias}
                      </div>
                      <div className="text-[13px] text-slate-600 truncate">
                        {bill.provider} · {bill.clientNumber}
                      </div>
                    </div>
                  </div>
                  <MoreVertical className="w-4 h-4 text-[#29398E] shrink-0 mt-1" />
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex items-center justify-between">
                  <span className="text-[12.5px] font-bold text-slate-600">
                    {bill.paid ? 'Cuenta pagada al día' : bill.dueDate}
                  </span>
                  {bill.paid ? (
                    <span className="inline-flex items-center gap-1 text-[13px] font-extrabold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" />
                      Pagada
                    </span>
                  ) : (
                    <span className="text-[16px] font-black font-brand text-[#1E2538]">
                      {money(bill.amount)}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Barra inferior de pago */}
        <div className="px-4 py-3.5 bg-white border-t border-slate-200 shrink-0 space-y-2">
          {exceedsBalance && (
            <div className="text-[12.5px] font-bold text-rose-600 text-center">
              El total ({money(totalSelected)}) supera tu saldo disponible ({money(balance)}).
            </div>
          )}
          <button
            onClick={() => {
              if (selectedBills.length === 0 || exceedsBalance) return;
              hapticTap();
              setStep('authorize');
            }}
            disabled={selectedBills.length === 0 || exceedsBalance}
            className="w-full min-h-[48px] rounded-full bg-[#29398E] hover:bg-[#1f2c73] disabled:bg-slate-200 disabled:text-slate-500 text-white font-bold text-[15.5px] transition-all active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed"
            type="button"
          >
            {selectedBills.length > 0
              ? `Pagar ${selectedBills.length} servicio${selectedBills.length > 1 ? 's' : ''} (${money(totalSelected)})`
              : 'Selecciona un servicio para pagar'}
          </button>
        </div>
      </div>
    );
  }

  // Pantalla 2: Inscribir servicio -> Categorías (Captura 2)
  if (step === 'enroll-categories') {
    const allProviders = (
      Object.entries(SERVICE_PROVIDERS_BY_CATEGORY) as [ServiceCategory, string[]][]
    ).flatMap(([cat, list]) => list.map((name) => ({ cat, name })));

    const q = searchQuery.trim().toLowerCase();
    const filteredDirect = q
      ? allProviders.filter(
          (p) => p.name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q)
        )
      : [];

    return (
      <div className="flex-1 flex flex-col overflow-hidden bg-white select-none animate-msg-in">
        <header className="px-4 h-[56px] flex items-center gap-3 bg-white border-b border-slate-100 shrink-0">
          <button
            onClick={() => {
              hapticTap();
              setStep('list');
            }}
            className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-[#1E2538] hover:bg-slate-100 active:scale-95 cursor-pointer"
            aria-label="Volver"
            type="button"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[18px] font-extrabold text-[#1E2538]">Inscribir servicio</h1>
        </header>

        <div className="flex-1 overflow-y-auto">
          {/* Cuadrícula superior 2x2 */}
          <div className="bg-[#EEF1F8] p-4 grid grid-cols-2 gap-3">
            {(
              [
                { cat: 'Luz' as ServiceCategory, label: 'Luz' },
                { cat: 'Agua' as ServiceCategory, label: 'Agua' },
                { cat: 'Telecomunicaciones' as ServiceCategory, label: 'Telecomunicaciones' },
                { cat: 'Gas' as ServiceCategory, label: 'Gas' },
              ]
            ).map((item) => (
              <button
                key={item.cat}
                onClick={() => {
                  hapticTap();
                  setSelectedCategory(item.cat);
                  setStep('enroll-providers');
                }}
                className="bg-white rounded-2xl py-5 px-3 shadow-xs border border-slate-100 flex flex-col items-center justify-center gap-2 hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer"
                type="button"
              >
                {renderCategoryIcon(item.cat, 'w-8 h-8')}
                <span className="text-[14px] font-extrabold text-[#1E2538]">{item.label}</span>
              </button>
            ))}
          </div>

          {/* Buscador + Más servicios */}
          <div className="px-4 pt-5 pb-6 space-y-5">
            <div>
              <label className="block text-[14.5px] font-extrabold text-[#1E2538] mb-2">
                ¿Qué servicio quieres inscribir?
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ejemplo: Aguas Andinas"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-slate-500 text-[14.5px] text-[#1E2538] placeholder:text-slate-400 outline-none focus:border-[#29398E]"
                />
                <Search className="w-5 h-5 text-slate-600 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {q ? (
              <div className="divide-y divide-slate-100">
                {filteredDirect.length === 0 ? (
                  <div className="py-4 text-[13.5px] text-slate-500 text-center">
                    No encontramos “{searchQuery}”.
                  </div>
                ) : (
                  filteredDirect.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        hapticTap();
                        setSelectedCategory(p.cat);
                        setSelectedProvider(p.name);
                        setClientIdInput('');
                        setAliasInput('');
                        setStep('enroll-form');
                      }}
                      className="w-full py-3.5 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
                      type="button"
                    >
                      <div>
                        <div className="text-[15px] font-bold text-[#1E2538]">{p.name}</div>
                        <div className="text-[12px] text-slate-500">{p.cat}</div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-[#29398E]" />
                    </button>
                  ))
                )}
              </div>
            ) : (
              <div>
                <h2 className="text-[15px] font-extrabold text-[#1E2538] mb-2">Más servicios</h2>
                <div className="divide-y divide-slate-100">
                  {[
                    { label: 'Agua', cat: 'Agua' as ServiceCategory, icon: <Droplets className="w-5 h-5 text-[#F77F00]" /> },
                    { label: 'Automotriz', cat: 'Autopistas' as ServiceCategory, icon: <Car className="w-5 h-5 text-[#F77F00]" /> },
                    { label: 'Autopistas', cat: 'Autopistas' as ServiceCategory, icon: <Route className="w-5 h-5 text-[#F77F00]" /> },
                    { label: 'Casas comerciales', cat: 'Telecomunicaciones' as ServiceCategory, icon: <Store className="w-5 h-5 text-[#F77F00]" /> },
                  ].map((row) => (
                    <button
                      key={row.label}
                      onClick={() => {
                        hapticTap();
                        setSelectedCategory(row.cat);
                        setStep('enroll-providers');
                      }}
                      className="w-full py-4 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer"
                      type="button"
                    >
                      <div className="flex items-center gap-3.5">
                        {row.icon}
                        <span className="text-[15px] font-medium text-[#1E2538]">{row.label}</span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-[#29398E]" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Pantalla 3: Empresas por categoría (Captura 3: Luz -> Coopelan, Codiner, Cge, Chilquinta, Enel Distribución...)
  if (step === 'enroll-providers') {
    const providers = SERVICE_PROVIDERS_BY_CATEGORY[selectedCategory] || [];
    return (
      <div className="flex-1 flex flex-col overflow-hidden bg-white select-none animate-msg-in">
        <header className="px-4 h-[56px] flex items-center gap-3 bg-white border-b border-slate-100 shrink-0">
          <button
            onClick={() => {
              hapticTap();
              setStep('enroll-categories');
            }}
            className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-[#1E2538] hover:bg-slate-100 active:scale-95 cursor-pointer"
            aria-label="Volver"
            type="button"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[18px] font-extrabold text-[#1E2538]">{selectedCategory}</h1>
        </header>

        <div className="flex-1 overflow-y-auto px-4 divide-y divide-slate-100">
          {providers.map((provider) => (
            <button
              key={provider}
              onClick={() => {
                hapticTap();
                setSelectedProvider(provider);
                setClientIdInput('');
                setAliasInput('');
                setStep('enroll-form');
              }}
              className="w-full py-4 flex items-center justify-between text-left hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer"
              type="button"
            >
              <span className="text-[15.5px] font-medium text-[#1E2538]">{provider}</span>
              <ChevronRight className="w-5 h-5 text-[#29398E]" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Pantalla 4: Formulario Inscribir Servicio (Captura 4: Enel Distribución -> Rut con DV + Alias)
  if (step === 'enroll-form') {
    const canEnroll = clientIdInput.trim().length >= 5;
    return (
      <div className="flex-1 flex flex-col overflow-hidden bg-white select-none animate-msg-in">
        <header className="px-4 h-[56px] flex items-center gap-3 bg-white border-b border-slate-100 shrink-0">
          <button
            onClick={() => {
              hapticTap();
              setStep('enroll-providers');
            }}
            className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-[#1E2538] hover:bg-slate-100 active:scale-95 cursor-pointer"
            aria-label="Volver"
            type="button"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[18px] font-extrabold text-[#1E2538]">Inscribir Servicio</h1>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-5 flex flex-col space-y-5">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-full bg-orange-50 flex items-center justify-center shrink-0">
              {renderCategoryIcon(selectedCategory, 'w-6 h-6')}
            </span>
            <span className="text-[16px] font-extrabold text-[#1E2538]">{selectedProvider}</span>
          </div>

          <div>
            <label className="block text-[14px] font-extrabold text-[#1E2538] mb-1.5">
              Ingresa tu Rut Con Dv o N° Cliente
            </label>
            <input
              type="text"
              value={clientIdInput}
              onChange={(e) => setClientIdInput(e.target.value)}
              placeholder="Ejemplo: 123456789"
              className="w-full px-3.5 py-3 rounded-lg border border-slate-500 text-[15px] text-[#1E2538] placeholder:text-slate-400 outline-none focus:border-[#29398E]"
            />
          </div>

          <div className="rounded-xl bg-[#F0F7FF] border border-[#7EB6E8] p-3.5 text-[13.5px]">
            <div className="text-slate-700">¿No sabes dónde encontrar este dato?</div>
            <button
              onClick={() =>
                onNotify('Encuentras tu N° de cliente en la esquina superior derecha de tu boleta.')
              }
              className="mt-1 text-[#29398E] font-extrabold underline cursor-pointer"
              type="button"
            >
              Revisa un ejemplo aquí.
            </button>
          </div>

          <div>
            <label className="block text-[14px] font-extrabold text-[#1E2538] mb-1.5">
              Ingresa un alias
            </label>
            <input
              type="text"
              value={aliasInput}
              onChange={(e) => setAliasInput(e.target.value)}
              placeholder="Ejemplo: Agua casa"
              className="w-full px-3.5 py-3 rounded-lg border border-slate-500 text-[15px] text-[#1E2538] placeholder:text-slate-400 outline-none focus:border-[#29398E]"
            />
            <div className="text-[12px] text-slate-600 mt-1">Opcional.</div>
          </div>

          <div className="mt-auto pt-4">
            <button
              onClick={() => {
                if (!canEnroll) return;
                hapticSuccess();
                const newBill: UtilityBill = {
                  id: `bill_custom_${Date.now()}`,
                  alias: aliasInput.trim() || `${selectedCategory} (${selectedProvider})`,
                  provider: selectedProvider,
                  category: selectedCategory,
                  clientNumber: clientIdInput.trim(),
                  amount: 16500,
                  dueDate: 'Vence 05 dic',
                  paid: false,
                };
                onEnrollBill(newBill);
                onNotify(`Servicio ${newBill.alias} inscrito correctamente.`);
                setStep('list');
              }}
              disabled={!canEnroll}
              className="w-full min-h-[48px] rounded-full bg-[#29398E] disabled:bg-slate-200 disabled:text-slate-500 text-white font-bold text-[15.5px] transition-all active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed"
              type="button"
            >
              Inscribir servicio
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Pantalla 5: Autorización BE Pass / BE Face
  if (step === 'authorize') {
    return (
      <div className="flex-1 flex flex-col overflow-hidden bg-[#F4F6FA] select-none animate-msg-in">
        <header className="px-4 h-[56px] flex items-center gap-3 bg-white border-b border-slate-100 shrink-0">
          <button
            onClick={() => {
              hapticTap();
              setStep('list');
            }}
            className="w-9 h-9 -ml-1.5 rounded-full flex items-center justify-center text-[#29398E] hover:bg-slate-100 active:scale-95 cursor-pointer"
            aria-label="Volver"
            type="button"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[18px] font-extrabold text-[#1E2538]">Autorizar pago</h1>
        </header>

        <div className="flex-1 overflow-y-auto p-4">
          <BePassWidget
            onSuccess={() => {
              hapticSuccess();
              setLastPaidBills(selectedBills);
              onPayBills(selectedBills);
              setSelectedIds([]);
              setStep('success');
            }}
            onCancel={() => setStep('list')}
          />
        </div>
      </div>
    );
  }

  // Pantalla 6: Comprobante de pago exitoso
  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-white p-6 text-center animate-msg-in">
      <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
        <CheckCircle2 className="w-10 h-10" />
      </div>
      <h2 className="text-[22px] font-black text-[#1E2538]">¡Pago realizado!</h2>
      <p className="text-[14.5px] text-slate-600 mt-1">
        Tus cuentas fueron pagadas con éxito desde tu CuentaRUT.
      </p>

      <div className="w-full bg-[#F4F6FA] rounded-2xl p-4 mt-5 text-left space-y-2 border border-slate-200/80 text-[14px]">
        {lastPaidBills.map((b) => (
          <div key={b.id} className="flex justify-between">
            <span className="text-slate-700 font-semibold">
              {b.alias} ({b.provider})
            </span>
            <strong className="text-[#1E2538] font-brand">{money(b.amount)}</strong>
          </div>
        ))}
      </div>

      <button
        onClick={() => {
          hapticTap();
          setStep('list');
        }}
        className="mt-6 w-full min-h-[48px] rounded-full bg-[#29398E] hover:bg-[#1f2c73] text-white font-bold text-[15.5px] transition-all active:scale-[0.98] cursor-pointer"
        type="button"
      >
        Volver a Pagar servicios
      </button>
    </div>
  );
};
