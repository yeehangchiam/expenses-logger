import { useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import Toast from './components/Toast';
import LogExpenseTab from './components/LogExpenseTab';
import OverviewTab from './components/OverviewTab';
import IncomeTab from './components/IncomeTab';
import SubscriptionsTab from './components/SubscriptionsTab';
import { formatRM, nowTimestamp, timestampToIso } from './lib/format';
import { getInitialNotification, initialAmountInput } from './lib/notification';
import {
  apiExpenseToUi,
  apiIncomeToUi,
  apiPendingToUi,
  apiSubscriptionToUi,
  checkDuplicate,
  clearExpenses,
  createExpense,
  createIncome,
  createPending,
  createSubscription,
  deleteExpense,
  deleteIncome,
  deletePending,
  deleteSubscription,
  fetchExpenses,
  fetchIncomes,
  fetchPending,
  fetchSubscriptions,
  toggleSubscription
} from './lib/api';

const DUPLICATE_WINDOW_MINUTES = 10;
const DUPLICATE_DEBOUNCE_MS = 300;

export default function App() {
  const [activeTab, setActiveTab] = useState('log');
  const [notification, setNotification] = useState(getInitialNotification);
  const [amountInput, setAmountInput] = useState(() =>
    initialAmountInput(getInitialNotification())
  );

  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [subs, setSubs] = useState([]);
  const [pendingItems, setPendingItems] = useState([]);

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

  // Load all data from the Java API on mount
  useEffect(() => {
    let cancelled = false;

    Promise.allSettled([
      fetchExpenses(),
      fetchIncomes(),
      fetchSubscriptions(),
      fetchPending()
    ]).then(([expensesRes, incomesRes, subsRes, pendingRes]) => {
      if (cancelled) return;
      let failed = false;

      if (expensesRes.status === 'fulfilled') {
        setExpenses(expensesRes.value.map(apiExpenseToUi));
      } else {
        failed = true;
        console.error(expensesRes.reason);
      }
      if (incomesRes.status === 'fulfilled') {
        setIncomes(incomesRes.value.map(apiIncomeToUi));
      } else {
        failed = true;
        console.error(incomesRes.reason);
      }
      if (subsRes.status === 'fulfilled') {
        setSubs(subsRes.value.map(apiSubscriptionToUi));
      } else {
        failed = true;
        console.error(subsRes.reason);
      }
      if (pendingRes.status === 'fulfilled') {
        setPendingItems(pendingRes.value.map(apiPendingToUi));
      } else {
        failed = true;
        console.error(pendingRes.reason);
      }

      if (failed) {
        showToast('Could not load data from the API');
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Duplicate guard: check the current amount against expenses from the last 10 minutes
  useEffect(() => {
    if (duplicateDismissed || activeAmount <= 0) {
      setDuplicateInfo(null);
      return undefined;
    }

    const seq = ++duplicateSeqRef.current;
    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const result = await checkDuplicate(activeAmount, DUPLICATE_WINDOW_MINUTES);
        if (cancelled || seq !== duplicateSeqRef.current) return;

        if (result?.duplicate && result.match) {
          let when = new Date(result.match.occurredAt).getTime();
          if (Number.isNaN(when)) when = Date.now();
          const minsAgo = Math.max(1, Math.round((Date.now() - when) / 60000));
          setDuplicateInfo({ amount: activeAmount, minsAgo });
        } else {
          setDuplicateInfo(null);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled && seq === duplicateSeqRef.current) {
          setDuplicateInfo(null);
        }
      }
    }, DUPLICATE_DEBOUNCE_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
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
        (e) =>
          Math.abs(e.amount - 18.50) < 0.001 &&
          Date.now() - (e.createdAt || 0) <= DUPLICATE_WINDOW_MINUTES * 60 * 1000
      );
      if (!hasRecent) {
        const seedTs = Date.now() - 1000 * 60 * 2;
        const seedRaw = 'Maybank MAE: Reload to TNG eWallet RM 18.50';
        try {
          const row = await createExpense({
            amount: 18.50,
            source: 'Maybank MAE',
            category: 'Food & Drink',
            rawText: seedRaw,
            occurredAt: new Date(seedTs).toISOString()
          });
          if (row) setExpenses((prev) => [apiExpenseToUi(row), ...prev]);
        } catch (err) {
          console.error(err);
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

    try {
      const row = await createExpense({
        amount: activeAmount,
        source: notification.source,
        category: categoryLabel,
        rawText: notification.raw,
        occurredAt: timestampToIso(notification.ts)
      });
      if (!row) return;
      setExpenses((prev) => [apiExpenseToUi(row), ...prev]);
      setDuplicateDismissed(false);
      showToast(`Saved ${formatRM(activeAmount)} · ${categoryLabel}`);
    } catch (err) {
      showToast('Save failed: ' + err.message);
    }
  }

  async function markPending() {
    try {
      const row = await createPending({
        amount: activeAmount,
        source: notification.source,
        rawText: notification.raw,
        occurredAt: timestampToIso(notification.ts)
      });
      if (!row) return;
      setPendingItems((prev) => [apiPendingToUi(row), ...prev]);
      showToast('Moved to Pending Review');
    } catch (err) {
      showToast('Move to pending failed: ' + err.message);
    }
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

  async function restorePending(id) {
    const item = pendingItems.find((pending) => pending.id === id);
    if (!item) return;
    try {
      await deletePending(id);
    } catch (err) {
      showToast('Restore failed: ' + err.message);
      return;
    }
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
    try {
      await deleteExpense(id);
    } catch (err) {
      showToast('Delete failed: ' + err.message);
      return;
    }
    setExpenses((prev) => prev.filter((expense) => expense.id !== id));
    showToast('Transaction deleted');
  }

  async function handleClearAllExpenses() {
    try {
      await clearExpenses();
    } catch (err) {
      showToast('Clear failed: ' + err.message);
      return;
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

  async function handleAddIncome({ title, amount, source }) {
    try {
      const row = await createIncome({
        title,
        amount,
        source,
        occurredOn: nowTimestamp().split(' ')[0]
      });
      if (!row) return;
      setIncomes((prev) => [apiIncomeToUi(row), ...prev]);
      showToast(`Added income ${formatRM(amount)}`);
    } catch (err) {
      showToast('Add income failed: ' + err.message);
    }
  }

  async function handleDeleteIncome(id) {
    try {
      await deleteIncome(id);
    } catch (err) {
      showToast('Delete income failed: ' + err.message);
      return;
    }
    setIncomes((prev) => prev.filter((income) => income.id !== id));
    showToast('Income removed');
  }

  async function handleAddSub({ name, amount }) {
    try {
      const row = await createSubscription({ name, amount });
      if (!row) return;
      setSubs((prev) => [apiSubscriptionToUi(row), ...prev]);
      showToast(`Added ${name}`);
    } catch (err) {
      showToast('Add subscription failed: ' + err.message);
    }
  }

  async function handleToggleSub(id) {
    const sub = subs.find((item) => item.id === id);
    if (!sub) return;
    try {
      const row = await toggleSubscription(id, !sub.active);
      const updated = apiSubscriptionToUi(row);
      setSubs((prev) => prev.map((item) => (item.id === id ? updated : item)));
    } catch (err) {
      showToast('Update subscription failed: ' + err.message);
    }
  }

  async function handleDeleteSub(id) {
    try {
      await deleteSubscription(id);
    } catch (err) {
      showToast('Delete subscription failed: ' + err.message);
      return;
    }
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
