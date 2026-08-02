// Indian Rupee, Indian digit grouping (₹1,00,000). No decimals for whole
// amounts; shows paise only when the value actually has them (₹10,300.50).
export const formatINR = (n) => {
  const v = Number(n) || 0;
  const hasPaise = Math.round(v * 100) % 100 !== 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR',
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: hasPaise ? 2 : 0,
  }).format(v);
};

export const formatNum = (n) => new Intl.NumberFormat('en-IN').format(Number(n) || 0);

// 'YYYY-MM-DD' -> 'DD Mon' for chart ticks.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const shortDate = (iso) => {
  if (!iso || iso.length < 10) return iso || '';
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
};
