import React from 'react';
import { useApp } from '../context/AppContext';
import { useGmail } from '../hooks/useGmail';

const PRIORITY_FILTERS = ['all', 'Urgent', 'High', 'Medium', 'Low'];

export default function Sidebar({ onRefresh }) {
  const { state, dispatch } = useApp();
  const { signOut } = useGmail();
  const { view, auth, emails, todos, priorityFilter } = state;

  const unreadCount = emails.filter((e) => !e.isRead).length;
  const urgentCount = emails.filter((e) => e.priority === 'Urgent').length;
  const pendingTodos = todos.filter((t) => !t.completed).length;

  const profile = auth.userProfile;
  const initials = profile?.name
    ? profile.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const navItems = [
    { id: 'inbox', label: 'Inbox', icon: '📬', badge: unreadCount },
    { id: 'todos', label: 'Action Items', icon: '✅', badge: pendingTodos },
    { id: 'insights', label: 'Insights', icon: '📊', badge: null },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <span className="sidebar-logo">✉</span>
        <span className="sidebar-title">Mail AI</span>
      </div>

      <div className="user-card">
        <div className="user-avatar">{initials}</div>
        <div className="user-info">
          <span className="user-name">{profile?.name || 'Loading...'}</span>
          <span className="user-email">{profile?.email || ''}</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(({ id, label, icon, badge }) => (
          <button
            key={id}
            className={`nav-item ${view === id ? 'active' : ''}`}
            onClick={() => dispatch({ type: 'SET_VIEW', payload: id })}
          >
            <span className="nav-icon">{icon}</span>
            <span className="nav-label">{label}</span>
            {badge > 0 && <span className="nav-badge">{badge > 99 ? '99+' : badge}</span>}
          </button>
        ))}
      </nav>

      {view === 'inbox' && (
        <div className="priority-filters">
          <span className="filter-label">Filter by priority</span>
          {PRIORITY_FILTERS.map((p) => {
            const count = p === 'all' ? emails.length : emails.filter((e) => e.priority === p).length;
            return (
              <button
                key={p}
                className={`filter-btn ${priorityFilter === p ? 'active' : ''} priority-${p.toLowerCase()}`}
                onClick={() => dispatch({ type: 'SET_PRIORITY_FILTER', payload: p })}
              >
                <span>{p === 'all' ? 'All' : p}</span>
                <span className="filter-count">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {urgentCount > 0 && (
        <div className="urgent-alert">
          <span>⚡</span>
          <span>{urgentCount} urgent email{urgentCount > 1 ? 's' : ''} need attention</span>
        </div>
      )}

      <div className="sidebar-footer">
        <button className="nav-item" onClick={onRefresh}>
          <span className="nav-icon">🔄</span>
          <span className="nav-label">Refresh</span>
        </button>
        <button
          className="nav-item"
          onClick={() => dispatch({ type: 'TOGGLE_SETTINGS' })}
        >
          <span className="nav-icon">⚙️</span>
          <span className="nav-label">Settings</span>
        </button>
        <button className="nav-item nav-signout" onClick={signOut}>
          <span className="nav-icon">🚪</span>
          <span className="nav-label">Sign out</span>
        </button>
      </div>
    </aside>
  );
}
