import { CONTACTS } from '../data/contacts';

export function norm(s: string): string {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function hasPhrase(t: string, p: string): boolean {
  return (' ' + t + ' ').indexOf(' ' + p + ' ') !== -1;
}

export function hasAny(t: string, list: string[]): boolean {
  return list.some((p) => hasPhrase(t, norm(p)));
}

export interface VoiceMatchContext {
  widgetType?: string;
  hasSelectedContact?: boolean;
  hasAmount?: boolean;
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const al = a.length;
  const bl = b.length;
  if (al === 0) return bl;
  if (bl === 0) return al;
  const dp: number[] = Array.from({ length: bl + 1 }, (_, j) => j);
  for (let i = 1; i <= al; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= bl; j++) {
      const tmp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = tmp;
    }
  }
  return dp[bl];
}

const AMOUNT_PREFIX_RE =
  '(\\b\\d+|\\bun(?:a|os|as)?|\\bdos|\\btres|\\bcuatro|\\bcinco|\\bseis|\\bsiete|\\bocho|\\bnueve|\\bdiez|\\bonce|\\bdoce|\\btrece|\\bcatorce|\\bquince|\\bveint[ei]\\w*|\\btreinta|\\bcuarenta|\\bcincuenta|\\bsesenta|\\bsetenta|\\bochenta|\\bnoventa|\\bcien(?:to)?|\\bmedi[oa])';

/**
 * Repara confusiones fonéticas frecuentes del reconocimiento de voz en español chileno
 * causadas por ruido ambiente (TV, calle, conversaciones de fondo).
 */
export function repairNoisyTranscript(raw: string, context?: VoiceMatchContext): string {
  let t = norm(raw);
  if (!t) return '';

  // Confusiones frecuentes alrededor de montos y modismos chilenos
  t = t.replace(
    new RegExp(
      `${AMOUNT_PREFIX_RE}\\s+(?:nunca|lugar|luga|lupa|lucha|nuca|tuca|ruca|duca|yuca|sucas?|fucas?|blusas?)\\b`,
      'g'
    ),
    '$1 lucas'
  );
  t = t.replace(new RegExp(`${AMOUNT_PREFIX_RE}\\s+(?:miel|nil|mi|bil)\\b`, 'g'), '$1 mil');
  t = t.replace(new RegExp(`${AMOUNT_PREFIX_RE}\\s+(?:besos|pisos|esos|sesos)\\b`, 'g'), '$1 pesos');
  t = t.replace(new RegExp(`${AMOUNT_PREFIX_RE}\\s+(?:ganga|camba|bamba)s?\\b`, 'g'), '$1 gamba');
  t = t.replace(new RegExp(`${AMOUNT_PREFIX_RE}\\s+(?:quina|kina|equina|esquina)s?\\b`, 'g'), '$1 quina');

  // Confusiones de verbos y consultas bancarias
  t = t
    .replace(/\b(trasferir|transferi|transfir|trasferi|trasferencia)\b/g, 'transferir')
    .replace(/\b(mi|el|ver|revisar|consultar|cuanto)\s+(salgo|salto|zardo)\b/g, '$1 saldo')
    .replace(/^(salgo|salto|zardo)$/, 'saldo')
    .replace(/\b(movimiento|movimientos)\b/g, 'movimientos');

  if (context?.widgetType === 'bepass_keypad') {
    t = t.replace(/\b(bulla|abuela|buella|wella|huellas)\b/g, 'huella');
  }

  return t.replace(/\s+/g, ' ').trim();
}

/**
 * Frases típicas emitidas exclusivamente por el asistente BancoEstado
 * para identificar y anular de inmediato cualquier eco acústico capturado por el micrófono.
 */
const SYSTEM_ASSISTANT_PHRASES = [
  'te escuche',
  'cuentame con calma',
  'cuentame con confianza',
  'asistente de bancoestado',
  'asistente de banco estado',
  'que gusto saludarte',
  'paso a paso con total calma',
  'que te gustaria hacer hoy',
  'puedes decirme por ejemplo',
  'a quien le enviaremos dinero',
  'aqui tienes tus contactos guardados',
  'ingresa con calma los datos del nuevo destinatario',
  'seleccionaste a',
  'es la persona exacta que buscas',
  'cuanto dinero quieres transferirle',
  'revisemos este resumen antes de autorizar',
  'clave de seguridad de 6 digitos',
  'para tu tranquilidad confirma esta operacion',
  'abriendo la camara frontal para verificar con tu cara',
  'verificando con tu huella digital',
  'autoriza la operacion',
  'felicitaciones has completado tu transferencia',
  'no se ha descontado ningun peso',
];

/**
 * Detecta si una transcripción capturada por el micrófono es en realidad un eco acústico
 * de la propia voz del asistente (evita bucles como "te escuché pero cuéntame con calma").
 */
export function isSpokenEcho(raw: string, recentSpokenList: string[] = []): boolean {
  const t = norm(raw);
  if (!t || t.length < 3) return false;

  // REGLA CRÍTICA: Si el usuario pronunció una intención explícita, número o contacto,
  // NUNCA es eco, es una orden directa y válida del usuario.
  if (detectIntent(raw) || extractContact(raw) || extractAmount(raw) || yesNo(raw)) {
    return false;
  }
  if (
    hasAny(t, [
      'contacto guardado',
      'cuenta nueva',
      'transferir',
      'saldo',
      'mis contactos',
      'nueva cuenta',
      'movimientos',
      'abonos',
      'cargos',
      'cartola',
      'clave de seguridad',
      'verificar con tu cara',
      'con la cara',
      'mi cara',
      'rostro',
      'huella',
      'luca',
      'lucas',
      'luka',
      'lukas',
      'luquita',
      'luquitas',
      'gamba',
      'gambas',
      'quina',
      'quinas',
      'palo',
      'palos',
      'gabriela',
      'arturo',
      'plata',
      'pension',
      'ponle',
      'mandale',
      'pasale',
      'echale',
      'al tiro',
      'altiro',
      'ya po',
      'si po',
    ])
  ) {
    return false;
  }

  // 1. Coincidencia directa con frases largas típicas del sistema
  for (const phrase of SYSTEM_ASSISTANT_PHRASES) {
    if (t.includes(phrase) || (phrase.includes(t) && t.length > 15)) {
      return true;
    }
  }

  // 2. Coincidencia con frases largas que el asistente acaba de decir
  for (const spoken of recentSpokenList) {
    const sNorm = norm(spoken);
    if (!sNorm || sNorm.length < 15) continue;

    // Solo se considera eco si la transcripción capturada es extensa (>20 caracteres)
    // y coincide de manera casi exacta con lo dicho por el asistente
    if (t.length > 20 && sNorm.includes(t)) {
      return true;
    }
    if (sNorm.length > 20 && t.includes(sNorm)) {
      return true;
    }
  }

  return false;
}

const UNITS: Record<string, number> = {
  un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10,
  once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19,
  veinte: 20, veintiuno: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26,
  veintisiete: 27, veintiocho: 28, veintinueve: 29,
};

const TENS: Record<string, number> = {
  treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90,
};

const HUNDREDS: Record<string, number> = {
  cien: 100, ciento: 100, doscientos: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500,
  seiscientos: 600, setecientos: 700, ochocientos: 800, novecientos: 900,
};

function isNumWord(w: string): boolean {
  return (
    w in UNITS ||
    w in TENS ||
    w in HUNDREDS ||
    w === 'mil' ||
    w === 'millon' ||
    w === 'millones' ||
    w === 'medio' ||
    w === 'media' ||
    w === 'par'
  );
}

function runValue(run: string[]): number {
  let total = 0;
  let cur = 0;
  for (let idx = 0; idx < run.length; idx++) {
    const w = run[idx];
    const nextW = run[idx + 1];

    // En español chileno: "una cuarenta lucas" o "un veinte mil" usa "una/un" como aproximador, no como 1 + 40
    if ((w === 'un' || w === 'una') && nextW && (nextW in TENS || nextW in HUNDREDS)) {
      continue;
    }

    if (w === 'par') {
      cur = 2;
    } else if (w in UNITS) {
      cur += UNITS[w];
    } else if (w in TENS) {
      cur += TENS[w];
    } else if (w in HUNDREDS) {
      cur += HUNDREDS[w];
    } else if (w === 'medio' || w === 'media') {
      // "diez lucas y media" o "medio palo" -> sumar 0.5 al multiplicador correspondiente (en units)
      cur += 0.5;
    } else if (w === 'mil') {
      total += (cur || 1) * 1000;
      cur = 0;
    } else if (w === 'millon' || w === 'millones') {
      total += (cur || 1) * 1000000;
      cur = 0;
    }
  }
  return Math.round(total + cur);
}

export function wordsToNumber(t: string): number | null {
  // Normalizar variantes chilenas coloquiales ("lucas", "lukas", "luquitas", "lucrecias", "palos", "un par de")
  let clean = t
    .replace(/\b(como|unos|unas|alrededor de|cerca de|mas o menos|aproximadamente|no mas|nomas)\b/g, ' ')
    .replace(/\bun par de\b/g, 'dos ')
    .replace(/\bpar de\b/g, 'dos ')
    .replace(/\bluk(a|as)?\b|\bluquit(a|as)?\b|\blucreci(a|as)?\b|\bluca(s)?\b/g, 'mil')
    .replace(/\bpal(o|os)\b/g, 'millones')
    .replace(/\s+/g, ' ')
    .trim();

  // Manejar "<cantidad> mil y medio/media" (ej: "diez lucas y media", "una luca y media")
  const halfAfterUnit = clean.match(/\b(.+?)\s+(mil|millon|millones)\s+y\s+medi[oa]\b/);
  if (halfAfterUnit) {
    const basePart = wordsToNumber(halfAfterUnit[1]) ?? 1;
    const unitMul = halfAfterUnit[2] === 'mil' ? 1000 : 1000000;
    return Math.round((basePart + 0.5) * unitMul);
  }

  const toks = clean.split(' ');
  let best = 0;
  let i = 0;
  while (i < toks.length) {
    if (isNumWord(toks[i])) {
      const run: string[] = [];
      let j = i;
      while (j < toks.length) {
        if (isNumWord(toks[j])) {
          run.push(toks[j]);
          j++;
        } else if (toks[j] === 'y' && run.length && j + 1 < toks.length && isNumWord(toks[j + 1])) {
          j++;
        } else break;
      }
      best = Math.max(best, runValue(run));
      i = j;
    } else i++;
  }
  return best || null;
}

export interface ExtractAmountOptions {
  assumeThousandsForSmallBare?: boolean;
}

export function extractAmount(raw: string, options?: ExtractAmountOptions): number | null {
  const k = String(raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u00a0\u202f\u2009\u2007]/g, ' ')
    .replace(/\$/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const hasExplicitPesos = /\bpesos?\b/.test(k);

  // 1. Modismos chilenos específicos con dígitos o palabras:
  // "media luca" ($500), "media gamba" ($50), "medio palo" ($500.000), "una gabriela" ($5.000), "un arturo" ($10.000)
  if (/\bmedia\s+lu(ca|ka|quita|crecia)\b/.test(k)) return 500;
  if (/\bmedia\s+gamba\b/.test(k)) return 50;
  if (/\bmedio\s+(palo|millon)\b/.test(k)) return 500000;
  if (/\bun(a)?\s+gabriela\b/.test(k)) return 5000;
  if (/\bun\s+arturo\b/.test(k)) return 10000;

  // "N gamba(s)" ($100 c/u) y "N quina(s)" ($500 c/u)
  const gambaNum = k.match(/(\d+(?:[.,]\d+)?)\s*gambas?\b/);
  if (gambaNum) {
    const v = Math.round(parseFloat(gambaNum[1].replace(',', '.')) * 100);
    if (v > 0) return v;
  }
  const quinaNum = k.match(/(\d+(?:[.,]\d+)?)\s*quinas?\b/);
  if (quinaNum) {
    const v = Math.round(parseFloat(quinaNum[1].replace(',', '.')) * 500);
    if (v > 0) return v;
  }

  const normalizedWords = norm(raw)
    .replace(/\b(como|unos|unas|alrededor de|cerca de|mas o menos|aproximadamente|no mas|nomas)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const gambaWordMatch = normalizedWords.match(/^(.+?)\s+gambas?$/);
  if (gambaWordMatch || /\bgambas?\b/.test(normalizedWords)) {
    const prefix = normalizedWords.replace(/\bgambas?\b.*$/, '').trim();
    const base = prefix ? wordsToNumber(prefix) ?? 1 : 1;
    if (base > 0) return base * 100;
  }
  if (/\bquinas?\b/.test(normalizedWords)) {
    const prefix = normalizedWords.replace(/\bquinas?\b.*$/, '').trim();
    const base = prefix ? wordsToNumber(prefix) ?? 1 : 1;
    if (base > 0) return base * 500;
  }

  // 2. Dígitos con multiplicador chileno/estándar ("40 lucas y media", "unas 40 lucas", "40 lukas", "2 palos", "30 mil", "20k")
  const halfDigitMatch = k.match(
    /(\d+)\s*(millones|millon|palos?|mil|lukas?|lucas?|luquitas?|lucrecias?)\s+y\s+medi[oa]\b/
  );
  if (halfDigitMatch) {
    const n = parseInt(halfDigitMatch[1], 10);
    const unit = /millon|palo/.test(halfDigitMatch[2]) ? 1e6 : 1e3;
    return Math.round((n + 0.5) * unit);
  }

  let m = k.match(/(\d+(?:[.,]\d+)?)\s*(millones|millon|palos?|mil|lukas?|lucas?|luquitas?|lucrecias?|k)\b/);
  if (m) {
    const n = parseFloat(m[1].replace(',', '.'));
    const v = Math.round(n * (/millon|palo/.test(m[2]) ? 1e6 : 1e3));
    if (v > 0) return v;
  }

  // 3. Números formateados con separador de miles ("40.000", "40 000")
  m = k.match(/(^|[^\d])(\d{1,3}(?:[.,' ]\d{3})+)(?!\d)/);
  if (m) {
    const g = parseInt(m[2].replace(/[.,' ]/g, ''), 10);
    if (g > 0) return g;
  }

  // 4. Dígito suelto ("unas 40", "40000", "500 pesos")
  m = k.match(/(^|[^\d])(\d{1,9})(?!\d)/);
  if (m) {
    const d = parseInt(m[2], 10);
    if (d > 0) {
      if (options?.assumeThousandsForSmallBare && !hasExplicitPesos && d >= 1 && d <= 200) {
        return d * 1000;
      }
      return d;
    }
  }

  // 5. Palabras ("unas cuarenta lucas", "cuarenta mil", o en pantalla de monto "unas cuarenta")
  const w = wordsToNumber(normalizedWords);
  if (w) {
    if (options?.assumeThousandsForSmallBare && !hasExplicitPesos && w >= 1 && w <= 200) {
      return w * 1000;
    }
    if (w >= 100 || hasExplicitPesos) return w;
  }
  return null;
}

const FUZZY_CONTACT_STOPWORDS = new Set([
  'para', 'pero', 'peso', 'pesos', 'paso', 'pasa', 'plata', 'casa', 'cara', 'cuenta',
  'banco', 'saldo', 'quiero', 'unas', 'unos', 'lucas', 'luca', 'como', 'esta', 'hola',
  'clave', 'huella', 'favor', 'hacer', 'enviar', 'mandar', 'pasar', 'poner', 'tiene',
]);

export function extractContact(raw: string): string | null {
  const cleaned = norm(raw);
  const t = ' ' + cleaned + ' ';
  let best: string | null = null;
  let pos = 1e9;
  Object.keys(CONTACTS).forEach((key) => {
    CONTACTS[key].aliases.forEach((a) => {
      const i = t.indexOf(' ' + a + ' ');
      if (i !== -1 && i < pos) {
        pos = i;
        best = key;
      }
    });
  });
  if (best) return best;

  // Respaldo difuso por ruido ambiente (solo palabras >= 4 letras para evitar falsos positivos)
  const tokens = cleaned.split(' ').filter((w) => w.length >= 4 && !FUZZY_CONTACT_STOPWORDS.has(w));
  let bestDist = 99;
  for (const tok of tokens) {
    for (const key of Object.keys(CONTACTS)) {
      for (const alias of CONTACTS[key].aliases) {
        if (alias.length < 4) continue;
        const maxDist = alias.length >= 6 ? 2 : 1;
        const dist = levenshtein(tok, alias);
        if (dist <= maxDist && dist < bestDist) {
          bestDist = dist;
          best = key;
        }
      }
    }
  }
  return best;
}

export function numberToWords(n: number): string {
  const U = [
    'cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
    'once', 'doce', 'trece', 'catorce', 'quince', 'dieciseis', 'diecisiete', 'dieciocho', 'diecinueve',
    'veinte', 'veintiuno', 'veintidos', 'veintitres', 'veinticuatro', 'veinticinco', 'veintiseis',
    'veintisiete', 'veintiocho', 'veintinueve',
  ];
  const T = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
  const H = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

  function below(x: number): string {
    if (x === 100) return 'cien';
    const out: string[] = [];
    const h = Math.floor(x / 100);
    const r = x % 100;
    if (h) out.push(H[h]);
    if (r) {
      if (r < 30) out.push(r === 1 ? 'un' : r === 21 ? 'veintiun' : U[r]);
      else {
        const t = Math.floor(r / 10);
        const u = r % 10;
        out.push(u ? T[t] + ' y ' + (u === 1 ? 'un' : U[u]) : T[t]);
      }
    }
    return out.join(' ');
  }

  n = Math.round(n);
  if (n === 0) return 'cero';
  const parts: string[] = [];
  const mill = Math.floor(n / 1e6);
  const mil = Math.floor((n % 1e6) / 1000);
  const rest = n % 1000;
  if (mill) parts.push(mill === 1 ? 'un millon' : below(mill) + ' millones');
  if (mil) parts.push(mil === 1 ? 'mil' : below(mil) + ' mil');
  if (rest) parts.push(below(rest));
  return parts.join(' ');
}

export function spokenMoney(n: number): string {
  n = Math.round(n);
  if (n === 1) return 'un peso';
  return numberToWords(n) + (n >= 1e6 && n % 1e6 === 0 ? ' de pesos' : ' pesos');
}

export function money(n: number): string {
  return '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function rutSpoken(r: string): string {
  return r.replace(/\./g, '').replace('-', ', guion ').replace(/k$/i, 'ka');
}

export function firstName(n: string): string {
  return (n || '').split(' ')[0];
}

export const YES = [
  'confirmar', 'confirmo', 'confirma', 'confirmado', 'si', 'si po', 'ya po', 'claro', 'claro po', 'claro pues',
  'correcto', 'es correcto', 'exacto', 'exactamente', 'acepto', 'de acuerdo', 'dale', 'dale nomas', 'dale no mas',
  'ya', 'ok', 'okey', 'esta bien', 'esta bien po', 'asi es', 'adelante', 'hazlo', 'envialo', 'mandalo', 'mandele',
  'hagale', 'dele', 'proceda', 'por supuesto', 'autorizar', 'autorizo', 'al tiro', 'altiro', 'de una',
  'eso mismo', 'esa misma', 'ese mismo', 'tal cual', 'ahi esta bien', 'bueno ya', 'listo', 'seguro', 'como no', 'obvio',
  'esa es la persona', 'si esa es la persona', 'esa es la persona que busco', 'si esa es', 'esa es', 'es la persona', 'si busco', 'si es',
];

export const NO = [
  'cancelar', 'cancelo', 'cancela', 'cancelado', 'no', 'no po', 'nop', 'detente', 'detener', 'espera', 'esperate',
  'aguanta', 'alto', 'para', 'frena', 'mejor no', 'olvidalo', 'anulalo', 'anular', 'no quiero', 'retrocede',
  'devuelvete', 'atras', 'incorrecto', 'equivocado', 'me equivoque', 'otra persona', 'esa no es la persona',
  'no esa no es', 'no es la persona', 'no es la persona que busco', 'esa no', 'ese no', 'otro mejor',
  'cambiar', 'cambia', 'cambialo', 'cambiemos', 'no es', 'nada que ver', 'na que ver',
];

export const EXIT = ['salir', 'inicio', 'volver', 'menu principal', 'pagina principal', 'cancelar', 'cancela'];

export function yesNo(raw: string): 'yes' | 'no' | 'both' | null {
  // En modismos chilenos, "no más" / "nomás" ("40 lucas no más", "dale no más") significa "solamente / adelante", no negación
  const t = norm(raw)
    .replace(/\bno\s+mas\b/g, 'nomas')
    .replace(/\s+/g, ' ')
    .trim();
  const y = hasAny(t, YES);
  const n = hasAny(t, NO);
  if (y && n) {
    if (/\bno (confirmo|confirmar|confirma|acepto|esta bien|dale|quiero|es correcto)\b/.test(t)) return 'no';
    return 'both';
  }
  return y ? 'yes' : n ? 'no' : null;
}

export function isExit(raw: string): boolean {
  return hasAny(norm(raw), EXIT);
}

export type AssistantIntent =
  | 'transfer'
  | 'saldo'
  | 'movements'
  | 'pension'
  | 'savings'
  | 'scam_alert'
  | 'emergency'
  | 'password_help'
  | 'pay_bills'
  | 'my_account_info'
  | 'branches'
  | 'reassurance'
  | 'thanks'
  | 'greeting'
  | 'change_voice'
  | 'toggle_contrast'
  | 'slower_speech'
  | 'repeat_last'
  | 'font_size'
  | 'undo_last'
  | 'mute_speech'
  | 'volume_help'
  | 'bill_inquiry'
  | 'card_details'
  | 'transfer_faq'
  | 'chile_tramites'
  | 'who_are_you'
  | 'wait_pause'
  | 'cancel_all'
  | 'total_wealth'
  | 'simulate_transfer'
  | 'last_movement_query'
  | 'date_time'
  | 'glossary_help'
  | 'unblock_card'
  | 'biometric_fallback'
  | 'is_it_free'
  | 'logout_fear'
  | 'want_logout'
  | 'app_tutorial'
  | 'help'
  | 'exit';

export function detectIntent(raw: string): AssistantIntent | null {
  const t = norm(raw);
  if (!t) return null;

  // 0. Memoria contextual: "no me gustó", "ponlo como antes", "déjalo como estaba", "deshacer", "volver atrás"
  if (
    hasAny(t, [
      'como antes',
      'como estaba',
      'ponlo como antes',
      'dejalo como estaba',
      'dejarlo como estaba',
      'no me gusto',
      'no me gusta asi',
      'mejor como antes',
      'mejor el anterior',
      'mejor la anterior',
      'mejor la de antes',
      'vuelve a la anterior',
      'volver a la anterior',
      'vuelve atras',
      'volver atras',
      'me arrepenti',
      'saca eso',
      'sacalo',
      'quitalo',
      'quitar eso',
    ]) ||
    /\b(deshacer|retrocede\w*|revertir)\b/.test(t)
  ) {
    return 'undo_last';
  }

  // 0-silencio: pedir que deje de hablar
  if (
    hasAny(t, ['callate', 'deja de hablar', 'para de hablar', 'no hables', 'pon silencio']) ||
    /^(silencio|shh|shhh|basta)$/.test(t)
  ) {
    return 'mute_speech';
  }

  // 0-volumen: "no te escucho", "habla más fuerte"
  if (
    hasAny(t, [
      'no te escucho',
      'no escucho',
      'habla mas fuerte',
      'mas fuerte',
      'sube el volumen',
      'se escucha bajito',
      'muy bajito',
    ])
  ) {
    return 'volume_help';
  }

  // 0-pausa: "espérame", "un momento", "aguanta"
  if (
    hasAny(t, ['esperame', 'espera un poquito', 'espera un poco', 'un momento', 'dame un segundo', 'aguanta']) ||
    /^(espera|esperate)$/.test(t)
  ) {
    return 'wait_pause';
  }

  // 0a. Cambio de voz (usa raíces cambi\w*, habl\w* para cubrir cambie, cambies, cambiar, cambia, etc.)
  if (
    /\b(femenin\w*|masculin\w*|catalina|lorenzo)\b/.test(t) ||
    (/\b(voz|habl\w*|version|asistente|tono)\b/.test(t) &&
      /\b(no me gusta|fea|molesta|cambi\w*|otra|otro|hombre|mujer|varon|senora|senor|chica|chico)\b/.test(
        t
      )) ||
    (/\b(prefier\w*|quier\w*|pon\w*|me gusta|cambi\w*|necesit\w*)\b/.test(t) &&
      /\b(mujer|hombre|varon|senora|senor)\b/.test(t)) ||
    hasAny(t, ['no me gusta tu voz', 'cambia tu voz', 'cambiar de voz', 'voz de hombre', 'voz de mujer'])
  ) {
    return 'change_voice';
  }

  // 0b. Modo oscuro / alto contraste (cubre "oscurito", "oscuro", "quiero que esté oscuro/oscurito", "me encandila")
  if (
    /\b(alto contraste|contraste|modo oscuro|modo noche|tema oscuro|pantalla oscura|modo claro|modo normal|encandila|oscurit\w*)\b/.test(
      t
    ) ||
    (/\b(pon\w*|dej\w*|version|tema|pantalla|color|quier\w*|prefier\w*|activ\w*|desactiv\w*|cambi\w*|este|esta|sea)\b/.test(
      t
    ) &&
      /\b(oscuro|oscura|oscurit\w*|negro|negra|claro|clara|blanco|blanca)\b/.test(t)) ||
    hasAny(t, ['no veo bien', 'letras oscuras', 'muy brillante'])
  ) {
    return 'toggle_contrast';
  }

  // 0c. Hablar más lento / más despacio / velocidad normal
  if (
    /\b(mas lento|mas despacio|despacito|muy rapido|vas rapido|habl\w* lento|habl\w* despacio|modo lento|velocidad normal|habl\w* normal|mas rapido)\b/.test(
      t
    )
  ) {
    return 'slower_speech';
  }

  // 0d. Repetir última instrucción
  if (
    /\b(repit\w*|repet\w*|que dijiste|otra vez por favor|no entendi lo que dijiste)\b/.test(t)
  ) {
    return 'repeat_last';
  }

  // 0e. Agrandar, achicar o restaurar la letra al principio ("aún más grande", "hazla más chica", "como al principio")
  if (
    /\b(agranda\w*|achica\w*)\b/.test(t) ||
    hasAny(t, [
      'no alcanzo a leer',
      'no puedo leer',
      'esta muy chico',
      'muy chiquito',
      'aun mas grande',
      'todavia mas grande',
      'mucho mas grande',
      'mas grande',
      'mas chica',
      'mas pequena',
      'vuelva como al principio',
      'volver como al principio',
      'como al principio',
      'texto original',
      'tamano original',
      'letra original',
    ]) ||
    (/\b(letra|letras|texto|textos|fuente|taman\w*|hazla|hazlo|ponla|ponlo|baja\w*|sube|subir)\b/.test(t) &&
      /\b(grande|aumenta\w*|sube|chica|chico|pequen\w*|normal|original|principio|maximo)\b/.test(t))
  ) {
    return 'font_size';
  }

  // 0f. Meta-preguntas de la junta / usuario ("¿quién eres?", "¿eres robot?", "¿guardas mis claves?", "¿qué puedes hacer?")
  if (
    hasAny(t, [
      'quien eres',
      'eres un robot',
      'eres persona',
      'eres humano',
      'inteligencia artificial',
      'guardas mis claves',
      'guardas mi clave',
      'esto es seguro',
      'es seguro esto',
      'que puedes hacer',
      'que sabes hacer',
      'como funcionas',
    ])
  ) {
    return 'who_are_you';
  }

  // 0g. Consultas inteligentes sobre boletas ("¿cuánto debo de luz?", "¿ya pagué la luz?", "¿cuál vence primero?", "¿me alcanza para todas?")
  if (
    (/\b(cuanto debo|cuanto sale|cuanto cuesta|me alcanza|pendiente\w*|venc\w*|ya pague|esta pagada|todas las cuentas|numero de cliente)\b/.test(
      t
    ) &&
      /\b(luz|agua|gas|celular|telefono|cuenta\w*|boleta\w*|servicio\w*|enel|andinas|entel|metrogas|todas|primero)\b/.test(
        t
      )) ||
    hasAny(t, [
      'que cuentas tengo',
      'cuentas pendientes',
      'boletas pendientes',
      'cuanto debo en cuentas',
      'cual vence primero',
      'cual cuenta vence',
      'pagar todas las cuentas',
      'donde veo el numero de cliente',
      'donde esta el numero de cliente',
    ])
  ) {
    return 'bill_inquiry';
  }

  // 0g2. Patrimonio total ("¿sumando todo cuánta plata tengo?", "CuentaRUT y ahorro")
  if (
    hasAny(t, [
      'sumando todo',
      'en total cuanto tengo',
      'cuanto tengo en total',
      'cuanta plata tengo en total',
      'toda mi plata',
      'cuentarut y ahorro',
      'cuenta rut y ahorro',
      'juntando las dos cuentas',
    ])
  ) {
    return 'total_wealth';
  }

  // 0g3. Simulación de transferencia sin ejecutar ("¿cuánto me quedaría si transfiero 30 lucas?")
  if (
    (/\b(cuanto me queda\w*|me quedaria\w*|si transfiero|si envio|si mando|si pago)\b/.test(t) &&
      /\b(si transfiero|si envio|si mando|si paso|si pago|quedaria)\b/.test(t))
  ) {
    return 'simulate_transfer';
  }

  // 0g4. Último movimiento específico ("¿qué fue lo último que pagué?", "¿cuál fue mi último depósito?")
  if (
    hasAny(t, [
      'ultimo que pague',
      'ultima compra',
      'ultimo gasto',
      'ultimo pago',
      'ultimo deposito',
      'ultimo abono',
      'que hice recien',
      'que pague recien',
      'que me depositaron ultimo',
    ])
  ) {
    return 'last_movement_query';
  }

  // 0g5. Fecha y hora actual ("¿qué día es hoy?", "¿qué hora es?")
  if (hasAny(t, ['que dia es hoy', 'que fecha es', 'que hora es', 'dime la hora', 'dime la fecha'])) {
    return 'date_time';
  }

  // 0g6. Traductor de jerga bancaria y dudas frecuentes
  if (
    hasAny(t, [
      'digito verificador',
      'que es el alias',
      'que es alias',
      'que pongo en el mensaje',
      'que escribo en el mensaje',
      'bloqueo temporal y permanente',
      'diferencia entre bloqueo',
      'anular una transferencia',
      'devolver una transferencia',
      'cancelar una transferencia que ya hice',
      'se demora en llegar',
      'cuanto demora en llegar',
      'llega al tiro',
      'llega altiro',
    ])
  ) {
    return 'glossary_help';
  }

  // 0g7. Desbloquear tarjeta ("ya encontré mi tarjeta, desbloquéala")
  if (
    /\b(desbloque\w*|reactiva\w*)\b/.test(t) ||
    hasAny(t, ['ya encontre mi tarjeta', 'aparecio mi tarjeta', 'activar mi tarjeta de nuevo'])
  ) {
    return 'unblock_card';
  }

  // 0g8. Problemas con cámara o huella
  if (
    hasAny(t, [
      'no funciona mi camara',
      'no me funciona la camara',
      'no quiero mostrar mi cara',
      'no me toma la huella',
      'no funciona la huella',
      'no tengo camara',
      'me cuesta la huella',
    ])
  ) {
    return 'biometric_fallback';
  }

  // 0g9. ¿Esto cuesta plata / es gratis?
  if (
    hasAny(t, [
      'me cobran por usar',
      'cuesta plata',
      'es gratis',
      'tiene costo',
      'cobran por este asistente',
      'cuanto cuesta usar esto',
    ])
  ) {
    return 'is_it_free';
  }

  // 0g10. Miedo a cerrar sesión o perder el dinero vs intención real de salir / cerrar sesión
  if (
    hasAny(t, [
      'se pierde mi plata',
      'se borra mi plata',
      'si cierro la app',
      'si salgo se pierde',
    ])
  ) {
    return 'logout_fear';
  }

  if (
    hasAny(t, [
      'ya me quiero ir',
      'me quiero ir',
      'quiero irme',
      'quiero salir del banco',
      'salir del banco',
      'salir de la app',
      'salir de la aplicacion',
      'cerrar sesion',
      'cerrar mi sesion',
      'cierra sesion',
      'cierra mi sesion',
      'desconectarme',
      'ya termine me voy',
      'me voy del banco',
      'chao me voy',
    ])
  ) {
    return 'want_logout';
  }

  // 0g11. Cómo usar la app / notificaciones
  if (
    hasAny(t, [
      'como se usa esta aplicacion',
      'como se usa la app',
      'ensename los botones',
      'no me llegan notificaciones',
      'no llegan avisos',
      'sincronizar notificaciones',
      'conoce tu app',
      'no se mucho de tecnologia',
    ])
  ) {
    return 'app_tutorial';
  }

  // 0h. Gestión de Tarjeta CuentaRUT (ver datos/CVV, suscripciones, internacional, reposición, compras online)
  if (
    /\b(cvv|suscripcion\w*|netflix|spotify|aliexpress|amazon|shein|temu|mercadolibre|internacional|reposicion|chip|trizo)\b/.test(
      t
    ) ||
    hasAny(t, ['comprar por internet', 'compras por internet', 'comprar online']) ||
    (/\b(tarjeta)\b/.test(t) &&
      /\b(datos|numero|mostrar|ver|rompio|quebro|dano|nueva|activar|vencimiento|valida|vencio)\b/.test(t))
  ) {
    return 'card_details';
  }

  // 0i. Dudas frecuentes sobre transferencias (comisiones, topes, entre mis cuentas)
  if (
    /\b(comision\w*|cobran por transferir|cuanto cobran|limite|tope|maximo)\b/.test(t) ||
    hasAny(t, ['entre mis cuentas', 'a mi otra cuenta', 'a mi ahorro'])
  ) {
    return 'transfer_faq';
  }

  // 0j. Trámites chilenos (FONASA, bip!, horario del banco, ejecutivo humano)
  if (
    /\b(fonasa|bip|ejecutivo\w*|humano|call center|horario\w*)\b/.test(t) ||
    hasAny(t, [
      'a que hora cierra',
      'a que hora abre',
      'telefono del banco',
      'numero del banco',
      'hablar con alguien',
      'hablar con una persona',
    ])
  ) {
    return 'chile_tramites';
  }

  // 0k. Cancelación suave / negación suelta fuera de flujo
  if (hasAny(t, ['cancelar todo', 'ya no quiero', 'mejor no', 'olvidalo', 'no nada', 'dejalo asi'])) {
    return 'cancel_all';
  }

  // 1a. Protocolo Anti-Estafa dedicado (premios falsos, WhatsApp/SMS sospechoso, cuento del tío, SII/AFP/AnyDesk, links, encomiendas)
  if (
    /\b(premio\w*|sorteo\w*|concurso\w*|loteria|regalo\w*|whatsapp|wasap|wsp|sms|link|enlace|phishing|cuento del tio|encomienda|aduana|correos de chile|carabineros|pdi|policia|detuvieron|detenido|accidente|sii|tesoreria|registro civil|afp|isapre|anydesk|teamviewer)\b/.test(
      t
    ) ||
    hasAny(t, ['instalar una app', 'compartir pantalla', 'control remoto']) ||
    (/\b(llamaron|llamo|escribieron|mandaron|dijeron|llego un mensaje|mensaje)\b/.test(t) &&
      /\b(banco|clave|codigo|sospechoso|raro|link|enlace|ganado|gane|plata|transferir|desconocido|extranjero|premio)\b/.test(
        t
      ))
  ) {
    return 'scam_alert';
  }

  // 1b. Emergencias: robo ("robando/robaron"), pérdida, cobros desconocidos, hackeo o bloqueo de tarjeta
  if (
    /\b(perdi\w*|rob\w*|bloque\w*|estaf\w*|enga[nñ]\w*|clon\w*|fraud\w*|hack\w*|asalt\w*|emergencia\w*|extravi\w*|sustraccion|hurt\w*)\b/.test(
      t
    ) ||
    hasAny(t, [
      'me falta plata',
      'me sacaron plata',
      'me descontaron',
      'no reconozco',
      'cobro raro',
      'movimiento raro',
      'haciendo algo en la tarjeta',
      'algo en la tarjeta',
      'algo raro en mi cuenta',
      'se metieron a mi cuenta',
      'no la encuentro',
      'no encuentro mi tarjeta',
      'se me quedo la tarjeta',
      'se me cayo la tarjeta',
    ]) ||
    (/\b(tarjeta|cuentarut|cuenta rut|debito)\b/.test(t) &&
      /\b(no encuentro|se me quedo|se quedo|quitaron|desaparecio|desactivar|apagar|cancelar|seguridad|raro|haciendo)\b/.test(
        t
      )) ||
    /\b(seguridad|abrir seguridad|ir a seguridad)\b/.test(t)
  ) {
    return 'emergency';
  }

  // 2. Pago de cuentas básicas y servicios (antes de "transferir" para que "pagar la luz/agua/boleta" no dispare transferencia)
  if (
    /\b(boleta\w*|servicios|servicio|enel|aguas andinas|metrogas|cge|chilquinta|esval|entel|movistar|vtr)\b/.test(
      t
    ) ||
    (/\b(pagar|paga|cancelar|abonar|cuenta|cuentas|recibo)\b/.test(t) &&
      /\b(luz|agua|gas|internet|telefono|celular|movil|cable|wifi|casa|hogar|basicos|basicas|electricidad)\b/.test(
        t
      )) ||
    /\b(pagar cuentas|pagar las cuentas|pago de cuentas|pago de servicios|pagar servicios)\b/.test(t)
  ) {
    return 'pay_bills';
  }

  // 3. Ahorros, libreta y plata guardada (incluye confusiones fonéticas del micrófono como "horrado/ahorra")
  if (
    /\b(ahorr\w*|horrado|horrada|libreta|vivienda|plazo vivienda|giro diferido)\b/.test(t) ||
    (/\b(plata|dinero|cuanto|saldo)\b/.test(t) && /\b(guardad\w*|juntad\w*|ahorro\w*)\b/.test(t))
  ) {
    return 'savings';
  }

  // 4. Pensión, PGU, jubilación y bonos estatales
  if (
    /\b(pension\w*|pgu|jubilacion\w*|bono\w*|aguinaldo\w*)\b/.test(t) ||
    hasAny(t, ['ya me pagaron', 'me llego la platita', 'llego la platita', 'cayo el pago', 'cayo la plata'])
  ) {
    return 'pension';
  }

  // 5. Dudas sobre claves, BE Pass o huella (flexible: "se me olvidó la clave", "no me acuerdo", "cambiar clave")
  if (
    /\b(bepass|be pass|b e pass|biometria)\b/.test(t) ||
    (/\b(clave|contrasena|pin|seis digitos|6 digitos|huella)\b/.test(t) &&
      /\b(olvid\w*|acuerdo|recuerdo|cambiar|cambio|recuperar|que es|como|activar|poner|no se|bloqu\w*)\b/.test(t))
  ) {
    return 'password_help';
  }

  // 6. Consultar o compartir mis datos de cuenta para que me depositen
  if (
    (/\b(datos|numero|cuenta)\b/.test(t) &&
      /\b(depositen|depositar|transfieran|compartir|mandar|dar|cual es mi|mis datos)\b/.test(t)) ||
    hasAny(t, ['me quieren depositar', 'me quieren transferir', 'cual es mi cuenta', 'mi numero de cuenta'])
  ) {
    return 'my_account_info';
  }

  // 7. Sucursales, CajaVecina, cajeros y retiro de efectivo
  if (
    /\b(cajavecina|sucursal\w*|cajero\w*)\b/.test(t) ||
    hasAny(t, [
      'caja vecina',
      'sacar plata',
      'sacar efectivo',
      'retirar efectivo',
      'donde giro',
      'red de atencion',
      'banco cerca',
    ])
  ) {
    return 'branches';
  }

  // 8. Contención emocional (miedo a equivocarse, nervios, ir lento)
  if (
    hasAny(t, [
      'tengo miedo',
      'miedo de equivocarme',
      'me perdi',
      'voy muy lento',
      'me equivoque',
      'no entiendo nada',
      'estoy nervioso',
      'estoy nerviosa',
      'me da susto',
      'me da miedo',
    ])
  ) {
    return 'reassurance';
  }

  // 9. Agradecimientos y cortesía chilena
  if (hasAny(t, ['muchas gracias', 'gracias', 'te pasaste', 'muy amable', 'dios te bendiga'])) {
    return 'thanks';
  }

  // 10. Saludos simples
  if (/^(hola|buenos dias|buenas tardes|buenas noches|buen dia|hola buenas|como estas|como esta)$/.test(t)) {
    return 'greeting';
  }

  if (
    /\b(movimiento\w*|abono\w*|cargo\w*|cartola\w*|historial|pagos hechos|cobros|lo que me depositaron|si me depositaron|lo que gaste|lo que pague|si cayo el pago|que ha pasado)\b/.test(
      t
    )
  ) {
    return 'movements';
  }
  if (
    /\b(transfer\w*|transfier\w*|trasfer\w*|enviar\w*|envia\w*|mandar\w*|manda\w*|depositar\w*|deposita\w*|girar\w*|gira\w*|pasar\w*|pasa\w*|pagar\w*|paga\w*|ponerle|echale|echarle)\b/.test(
      t
    )
  ) {
    return 'transfer';
  }
  if (
    /\b(saldo|cuanto tengo|cuanto me queda|cuanta plata|cuanto dinero|cuanto hay|como esta mi cuenta|ver mi plata|consultar plata)\b/.test(
      t
    )
  ) {
    return 'saldo';
  }
  if (/\b(ayuda|ayudame|no se|que puedo|opciones|repite|repetir|otra vez)\b/.test(t)) {
    return 'help';
  }
  if (isExit(raw)) return 'exit';
  return null;
}

export function scoreTranscriptForContext(raw: string, context?: VoiceMatchContext): number {
  const repaired = repairNoisyTranscript(raw, context);
  if (!repaired) return -1;

  const isAmountCtx = context?.widgetType === 'amount_selector';
  const contact = extractContact(repaired);
  const amount = extractAmount(repaired, { assumeThousandsForSmallBare: isAmountCtx });
  const intent = detectIntent(repaired);
  const yn = yesNo(repaired);
  const hasSavedChoice = hasAny(repaired, [
    'contacto guardado', 'guardado', 'mis contactos', 'contactos', 'cuenta nueva', 'nueva cuenta',
  ]);
  const hasBiometric =
    context?.widgetType === 'bepass_keypad' &&
    hasAny(repaired, ['cara', 'rostro', 'facial', 'camara', 'huella', 'dedo', 'dedito', 'cancelar']);

  let score = 0;
  if (isAmountCtx && amount) score += 60;
  else if (amount) score += 35;

  if (context?.widgetType === 'recipient_picker' && (contact || hasSavedChoice)) score += 60;
  else if (contact) score += 35;

  if ((context?.widgetType === 'recipient_confirm' || context?.widgetType === 'pre_auth_summary') && yn) {
    score += 55;
  } else if (yn) {
    score += 25;
  }

  if (hasBiometric) score += 60;
  if (hasSavedChoice) score += 40;
  if (intent) score += 30;

  return score;
}

/**
 * Evalúa múltiples hipótesis de Web Speech API y selecciona la que mejor coincide
 * con el contexto bancario actual tras reparar distorsiones por ruido ambiente.
 */
export function pickBestTranscriptAlternative(
  alternatives: string[],
  context?: VoiceMatchContext,
  recentSpokenList: string[] = []
): { text: string; score: number } {
  let bestText = '';
  let bestScore = -999;

  alternatives.forEach((alt, idx) => {
    const trimmed = String(alt || '').trim();
    if (!trimmed) return;
    const repaired = repairNoisyTranscript(trimmed, context);
    if (!repaired || isSpokenEcho(repaired, recentSpokenList)) return;

    const baseScore = scoreTranscriptForContext(repaired, context);
    // Ligera ventaja al orden original de confianza del reconocedor cuando hay empate
    const rankBonus = Math.max(0, alternatives.length - idx);
    const total = baseScore * 10 + rankBonus;
    if (total > bestScore) {
      bestScore = total;
      bestText = repaired;
    }
  });

  return {
    text: bestText,
    score: bestText ? scoreTranscriptForContext(bestText, context) : 0,
  };
}

/**
 * Convierte texto técnico o bancario en frases con cadencia humana,
 * pausas naturales y pronunciación fonética cálida para adultos mayores.
 */
export function humanizeSpokenText(raw: string): string {
  let s = String(raw || '');
  // Reemplazar signos y comillas que confunden a sintetizadores
  s = s.replace(/[“”"«»]/g, '');
  s = s.replace(/\.{2,}/g, ', '); // Evitar "punto punto" en sintetizadores
  s = s.replace(/CuentaRUT/gi, 'Cuenta rut');
  s = s.replace(/\bBE Pass\b/gi, 'B E Pass');
  s = s.replace(/\bRUT\b/gi, 'rut');
  s = s.replace(/BancoEstado/gi, 'Banco Estado');
  s = s.replace(/\b(\d{1,2})\.(\d{3})\.(\d{3})-([\dkK])\b/g, (_m, a, b, c, d) => {
    return `${a} millones ${b} mil ${c}, guion ${d === 'k' || d === 'K' ? 'ka' : d}`;
  });
  // Dar pausas amables con comas en saludos y preguntas
  s = s.replace(/¡Hola!/g, '¡Hola!, ');
  s = s.replace(/¿Qué te gustaría hacer hoy\?/g, '¿Qué te gustaría hacer hoy?, ');
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

/**
 * Algoritmo de puntuación para seleccionar la voz más humana y natural
 * disponible en el dispositivo del usuario, evitando sintetizadores mecánicos o robóticos.
 */
export function findBestNaturalVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  const spanishVoices = voices.filter(
    (v) => v.lang && (v.lang.toLowerCase().startsWith('es') || v.lang.toLowerCase().includes('spa'))
  );

  if (spanishVoices.length === 0) return null;

  const scored = spanishVoices.map((v) => {
    const name = (v.name || '').toLowerCase();
    const lang = (v.lang || '').replace('_', '-').toLowerCase();
    let score = 0;

    // Bonificación geográfica latinoamericana
    if (lang === 'es-cl') score += 30;
    else if (lang === 'es-419') score += 25;
    else if (lang === 'es-mx') score += 20;
    else if (lang === 'es-us') score += 15;
    else if (lang.startsWith('es')) score += 10;

    // Gran bonificación para motores neuronales / alta definición (sonido humano real)
    if (name.includes('natural')) score += 150;
    if (name.includes('online')) score += 120;
    if (name.includes('neural')) score += 130;
    if (name.includes('google')) score += 110;
    if (name.includes('enhanced') || name.includes('premium')) score += 90;
    if (!v.localService) score += 40;

    // Penalización drástica para sintetizadores robóticos anticuados
    if (name.includes('espeak') || name.includes('desktop') || name.includes('sampler') || name.includes('m1') || name.includes('m2') || name.includes('sapi')) {
      score -= 200;
    }

    return { voice: v, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.voice || null;
}

// Memoria caché de audio generado para reproducción ultra rápida
const audioBlobCache = new Map<string, string>();
let serverTtsDisabledUntil = 0;

// Caché de peticiones en vuelo para no duplicar llamadas si un audio se está precargando
const pendingAudioFetches = new Map<string, Promise<string | null>>();

/**
 * Solicita síntesis natural cálida al backend.
 * Retorna la URL del Blob reproducible o null si no está disponible.
 */
export async function fetchNaturalSpeechAudio(
  text: string,
  voiceName = 'es-CL-CatalinaNeural',
  rate = '-8%'
): Promise<string | null> {
  const clean = humanizeSpokenText(text);
  const cacheKey = `${voiceName}:${rate}:${clean}`;

  if (audioBlobCache.has(cacheKey)) {
    return audioBlobCache.get(cacheKey)!;
  }

  if (pendingAudioFetches.has(cacheKey)) {
    return pendingAudioFetches.get(cacheKey)!;
  }

  // Si la cuota en la nube está en cooldown, pasar directo a la voz local con 0ms de espera
  if (Date.now() < serverTtsDisabledUntil) {
    return null;
  }

  const fetchPromise = (async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, voiceName, rate }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!res.ok) return null;
      const data = await res.json();

      if (data.quotaExhausted) {
        serverTtsDisabledUntil = Date.now() + 1000 * 60; // 1 minuto
        return null;
      }
      if (data.fallbackToClient) {
        return null;
      }

      if (!data.success || !data.audio) return null;

      // Convertir base64 a Blob URL
      const binary = atob(data.audio);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      const mime = data.mimeType || 'audio/mpeg';
      const blob = new Blob([bytes], { type: mime });
      const url = URL.createObjectURL(blob);
      audioBlobCache.set(cacheKey, url);
      return url;
    } catch (_e) {
      clearTimeout(timeoutId);
      return null;
    } finally {
      pendingAudioFetches.delete(cacheKey);
    }
  })();

  pendingAudioFetches.set(cacheKey, fetchPromise);
  return fetchPromise;
}

/**
 * Precarga frases frecuentes en segundo plano para que suenen en 0ms al abrir el asistente.
 */
export function prefetchNaturalSpeechAudio(
  texts: string[],
  voiceName = 'es-CL-CatalinaNeural'
): void {
  texts.forEach((t) => {
    void fetchNaturalSpeechAudio(t, voiceName);
  });
}

