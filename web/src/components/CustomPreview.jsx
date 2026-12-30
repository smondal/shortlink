import { hostOf } from '../utils.js';

/** The "Custom Your Link" preview card. Reflects the URL/alias being typed. */
export default function CustomPreview({ url, alias }) {
  const slug = (alias || '').trim() || 'your-link';
  const host = url ? hostOf(url.trim()) : '';
  const preview = host ? `shortlink.app/${slug} → ${host}` : `shortlink.app/${slug}`;

  return (
    <div className="custom-card">
      <h2>CUSTOM YOUR LINK</h2>
      <div className="preview">
        <div className="preview-window">
          <div className="preview-bar">
            <span className="pd r" /><span className="pd y" /><span className="pd g" />
            <span className="preview-url">{preview}</span>
          </div>
          <div className="preview-body">
            <p className="pv-h">
              Drive 32% of your Black Friday revenue with marketing automation — that&apos;s how much revenue, on average.
            </p>
            <div className="pv-chips"><span>Get started</span><span>Learn more</span></div>
            <div className="pv-cards"><i /><i /><i /></div>
          </div>
        </div>
      </div>
    </div>
  );
}
