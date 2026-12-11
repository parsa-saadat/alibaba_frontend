import { t, formatNumber } from '../../i18n/runtime.js';
export function formatWarranty(value) {
  if (value === true) return t('b2b.warrantySeller');
  const months = Number(value);
  if (!Number.isSafeInteger(months) || months <= 0) return t('b2b.noWarrantySeller');
  if (months % 12 === 0) return t(months === 12 ? 'warranty.year' : 'warranty.years', {count:formatNumber(months / 12)});
  return t(months === 1 ? 'warranty.month' : 'warranty.months', {count:formatNumber(months)});
}
