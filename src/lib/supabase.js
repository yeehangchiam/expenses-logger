import { createClient } from '@supabase/supabase-js';
import { formatDateTime } from './format';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://ywhurihtadfwmshhleep.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_VHvSLmfGlicJFJsgkIr1ig_NwzDSgRT';

export const isSupabaseConfigured =
  !SUPABASE_URL.includes('YOUR_PROJECT_ID') &&
  !SUPABASE_ANON_KEY.includes('YOUR_ANON_PUBLIC_KEY');

export const db = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// Convert a Supabase row into the shape the UI uses
export function dbRowToExpense(row) {
  const d = new Date(row.occurred_at);
  const valid = !Number.isNaN(d.getTime());
  const date = valid ? d : new Date();
  return {
    id: row.id,
    amount: Number(row.amount) || 0,
    category: row.category,
    source: row.source,
    raw: row.raw_text || '',
    ts: formatDateTime(date),
    createdAt: valid ? d.getTime() : Date.now()
  };
}

// 1. Check for duplicate within the last 10 minutes
export async function checkDuplicate(amount) {
  if (!db) return null;
  const tenMinsAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { data, error } = await db
    .from('expenses')
    .select('id, source, category, occurred_at')
    .eq('amount', amount)
    .gte('occurred_at', tenMinsAgo)
    .limit(1);

  if (error) console.error(error);
  return data?.[0] ?? null;
}

// 2. Log a new expense
export async function logExpense({ amount, source, category, rawText, occurredAt }) {
  if (!db) return null;
  const { data, error } = await db
    .from('expenses')
    .insert([{
      amount: Number(amount),
      source,
      category,
      raw_text: rawText,
      occurred_at: occurredAt || new Date().toISOString()
    }])
    .select();

  if (error) {
    alert('Save failed: ' + error.message);
    return null;
  }
  return data[0];
}

// 3. Load recent expenses for Overview tab
export async function fetchExpenses() {
  if (!db) return [];
  const { data, error } = await db
    .from('expenses')
    .select('*')
    .order('occurred_at', { ascending: false })
    .limit(100);

  if (error) {
    console.error(error);
    return null;
  }
  return data || [];
}

export async function deleteExpenseById(id) {
  if (!db) return { error: null };
  const { error } = await db.from('expenses').delete().eq('id', id);
  return { error };
}

export async function clearAllExpenseRows() {
  if (!db) return { error: null };
  const { error } = await db.from('expenses').delete().not('id', 'is', null);
  return { error };
}
