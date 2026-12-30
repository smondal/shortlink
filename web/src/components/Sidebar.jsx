import { IconDashboard, IconLink, IconCustom, IconSetting, IconChevronLeft } from './Icons.jsx';

// Only the sections that actually do something are listed.
export const NAV = [
  { view: 'dashboard', label: 'Dashboard', Icon: IconDashboard },
  { view: 'links', label: 'Links', Icon: IconLink },
  { view: 'custom', label: 'Custom Link', Icon: IconCustom },
  { sep: true },
  { view: 'setting', label: 'Setting', Icon: IconSetting },
];

export default function Sidebar({ view, onSelect, collapsed, onCollapse }) {
  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}`}>
      <div className="brand">
        <svg className="brand-mark" viewBox="0 0 40 28" aria-hidden="true">
          <path d="M12 4C6 4 2 8 2 14s4 10 10 10h4" fill="none" stroke="#1c1f2a" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M28 4c6 0 10 4 10 10s-4 10-10 10h-4" fill="none" stroke="#2563eb" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M13 14h14" fill="none" stroke="#2563eb" strokeWidth="3.4" strokeLinecap="round" />
        </svg>
        <span className="brand-name">SHORTIE</span>
      </div>
      <button className="collapse-btn" onClick={onCollapse} title="Collapse sidebar" aria-label="Collapse sidebar">
        <IconChevronLeft />
      </button>

      <nav className="nav">
        {NAV.map((item) =>
          item.sep ? (
            <div className="nav-sep" key="sep" />
          ) : (
            <button
              key={item.view}
              className={`nav-item${view === item.view ? ' active' : ''}`}
              onClick={() => onSelect(item.view)}
            >
              <item.Icon />
              <span>{item.label}</span>
            </button>
          )
        )}
      </nav>
    </aside>
  );
}
