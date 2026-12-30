import { IconBars, IconMail } from './Icons.jsx';
import { fmtNum } from '../utils.js';

export default function StatCards({ totalClicks, directClicks }) {
  return (
    <div className="stat-row">
      <div className="stat-card">
        <span className="stat-icon"><IconBars /></span>
        <div>
          <div className="stat-label">Total Clicks</div>
          <div className="stat-value">{fmtNum(totalClicks)}</div>
        </div>
      </div>
      <div className="stat-card">
        <span className="stat-icon"><IconMail /></span>
        <div>
          <div className="stat-label">Email, SMS, Direct</div>
          <div className="stat-value">{fmtNum(directClicks)}</div>
        </div>
      </div>
    </div>
  );
}
