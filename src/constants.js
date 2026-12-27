export const STORAGE_KEYS = {
  expenses: 'quicklog_rm_expenses_v1',
  income: 'quicklog_rm_income_v1',
  subs: 'quicklog_rm_subs_v1',
  pending: 'quicklog_rm_pending_v1'
};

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

export const SEED_EXPENSES = [
  {
    id: 'seed-1',
    amount: 24.90,
    category: 'Food & Drink',
    source: 'Maybank MAE',
    raw: 'MAE: DuitNow QR payment of RM 24.90 to Kopitiam Penang',
    ts: '2026-12-24 13:05',
    createdAt: Date.now() - 1000 * 60 * 540
  },
  {
    id: 'seed-2',
    amount: 60.00,
    category: 'Badminton',
    source: 'TNG eWallet',
    raw: 'TNG eWallet: Paid RM 60.00 to Penang Badminton Court',
    ts: '2026-12-23 20:00',
    createdAt: Date.now() - 1000 * 60 * 1600
  }
];

export const SEED_INCOMES = [
  {
    id: 'inc-1',
    title: 'Monthly Allowance',
    amount: 1500.00,
    source: 'Maybank MAE',
    ts: '2026-12-01'
  }
];

export const SEED_SUBS = [
  { id: 'sub-1', name: 'iCloud+ 200GB', amount: 12.90, active: true },
  { id: 'sub-2', name: 'Spotify Student', amount: 10.90, active: true },
  { id: 'sub-3', name: 'Gym Membership', amount: 118.00, active: true }
];

export const INCOME_SOURCES = [
  'Maybank MAE',
  'CIMB OCTO',
  'TNG eWallet',
  'ShopeePay',
  'Cash / Other'
];
