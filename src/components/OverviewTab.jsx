import { formatRM } from '../lib/format';

export default function OverviewTab({
  expenses,
  incomes,
  onDeleteExpense,
  onClearAll,
  onCopyShortcut
}) {
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalIncome = incomes.reduce((sum, i) => sum + i.amount, 0);
  const net = totalIncome - totalSpent;

  const totals = {};
  expenses.forEach((e) => {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
  });
  const breakdown = Object.entries(totals).sort((a, b) => b[1] - a[1]);

  return (
    <section id="tab-overview" className="space-y-3.5">
      <div className="bg-linear-to-br from-blue-600 to-blue-700 rounded-3xl p-5 text-white shadow-lg shadow-blue-700/20">
        <p className="text-xs font-medium text-blue-100">Monthly Spent (Dec 2026)</p>
        <h2 id="overviewTotalSpent" className="text-3xl font-extrabold tracking-tight mt-1">
          {formatRM(totalSpent)}
        </h2>
        <div className="grid grid-cols-2 gap-3 mt-4 pt-3.5 border-t border-white/15">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-blue-200">Income</p>
            <p id="overviewTotalIncome" className="text-sm font-bold mt-0.5">
              {formatRM(totalIncome)}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-blue-200">Net Balance</p>
            <p id="overviewNetBalance" className="text-sm font-bold mt-0.5">
              {formatRM(net)}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white/95 rounded-3xl p-4 shadow-sm border border-white space-y-3">
        <h3 className="text-sm font-bold text-slate-900">Category Breakdown</h3>
        <div id="categoryBreakdown" className="space-y-2.5">
          {expenses.length === 0 ? (
            <p className="text-xs text-slate-400">No expenses logged yet.</p>
          ) : (
            breakdown.map(([category, amount]) => {
              const pct = totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0;
              return (
                <div key={category}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-700">{category}</span>
                    <span className="font-bold text-slate-900">
                      {formatRM(amount)}{' '}
                      <span className="text-slate-400 font-normal">({pct}%)</span>
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-blue-600" style={{ width: `${pct}%` }}></div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="bg-white/95 rounded-3xl p-4 shadow-sm border border-white space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Recent Transactions</h3>
          <button
            type="button"
            onClick={onClearAll}
            className="text-[11px] font-medium text-slate-400 hover:text-red-500 transition"
          >
            Clear all
          </button>
        </div>
        <div id="transactionHistory" className="space-y-2">
          {expenses.length === 0 ? (
            <p className="text-xs text-slate-400">Your logged expenses will appear here.</p>
          ) : (
            expenses.map((expense) => (
              <div
                key={expense.id}
                className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-slate-50 border border-slate-100"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800">{expense.category}</p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {expense.source} · {expense.ts}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-extrabold text-slate-900">
                    {formatRM(expense.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteExpense(expense.id)}
                    title="Delete"
                    className="p-1 text-slate-300 hover:text-red-500 transition"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-blue-50/90 rounded-3xl p-4 border border-blue-200/80 space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
              />
            </svg>
            iOS Shortcut "Open URL" Format
          </h3>
          <button
            type="button"
            onClick={onCopyShortcut}
            className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-white text-blue-700 border border-blue-200 hover:bg-blue-100 transition"
          >
            Copy
          </button>
        </div>
        <p className="text-[11px] text-blue-800/80 leading-relaxed">
          Paste this URL into Apple Shortcuts' <strong>Open URL</strong> action after extracting the
          amount with Regex:
        </p>
        <code
          id="shortcutUrlSample"
          className="block text-[10px] bg-white rounded-xl p-2.5 text-slate-700 border border-blue-100 break-all font-mono"
        >
          ?amount=15.50&amp;source=TNG&amp;raw=You+paid+RM+15.50&amp;ts=2026-12-24+22:19
        </code>
      </div>
    </section>
  );
}
