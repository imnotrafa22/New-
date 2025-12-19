
export type ServiceType = string;

export interface ServiceDef {
  id: string;
  name: string;
  color: string;
  bgColor: string;
  logo: string;
  defaultPrice: number; // Precio Venta (Perfil Mensual)
  defaultCost?: number; // Costo Compra (Cuenta Completa Mensual)
  fullAccountPrice?: number; // Precio Venta (Cuenta Completa Mensual)
  maxProfiles: number;
}

// Cuenta que tú compras al proveedor
export interface Account {
  id: string;
  service: ServiceType;
  email: string;
  password?: string;
  cost: number; // Costo al proveedor
  providerRenewalDate: string; // Cuándo tienes que pagar tú
  maxProfiles: number;
  notes?: string;
  active: boolean;
}

// Cliente final
export interface Client {
  id: string;
  name: string;
  email?: string; // Added email field
  phone: string;
  notes?: string;
  createdAt: string;
}

// Suscripción (Venta): Relación Cliente <-> Perfil en una Cuenta
export interface Subscription {
  id: string;
  clientId: string;
  accountId: string;
  profileName: string; // Perfil 1, 2, 3, etc. o nombre personalizado
  pin?: string;
  startDate: string;
  endDate: string;
  durationMonths: number;
  price: number; // Precio de venta al cliente
  isActive: boolean;
  paymentStatus: 'paid' | 'pending';
}

export interface Reminder {
  id: string;
  subscriptionId: string;
  clientId: string;
  sentAt: string;
  channel: 'whatsapp';
  type: 'manual' | 'automated';
  daysToRenewal: number; // Snapshot of days remaining when sent
}

// Estructura simplificada de venta para componentes de UI y Asistente
export interface Sale {
  id: string;
  customerName: string;
  customerPhone: string;
  service: ServiceType;
  durationMonths: number;
  price: number;
  startDate: string;
  active: boolean;
}

export interface DashboardStats {
  totalRevenue: number;
  totalCost: number;
  netProfit: number;
  activeSubscriptions: number;
  expiringSoon: number;
  occupiedSlots: number;
  totalSlots: number;
}
