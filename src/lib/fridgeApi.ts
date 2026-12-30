import { supabase } from './supabaseClient';
import type { FridgeItem, FridgeItemInput } from '../types/fridge';

const TABLE_NAME = 'fridge_items';

export async function getFridgeItems(): Promise<FridgeItem[]> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('purchased_at', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as FridgeItem[];
}

export async function getFridgeItemById(id: string): Promise<FridgeItem | null> {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as FridgeItem | null) ?? null;
}

export async function createFridgeItem(
  input: FridgeItemInput,
): Promise<FridgeItem> {
  const payload = {
    name: input.name.trim(),
    category: input.category,
    storage: input.storage,
    quantity: input.quantity.trim(),
    purchased_at: input.purchased_at,
    memo: input.memo.trim() || null,
  };

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert(payload)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as FridgeItem;
}

export async function updateFridgeItem(
  id: string,
  input: FridgeItemInput,
): Promise<FridgeItem> {
  const payload = {
    name: input.name.trim(),
    category: input.category,
    storage: input.storage,
    quantity: input.quantity.trim(),
    purchased_at: input.purchased_at,
    memo: input.memo.trim() || null,
  };

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as FridgeItem;
}

export async function deleteFridgeItem(id: string): Promise<void> {
  const { error } = await supabase.from(TABLE_NAME).delete().eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
}