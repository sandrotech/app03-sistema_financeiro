import { supabase } from '../supabase';
import { Category } from '../AppContext';
import { config } from '../config';

export async function fetchCategories(userId: string): Promise<Category[]> {
  if (!config.supabase.isConfigured) {
    return [];
  }

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', userId)
    .order('name');

  if (error) {
    console.error('Error fetching categories:', error);
    return [];
  }

  return (data || []).map(dbCategory => ({
    id: dbCategory.id,
    name: dbCategory.name,
    color: dbCategory.color,
    type: dbCategory.type as 'income' | 'expense',
    subcategories: dbCategory.subcategories as string[],
  }));
}

export async function createCategory(userId: string, category: Omit<Category, 'id'>): Promise<Category | null> {
  if (!config.supabase.isConfigured) {
    return null;
  }

  const { data, error } = await supabase
    .from('categories')
    .insert({
      user_id: userId,
      name: category.name,
      color: category.color,
      type: category.type,
      subcategories: category.subcategories,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating category:', error);
    throw new Error(error.message);
  }

  return {
    id: data.id,
    name: data.name,
    color: data.color,
    type: data.type as 'income' | 'expense',
    subcategories: data.subcategories as string[],
  };
}

export async function updateCategory(id: string, updates: Partial<Omit<Category, 'id'>>): Promise<void> {
  if (!config.supabase.isConfigured) {
    return;
  }

  const { error } = await supabase
    .from('categories')
    .update(updates)
    .eq('id', id);

  if (error) {
    console.error('Error updating category:', error);
    throw new Error(error.message);
  }
}

export async function deleteCategory(id: string): Promise<void> {
  if (!config.supabase.isConfigured) {
    return;
  }

  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting category:', error);
    throw new Error(error.message);
  }
}

// Realtime subscription for categories
export function subscribeToCategories(userId: string, callback: (payload: any) => void) {
  if (!config.supabase.isConfigured) {
    return { unsubscribe: () => {} };
  }

  return supabase
    .channel('categories_changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'categories',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
}
