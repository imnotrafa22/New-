
import { useState, useEffect } from 'react';
import { Account, Client, Subscription, ServiceDef, Reminder } from '../types';
import { DEFAULT_SERVICES } from '../components/ServiceBadge';
import { supabase } from '../lib/supabase';

// --- MAPPERS (App <-> Database) ---

const mapServiceToDB = (s: ServiceDef) => ({
  id: s.id,
  name: s.name,
  color: s.color,
  bg_color: s.bgColor,
  logo: s.logo,
  default_price: s.defaultPrice,
  default_cost: s.defaultCost,
  full_account_price: s.fullAccountPrice,
  max_profiles: s.maxProfiles
});

const mapServiceFromDB = (s: any): ServiceDef => ({
  id: s.id,
  name: s.name,
  color: s.color,
  bgColor: s.bg_color,
  logo: s.logo,
  defaultPrice: Number(s.default_price),
  defaultCost: Number(s.default_cost),
  fullAccountPrice: Number(s.full_account_price),
  maxProfiles: Number(s.max_profiles)
});

const mapAccountToDB = (a: Account) => ({
  id: a.id,
  service: a.service,
  email: a.email,
  password: a.password,
  cost: a.cost,
  provider_renewal_date: a.providerRenewalDate,
  max_profiles: a.maxProfiles,
  notes: a.notes,
  active: a.active
});

const mapAccountFromDB = (a: any): Account => ({
  id: a.id,
  service: a.service,
  email: a.email,
  password: a.password,
  cost: Number(a.cost),
  providerRenewalDate: a.provider_renewal_date,
  maxProfiles: Number(a.max_profiles),
  notes: a.notes,
  active: a.active
});

const mapClientToDB = (c: Client) => ({
  id: c.id,
  name: c.name,
  email: c.email,
  phone: c.phone,
  notes: c.notes,
  created_at: c.createdAt
});

const mapClientFromDB = (c: any): Client => ({
  id: c.id,
  name: c.name,
  email: c.email,
  phone: c.phone,
  notes: c.notes,
  createdAt: c.created_at
});

const mapSubToDB = (s: Subscription) => ({
  id: s.id,
  client_id: s.clientId,
  account_id: s.accountId,
  profile_name: s.profileName,
  pin: s.pin,
  start_date: s.startDate,
  end_date: s.endDate,
  duration_months: s.durationMonths,
  price: s.price,
  is_active: s.isActive,
  payment_status: s.paymentStatus
});

const mapSubFromDB = (s: any): Subscription => ({
  id: s.id,
  clientId: s.client_id,
  accountId: s.account_id,
  profileName: s.profile_name,
  pin: s.pin,
  startDate: s.start_date,
  endDate: s.end_date,
  durationMonths: Number(s.duration_months),
  price: Number(s.price),
  isActive: s.is_active,
  paymentStatus: s.payment_status
});

const mapReminderToDB = (r: Reminder) => ({
  id: r.id,
  subscription_id: r.subscriptionId,
  client_id: r.clientId,
  sent_at: r.sentAt,
  channel: r.channel,
  type: r.type,
  days_to_renewal: r.daysToRenewal
});

const mapReminderFromDB = (r: any): Reminder => ({
  id: r.id,
  subscriptionId: r.subscription_id,
  clientId: r.client_id,
  sentAt: r.sent_at,
  channel: r.channel,
  type: r.type,
  daysToRenewal: Number(r.days_to_renewal)
});

const DEFAULT_LOGO = "https://i.ibb.co/309088y/b1633535-3738-4e35-9856-42284c4a307c.jpg";

export const useStore = () => {
  // State
  const [services, setServices] = useState<ServiceDef[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);

  // App Configuration (Local Only)
  const [logoUrl, setLogoUrl] = useState<string>(() => {
    return localStorage.getItem('neo_app_logo') || DEFAULT_LOGO;
  });

  useEffect(() => { localStorage.setItem('neo_app_logo', logoUrl); }, [logoUrl]);

  // --- INITIAL DATA FETCH ---
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [srv, acc, cli, sub, rem] = await Promise.all([
        supabase.from('services').select('*'),
        supabase.from('accounts').select('*'),
        supabase.from('clients').select('*'),
        supabase.from('subscriptions').select('*'),
        supabase.from('reminders').select('*')
      ]);

      if (srv.data) {
         if (srv.data.length === 0) {
            // Bootstrap Default Services if DB is empty
            await Promise.all(DEFAULT_SERVICES.map(s => supabase.from('services').insert(mapServiceToDB(s))));
            setServices(DEFAULT_SERVICES);
         } else {
            setServices(srv.data.map(mapServiceFromDB));
         }
      }
      if (acc.data) setAccounts(acc.data.map(mapAccountFromDB));
      if (cli.data) setClients(cli.data.map(mapClientFromDB));
      if (sub.data) setSubscriptions(sub.data.map(mapSubFromDB));
      if (rem.data) setReminders(rem.data.map(mapReminderFromDB));

    } catch (error) {
      console.error("Error fetching data from Supabase:", error);
    } finally {
      setLoading(false);
    }
  };

  // --- ACTIONS (Optimistic Update + DB Call) ---

  // Service Actions
  const addService = async (service: ServiceDef) => {
    setServices(prev => [...prev, service]); // Optimistic
    await supabase.from('services').insert(mapServiceToDB(service));
  };

  const updateService = async (service: ServiceDef) => {
    setServices(prev => prev.map(s => s.id === service.id ? service : s));
    await supabase.from('services').update(mapServiceToDB(service)).eq('id', service.id);
  };

  const deleteService = async (id: string) => {
    setServices(prev => prev.filter(s => s.id !== id));
    await supabase.from('services').delete().eq('id', id);
  };

  // Account Actions
  const addAccount = async (acc: Omit<Account, 'id'>) => {
    const newAccount = { ...acc, id: crypto.randomUUID() };
    setAccounts(prev => [newAccount, ...prev]);
    await supabase.from('accounts').insert(mapAccountToDB(newAccount));
  };

  const updateAccount = async (acc: Account) => {
    setAccounts(prev => prev.map(a => a.id === acc.id ? acc : a));
    await supabase.from('accounts').update(mapAccountToDB(acc)).eq('id', acc.id);
  };

  const renewAccount = async (accountId: string, months: number = 1) => {
    const account = accounts.find(a => a.id === accountId);
    if (!account) return;

    const current = new Date(account.providerRenewalDate);
    const nextDate = new Date(current);
    nextDate.setMonth(nextDate.getMonth() + months);
    const newDateStr = nextDate.toISOString().split('T')[0];

    const updatedAccount = { ...account, providerRenewalDate: newDateStr };
    setAccounts(prev => prev.map(a => a.id === accountId ? updatedAccount : a));
    await supabase.from('accounts').update({ provider_renewal_date: newDateStr }).eq('id', accountId);
  };

  // Client Actions
  const addClient = async (clientData: Omit<Client, 'id' | 'createdAt'>) => {
    const newClient: Client = {
      ...clientData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    };
    setClients(prev => [newClient, ...prev]);
    await supabase.from('clients').insert(mapClientToDB(newClient));
  };

  const updateClient = async (client: Client) => {
    setClients(prev => prev.map(c => c.id === client.id ? client : c));
    await supabase.from('clients').update(mapClientToDB(client)).eq('id', client.id);
  };

  // Subscription Actions
  const addSubscription = async (subData: Omit<Subscription, 'id'>, clientData: Omit<Client, 'id'|'createdAt'> | null) => {
    let clientId = subData.clientId;
    
    // Create client if new
    if (clientData) {
      clientId = crypto.randomUUID();
      const newClient: Client = { ...clientData, id: clientId, createdAt: new Date().toISOString() };
      setClients(prev => [newClient, ...prev]);
      await supabase.from('clients').insert(mapClientToDB(newClient));
    }

    const newSub: Subscription = {
      ...subData,
      clientId,
      id: crypto.randomUUID()
    };
    setSubscriptions(prev => [newSub, ...prev]);
    await supabase.from('subscriptions').insert(mapSubToDB(newSub));
  };

  const renewSubscription = async (subId: string, months: number) => {
    const sub = subscriptions.find(s => s.id === subId);
    if (!sub) return;

    const start = new Date();
    const end = new Date(start);
    end.setMonth(end.getMonth() + months);
    
    const updates = {
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      durationMonths: months,
      paymentStatus: 'paid' as const,
      isActive: true
    };

    setSubscriptions(prev => prev.map(s => s.id === subId ? { ...s, ...updates } : s));
    
    await supabase.from('subscriptions').update({
      start_date: updates.startDate,
      end_date: updates.endDate,
      duration_months: updates.durationMonths,
      payment_status: updates.paymentStatus,
      is_active: updates.isActive
    }).eq('id', subId);
  };

  const cancelSubscription = async (subId: string) => {
    const endDate = new Date().toISOString();
    setSubscriptions(prev => prev.map(s => 
      s.id === subId 
        ? { ...s, isActive: false, endDate } 
        : s
    ));
    await supabase.from('subscriptions').update({ is_active: false, end_date: endDate }).eq('id', subId);
  };

  const deleteSubscription = async (subId: string) => {
      setSubscriptions(prev => prev.filter(s => s.id !== subId));
      await supabase.from('subscriptions').delete().eq('id', subId);
  }

  // Reminder Actions
  const addReminder = async (reminder: Omit<Reminder, 'id'>) => {
    const newReminder = { ...reminder, id: crypto.randomUUID() };
    setReminders(prev => [newReminder, ...prev]);
    await supabase.from('reminders').insert(mapReminderToDB(newReminder));
  };

  // System Actions
  const resetSystem = async () => {
    // Local clear
    localStorage.removeItem('neo_app_logo');
    setServices(DEFAULT_SERVICES);
    setAccounts([]);
    setClients([]);
    setSubscriptions([]);
    setReminders([]);

    // DB Clear (Danger!)
    await supabase.from('reminders').delete().neq('id', '0');
    await supabase.from('subscriptions').delete().neq('id', '0');
    await supabase.from('clients').delete().neq('id', '0');
    await supabase.from('accounts').delete().neq('id', '0');
    await supabase.from('services').delete().neq('id', '0');
    
    // Restore default services
    await Promise.all(DEFAULT_SERVICES.map(s => supabase.from('services').insert(mapServiceToDB(s))));
  };

  const updateSystemLogo = (url: string) => {
    setLogoUrl(url);
  };

  return {
    services,
    addService,
    updateService,
    deleteService,
    accounts,
    clients,
    addClient,
    updateClient,
    subscriptions,
    reminders,
    addReminder,
    addAccount,
    updateAccount,
    renewAccount,
    addSubscription,
    renewSubscription,
    cancelSubscription,
    deleteSubscription,
    resetSystem,
    logoUrl,
    updateSystemLogo,
    loading
  };
};
