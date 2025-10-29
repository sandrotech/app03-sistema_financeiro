import { supabase } from '../supabase';
import { Transaction } from '../AppContext';
import { config } from '../config';

export async function fetchTransactions(userId: string): Promise<Transaction[]> {
  if (!config.supabase.isConfigured) {
    return [];
  }

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('event_date', { ascending: false });

  if (error) {
    console.error('Error fetching transactions:', error);
    return [];
  }

  return (data || []).map(dbTransaction => ({
    id: dbTransaction.id,
    eventDate: dbTransaction.event_date,
    effectiveDate: dbTransaction.effective_date,
    type: dbTransaction.type as 'income' | 'expense' | 'transfer',
    category: dbTransaction.category,
    subcategory: dbTransaction.subcategory,
    account: dbTransaction.account,
    card: dbTransaction.card || undefined,
    description: dbTransaction.description,
    amount: Number(dbTransaction.amount),
    status: dbTransaction.status as 'pending' | 'completed',
  }));
}

export async function createTransaction(userId: string, transaction: Omit<Transaction, 'id'>): Promise<Transaction | null> {
  if (!config.supabase.isConfigured) {
    return null;
  }

  const { data, error } = await supabase
    .from('transactions')
    .insert({
      user_id: userId,
      event_date: transaction.eventDate,
      effective_date: transaction.effectiveDate,
      type: transaction.type,
      category: transaction.category,
      subcategory: transaction.subcategory,
      account: transaction.account,
      card: transaction.card || null,
      description: transaction.description,
      amount: transaction.amount,
      status: transaction.status,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating transaction:', error);
    throw new Error(error.message);
  }

  return {
    id: data.id,
    eventDate: data.event_date,
    effectiveDate: data.effective_date,
    type: data.type as 'income' | 'expense' | 'transfer',
    category: data.category,
    subcategory: data.subcategory,
    account: data.account,
    card: data.card || undefined,
    description: data.description,
    amount: Number(data.amount),
    status: data.status as 'pending' | 'completed',
  };
}

export async function updateTransaction(id: string, updates: Partial<Omit<Transaction, 'id'>>): Promise<void> {
  if (!config.supabase.isConfigured) {
    return;
  }

  const dbUpdates: any = {};

  if (updates.eventDate !== undefined) dbUpdates.event_date = updates.eventDate;
  if (updates.effectiveDate !== undefined) dbUpdates.effective_date = updates.effectiveDate;
  if (updates.type !== undefined) dbUpdates.type = updates.type;
  if (updates.category !== undefined) dbUpdates.category = updates.category;
  if (updates.subcategory !== undefined) dbUpdates.subcategory = updates.subcategory;
  if (updates.account !== undefined) dbUpdates.account = updates.account;
  if (updates.card !== undefined) dbUpdates.card = updates.card || null;
  if (updates.description !== undefined) dbUpdates.description = updates.description;
  if (updates.amount !== undefined) dbUpdates.amount = updates.amount;
  if (updates.status !== undefined) dbUpdates.status = updates.status;

  console.log('📝 DB Updates:', dbUpdates);

  const { error } = await supabase
    .from('transactions')
    .update(dbUpdates)
    .eq('id', id);

  if (error) {
    console.error('Error updating transaction:', error);
    throw new Error(error.message);
  }
}

export async function deleteTransaction(id: string): Promise<void> {
  if (!config.supabase.isConfigured) {
    return;
  }

  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting transaction:', error);
    throw new Error(error.message);
  }
}

// Realtime subscription for transactions
export function subscribeToTransactions(userId: string, callback: (payload: any) => void) {
  return supabase
    .channel('transactions_changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'transactions',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
}
