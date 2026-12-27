import { DEFAULT_NOTIFICATION } from '../constants';
import { nowTimestamp } from './format';

export function getInitialNotification() {
  const params = new URLSearchParams(window.location.search);
  const amountParam = params.get('amount');
  const sourceParam = params.get('source');
  const rawParam = params.get('raw');
  const tsParam = params.get('ts');

  if (!amountParam && !sourceParam && !rawParam && !tsParam) {
    return DEFAULT_NOTIFICATION;
  }

  const parsedAmount = parseFloat(String(amountParam || '0').replace(/,/g, ''));
  const amount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 0;
  return {
    amount,
    currency: 'RM',
    source: sourceParam || 'Bank Alert',
    raw: rawParam || `${sourceParam || 'Payment'}: Detected RM ${amount.toFixed(2)}`,
    ts: tsParam || nowTimestamp()
  };
}

export function initialAmountInput(notification) {
  return notification.currency === 'RM' && notification.amount > 0
    ? notification.amount.toFixed(2)
    : '';
}
