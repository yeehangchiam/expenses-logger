export const CATEGORIES = [
  { id: 'food', label: 'Food & Drink', icon: '🍜' },
  { id: 'transport', label: 'Transport', icon: '🚗' },
  { id: 'badminton', label: 'Badminton', icon: '🏸' },
  { id: 'groceries', label: 'Groceries', icon: '🛒' },
  { id: 'shopping', label: 'Shopping', icon: '🛍️' },
  { id: 'other', label: 'Other', icon: '📌' }
];

export const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'income', label: 'Income' },
  { id: 'log', label: 'Log Expense' },
  { id: 'subs', label: 'Subscriptions' }
];

export const DEFAULT_NOTIFICATION = {
  amount: 18.50,
  currency: 'RM',
  source: 'TNG eWallet',
  raw: 'TNG eWallet: You paid RM 18.50 to Nasi Lemak Corner · 2026-12-24 22:19',
  ts: '2026-12-24 22:19'
};

export const INCOME_SOURCES = [
  'Maybank MAE',
  'CIMB OCTO',
  'TNG eWallet',
  'ShopeePay',
  'Cash / Other'
];
