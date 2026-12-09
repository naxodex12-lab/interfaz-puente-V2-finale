import React, { useState } from 'react';
import {
  X,
  Lock,
  Settings,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  MapPin,
  FileText,
  LogOut,
  ArrowLeft,
  Home,
  ArrowLeftRight,
  LayoutGrid,
  Menu,
  Check,
  Search,
  Building2,
} from 'lucide-react';
import { BancoEstadoLogo } from './BancoEstadoLogo';
import { hapticTap, hapticSelection, hapticSuccess } from '../utils/haptics';

interface HamburgerMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSecurity: () => void;
  onLogout?: () => void;
  onNotify: (msg: string) => void;
}

type ActiveSubView = 'none' | 'conoce-app' | 'red-atencion' | 'politicas';
type BranchCategory = 'Sucursales' | 'CajaVecina' | 'Cajeros' | 'BancoEstado Express';

interface BranchPoint {
  name: string;
  category: BranchCategory;
  comuna: string;
  address: string;
  hours: string;
}

const SAMPLE_BRANCHES: BranchPoint[] = [
  {
    name: 'Sucursal Casa Matriz',
    category: 'Sucursales',
    comuna: 'Santiago',
    address: 'Av. Libertador Bernardo O’Higgins 1111',
    hours: 'Lun a Vie 09:00 - 14:00',
  },
  {
    name: 'Sucursal Providencia',
    category: 'Sucursales',
    comuna: 'Providencia',
    address: 'Av. Providencia 1710',
    hours: 'Lun a Vie 09:00 - 14:00',
  },
  {
    name: 'BancoEstado Express Ñuñoa',
    category: 'BancoEstado Express',
    comuna: 'Ñuñoa',
    address: 'Av. Irarrázaval 2840',
    hours: 'Lun a Vie 08:00 - 19:00 · Sáb 09:00 - 14:00',
  },
  {
    name: 'BancoEstado Express Maipú',
    category: 'BancoEstado Express',
    comuna: 'Maipú',
    address: 'Av. Pajaritos 1948',
    hours: 'Lun a Vie 08:00 - 19:00 · Sáb 09:00 - 14:00',
  },
  {
    name: 'CajaVecina Almacén Don Carlos',
    category: 'CajaVecina',
    comuna: 'La Florida',
    address: 'Av. Vicuña Mackenna 7420',
    hours: 'Lun a Dom 08:30 - 21:00',
  },
  {
    name: 'CajaVecina Minimarket Central',
    category: 'CajaVecina',
    comuna: 'Santiago',
    address: 'San Diego 1245',
    hours: 'Lun a Sáb 09:00 - 20:30',
  },
  {
    name: 'Cajero Automático Metro Tobalaba',
    category: 'Cajeros',
    comuna: 'Providencia',
    address: 'Av. Apoquindo 2730, Acceso Metro',
    hours: 'Disponible 24 horas',
  },
  {
    name: 'Cajero Automático Plaza Puente Alto',
    category: 'Cajeros',
    comuna: 'Puente Alto',
    address: 'Concha y Toro 462',
    hours: 'Disponible 24 horas',
  },
];

const BRANCH_CATEGORIES: BranchCategory[] = [
  'Sucursales',
  'CajaVecina',
  'Cajeros',
  'BancoEstado Express',
];

export const HamburgerMenu: React.FC<HamburgerMenuProps> = ({
  isOpen,
  onClose,
  onOpenSecurity,
  onLogout,
  onNotify,
}) => {
  const [settingsExpanded, setSettingsExpanded] = useState(false);
  const [fingerprintEnabled, setFingerprintEnabled] = useState(true);
  const [activeSubView, setActiveSubView] = useState<ActiveSubView>('none');
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<BranchCategory>('Sucursales');
  const [comunaQuery, setComunaQuery] = useState('');

  if (!isOpen && activeSubView === 'none' && !showLogoutModal) {
    return null;
  }

  const handleCloseAll = () => {
    hapticTap();
    setActiveSubView('none');
    setShowLogoutModal(false);
    setSettingsExpanded(false);
    onClose();
  };

  const filteredBranches = SAMPLE_BRANCHES.filter((b) => {
    const matchesCat = b.category === selectedCategory;
    const q = comunaQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      b.comuna.toLowerCase().includes(q) ||
      b.name.toLowerCase().includes(q) ||
      b.address.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  // Subvista 1: Conoce tu App (igual a capturas de referencia)
  if (activeSubView === 'conoce-app') {
    return (
      <div className="absolute inset-0 z-50 bg-white flex flex-col">
        <div className="px-4 py-3.5 flex items-center bg-white border-b border-slate-100 shrink-0">
          <button
            onClick={() => {
              hapticTap();
              setActiveSubView('none');
            }}
            className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-[#29398E] hover:bg-slate-100 active:scale-95 transition-all cursor-pointer"
            aria-label="Volver al menú"
            type="button"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-8 pt-2">
          {/* Ilustración Patito BancoEstado */}
          <div className="flex justify-center my-4">
            <svg
              viewBox="0 0 120 120"
              className="w-28 h-28 select-none"
              aria-hidden="true"
            >
              <ellipse cx="60" cy="106" rx="34" ry="6" fill="#F1F5F9" />
              {/* Patas */}
              <path d="M51 92 L47 104 M47 104 L41 106 M47 104 L51 107" stroke="#F77F00" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M69 92 L73 104 M73 104 L69 107 M73 104 L79 106" stroke="#F77F00" strokeWidth="4.5" strokeLinecap="round" />
              {/* Cuerpo */}
              <ellipse cx="62" cy="74" rx="22" ry="23" fill="#FFD100" />
              {/* Ala pulgar arriba */}
              <path d="M44 65 C30 66 26 60 28 53 C30 47 35 50 36 56 L45 58 Z" fill="#FBC02D" />
              {/* Cola */}
              <path d="M80 72 L90 66 L83 80 Z" fill="#FBC02D" />
              {/* Cabeza */}
              <circle cx="60" cy="40" r="19" fill="#FFD100" />
              {/* Ojos */}
              <circle cx="53" cy="36" r="2.8" fill="#1E2538" />
              <circle cx="67" cy="36" r="2.8" fill="#1E2538" />
              <circle cx="54" cy="35" r="0.9" fill="#FFFFFF" />
              <circle cx="68" cy="35" r="0.9" fill="#FFFFFF" />
              {/* Pico */}
              <ellipse cx="60" cy="45" rx="9" ry="5" fill="#F77F00" />
              <path d="M53 45 Q60 49 67 45" stroke="#C2410C" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            </svg>
          </div>

          <h2 className="text-[20px] font-extrabold text-[#1E2538] text-center leading-snug mb-6">
            Conoce y familiarízate con los accesos de la app
          </h2>

          <div className="divide-y divide-slate-200">
            {/* Inicio */}
            <section className="py-4">
              <div className="flex items-center gap-3 mb-2">
                <Home className="w-5 h-5 text-[#1E2538] shrink-0" />
                <h3 className="text-[16px] font-extrabold text-[#1E2538]">Inicio</h3>
              </div>
              <p className="text-[14.5px] text-slate-600 leading-relaxed">
                Encontrarás tus <strong className="text-[#1E2538] font-bold">Cuentas, Tarjetas y Cuentas de Ahorros</strong>. Además, descubre funcionalidades adicionales en la sección <strong className="text-[#1E2538] font-bold">¿Qué necesitas?</strong>, diseñadas para facilitar tus operaciones diarias.
              </p>
            </section>

            {/* Transferencias */}
            <section className="py-4">
              <div className="flex items-center gap-3 mb-2">
                <ArrowLeftRight className="w-5 h-5 text-[#1E2538] shrink-0" />
                <h3 className="text-[16px] font-extrabold text-[#1E2538]">Transferencias</h3>
              </div>
              <p className="text-[14.5px] text-slate-600 leading-relaxed">
                La clave para mover tu dinero con facilidad. Al pulsar Transferir en el menú inferior, accedes a dos opciones: <strong className="text-[#1E2538] font-bold">Transferencia a Terceros</strong> para enviar dinero a amigos o familiares, y <strong className="text-[#1E2538] font-bold">Transferencia entre Mis Cuentas</strong> para gestionar tus fondos de manera eficiente.
              </p>
            </section>

            {/* Seguridad */}
            <section className="py-4">
              <div className="flex items-center gap-3 mb-2">
                <Lock className="w-5 h-5 text-[#1E2538] shrink-0" />
                <h3 className="text-[16px] font-extrabold text-[#1E2538]">Seguridad</h3>
              </div>
              <p className="text-[14.5px] text-slate-600 leading-relaxed">
                Tu tranquilidad es nuestra prioridad. En la sección de Seguridad, maneja emergencias como el <strong className="text-[#1E2538] font-bold">Bloqueo de Tarjetas</strong>, cambios de claves para tarjetas y la app, además de opciones como <strong className="text-[#1E2538] font-bold">configurar tu clave BE Pass</strong> y actualizar tus datos de seguridad.
              </p>
            </section>

            {/* Más */}
            <section className="py-4">
              <div className="flex items-center gap-3 mb-2">
                <LayoutGrid className="w-5 h-5 text-[#1E2538] shrink-0" />
                <h3 className="text-[16px] font-extrabold text-[#1E2538]">Más</h3>
              </div>
              <p className="text-[14.5px] text-slate-600 leading-relaxed">
                Aquí encuentras una variedad de servicios para satisfacer tus necesidades financieras, desde <strong className="text-[#1E2538] font-bold">PagoRUT</strong> hasta <strong className="text-[#1E2538] font-bold">Envío de Dinero al Extranjero</strong>, pasando por <strong className="text-[#1E2538] font-bold">Abrir Cuentas, Inversiones, Seguros</strong> y más. También, opciones útiles como <strong className="text-[#1E2538] font-bold">Configuración de BE Pay y Pasaje QR</strong>.
              </p>
            </section>

            {/* Menú opciones */}
            <section className="py-4">
              <div className="flex items-center gap-3 mb-2">
                <Menu className="w-5 h-5 text-[#1E2538] shrink-0" />
                <h3 className="text-[16px] font-extrabold text-[#1E2538]">Menú opciones</h3>
              </div>
              <p className="text-[14.5px] text-slate-600 leading-relaxed">
                En el menú opciones, accede a configuraciones para personalizar tu experiencia. <strong className="text-[#1E2538] font-bold">Activa/desactiva la autenticación con huella o Face ID</strong>, explora la sección <strong className="text-[#1E2538] font-bold">Conoce tu app</strong>, accede a la red de atención, <strong className="text-[#1E2538] font-bold">oculta saldos</strong> y cierra sesión fácilmente.
              </p>
            </section>
          </div>
        </div>
      </div>
    );
  }

  // Subvista 2: Red de atención (Sucursales, CajaVecina, Cajeros, BancoEstado Express)
  if (activeSubView === 'red-atencion') {
    return (
      <div className="absolute inset-0 z-50 bg-white flex flex-col">
        {/* Cabecera estilo portal BancoEstado */}
        <div className="bg-gradient-to-r from-[#F77F00] to-[#FF9A3C] px-4 py-3 flex items-center justify-between shrink-0 shadow-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                hapticTap();
                setActiveSubView('none');
              }}
              className="w-9 h-9 -ml-1 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30 active:scale-95 transition-all cursor-pointer"
              aria-label="Volver al menú"
              type="button"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <BancoEstadoLogo variant="official-asset" className="w-[125px] h-auto" />
          </div>
          <span className="px-3 py-1 rounded-full bg-white text-[#D94E28] text-[12px] font-extrabold shadow-xs">
            Banca en Línea
          </span>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {/* Breadcrumb */}
          <div className="text-[12.5px] text-slate-500 mb-5">
            <span>Inicio</span>
            <span className="mx-1.5">&gt;</span>
            <span className="text-[#F77F00] font-bold">Red de Atención</span>
          </div>

          <div className="text-center mb-5">
            <h2 className="text-[24px] font-black text-[#1E2538] leading-tight">
              Conoce nuestras
            </h2>
            <div className="text-[26px] font-black text-[#F77F00] leading-tight">
              Sucursales
            </div>
          </div>

          {/* Tarjeta buscador */}
          <div className="bg-[#F4F6FA] rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              {BRANCH_CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      hapticSelection();
                      setSelectedCategory(cat);
                    }}
                    className={`min-h-[42px] px-2.5 py-2 rounded-xl text-[13px] font-bold transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-[#29398E] text-white border-[#29398E] shadow-xs'
                        : 'bg-white text-[#29398E] border-[#8FA8D6] hover:bg-indigo-50/50'
                    }`}
                    type="button"
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={comunaQuery}
                onChange={(e) => setComunaQuery(e.target.value)}
                placeholder="Buscar por comuna"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-[14px] text-[#1E2538] placeholder:text-slate-400 outline-none focus:border-[#29398E]"
              />
            </div>
          </div>

          {/* Resultados filtrados */}
          <div className="mt-4 space-y-2.5">
            {filteredBranches.length === 0 ? (
              <div className="text-center py-6 text-[13.5px] text-slate-500">
                No encontramos puntos de <strong>{selectedCategory}</strong> para “{comunaQuery}”.
              </div>
            ) : (
              filteredBranches.map((branch, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-xs flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-full bg-orange-50 text-[#F77F00] flex items-center justify-center shrink-0 mt-0.5">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14px] font-extrabold text-[#1E2538]">{branch.name}</div>
                    <div className="text-[13px] text-slate-600">{branch.address}</div>
                    <div className="text-[12px] font-bold text-[#29398E] mt-0.5">
                      {branch.comuna} · {branch.hours}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  // Subvista 3: Políticas de uso
  if (activeSubView === 'politicas') {
    return (
      <div className="absolute inset-0 z-50 bg-white flex flex-col">
        <div className="px-4 py-3.5 flex items-center gap-3 bg-white border-b border-slate-100 shrink-0">
          <button
            onClick={() => {
              hapticTap();
              setActiveSubView('none');
            }}
            className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-[#29398E] hover:bg-slate-100 active:scale-95 transition-all cursor-pointer"
            aria-label="Volver al menú"
            type="button"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h2 className="text-[17px] font-extrabold text-[#1E2538]">Políticas de uso</h2>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4 text-[14px] text-slate-600 leading-relaxed">
          <p className="font-bold text-[#1E2538]">
            Términos de uso y privacidad – App BancoEstado (Interfaz Puente)
          </p>
          <p>
            Esta aplicación está diseñada para facilitar operaciones bancarias de forma segura, clara y accesible. Nunca te pediremos tus claves por teléfono, correo ni mensajes de texto.
          </p>
          <p>
            <strong className="text-[#1E2538]">Protección de tu información:</strong> Todas tus transacciones requieren autorización directa mediante clave BE Pass, huella digital o verificación facial.
          </p>
          <p>
            <strong className="text-[#1E2538]">Recomendación de seguridad:</strong> Realiza tus operaciones siempre en un lugar privado y seguro, como tu casa, evitando redes Wi-Fi públicas desconocidas.
          </p>
        </div>
      </div>
    );
  }

  // Modal de Cerrar sesión (idéntico a la captura de referencia)
  if (showLogoutModal) {
    return (
      <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-5 animate-msg-in">
        <div className="bg-white rounded-3xl w-full max-w-[330px] p-6 relative shadow-2xl text-center">
          <button
            onClick={() => {
              hapticTap();
              setShowLogoutModal(false);
            }}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#E3E7F5] text-[#29398E] flex items-center justify-center hover:bg-[#d5dcf2] active:scale-95 transition-all cursor-pointer"
            aria-label="Cerrar ventana"
            type="button"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex justify-center mt-4 mb-3">
            <LogOut className="w-11 h-11 text-[#3949AB] stroke-[1.8]" />
          </div>

          <h3 className="text-[20px] font-extrabold text-[#1E2538]">Cerrar sesión</h3>
          <p className="text-[15px] text-slate-600 mt-2 mb-6 leading-snug">
            ¿Estás seguro que deseas cerrar la sesión?
          </p>

          <div className="space-y-3">
            <button
              onClick={() => {
                hapticSuccess();
                handleCloseAll();
                if (onLogout) {
                  onLogout();
                } else {
                  onNotify('Sesión cerrada de forma segura.');
                }
              }}
              className="w-full min-h-[46px] rounded-full bg-[#3949AB] hover:bg-[#2c3a8f] text-white font-bold text-[15px] shadow-xs transition-all active:scale-[0.98] cursor-pointer"
              type="button"
            >
              Cerrar sesión
            </button>
            <button
              onClick={() => {
                hapticTap();
                setShowLogoutModal(false);
              }}
              className="w-full min-h-[46px] rounded-full bg-white border-2 border-[#3949AB] text-[#3949AB] hover:bg-indigo-50/50 font-bold text-[15px] transition-all active:scale-[0.98] cursor-pointer"
              type="button"
            >
              Volver
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Panel lateral derecho principal (Drawer)
  return (
    <div className="absolute inset-0 z-50 flex justify-end">
      {/* Fondo oscurecido */}
      <div
        onClick={handleCloseAll}
        className="absolute inset-0 bg-black/45 transition-opacity"
        aria-hidden="true"
      />

      {/* Drawer lateral */}
      <aside
        className="relative z-10 w-[86%] max-w-[340px] h-full bg-white shadow-2xl flex flex-col"
        aria-label="Menú principal de BancoEstado"
      >
        {/* Cabecera del usuario */}
        <div className="bg-[#F4F6FA] px-5 pt-5 pb-5 relative">
          <button
            onClick={handleCloseAll}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#DCE2F5] text-[#29398E] flex items-center justify-center hover:bg-[#ced6f0] active:scale-95 transition-all cursor-pointer"
            aria-label="Cerrar menú"
            type="button"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-[14px] text-slate-600 font-medium mt-2">Hola</div>

          <div className="flex items-center justify-between gap-3 mt-0.5">
            <div className="min-w-0">
              <div className="text-[22px] font-black text-[#1E2538] leading-tight truncate">
                Usuario
              </div>
              <div className="text-[14px] text-slate-600 font-medium truncate mt-0.5">
                CuentaRUT BancoEstado
              </div>
            </div>
            <div className="w-12 h-12 rounded-full bg-[#FFE6D0] text-[#1E2538] font-black text-[17px] flex items-center justify-center shrink-0">
              BE
            </div>
          </div>
        </div>

        {/* Lista de opciones */}
        <nav className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {/* 1. Autoriza con BE Pass o BE Face */}
          <button
            onClick={() => {
              hapticTap();
              handleCloseAll();
              onOpenSecurity();
            }}
            className="w-full px-5 py-4 flex items-center gap-3.5 text-left hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer"
            type="button"
          >
            <span className="w-7 h-7 rounded-md bg-[#00C48C] text-white flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 stroke-[2.4]" />
            </span>
            <span className="text-[15px] font-semibold text-[#1E2538]">
              Autoriza con BE Pass o BE Face
            </span>
          </button>

          {/* 2. Ajustes de App (Acordeón) */}
          <div>
            <button
              onClick={() => {
                hapticSelection();
                setSettingsExpanded((prev) => !prev);
              }}
              className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer"
              aria-expanded={settingsExpanded}
              type="button"
            >
              <div className="flex items-center gap-3.5">
                <Settings className="w-6 h-6 text-[#F5A623] shrink-0" />
                <span className="text-[15px] font-semibold text-[#1E2538]">Ajustes de App</span>
              </div>
              {settingsExpanded ? (
                <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />
              )}
            </button>

            {settingsExpanded && (
              <div className="bg-[#F8FAFC] divide-y divide-slate-200/70 border-t border-slate-100">
                <button
                  onClick={() => {
                    hapticSelection();
                    const next = !fingerprintEnabled;
                    setFingerprintEnabled(next);
                    onNotify(
                      next
                        ? 'Autenticación con huella activada.'
                        : 'Autenticación con huella desactivada.'
                    );
                  }}
                  className="w-full px-6 py-3.5 flex items-center justify-between text-left hover:bg-slate-100/80 transition-colors cursor-pointer"
                  type="button"
                >
                  <span className="text-[14.5px] font-medium text-slate-700">Activar huella</span>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-white ${
                      fingerprintEnabled ? 'bg-[#00C48C]' : 'bg-slate-300'
                    }`}
                  >
                    {fingerprintEnabled && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </span>
                </button>
                <button
                  onClick={() => {
                    hapticSuccess();
                    onNotify('Notificaciones sincronizadas correctamente.');
                  }}
                  className="w-full px-6 py-3.5 flex items-center justify-between text-left hover:bg-slate-100/80 transition-colors cursor-pointer"
                  type="button"
                >
                  <span className="text-[14.5px] font-medium text-slate-700">
                    Sincronizar notificaciones
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* 3. Conoce tu App */}
          <button
            onClick={() => {
              hapticTap();
              setActiveSubView('conoce-app');
            }}
            className="w-full px-5 py-4 flex items-center gap-3.5 text-left hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer"
            type="button"
          >
            <HelpCircle className="w-6 h-6 text-[#F5A623] shrink-0" />
            <span className="text-[15px] font-semibold text-[#1E2538]">Conoce tu App</span>
          </button>

          {/* 4. Red de atención */}
          <button
            onClick={() => {
              hapticTap();
              setActiveSubView('red-atencion');
            }}
            className="w-full px-5 py-4 flex items-center gap-3.5 text-left hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer"
            type="button"
          >
            <MapPin className="w-6 h-6 text-[#F5A623] shrink-0" />
            <span className="text-[15px] font-semibold text-[#1E2538]">Red de atención</span>
          </button>

          {/* 5. Políticas de uso */}
          <button
            onClick={() => {
              hapticTap();
              setActiveSubView('politicas');
            }}
            className="w-full px-5 py-4 flex items-center gap-3.5 text-left hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer"
            type="button"
          >
            <FileText className="w-6 h-6 text-[#F5A623] shrink-0" />
            <span className="text-[15px] font-semibold text-[#1E2538]">Políticas de uso</span>
          </button>

          {/* 6. Cerrar sesión */}
          <button
            onClick={() => {
              hapticTap();
              setShowLogoutModal(true);
            }}
            className="w-full px-5 py-4 flex items-center gap-3.5 text-left hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer"
            type="button"
          >
            <LogOut className="w-6 h-6 text-[#F5A623] shrink-0" />
            <span className="text-[15px] font-semibold text-[#1E2538]">Cerrar sesión</span>
          </button>
        </nav>
      </aside>
    </div>
  );
};
