export type ServiceCategory = 'Luz' | 'Agua' | 'Telecomunicaciones' | 'Gas' | 'Autopistas';

export interface UtilityBill {
  id: string;
  alias: string;
  provider: string;
  category: ServiceCategory;
  clientNumber: string;
  amount: number;
  dueDate: string;
  paid: boolean;
}

export const INITIAL_UTILITY_BILLS: UtilityBill[] = [
  {
    id: 'bill_luz_enel',
    alias: 'Luz casa',
    provider: 'Enel Distribución',
    category: 'Luz',
    clientNumber: '1842903-4',
    amount: 24800,
    dueDate: 'Vence 28 nov',
    paid: false,
  },
  {
    id: 'bill_agua_andinas',
    alias: 'Agua casa',
    provider: 'Aguas Andinas',
    category: 'Agua',
    clientNumber: '2048192-7',
    amount: 14200,
    dueDate: 'Vence 30 nov',
    paid: false,
  },
  {
    id: 'bill_cel_entel',
    alias: 'Celular plan',
    provider: 'Entel',
    category: 'Telecomunicaciones',
    clientNumber: '984120543',
    amount: 12990,
    dueDate: 'Vence 02 dic',
    paid: false,
  },
  {
    id: 'bill_gas_metro',
    alias: 'Gas hogar',
    provider: 'Metrogas',
    category: 'Gas',
    clientNumber: '5519204-1',
    amount: 19500,
    dueDate: 'Vence 04 dic',
    paid: false,
  },
];

export const SERVICE_PROVIDERS_BY_CATEGORY: Record<ServiceCategory, string[]> = {
  Luz: [
    'Coopelan',
    'Codiner',
    'Cge',
    'Chilquinta',
    'Enel Distribución',
    'Saesa',
    'Frontel',
    'Eléctrica Til Til',
    'Enel Colina',
  ],
  Agua: ['Aguas Andinas', 'Esval', 'Essbio', 'Aguas del Valle', 'Aguas Antofagasta', 'Smapa'],
  Telecomunicaciones: ['Entel', 'Movistar', 'WOM', 'Claro', 'VTR', 'Mundo Pacífico'],
  Gas: ['Metrogas', 'Lipigas', 'Gasco', 'Abastible', 'GasValpo'],
  Autopistas: ['Autopista Central', 'Costanera Norte', 'Autopista Vespucio Norte', 'Vespucio Sur'],
};
