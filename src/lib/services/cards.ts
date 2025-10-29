import { supabase } from '../supabase';
import { Card } from '../AppContext';
import { config } from '../config';

export async function fetchCards(userId: string): Promise<Card[]> {
  if (!config.supabase.isConfigured) {
    return [];
  }

  const { data, error } = await supabase
    .from('cards')
    .select('*')
    .eq('user_id', userId)
    .order('name');

  if (error) {
    console.error('Error fetching cards:', error);
    return [];
  }

  return (data || []).map(dbCard => ({
    id: dbCard.id,
    name: dbCard.name,
    brand: dbCard.brand,
    limit: Number(dbCard.limit),
    spent: Number(dbCard.spent),
    closingDay: dbCard.closing_day,
    dueDay: dbCard.due_day,
    paymentAccount: dbCard.payment_account,
  }));
}

export async function createCard(userId: string, card: Omit<Card, 'id'>): Promise<Card | null> {
  if (!config.supabase.isConfigured) {
    return null;
  }

  const { data, error } = await supabase
    .from('cards')
    .insert({
      user_id: userId,
      name: card.name,
      brand: card.brand,
      limit: card.limit,
      spent: card.spent,
      closing_day: card.closingDay,
      due_day: card.dueDay,
      payment_account: card.paymentAccount,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating card:', error);
    throw new Error(error.message);
  }

  return {
    id: data.id,
    name: data.name,
    brand: data.brand,
    limit: Number(data.limit),
    spent: Number(data.spent),
    closingDay: data.closing_day,
    dueDay: data.due_day,
    paymentAccount: data.payment_account,
  };
}

export async function updateCard(id: string, updates: Partial<Omit<Card, 'id'>>): Promise<void> {
  if (!config.supabase.isConfigured) {
    return;
  }

  const dbUpdates: any = {};

  if (updates.name) dbUpdates.name = updates.name;
  if (updates.brand) dbUpdates.brand = updates.brand;
  if (updates.limit !== undefined) dbUpdates.limit = updates.limit;
  if (updates.spent !== undefined) dbUpdates.spent = updates.spent;
  if (updates.closingDay !== undefined) dbUpdates.closing_day = updates.closingDay;
  if (updates.dueDay !== undefined) dbUpdates.due_day = updates.dueDay;
  if (updates.paymentAccount) dbUpdates.payment_account = updates.paymentAccount;

  const { error } = await supabase
    .from('cards')
    .update(dbUpdates)
    .eq('id', id);

  if (error) {
    console.error('Error updating card:', error);
    throw new Error(error.message);
  }
}

export async function deleteCard(id: string): Promise<void> {
  if (!config.supabase.isConfigured) {
    return;
  }

  const { error } = await supabase
    .from('cards')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting card:', error);
    throw new Error(error.message);
  }
}

// Realtime subscription for cards
export function subscribeToCards(userId: string, callback: (payload: any) => void) {
  if (!config.supabase.isConfigured) {
    return { unsubscribe: () => {} };
  }

  return supabase
    .channel('cards_changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'cards',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
}
