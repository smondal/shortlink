import { useMemo, useRef, useState } from 'react';
import { buildSeries, niceCeil, fmtNum } from '../utils.js';

/**
 * The monthly bar chart with a hover tooltip.
 * data: { byMonth: {'YYYY-MM': n}, byDay: {'YYYY-MM-DD': n} }
 */
export default function Chart({ data, range }) {
  const series = useMemo(() => buildSeries(data.byMonth, data.byDay, range), [data, range]);
  const top = useMemo(() => niceCeil(Math.max(1, ...series.map((s) => s.value))), [series]);
  const ticks = 5;
  const wrapRef = useRef(null);
  const [tip, setTip] = useState(null); // { index, left, top }

  function showTip(i, el) {
    const wrap = wrapRef.current?.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (!wrap) return;
    setTip({ index: i, left: r.left - wrap.left + r.width / 2, top: r.top - wrap.top + 4 });
  }

  const active = tip ? series[tip.index] : null;

  return (
    <div className="chart-wrap" ref={wrapRef}>
      <div className="chart-y">
        {Array.from({ length: ticks + 1 }, (_, k) => {
          const v = Math.round((top / ticks) * (ticks - k));
          return <span key={k}>{v}</span>;
        })}
      </div>
      <div className="chart-area">
        <div className="chart-grid">
          {Array.from({ length: ticks }, (_, k) => <i key={k} />)}
        </div>
        <div className="chart-bars">
          {series.map((s, i) => (
            <div
              className="bar-col"
              key={i}
              onMouseEnter={(e) => showTip(i, e.currentTarget)}
              onMouseLeave={() => setTip(null)}
            >
              <div className="bar" style={{ height: `${Math.max(2, (s.value / top) * 100)}%` }} />
              <span className="bar-label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
      {active && (
        <div className="chart-tooltip" style={{ left: tip.left, top: tip.top }}>
          <strong>{active.tip}</strong>
          Total Clicks : {fmtNum(active.value)}
        </div>
      )}
    </div>
  );
}
