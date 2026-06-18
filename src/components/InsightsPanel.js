import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { useClaude } from '../hooks/useClaude';

const IMPACT_COLORS = { High: '#dc3545', Medium: '#fd7e14', Low: '#0d6efd' };

function BarChart({ data, colors }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;
    const ctx = canvas.getContext('2d');
    const entries = Object.entries(data);
    if (!entries.length) return;
    const max = Math.max(...entries.map(([, v]) => v), 1);
    const W = canvas.width, H = canvas.height;
    const pad = 10, barW = (W - pad * 2) / entries.length - 4;
    ctx.clearRect(0, 0, W, H);
    entries.forEach(([label, value], i) => {
      const x = pad + i * ((W - pad * 2) / entries.length) + 2;
      const barH = ((value / max) * (H - 30));
      const y = H - barH - 20;
      ctx.fillStyle = colors ? colors[i % colors.length] : '#0d6efd';
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, 4);
      ctx.fill();
      ctx.fillStyle = '#6c757d';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, x + barW / 2, H - 5);
      if (value > 0) {
        ctx.fillStyle = '#212529';
        ctx.fillText(value, x + barW / 2, y - 3);
      }
    });
  }, [data, colors]);
  return <canvas ref={canvasRef} width={360} height={160} className="bar-chart" />;
}

function computeStats(emails) {
  const byPriority = { Urgent: 0, High: 0, Medium: 0, Low: 0 };
  const byDay = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
  const bySender = {};
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (const e of emails) {
    if (e.priority && byPriority[e.priority] !== undefined) byPriority[e.priority]++;
    const d = new Date(e.date);
    if (!isNaN(d)) {
      const day = days[d.getDay()];
      byDay[day] = (byDay[day] || 0) + 1;
    }
    const sender = e.from?.match(/<([^>]+)>/)
      ? e.from.match(/<([^>]+)>/)[1].split('@')[0]
      : e.from?.split('@')[0] || 'Unknown';
    bySender[sender] = (bySender[sender] || 0) + 1;
  }

  const topSenders = Object.entries(bySender)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .reduce((acc, [k, v]) => ({ ...acc, [k]: v }), {});

  return { byPriority, byDay, topSenders };
}

export default function InsightsPanel() {
  const { state } = useApp();
  const { getInsights, hasApiKey } = useClaude();
  const { emails, insights, loading } = state;
  const isLoading = loading?.insights;
  const stats = computeStats(emails);

  const handleGenerateInsights = async () => {
    if (!hasApiKey()) return alert('Add your Claude API key in Settings first.');
    if (emails.length === 0) return alert('Load your emails first.');
    await getInsights(emails);
  };

  return (
    <div className="insights-panel">
      <div className="panel-header">
        <div>
          <h2>Productivity Insights</h2>
          <span className="panel-subtitle">Based on {emails.length} emails</span>
        </div>
        <button className="btn-primary" onClick={handleGenerateInsights} disabled={isLoading}>
          {isLoading ? '🔄 Analysing…' : '🤖 Generate AI Insights'}
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h4>Priority Distribution</h4>
          <BarChart
            data={stats.byPriority}
            colors={['#dc3545', '#fd7e14', '#0d6efd', '#6c757d']}
          />
        </div>
        <div className="stat-card">
          <h4>Emails by Day of Week</h4>
          <BarChart data={stats.byDay} />
        </div>
        <div className="stat-card">
          <h4>Top Senders</h4>
          <BarChart data={stats.topSenders} />
        </div>
        <div className="stat-card stat-numbers">
          <h4>Summary</h4>
          <div className="stat-number-grid">
            <div className="stat-number">
              <span className="stat-value">{emails.length}</span>
              <span className="stat-label">Total Emails</span>
            </div>
            <div className="stat-number">
              <span className="stat-value urgent">{stats.byPriority.Urgent}</span>
              <span className="stat-label">Urgent</span>
            </div>
            <div className="stat-number">
              <span className="stat-value">{emails.filter((e) => !e.isRead).length}</span>
              <span className="stat-label">Unread</span>
            </div>
            <div className="stat-number">
              <span className="stat-value">{emails.filter((e) => e.attachments?.length > 0).length}</span>
              <span className="stat-label">With Files</span>
            </div>
          </div>
        </div>
      </div>

      {insights && (
        <div className="ai-insights">
          <h3>🤖 AI Recommendations</h3>

          {insights.topPriority && (
            <div className="top-priority-card">
              <span>⭐ Top Priority Action</span>
              <p>{insights.topPriority}</p>
            </div>
          )}

          {insights.insights?.map((item, i) => (
            <div key={i} className="insight-card">
              <div className="insight-card-header">
                <h4>{item.title}</h4>
                {item.impact && (
                  <span
                    className="insight-impact"
                    style={{ background: IMPACT_COLORS[item.impact] }}
                  >
                    {item.impact} Impact
                  </span>
                )}
              </div>
              <p className="insight-description">{item.description}</p>
              {item.recommendation && (
                <div className="insight-recommendation">
                  <span>💡</span> {item.recommendation}
                </div>
              )}
            </div>
          ))}

          {insights.dailySchedule && (
            <div className="schedule-card">
              <h4>📅 Recommended Email Schedule</h4>
              <div className="schedule-times">
                {insights.dailySchedule.checkEmails?.map((t, i) => (
                  <span key={i} className="schedule-time">✉️ {t}</span>
                ))}
              </div>
              {insights.dailySchedule.focusTime && (
                <div className="focus-time">
                  <span>🎯 Focus time: </span>
                  <strong>{insights.dailySchedule.focusTime}</strong>
                </div>
              )}
              {insights.dailySchedule.reasoning && (
                <p className="schedule-reasoning">{insights.dailySchedule.reasoning}</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
