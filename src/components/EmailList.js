import React from 'react';
import { useApp } from '../context/AppContext';

const PRIORITY_ORDER = { Urgent: 0, High: 1, Medium: 2, Low: 3, undefined: 4 };
const PRIORITY_COLORS = { Urgent: '#dc3545', High: '#fd7e14', Medium: '#0d6efd', Low: '#6c757d' };

function PriorityBadge({ priority, loading }) {
  if (loading) return <span className="priority-badge loading">…</span>;
  if (!priority) return null;
  return (
    <span className="priority-badge" style={{ background: PRIORITY_COLORS[priority] || '#6c757d' }}>
      {priority}
    </span>
  );
}

function senderName(from) {
  const match = from?.match(/^"?([^"<]+)"?\s*</);
  return match ? match[1].trim() : (from?.split('@')[0] || from || 'Unknown');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const isThisYear = d.getFullYear() === now.getFullYear();
  if (isToday) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (isThisYear) return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: '2-digit' });
}

export default function EmailList({ loading }) {
  const { state, dispatch } = useApp();
  const { emails, selectedEmailId, priorityFilter, loading: loadingState } = state;

  const filtered = emails
    .filter((e) => priorityFilter === 'all' || e.priority === priorityFilter)
    .sort((a, b) => {
      const pa = PRIORITY_ORDER[a.priority] ?? 4;
      const pb = PRIORITY_ORDER[b.priority] ?? 4;
      if (pa !== pb) return pa - pb;
      return new Date(b.date) - new Date(a.date);
    });

  if (loading && emails.length === 0) {
    return (
      <div className="email-list-loading">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="email-row skeleton">
            <div className="skeleton-avatar" />
            <div className="skeleton-content">
              <div className="skeleton-line short" />
              <div className="skeleton-line" />
              <div className="skeleton-line long" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!loading && emails.length === 0) {
    return (
      <div className="empty-state">
        <span>📭</span>
        <h3>No emails found</h3>
        <p>Click Refresh to load your inbox</p>
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div className="empty-state">
        <span>🔍</span>
        <h3>No {priorityFilter} priority emails</h3>
        <button
          className="btn-ghost"
          onClick={() => dispatch({ type: 'SET_PRIORITY_FILTER', payload: 'all' })}
        >
          Show all emails
        </button>
      </div>
    );
  }

  return (
    <div className="email-list">
      <div className="email-list-header">
        <span>{filtered.length} email{filtered.length !== 1 ? 's' : ''}</span>
        {loading && <span className="analysing-badge">🤖 Analysing…</span>}
      </div>

      {filtered.map((email) => {
        const isSelected = email.id === selectedEmailId;
        const isAiLoading = loadingState.ai?.[email.id];

        return (
          <div
            key={email.id}
            className={`email-row ${isSelected ? 'selected' : ''} ${!email.isRead ? 'unread' : ''}`}
            onClick={() => dispatch({ type: 'SET_SELECTED_EMAIL', payload: email.id })}
          >
            <div className="email-avatar">
              {senderName(email.from).slice(0, 2).toUpperCase()}
            </div>
            <div className="email-content">
              <div className="email-row-top">
                <span className="email-sender">{senderName(email.from)}</span>
                <span className="email-date">{formatDate(email.date)}</span>
              </div>
              <div className="email-subject">
                {!email.isRead && <span className="unread-dot" />}
                {email.subject}
              </div>
              <div className="email-row-bottom">
                <span className="email-snippet">{email.summary || email.snippet}</span>
                <PriorityBadge priority={email.priority} loading={isAiLoading} />
              </div>
              {email.attachments?.length > 0 && (
                <span className="attachment-indicator">
                  📎 {email.attachments.length} attachment{email.attachments.length > 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
