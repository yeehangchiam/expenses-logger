import { formatDateTime } from './format';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const { body, headers, ...rest } = options;
  const hasBody = body !== undefined;
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
      ...(headers || {})
    },
    body: hasBody ? JSON.stringify(body) : undefined
  });

  if (!res.ok) {
    const payload = await res.json().catch(() => ({}));
    let message = payload.message || `HTTP ${res.status}`;
    if (payload.errors && typeof payload.errors === 'object') {
      const details = Object.values(payload.errors).filter(Boolean).join(', ');
      if (details) message = `${message}: ${details}`;
    }
    throw new Error(message);
  }

  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

function toDateTimeParts(value) {
  const date = new Date(value);
  const valid = !Number.isNaN(date.getTime());
  const safeDate = valid ? date : new Date();
  return {
    ts: formatDateTime(safeDate),
    createdAt: valid ? date.getTime() : Date.now()
  };
}

// Map API responses into the shapes the UI components expect
export function apiExpenseToUi(row) {
  const { ts, createdAt } = toDateTimeParts(row.occurredAt);
  return {
    id: row.id,
    amount: Number(row.amount) || 0,
    category: row.category,
    source: row.source,
    raw: row.rawText || '',
    ts,
    createdAt
  };
}

export function apiIncomeToUi(row) {
  return {
    id: row.id,
    title: row.title,
    amount: Number(row.amount) || 0,
    source: row.source,
    ts: row.occurredOn
  };
}

export function apiSubscriptionToUi(row) {
  return {
    id: row.id,
    name: row.name,
    amount: Number(row.amount) || 0,
    active: Boolean(row.active)
  };
}

export function apiPendingToUi(row) {
  const { ts } = toDateTimeParts(row.occurredAt);
  return {
    id: row.id,
    amount: Number(row.amount) || 0,
    source: row.source || '',
    raw: row.rawText || '',
    ts
  };
}

// Expenses
export const fetchExpenses = (limit = 100) =>
  request(`/api/expenses?limit=${encodeURIComponent(limit)}`);

export const createExpense = (expense) =>
  request('/api/expenses', { method: 'POST', body: expense });

export const checkDuplicate = (amount, withinMinutes = 10) =>
  request(
    `/api/expenses/duplicate?amount=${encodeURIComponent(amount)}&withinMinutes=${encodeURIComponent(withinMinutes)}`
  );

export const deleteExpense = (id) =>
  request('/api/expenses/delete', { method: 'POST', body: { id } });

export const clearExpenses = () =>
  request('/api/expenses/clear', { method: 'POST', body: {} });

// Income
export const fetchIncomes = () => request('/api/incomes');

export const createIncome = (income) =>
  request('/api/incomes', { method: 'POST', body: income });

export const deleteIncome = (id) =>
  request('/api/incomes/delete', { method: 'POST', body: { id } });

// Subscriptions
export const fetchSubscriptions = () => request('/api/subscriptions');

export const createSubscription = (subscription) =>
  request('/api/subscriptions', { method: 'POST', body: subscription });

export const toggleSubscription = (id, active) =>
  request('/api/subscriptions/toggle', { method: 'POST', body: { id, active } });

export const deleteSubscription = (id) =>
  request('/api/subscriptions/delete', { method: 'POST', body: { id } });

// Pending review
export const fetchPending = () => request('/api/pending');

export const createPending = (item) =>
  request('/api/pending', { method: 'POST', body: item });

export const deletePending = (id) =>
  request('/api/pending/delete', { method: 'POST', body: { id } });
