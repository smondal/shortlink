import { useState } from 'react';
import { fmtNum, fmtDate, truncate, hostOf } from '../utils.js';
import { fetchStats } from '../api.js';

/**
 * The link table: rank, long URL, short URL, click count and actions.
 * Clicking "Stats" loads /api/links/:code and shows the click log inline.
 */
export default function EngagementList({ links, emptyText, onDelete, onCopy }) {
  const [openCode, setOpenCode] = useState(null);
  const [stats, setStats] = useState({}); // code -> stats | 'loading' | { error }
  const [confirmCode, setConfirmCode] = useState(null);

  async function toggleStats(code) {
    if (openCode === code) { setOpenCode(null); return; }
    setOpenCode(code);
    if (stats[code] && stats[code] !== 'loading' && !stats[code].error) return;
    setStats((s) => ({ ...s, [code]: 'loading' }));
    try {
      const data = await fetchStats(code);
      setStats((s) => ({ ...s, [code]: data }));
    } catch (err) {
      setStats((s) => ({ ...s, [code]: { error: err.message } }));
    }
  }

  function askDelete(code) {
    if (confirmCode === code) {
      setConfirmCode(null);
      onDelete(code);
    } else {
      setConfirmCode(code);
      setTimeout(() => setConfirmCode((c) => (c === code ? null : c)), 3000);
    }
  }

  if (!links.length) {
    return <div className="empty">{emptyText}</div>;
  }

  return (
    <div className="eng-list">
      {links.map((l, i) => (
        <div key={l.code} className="eng-item-wrap">
          <div className="eng-item">
            <div className="eng-idx">{i + 1}</div>
            <div className="eng-body">
              <div className="eng-url" title={l.url}>{truncate(l.url, 60)}</div>
              <a className="eng-short" href={l.shortUrl} target="_blank" rel="noreferrer">{l.shortUrl}</a>
            </div>
            <div className="eng-right">
              <div className="eng-clicks"><b>{fmtNum(l.totalClicks)}</b><span>clicks</span></div>
              <button className="mini-btn" onClick={() => onCopy(l.shortUrl)}>Copy</button>
              <button className="mini-btn" onClick={() => toggleStats(l.code)}>
                {openCode === l.code ? 'Hide' : 'Stats'}
              </button>
              <button className={`mini-btn danger${confirmCode === l.code ? ' confirm' : ''}`} onClick={() => askDelete(l.code)}>
                {confirmCode === l.code ? 'Confirm?' : 'Delete'}
              </button>
            </div>
          </div>

          {openCode === l.code && <Detail code={l.code} link={l} state={stats[l.code]} />}
        </div>
      ))}
    </div>
  );
}

function Detail({ code, link, state }) {
  if (state === 'loading' || !state) return <div className="detail muted">Loading click log…</div>;
  if (state.error) return <div className="detail error-text">{state.error}</div>;

  const sources = Object.entries(state.bySource || {}).filter(([, v]) => v > 0);
  const clicks = state.clicks || [];

  return (
    <div className="detail">
      <div className="detail-head">
        <h3 className="detail-title">{truncate(hostOf(link.url), 28)}</h3>
        <span className="muted">created {fmtDate(link.createdAt)}</span>
      </div>
      <div className="detail-tags">
        {sources.length === 0 && <span className="muted">No clicks yet</span>}
        {sources.map(([k, v]) => <span className="src-tag" key={k}>{k}: {v}</span>)}
      </div>
      <div className="scroll">
        {clicks.length === 0 && <div className="empty">No clicks recorded yet. Open the short link to record one.</div>}
        {clicks.map((c, i) => (
          <div className="click-row" key={i}>
            <div>
              <div className="t">{fmtDate(c.time)}</div>
              <div className="t small">{c.referrer ? truncate(c.referrer, 46) : 'Direct visit'}</div>
            </div>
            <span className="src-tag">{c.source || 'Direct'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
