import { useState } from 'react';
import { IconLink, IconArrowRight } from './Icons.jsx';

/**
 * The "Create New Link" card: long URL, optional custom alias, optional title.
 * onSubmit returns a promise that resolves to the created link (or throws).
 */
export default function CreateCard({ onSubmit, onCreated, onInputs }) {
  const [url, setUrl] = useState('');
  const [alias, setAlias] = useState('');
  const [title, setTitle] = useState('');

  const onUrl = (v) => { setUrl(v); onInputs?.(v, alias); };
  const onAlias = (v) => { setAlias(v); onInputs?.(url, v); };
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { text, error }
  const [lastLink, setLastLink] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!url.trim()) { setMsg({ text: 'Please enter a URL to shorten.', error: true }); return; }
    setBusy(true);
    setMsg(null);
    try {
      const link = await onSubmit({ url: url.trim(), alias: alias.trim(), title: title.trim() });
      setLastLink(link);
      setUrl(''); setAlias(''); setTitle(''); onInputs?.('', '');
      setMsg({ text: 'Short link created — copied to clipboard.', error: false });
      onCreated?.(link);
    } catch (err) {
      setMsg({ text: err.message, error: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="create-card">
      <h2 className="create-title">CREATE NEW LINK <IconLink className="link-ico" /></h2>
      <p className="muted">Create, short, and manage your links</p>

      <form className="create-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={url}
          onChange={(e) => onUrl(e.target.value)}
          placeholder="https://dribbble.com/Mailtumator"
          autoComplete="off"
          spellCheck="false"
          aria-label="Long URL"
        />
        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? 'Creating…' : 'Create Link'} <IconArrowRight />
        </button>
      </form>

      <div className="alias-row">
        <input
          type="text"
          value={alias}
          onChange={(e) => onAlias(e.target.value)}
          placeholder="custom-alias (optional)"
          autoComplete="off"
          spellCheck="false"
          aria-label="Custom alias"
        />
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="title (optional)"
          autoComplete="off"
          aria-label="Title"
        />
      </div>

      {msg && <div className={`form-msg${msg.error ? ' error' : ''}`}>{msg.text}</div>}

      {lastLink && (
        <div className="last-link">
          <span className="muted">Your short link</span>
          <div className="last-link-row">
            <a href={lastLink.shortUrl} target="_blank" rel="noreferrer">{lastLink.shortUrl}</a>
            <button
              type="button"
              className="mini-btn"
              onClick={() => navigator.clipboard?.writeText(lastLink.shortUrl)}
            >Copy</button>
          </div>
        </div>
      )}
    </div>
  );
}
