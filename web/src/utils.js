export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function fmtNum(n) {
  return (n || 0).toLocaleString();
}

export function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export function truncate(s, n = 46) {
  const str = String(s || '');
  return str.length > n ? str.slice(0, n - 1) + '…' : str;
}

export function hostOf(u) {
  try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; }
}

export function niceCeil(n) {
  const pow = Math.pow(10, Math.floor(Math.log10(Math.max(1, n))));
  const f = n / pow;
  let nf;
  if (f <= 1) nf = 1; else if (f <= 2) nf = 2; else if (f <= 5) nf = 5; else nf = 10;
  return nf * pow;
}

/**
 * Builds the bar series for the chart.
 * yearly  -> the last 12 months, labelled Jan..Dec
 * monthly -> the last 30 days, labelled by day number
 */
export function buildSeries(byMonth = {}, byDay = {}, range = 'yearly') {
  const now = new Date();
  if (range === 'monthly') {
    const out = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      out.push({
        label: String(d.getDate()),
        value: byDay[key] || 0,
        tip: d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }),
      });
    }
    return out;
  }
  const out = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    out.push({
      label: MONTHS[d.getMonth()],
      value: byMonth[key] || 0,
      tip: d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
    });
  }
  return out;
}
