import { supabase } from '../supabase';
import { Account } from '../AppContext';
import { config } from '../config';

export async function fetchAccounts(userId: string): Promise<Account[]> {
  if (!config.supabase.isConfigured) {
    return [];
  }

  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .eq('user_id', userId)
    .order('name');

  if (error) {
    console.error('Error fetching accounts:', error);
    return [];
  }

  return (data || []).map(dbAccount => ({
    id: dbAccount.id,
    name: dbAccount.name,
    type: dbAccount.type,
    balance: Number(dbAccount.balance),
    isDefault: dbAccount.is_default,
  }));
}

export async function createAccount(userId: string, account: Omit<Account, 'id'>): Promise<Account | null> {
  if (!config.supabase.isConfigured) {
    return null;
  }

  const { data, error } = await supabase
    .from('accounts')
    .insert({
      user_id: userId,
      name: account.name,
      type: account.type,
      balance: account.balance,
      is_default: account.isDefault,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating account:', error);
    throw new Error(error.message);
  }

  return {
    id: data.id,
    name: data.name,
    type: data.type,
    balance: Number(data.balance),
    isDefault: data.is_default,
  };
}

export async function updateAccount(id: string, updates: Partial<Omit<Account, 'id'>>): Promise<void> {
  if (!config.supabase.isConfigured) {
    return;
  }

  const dbUpdates: any = {};

  if (updates.name) dbUpdates.name = updates.name;
  if (updates.type) dbUpdates.type = updates.type;
  if (updates.balance !== undefined) dbUpdates.balance = updates.balance;
  if (updates.isDefault !== undefined) dbUpdates.is_default = updates.isDefault;

  const { error } = await supabase
    .from('accounts')
    .update(dbUpdates)
    .eq('id', id);

  if (error) {
    console.error('Error updating account:', error);
    throw new Error(error.message);
  }
}

export async function deleteAccount(id: string): Promise<void> {
  if (!config.supabase.isConfigured) {
    return;
  }

  const { error } = await supabase
    .from('accounts')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting account:', error);
    throw new Error(error.message);
  }
}

// Realtime subscription for accounts
export function subscribeToAccounts(userId: string, callback: (payload: any) => void) {
  if (!config.supabase.isConfigured) {
    return { unsubscribe: () => {} };
  }

  return supabase
    .channel('accounts_changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'accounts',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
}
