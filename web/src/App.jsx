import { useCallback, useEffect, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Chart from './components/Chart.jsx';
import StatCards from './components/StatCards.jsx';
import EngagementList from './components/EngagementList.jsx';
import CreateCard from './components/CreateCard.jsx';
import CustomPreview from './components/CustomPreview.jsx';
import { IconSetting, IconBell, IconChevronDown } from './components/Icons.jsx';
import { createLink, deleteLink, fetchLinks, fetchOverall } from './api.js';

const VIEW_TITLES = {
  dashboard: 'DASHBOARD',
  links: 'URL SHORTENER',
  custom: 'CUSTOM LINK',
  setting: 'SETTING',
};

export default function App() {
  const [view, setView] = useState('links');
  const [links, setLinks] = useState([]);
  const [overall, setOverall] = useState({ totalLinks: 0, totalClicks: 0, byMonth: {}, bySource: {} });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [perf, setPerf] = useState('created');
  const [range, setRange] = useState('yearly');
  const [chartHidden, setChartHidden] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [toast, setToast] = useState(null);
  const [url, setUrl] = useState('');
  const [alias, setAlias] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [list, stats] = await Promise.all([fetchLinks(), fetchOverall()]);
      setLinks(list);
      setOverall(stats);
      setLoadError(null);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = (text) => setToast({ text });

  async function copyShort(shortUrl) {
    try {
      await navigator.clipboard.writeText(shortUrl);
      showToast(`Copied ${shortUrl}`);
    } catch {
      showToast(shortUrl);
    }
  }

  async function handleCreate(payload) {
    const link = await createLink(payload);
    try { await navigator.clipboard.writeText(link.shortUrl); } catch { /* clipboard optional */ }
    setView('links');
    await refresh();
    return link;
  }

  async function handleDelete(code) {
    try {
      await deleteLink(code);
      showToast('Link deleted');
      await refresh();
    } catch (err) {
      showToast(err.message);
    }
  }

  const directClicks = useMemo(() => {
    const s = overall.bySource || {};
    return (s.Email || 0) + (s.SMS || 0) + (s.Direct || 0);
  }, [overall]);

  const visibleLinks = useMemo(() => {
    let out = links.slice();
    if (view === 'custom') out = out.filter((l) => !/^[a-zA-Z0-9]{6}$/.test(l.code));
    if (perf === 'top') out.sort((a, b) => (b.totalClicks || 0) - (a.totalClicks || 0));
    else out.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    return out;
  }, [links, view, perf]);

  const engagementTitle = view === 'custom' ? 'CUSTOM LINKS (WITH ALIAS)'
    : view === 'dashboard' ? 'LATEST LINKS'
    : 'ENGAGEMENT ALL TIME';

  return (
    <div className="app">
      <Sidebar view={view} onSelect={setView} collapsed={collapsed} onCollapse={() => setCollapsed((c) => !c)} />

      <div className="main">
        <header className="topbar">
          <h1>{VIEW_TITLES[view] || 'URL SHORTENER'}</h1>
          <div className="top-actions">
            <button className="icon-btn" title="Settings" onClick={() => setView('setting')}><IconSetting /></button>
            <button className="icon-btn" title="Notifications" onClick={() => showToast('No new notifications.')}><IconBell /></button>
            <div className="user">
              <span className="avatar">M</span>
              <span className="user-name">Maxbert</span>
              <IconChevronDown className="chev" />
            </div>
          </div>
        </header>

        {loadError && (
          <div className="banner error">
            {loadError} <button className="mini-btn" onClick={refresh}>Retry</button>
          </div>
        )}

        {view === 'setting' ? (
          <SettingsView />
        ) : (
          <div className="content">
            <section className="col-main">
              <div className="perf-head">
                <h2>PERFORMANCE</h2>
                <div className="perf-opts">
                  <label className="radio">
                    <input type="radio" name="perf" value="created" checked={perf === 'created'} onChange={() => setPerf('created')} />
                    <span className="dot" />Date created
                  </label>
                  <label className="radio">
                    <input type="radio" name="perf" value="top" checked={perf === 'top'} onChange={() => setPerf('top')} />
                    <span className="dot" />Top performing
                  </label>
                  <select className="select" value={range} onChange={(e) => setRange(e.target.value)}>
                    <option value="yearly">Yearly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </div>

              <StatCards totalClicks={overall.totalClicks} directClicks={directClicks} />

              {!chartHidden && <Chart data={overall} range={range} />}

              <div className="chart-toggle-row">
                <button className={`pill-btn${chartHidden ? ' up' : ''}`} onClick={() => setChartHidden((h) => !h)}>
                  {chartHidden ? 'Show Chart' : 'Hide Chart'} <IconChevronDown />
                </button>
              </div>

              <div className="engagement-head">
                <h2>{engagementTitle}</h2>
                <span className="muted">{visibleLinks.length} Result{visibleLinks.length === 1 ? '' : 's'}</span>
              </div>

              {loading ? (
                <div className="empty">Loading links…</div>
              ) : (
                <EngagementList
                  links={visibleLinks}
                  onDelete={handleDelete}
                  onCopy={copyShort}
                  emptyText={view === 'custom'
                    ? 'No custom links yet. Type an alias in “custom-alias (optional)” and create a link.'
                    : 'No links yet — paste a long URL in “Create New Link” to get started.'}
                />
              )}
            </section>

            <section className="col-side">
              <CreateCard
                onSubmit={handleCreate}
                onCreated={() => {}}
                onInputs={(u, a) => { setUrl(u); setAlias(a); }}
              />
              <CustomPreview url={url} alias={alias} />
            </section>
          </div>
        )}
      </div>

      {toast && <div className="toast">{toast.text}</div>}
    </div>
  );
}

function SettingsView() {
  return (
    <div className="content single">
      <section className="col-main">
        <h2>SHORTLINK SETTINGS</h2>
        <div className="empty" style={{ textAlign: 'left', lineHeight: 1.9 }}>
          <b>ShortLink — local setup</b><br />
          API base URL: <code>{import.meta.env.VITE_API_URL || '(same origin / Vite proxy)'}</code><br />
          Redirect endpoint: <code>{import.meta.env.VITE_API_URL || 'http://localhost:4000'}/&lt;code&gt;</code><br />
          Database: PostgreSQL tables <code>links</code> and <code>clicks</code>.<br />
          Click tracking: every redirect records time, referrer, source, user agent and a salted IP hash.<br />
          No accounts, no login — anyone with the URL can use the app.
        </div>
      </section>
    </div>
  );
}
