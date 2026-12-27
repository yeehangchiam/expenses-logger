import { CATEGORIES } from '../constants';
import { formatRM } from '../lib/format';

export default function LogExpenseTab({
  notification,
  amountInput,
  amountInputRef,
  activeAmount,
  duplicateInfo,
  onAmountChange,
  onLogExpense,
  onSkipDuplicate,
  onDismissDuplicate,
  onMarkPending,
  onSkipCurrent,
  pendingItems,
  onRestorePending
}) {
  const isForeign = notification.currency !== 'RM';
  const datePart = (notification.ts || '').split(' ')[0] || 'Today';
  const labelAmount = activeAmount > 0 ? formatRM(activeAmount) : 'RM --';

  return (
    <section id="tab-log" className="space-y-3.5">
      <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-4 shadow-lg shadow-blue-900/5 border border-white space-y-3.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Expense · Choose Category</h2>
            <span
              id="sourceBadge"
              className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 shrink-0"
            >
              {notification.source}
            </span>
          </div>
          <p id="detectedSummary" className="text-sm text-slate-600 mt-1">
            Detected{' '}
            {isForeign ? (
              <span className="font-bold text-indigo-700">Foreign ({notification.currency})</span>
            ) : (
              <span className="font-bold text-slate-900">{formatRM(notification.amount)}</span>
            )}{' '}
            · {datePart}
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3">
          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
            <span>Raw Notification</span>
            <span id="rawTimestamp">{notification.ts}</span>
          </div>
          <p id="rawTextDisplay" className="text-xs text-slate-600 leading-relaxed break-words">
            {notification.raw}
          </p>
        </div>

        {duplicateInfo && (
          <div
            id="duplicateBanner"
            className="rounded-2xl bg-amber-50 border border-amber-200 p-3 space-y-2"
          >
            <div className="flex items-start gap-2">
              <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m0 3.75h.008v.008H12v-.008zM10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                  />
                </svg>
              </div>
              <div className="text-xs text-amber-900">
                <p id="duplicateMsg" className="font-semibold">
                  Possible duplicate · Same {formatRM(duplicateInfo.amount)} logged {duplicateInfo.minsAgo}{' '}
                  min{duplicateInfo.minsAgo > 1 ? 's' : ''} ago
                </p>
                <p className="text-[11px] text-amber-700/90 mt-0.5">
                  Useful when both your bank and e-wallet notify you for one payment.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onSkipDuplicate}
                className="flex-1 py-1.5 px-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition"
              >
                Same one (skip)
              </button>
              <button
                type="button"
                onClick={onDismissDuplicate}
                className="flex-1 py-1.5 px-2.5 rounded-xl bg-white hover:bg-amber-100 text-amber-800 border border-amber-300 text-xs font-semibold transition"
              >
                Log as separate
              </button>
            </div>
          </div>
        )}

        <p id="helperNote" className="text-[11px] text-slate-500 leading-relaxed">
          {isForeign
            ? 'Foreign currency notification detected. Enter the actual RM amount deducted from your bank/e-wallet before tapping a category.'
            : 'If the amount is correct, tap any category button below to log immediately. For foreign currency notifications, enter the actual RM deducted first.'}
        </p>

        <div>
          <label htmlFor="amountInput" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Actual amount deducted (RM)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
              RM
            </span>
            <input
              ref={amountInputRef}
              id="amountInput"
              type="number"
              step="0.01"
              min="0"
              inputMode="decimal"
              placeholder="0.00"
              value={amountInput}
              onChange={(e) => onAmountChange(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none text-base font-bold text-slate-900 transition"
            />
          </div>
        </div>

        <div id="categoryGrid" className="grid grid-cols-2 gap-2.5 pt-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onLogExpense(cat.label)}
              className="group py-3 px-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white shadow-sm shadow-blue-600/20 transition flex flex-col items-center justify-center text-center"
            >
              <span className="text-xs font-extrabold tracking-tight leading-tight">{labelAmount}</span>
              <span className="text-[11px] font-medium text-blue-100 mt-0.5 leading-tight">
                {cat.icon} {cat.label}
              </span>
            </button>
          ))}
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={onMarkPending}
            className="flex-1 py-2.5 px-3 rounded-2xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold transition"
          >
            Mark Pending
          </button>
          <button
            type="button"
            onClick={onSkipCurrent}
            className="py-2.5 px-5 rounded-2xl bg-white hover:bg-slate-50 text-slate-500 border border-slate-200 text-xs font-semibold transition"
          >
            Skip
          </button>
        </div>
      </div>

      {pendingItems.length > 0 && (
        <div
          id="pendingSection"
          className="bg-white/85 rounded-3xl p-4 shadow-sm border border-white space-y-2.5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Pending Review</h3>
            <span
              id="pendingCount"
              className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700"
            >
              {pendingItems.length}
            </span>
          </div>
          <div id="pendingList" className="space-y-2">
            {pendingItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-slate-50 border border-slate-200/70"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">
                    {item.amount > 0 ? formatRM(item.amount) : 'Amount needed'} · {item.source}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">{item.ts}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onRestorePending(item.id)}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-xl bg-blue-100 text-blue-700 hover:bg-blue-200 shrink-0 transition"
                >
                  Review
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
