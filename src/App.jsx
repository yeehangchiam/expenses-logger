import { useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import Toast from './components/Toast';
import LogExpenseTab from './components/LogExpenseTab';
import OverviewTab from './components/OverviewTab';
import IncomeTab from './components/IncomeTab';
import SubscriptionsTab from './components/SubscriptionsTab';
import {
  SEED_EXPENSES,
  SEED_INCOMES,
  SEED_SUBS,
  STORAGE_KEYS
} from './constants';
import useLocalStorage from './hooks/useLocalStorage';
import { formatRM, nowTimestamp, timestampToIso } from './lib/format';
import { getInitialNotification, initialAmountInput } from './lib/notification';
import {
  checkDuplicate,
  clearAllExpenseRows,
  dbRowToExpense,
  deleteExpenseById,
  fetchExpenses,
  isSupabaseConfigured,
  logExpense
} from './lib/supabase';

export default function App() {
  const [activeTab, setActiveTab] = useState('log');
  const [notification, setNotification] = useState(getInitialNotification);
  const [amountInput, setAmountInput] = useState(() =>
    initialAmountInput(getInitialNotification())
  );

  const [expenses, setExpenses] = useLocalStorage(
    STORAGE_KEYS.expenses,
    isSupabaseConfigured ? [] : SEED_EXPENSES
  );
  const [incomes, setIncomes] = useLocalStorage(STORAGE_KEYS.income, SEED_INCOMES);
  const [subs, setSubs] = useLocalStorage(STORAGE_KEYS.subs, SEED_SUBS);
  const [pendingItems, setPendingItems] = useLocalStorage(STORAGE_KEYS.pending, []);

  const [duplicateDismissed, setDuplicateDismissed] = useState(false);
  const [duplicateInfo, setDuplicateInfo] = useState(null);
  const [toast, setToast] = useState(null);

  const amountInputRef = useRef(null);
  const toastTimerRef = useRef(null);
  const toastIdRef = useRef(0);
  const duplicateSeqRef = useRef(0);

  const parsedAmount = parseFloat(amountInput);
  const activeAmount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 0;

  function showToast(message) {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, message });
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2400);
  }

  useEffect(() => () => clearTimeout(toastTimerRef.current), []);

  // Load expenses from Supabase on mount (localStorage stays as a fallback cache)
  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    let cancelled = false;

    fetchExpenses()
      .then((rows) => {
        if (cancelled || !rows) return;
        setExpenses(rows.map(dbRowToExpense));
      })
      .catch((err) => console.error(err));

    return () => {
      cancelled = true;
    };
  }, [setExpenses]);

  // Duplicate guard: check the current amount against expenses from the last 10 minutes
  useEffect(() => {
    if (duplicateDismissed || activeAmount <= 0) {
      setDuplicateInfo(null);
      return undefined;
    }

    if (isSupabaseConfigured) {
      const seq = ++duplicateSeqRef.current;
      let cancelled = false;

      (async () => {
        let match = null;
        try {
          match = await checkDuplicate(activeAmount);
        } catch (err) {
          console.error(err);
        }
        if (cancelled || seq !== duplicateSeqRef.current) return;

        if (match) {
          let when = new Date(match.occurred_at).getTime();
          if (Number.isNaN(when)) when = Date.now();
          const minsAgo = Math.max(1, Math.round((Date.now() - when) / 60000));
          setDuplicateInfo({ amount: activeAmount, minsAgo });
        } else {
          setDuplicateInfo(null);
        }
      })();

      return () => {
        cancelled = true;
      };
    }

    const tenMinsAgo = Date.now() - 10 * 60 * 1000;
    const match = expenses.find(
      (e) => Math.abs(e.amount - activeAmount) < 0.001 && (e.createdAt || 0) >= tenMinsAgo
    );

    if (match) {
      const minsAgo = Math.max(1, Math.round((Date.now() - match.createdAt) / 60000));
      setDuplicateInfo({ amount: activeAmount, minsAgo });
    } else {
      setDuplicateInfo(null);
    }
    return undefined;
  }, [activeAmount, duplicateDismissed, expenses, notification.ts]);

  // Focus the amount field for foreign-currency notifications
  useEffect(() => {
    if (activeTab === 'log' && notification.currency !== 'RM') {
      amountInputRef.current?.focus();
    }
  }, [activeTab, notification]);

  function applyNotification(next) {
    setNotification(next);
    setDuplicateDismissed(false);
    setAmountInput(initialAmountInput(next));
  }

  function handleAmountChange(value) {
    setAmountInput(value);
    setDuplicateDismissed(false);
  }

  async function simulatePayload(type) {
    const ts = nowTimestamp();
    setDuplicateDismissed(false);

    if (type === 'tng') {
      applyNotification({
        amount: 18.50,
        currency: 'RM',
        source: 'TNG eWallet',
        raw: `TNG eWallet: You paid RM 18.50 to Nasi Lemak Corner · ${ts}`,
        ts
      });
    } else if (type === 'shopee') {
      applyNotification({
        amount: 45.00,
        currency: 'RM',
        source: 'ShopeePay',
        raw: `ShopeePay: Payment of RM 45.00 at Lotus's Penang successful · ${ts}`,
        ts
      });
    } else if (type === 'dup') {
      // Ensure a recent RM 18.50 exists so the Duplicate Guard immediately triggers
      const hasRecent = expenses.some(
        (e) => Math.abs(e.amount - 18.50) < 0.001 && Date.now() - (e.createdAt || 0) <= 10 * 60 * 1000
      );
      if (!hasRecent) {
        const seedTs = Date.now() - 1000 * 60 * 2;
        const seedRaw = 'Maybank MAE: Reload to TNG eWallet RM 18.50';
        if (isSupabaseConfigured) {
          const row = await logExpense({
            amount: 18.50,
            source: 'Maybank MAE',
            category: 'Food & Drink',
            rawText: seedRaw,
            occurredAt: new Date(seedTs).toISOString()
          });
          if (row) setExpenses((prev) => [dbRowToExpense(row), ...prev]);
        } else {
          setExpenses((prev) => [
            {
              id: 'dup-seed-' + Date.now(),
              amount: 18.50,
              category: 'Food & Drink',
              source: 'Maybank MAE',
              raw: seedRaw,
              ts,
              createdAt: seedTs
            },
            ...prev
          ]);
        }
      }
      applyNotification({
        amount: 18.50,
        currency: 'RM',
        source: 'TNG eWallet',
        raw: `TNG eWallet: Received reload / payment of RM 18.50 · ${ts}`,
        ts
      });
    } else if (type === 'jpy') {
      applyNotification({
        amount: 0,
        currency: 'JPY',
        source: 'CIMB OCTO',
        raw: `CIMB OCTO: Foreign spend JPY ¥3,200 at Lawson Osaka · ${ts}. Enter actual RM deducted below.`,
        ts
      });
    }

    setActiveTab('log');
    showToast('Simulated notification loaded');
  }

  async function handleLogExpense(categoryLabel) {
    if (activeAmount <= 0) {
      showToast('Enter an RM amount first');
      amountInputRef.current?.focus();
      return;
    }

    if (isSupabaseConfigured) {
      const row = await logExpense({
        amount: activeAmount,
        source: notification.source,
        category: categoryLabel,
        rawText: notification.raw,
        occurredAt: timestampToIso(notification.ts)
      });
      if (!row) return;
      setExpenses((prev) => [dbRowToExpense(row), ...prev]);
    } else {
      setExpenses((prev) => [
        {
          id: 'exp-' + Date.now(),
          amount: activeAmount,
          category: categoryLabel,
          source: notification.source,
          raw: notification.raw,
          ts: notification.ts || nowTimestamp(),
          createdAt: Date.now()
        },
        ...prev
      ]);
    }

    setDuplicateDismissed(false);
    showToast(`Saved ${formatRM(activeAmount)} · ${categoryLabel}`);
  }

  function markPending() {
    setPendingItems((prev) => [
      {
        id: 'pend-' + Date.now(),
        amount: activeAmount,
        source: notification.source,
        raw: notification.raw,
        ts: notification.ts || nowTimestamp()
      },
      ...prev
    ]);
    showToast('Moved to Pending Review');
  }

  function skipCurrentNotification(message = 'Skipped') {
    setDuplicateDismissed(true);
    setDuplicateInfo(null);
    showToast(message);
  }

  function dismissDuplicateBanner() {
    setDuplicateDismissed(true);
    setDuplicateInfo(null);
  }

  function restorePending(id) {
    const item = pendingItems.find((pending) => pending.id === id);
    if (!item) return;
    setPendingItems((prev) => prev.filter((pending) => pending.id !== id));
    applyNotification({
      amount: item.amount,
      currency: 'RM',
      source: item.source,
      raw: item.raw,
      ts: item.ts
    });
  }

  async function handleDeleteExpense(id) {
    if (isSupabaseConfigured) {
      const { error } = await deleteExpenseById(id);
      if (error) {
        alert('Delete failed: ' + error.message);
        return;
      }
    }
    setExpenses((prev) => prev.filter((expense) => expense.id !== id));
    showToast('Transaction deleted');
  }

  async function handleClearAllExpenses() {
    if (isSupabaseConfigured) {
      const { error } = await clearAllExpenseRows();
      if (error) {
        alert('Clear failed: ' + error.message);
        return;
      }
    }
    setExpenses([]);
    showToast('All expenses cleared');
  }

  function copyShortcutUrl() {
    const text = `${window.location.origin}${window.location.pathname}?amount=15.50&source=TNG&raw=You+paid+RM+15.50&ts=2026-12-24+22:19`;
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      showToast(copied ? 'Shortcut URL format copied' : 'Copy failed');
    } catch {
      showToast('Copy failed');
    }
  }

  function handleAddIncome({ title, amount, source }) {
    setIncomes((prev) => [
      {
        id: 'inc-' + Date.now(),
        title,
        amount,
        source,
        ts: nowTimestamp().split(' ')[0]
      },
      ...prev
    ]);
    showToast(`Added income ${formatRM(amount)}`);
  }

  function handleDeleteIncome(id) {
    setIncomes((prev) => prev.filter((income) => income.id !== id));
    showToast('Income removed');
  }

  function handleAddSub({ name, amount }) {
    setSubs((prev) => [
      { id: 'sub-' + Date.now(), name, amount, active: true },
      ...prev
    ]);
    showToast(`Added ${name}`);
  }

  function handleToggleSub(id) {
    setSubs((prev) =>
      prev.map((sub) => (sub.id === id ? { ...sub, active: !sub.active } : sub))
    );
  }

  function handleDeleteSub(id) {
    setSubs((prev) => prev.filter((sub) => sub.id !== id));
  }

  return (
    <div className="text-slate-800 antialiased flex justify-center py-0 sm:py-6 px-0 sm:px-4">
      <div className="w-full max-w-md min-h-screen sm:min-h-[820px] sm:rounded-[36px] bg-linear-to-b from-[#dbeafe]/80 via-[#eff6ff] to-[#f8fafc] sm:shadow-2xl sm:border sm:border-white/80 flex flex-col relative overflow-hidden">
        <Header
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onSimulate={simulatePayload}
        />

        <main className="flex-1 px-4 pb-8 overflow-y-auto">
          {activeTab === 'log' && (
            <LogExpenseTab
              notification={notification}
              amountInput={amountInput}
              amountInputRef={amountInputRef}
              activeAmount={activeAmount}
              duplicateInfo={duplicateInfo}
              onAmountChange={handleAmountChange}
              onLogExpense={handleLogExpense}
              onSkipDuplicate={() => skipCurrentNotification('Skipped duplicate')}
              onDismissDuplicate={dismissDuplicateBanner}
              onMarkPending={markPending}
              onSkipCurrent={() => skipCurrentNotification('Notification skipped')}
              pendingItems={pendingItems}
              onRestorePending={restorePending}
            />
          )}

          {activeTab === 'overview' && (
            <OverviewTab
              expenses={expenses}
              incomes={incomes}
              onDeleteExpense={handleDeleteExpense}
              onClearAll={handleClearAllExpenses}
              onCopyShortcut={copyShortcutUrl}
            />
          )}

          {activeTab === 'income' && (
            <IncomeTab
              incomes={incomes}
              onAddIncome={handleAddIncome}
              onDeleteIncome={handleDeleteIncome}
            />
          )}

          {activeTab === 'subs' && (
            <SubscriptionsTab
              subs={subs}
              onAddSub={handleAddSub}
              onToggleSub={handleToggleSub}
              onDeleteSub={handleDeleteSub}
            />
          )}
        </main>

        {toast && <Toast key={toast.id} message={toast.message} />}
      </div>
    </div>
  );
}
